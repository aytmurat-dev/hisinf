import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { getCurrentAdmin } from '@/lib/admin-auth'
import { getPayloadClient } from '@/lib/payload'
import { getSafeSiteConfig } from '@/lib/safe-data'
import type { SafeSiteConfig } from '@/lib/site-config-types'

export async function GET(req: NextRequest) {
  const admin = await getCurrentAdmin(req)
  if (!admin) {
    return NextResponse.json({ error: 'Ruxsat berilmagan' }, { status: 401 })
  }

  const [uz, kaa] = await Promise.all([
    getSafeSiteConfig('uz'),
    getSafeSiteConfig('kaa'),
  ])

  return NextResponse.json({ uz, kaa })
}

export async function PUT(req: NextRequest) {
  const admin = await getCurrentAdmin(req)
  if (!admin) {
    return NextResponse.json({ error: 'Ruxsat berilmagan' }, { status: 401 })
  }

  try {
    const body = (await req.json()) as {
      locale?: 'uz' | 'kaa'
      data?: Partial<SafeSiteConfig>
    }
    const targetLocale: 'uz' | 'kaa' = body.locale === 'kaa' ? 'kaa' : 'uz'
    const d = body.data || {}
    const payload = await getPayloadClient()

    const siteUpdate: Record<string, unknown> = {}
    if (typeof d.siteName === 'string') siteUpdate.siteName = d.siteName.trim()
    if (typeof d.tagline === 'string') siteUpdate.tagline = d.tagline.trim()
    if (typeof d.portalTagline === 'string') siteUpdate.editionLabel = d.portalTagline.trim()
    if (typeof d.telegramUrl === 'string') siteUpdate.telegramUrl = d.telegramUrl.trim()
    if (typeof d.telegramHandle === 'string') siteUpdate.telegramHandle = d.telegramHandle.trim()
    if (typeof d.contactEmail === 'string' && d.contactEmail.trim()) {
      siteUpdate.contactEmail = d.contactEmail.trim()
    }

    if (Object.keys(siteUpdate).length > 0) {
      await payload.updateGlobal({
        slug: 'site-settings',
        locale: targetLocale,
        data: siteUpdate,
        overrideAccess: true,
      })
    }

    const existingHome = await payload
      .findGlobal({
        slug: 'home-page',
        locale: targetLocale,
        overrideAccess: true,
      })
      .catch(() => null)

    const existingHero = existingHome?.hero
    const existingAbout = existingHome?.aboutSection
    const existingPicks = existingHome?.picksSection

    await payload.updateGlobal({
      slug: 'home-page',
      locale: targetLocale,
      data: {
        hero: {
          ...(existingHero || {}),
          kicker: typeof d.heroKicker === 'string' ? d.heroKicker.trim() : existingHero?.kicker,
          titleA: typeof d.heroTitleA === 'string' ? d.heroTitleA.trim() : existingHero?.titleA,
          titleB: typeof d.heroTitleB === 'string' ? d.heroTitleB.trim() : existingHero?.titleB,
          subtitle:
            typeof d.heroSubtitle === 'string' ? d.heroSubtitle.trim() : existingHero?.subtitle,
          cta1Label:
            typeof d.todayCardLabel === 'string'
              ? d.todayCardLabel.trim()
              : existingHero?.cta1Label,
          cta2Label:
            typeof d.todayCardDate === 'string' ? d.todayCardDate.trim() : existingHero?.cta2Label,
          imageLabel:
            typeof d.todayCardText === 'string'
              ? d.todayCardText.trim()
              : existingHero?.imageLabel,
        },
        aboutSection: {
          ...(existingAbout || {}),
          text: typeof d.footerAbout === 'string' ? d.footerAbout.trim() : existingAbout?.text,
        },
        picksSection: {
          ...(existingPicks || {}),
          kicker: typeof d.phone === 'string' ? d.phone.trim() : existingPicks?.kicker,
        },
      },
      overrideAccess: true,
    })

    try {
      revalidatePath('/', 'layout')
      revalidatePath(`/${targetLocale}`)
    } catch {
      // Safe outside Next request cache
    }

    const updated = await getSafeSiteConfig(targetLocale)
    return NextResponse.json({ success: true, config: updated })
  } catch (err: unknown) {
    const msg =
      err instanceof Error ? err.message : 'Sayt maʼlumotlarini saqlashda xatolik yuz berdi'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
