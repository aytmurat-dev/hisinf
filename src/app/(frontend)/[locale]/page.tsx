import React from 'react'
import Image from 'next/image'
import { setRequestLocale, getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import {
  BookOpen,
  Calendar,
  ArrowRight,
  Compass,
  Clock,
  User,
  Star,
  Eye,
  MessageSquare,
} from 'lucide-react'
import { PostComments } from '@/components/PostComments'
import { SmartImage } from '@/components/SmartImage'
import { StarRating } from '@/components/StarRating'
import { Kicker } from '@/components/primitives/Kicker'
import { DiamondDivider } from '@/components/primitives/DiamondDivider'
import { Seal } from '@/components/brand/Seal'
import { Reveal } from '@/components/fx/Reveal'
import { Tilt } from '@/components/fx/Tilt'
import { HistoricalMarqueeStrip } from '@/components/fx/HistoricalMarqueeStrip'
import { PresentationDeckTrigger } from '@/components/presentation/PresentationDeck'
import { ArchivalDossierSection } from '@/components/home/ArchivalDossierSection'
import { sanitizeExcerpt, formatNumericDate } from '@/lib/format-date'
import { getSafePosts, getSafePeriods, getSafePayload, getSafeSiteConfig } from '@/lib/safe-data'

function getAdaptiveSpan(idx: number, total: number, desktopCols: 3 | 4): string {
  const remainder = total % desktopCols
  const lastRowStart = total - remainder
  const tabletSingle = total % 2 === 1 && idx === total - 1 ? 'sm:col-span-2' : ''

  if (remainder === 0 || idx < lastRowStart) {
    return `${tabletSingle} ${desktopCols === 4 ? 'lg:col-span-3' : 'lg:col-span-4'}`
  }
  if (remainder === 1) return `${tabletSingle} lg:col-span-12`
  if (remainder === 2) return `${tabletSingle} lg:col-span-6`
  return `${tabletSingle} lg:col-span-4`
}

export const dynamic = 'force-dynamic'

const MARQUEE_FIGURES = [
  { name: 'Fayzulla Xoʻjayev', years: '1896–1938' },
  { name: 'Allayar Doʻstnazarov', years: '1896–1937' },
  { name: 'Abu Qudabayev', years: '1889–1938' },
  { name: 'Yoʻldosh Oxunboboyev', years: '1885–1943' },
  { name: 'Qosim Avezov', years: '1897–1938' },
  { name: 'Abdurauf Fitrat', years: '1886–1938' },
  { name: 'Abdulla Qodiriy', years: '1894–1938' },
  { name: 'Abdulhamid Choʻlpon', years: '1897–1938' },
  { name: 'Munavvar Qori', years: '1878–1931' },
  { name: 'Nazir Toʻraqulov', years: '1892–1939' },
]

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: 'home' })
  const tPost = await getTranslations({ locale, namespace: 'post' })

  const isKaa = locale === 'kaa'

  const [allPosts, periods, siteConfig] = await Promise.all([
    getSafePosts(locale, '-stars'),
    getSafePeriods(locale),
    getSafeSiteConfig(locale),
  ])

  const posts = [...allPosts]
    .sort((a, b) => {
      const starsA = a.stars || 0
      const starsB = b.stars || 0
      if (starsB !== starsA) return starsB - starsA
      const dateA = a.publishedAt ? new Date(a.publishedAt).getTime() : 0
      const dateB = b.publishedAt ? new Date(b.publishedAt).getTime() : 0
      return dateB - dateA
    })
    .slice(0, 6)

  let homePostId: number | null = null
  let homeComments: Array<{
    id: number
    authorName: string
    body: string
    createdAt: string
  }> = []

  try {
    const payload = await getSafePayload()
    if (payload) {
      const { docs: homePosts } = await payload.find({
        collection: 'posts',
        where: { slug: { equals: 'bosh-sahifa-izohlari' } },
        overrideAccess: true,
      })
      const homePost = homePosts[0] || null
      if (homePost) {
        homePostId = homePost.id
        const { docs: commentDocs } = await payload.find({
          collection: 'comments',
          where: { post: { equals: homePost.id } },
          sort: '-createdAt',
          overrideAccess: true,
        })
        homeComments = commentDocs.map((c) => ({
          id: c.id,
          authorName: c.authorName,
          body: c.body,
          createdAt: c.createdAt || new Date().toISOString(),
        }))
      }
    }
  } catch {
    // Graceful fallback when DB is offline
  }

  const archivalMetrics = [
    {
      num: '27.X.1924',
      label: isKaa ? 'Ózbekstan SSR dúziliwi' : 'Oʻzbekiston SSR tashkil topishi',
      note: isKaa
        ? 'SSSR OAK II sessiyası tariyxıy qararı'
        : 'SSSR MIQ II sessiyasi tarixiy qarori',
    },
    {
      num: '11.V.1925',
      label: isKaa ? 'Qaraqalpaqstan AW tastıyıqlanıwı' : 'Qoraqalpogʻiston MV tasdiqlanishi',
      note: isKaa
        ? 'Tórtkúl I siezdinen soń rásmiylestirildi'
        : 'Toʻrtkoʻl I syezdidan soʻng rasmiylashtirildi',
    },
    {
      num: '4,45 mln',
      label: isKaa ? 'ÓzSSR xalqı (1926)' : 'OʻzSSR aholisi (1926)',
      note: isKaa
        ? 'Orta Aziya xalqınıń 48,7% bólimi'
        : 'Oʻrta Osiyo aholisining 48,7% ulushi',
    },
    {
      num: '304,5 ming',
      label: isKaa ? 'Qaraqalpaqstan xalqı (1926)' : 'Qoraqalpogʻiston aholisi (1926)',
      note: isKaa
        ? 'Tórtkúl, Shımbay, Xojeli hám Qońırat okruglari'
        : 'Toʻrtkoʻl, Chimboy, Xoʻjayli va Qoʻngʻirot okruglari',
    },
  ]

  return (
    <div className="space-y-16 pb-16">
      {/* ================= I. HERO EXHIBITION ================= */}
      <section className="relative overflow-hidden py-12 sm:py-20 border-b border-line/50 archival-spotlight">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Narrative Column */}
          <div className="lg:col-span-6 space-y-6 animate-hf-up">
            <Kicker>{siteConfig.heroKicker}</Kicker>

            <h1 className="font-display font-semibold text-4xl sm:text-5xl lg:text-6xl tracking-[-0.025em] leading-[1.02] text-fg">
              {siteConfig.heroTitleA}{' '}
              <em className="italic text-primary">{siteConfig.heroTitleB}</em>
            </h1>

            <p className="font-serif text-lg sm:text-xl text-muted max-w-xl leading-relaxed">
              {siteConfig.heroSubtitle}
            </p>

            {/* Primary Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <PresentationDeckTrigger
                locale={locale}
                label={isKaa ? 'Taqdimatdı baslaw' : 'Taqdimotni boshlash'}
              />

              <Link
                href="/xarita"
                prefetch={true}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-card border border-line text-fg hover:bg-surface-2 hover:border-gold hover:text-primary font-semibold text-sm shadow-xs transition-all cursor-pointer"
              >
                <Compass className="w-4 h-4 text-primary" aria-hidden="true" />
                <span>{isKaa ? 'Arxiv Kartası' : 'Arxiv Xaritasi'}</span>
              </Link>

              <Link
                href="/xronologiya"
                prefetch={true}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-surface-2/85 border border-border text-fg hover:border-line hover:bg-card font-medium text-sm transition-all cursor-pointer"
              >
                <Clock className="w-4 h-4 text-teal" aria-hidden="true" />
                <span>{isKaa ? '1924 Xronologiyası' : '1924 Xronologiyasi'}</span>
              </Link>
            </div>

            {/* Quick Archival Era Index */}
            <div className="pt-4 border-t border-border/70 flex flex-wrap items-center gap-2 text-[11px] font-mono">
              <span className="uppercase tracking-[0.14em] text-muted mr-1">
                {isKaa ? 'Tiykarǵı basqıshlar:' : 'Asosiy bosqichlar:'}
              </span>
              {[
                { year: '1920', text: isKaa ? 'Xiywa · Buxara' : 'Xiva · Buxoro', href: '/xronologiya' },
                { year: '1924', text: isKaa ? 'ÓzSSR dúziliwi' : 'OʻzSSR tuzilishi', href: '/xarita' },
                { year: '1925', text: isKaa ? 'Qaraqalpaqstan AW' : 'Qoraqalpogʻiston MV', href: '/xarita' },
                { year: '1929', text: isKaa ? 'Álipbe reforması' : 'Yozuv islohoti', href: '/maqolalar' },
              ].map((chip) => (
                <Link
                  key={chip.year}
                  href={chip.href}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-card/85 border border-border hover:border-gold hover:text-primary text-fg/90 transition-colors"
                >
                  <span className="font-bold text-primary">{chip.year}</span>
                  <span className="text-muted">·</span>
                  <span>{chip.text}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Right Archival Plate + Rotating Seal + Offset Card */}
          <div className="lg:col-span-6 relative pb-12 sm:pb-16 lg:pb-10 animate-hf-up">
            <div className="relative lg:ml-8 p-3.5 bg-card border border-line shadow-offset archival-corners">
              <div className="pb-2 px-1 sm:pr-24 flex flex-wrap items-center gap-2.5 text-[10px] font-mono uppercase tracking-[0.14em] text-muted">
                <span>FONDS № R-1924 · SAMARQAND / TOʻRTKOʻL</span>
                <span className="px-2 py-0.5 gold-badge font-semibold">
                  {isKaa ? 'ORIGINAL NUSQA' : 'ASL NUSXA'}
                </span>
              </div>
              <Link
                href="/xarita"
                className="border border-line/80 bg-hatch p-2 relative overflow-hidden block group"
              >
                <div className="relative overflow-hidden">
                  <Image
                    src="/images/delimitation-1924-original.png"
                    alt={
                      isKaa
                        ? '1924–1925 Oraylıq Aziya respublikalarınıń shegaralanıw kartası'
                        : '1924–1925 Oʻrta Osiyo respublikalarining chegaralanish xaritasi'
                    }
                    width={700}
                    height={407}
                    priority
                    unoptimized
                    className="w-full h-auto block border border-border archival-plate-img group-hover:scale-[1.015] transition-all duration-500"
                  />
                  {/* Live Hero Pulse Beacons on Samarqand & To'rtko'l */}
                  <span
                    aria-hidden="true"
                    className="absolute -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-primary border border-primary-fg animate-hf-pulse"
                    style={{ left: '48%', top: '73.5%' }}
                    title="Samarqand (1925–1930)"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-teal border border-primary-fg"
                    style={{ left: '33.4%', top: '58.2%' }}
                    title="Toʻrtkoʻl (1925–1932)"
                  />
                </div>
              </Link>
              <div className="pt-2.5 px-1 flex items-center justify-between text-[11px] font-mono text-muted">
                <span>
                  {isKaa ? 'Asıl arxiv kartası · 1924–1925' : 'Asl arxiv xaritasi · 1924–1925'}
                </span>
                <Link
                  href="/xarita"
                  className="text-primary font-semibold hover:text-teal inline-flex items-center gap-1"
                >
                  <span>{isKaa ? 'Ashıw' : 'Ochish'}</span>
                  <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Rotating Archival Seal */}
            <Seal
              size={116}
              top="ARXIV"
              value="1924"
              bottom={isKaa ? 'TARIYXIY\nMUHR' : 'TARIXIY\nMUHR'}
              className="hidden sm:grid absolute -right-3 -top-6 z-10 shadow-md"
            />

            {/* Floating Offset Card */}
            <div className="sm:absolute sm:left-0 sm:bottom-0 w-full sm:w-80 mt-4 sm:mt-0 bg-card/95 backdrop-blur-sm border border-line border-t-2 border-t-gold shadow-offset p-5 space-y-2 z-10">
              <div className="flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.12em] text-teal font-semibold">
                <span>{siteConfig.todayCardLabel}</span>
                <span>{siteConfig.todayCardDate}</span>
              </div>
              <p className="font-serif font-medium text-lg leading-snug text-fg">
                {siteConfig.todayCardText}
              </p>
              <Link
                href="/xarita"
                className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-primary hover:text-teal"
              >
                <span>{isKaa ? 'Kartada kóriw' : 'Xaritada koʻrish'}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================= SCROLLING MARQUEE STRIP ================= */}
      <HistoricalMarqueeStrip items={MARQUEE_FIGURES} locale={locale} />

      {/* ================= II. ARXIV RAQAMLARI ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t-2 border-t-gold border-l border-line bg-card shadow-offset-sm">
            {archivalMetrics.map((m, idx) => (
              <div
                key={idx}
                className="p-6 border-r border-b border-line space-y-2 hover:bg-surface-2/75 transition-colors group"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                    0{idx + 1} · ARXIV
                  </span>
                  <span
                    aria-hidden="true"
                    className="w-2 h-2 rotate-45 bg-gold/60 group-hover:bg-primary transition-colors"
                  />
                </div>
                <span className="font-display font-bold text-3xl sm:text-4xl text-primary block">
                  {m.num}
                </span>
                <h3 className="font-serif font-semibold text-base text-fg">{m.label}</h3>
                <p className="text-xs text-muted leading-relaxed">{m.note}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ================= II. ARXIV HUJJATLARI VA TAQQOSLASH ================= */}
      <Reveal>
        <ArchivalDossierSection locale={locale} />
      </Reveal>

      {/* ================= III. 3 ASOSIY USTUN ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-line">
            <div className="flex items-center gap-4">
              <span className="archival-numeral font-display text-3xl sm:text-4xl text-primary leading-none shrink-0">
                III
              </span>
              <div>
                <Kicker>{isKaa ? 'Portal bólimleri' : 'Portal boʻlimlari'}</Kicker>
                <h2 className="font-display font-semibold text-3xl sm:text-4xl text-fg mt-1">
                  {isKaa
                    ? 'Tariyxıy izertlew ushın tiykarǵı qurallar'
                    : 'Tarixiy tadqiqot uchun asosiy boʻlimlar'}
                </h2>
              </div>
            </div>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Reveal delay={0}>
            <Tilt className="h-full">
              <Link
                href="/xarita"
                className="h-full p-6 bg-card border border-line hover:border-gold/80 hover:-translate-y-0.5 hover:shadow-offset-sm transition-all group flex flex-col justify-between space-y-5 curl"
              >
                <div className="w-11 h-11 bg-surface-2 border border-line flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-fg transition-colors">
                  <Compass className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-2xl text-fg group-hover:text-primary transition-colors">
                    {isKaa ? 'Asl Arxiv Kartası' : 'Asl Arxiv Xaritasi'}
                  </h3>
                  <p className="text-sm font-serif text-muted mt-2 leading-relaxed">
                    {isKaa
                      ? 'Samarqand, Tórtkúl hám 1924-jılǵı shegaralardı haqıyqıy arxiv kartası ústinde avto-fokus hám lupa menen úyreniw'
                      : 'Samarqand, Toʻrtkoʻl va 1924-yilgi chegaralarni asl arxiv xaritasi ustida avto-fokus va lupa bilan oʻrganish'}
                  </p>
                </div>
                <span className="text-xs font-mono font-semibold text-primary inline-flex items-center gap-1.5 group-hover:translate-x-1 transition-transform">
                  <span>{isKaa ? 'Kartanı ashıw' : 'Xaritani ochish'}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </Link>
            </Tilt>
          </Reveal>

          <Reveal delay={90}>
            <Tilt className="h-full">
              <Link
                href="/xronologiya"
                className="h-full p-6 bg-card border border-line hover:border-gold/80 hover:-translate-y-0.5 hover:shadow-offset-sm transition-all group flex flex-col justify-between space-y-5 curl"
              >
                <div className="w-11 h-11 bg-surface-2 border border-line flex items-center justify-center text-teal group-hover:bg-teal group-hover:text-primary-fg transition-colors">
                  <Clock className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-2xl text-fg group-hover:text-teal transition-colors">
                    {isKaa ? '1924 Xronologiyası' : '1924 Xronologiyasi'}
                  </h3>
                  <p className="text-sm font-serif text-muted mt-2 leading-relaxed">
                    {isKaa
                      ? '1917-jıldan 1936-jılǵa shekemgi qararlar, qurultaylar hám mádeniy ózgerislerdiń anıq xronologiyası'
                      : '1917-yildan 1936-yilgacha boʻlgan qarorlar, qurultoylar va davlatchilik bosqichlarining aniq xronologiyasi'}
                  </p>
                </div>
                <span className="text-xs font-mono font-semibold text-teal inline-flex items-center gap-1.5 group-hover:translate-x-1 transition-transform">
                  <span>{isKaa ? 'Waqıyalar dizbegi' : 'Voqealar ketma-ketligi'}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </Link>
            </Tilt>
          </Reveal>

          <Reveal delay={180}>
            <Tilt className="h-full">
              <Link
                href="/shaxslar"
                className="h-full p-6 bg-card border border-line hover:border-gold/80 hover:-translate-y-0.5 hover:shadow-offset-sm transition-all group flex flex-col justify-between space-y-5 curl"
              >
                <div className="w-11 h-11 bg-surface-2 border border-line flex items-center justify-center text-gold group-hover:bg-gold group-hover:text-primary-fg transition-colors">
                  <User className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-2xl text-fg group-hover:text-primary transition-colors">
                    {isKaa ? 'Tariyxıy Tulǵalar' : 'Tarixiy Shaxslar'}
                  </h3>
                  <p className="text-sm font-serif text-muted mt-2 leading-relaxed">
                    {isKaa
                      ? 'Fayzulla Xojayev, Allayar Dosnazarov, Ábiw Qudabaev, Fitrat hám Qodiriy sıyaqlı 12 tariyxıy tulǵa'
                      : 'Fayzulla Xoʻjayev, Allayar Doʻstnazarov, Abu Qudabayev, Fitrat va Qodiriy kabi 12 ta tarixiy shaxs'}
                  </p>
                </div>
                <span className="text-xs font-mono font-semibold text-primary inline-flex items-center gap-1.5 group-hover:translate-x-1 transition-transform">
                  <span>{isKaa ? 'Tulǵalardı kóriw' : 'Shaxslarni koʻrish'}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </Link>
            </Tilt>
          </Reveal>
        </div>
      </section>

      {/* ================= IV. INTERAKTIV TARIXIY MODULLAR ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-5 border-b border-line gap-4">
            <div className="flex items-center gap-4">
              <span className="archival-numeral font-display text-3xl sm:text-4xl text-primary leading-none shrink-0">
                IV
              </span>
              <div>
                <Kicker>{isKaa ? '1920–1940 Ilimiy Derekler' : '1920–1940 Ilmiy Manbalar'}</Kicker>
                <h2 className="font-display font-semibold text-3xl sm:text-4xl text-fg mt-1">
                  {isKaa
                    ? 'Tariyxıy Modullar hám Maqalalar'
                    : 'Tarixiy Modullar va Maqolalar'}
                </h2>
              </div>
            </div>
            <Link
              href="/maqolalar"
              prefetch={true}
              className="text-xs font-mono font-semibold text-primary hover:text-teal border-b border-current pb-0.5 inline-flex items-center gap-1.5 self-start sm:self-auto"
            >
              <span>{isKaa ? 'Interaktiv oraydı ashıw' : 'Interaktiv markazni ochish'}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        {posts.length === 0 ? (
          <div className="py-12 text-center text-sm text-muted bg-card border border-line">
            <BookOpen className="w-8 h-8 text-muted mx-auto mb-2 opacity-60" />
            <p>{t('noPosts')}</p>
          </div>
        ) : (
          <div
            className={`grid grid-cols-1 gap-6 ${
              posts.length === 4 ? 'md:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-12'
            }`}
          >
            {posts.map((post, index) => {
              const coverUrl = post.coverImageUrl || '/placeholder.jpg'
              const postStars = (post.stars as number) || 0
              const formattedDate = formatNumericDate(post.publishedAt)
              const cleanDesc = sanitizeExcerpt(post.excerpt || post.content, 155)
              const colSpanCls =
                posts.length === 4 ? '' : getAdaptiveSpan(index, posts.length, 3)

              return (
                <article
                  key={post.id}
                  className={`${colSpanCls} scroll-reveal flex flex-col bg-card border transition-all hover:-translate-y-0.5 hover:shadow-offset-sm overflow-hidden group relative curl ${
                    index === 0 && postStars > 0
                      ? 'border-line ring-1 ring-primary/30'
                      : 'border-border hover:border-line'
                  }`}
                >
                  {postStars > 0 && (
                    <div className="absolute top-3 left-3 z-10">
                      <span className="px-2.5 py-1 bg-card/95 border border-line text-primary text-[11px] font-mono font-bold flex items-center gap-1 shadow-xs">
                        <Star className="w-3 h-3 fill-gold text-gold" aria-hidden="true" />#
                        {index + 1}
                      </span>
                    </div>
                  )}

                  <Link
                    href={`/maqolalar/${post.slug}`}
                    prefetch={true}
                    className="relative h-48 w-full overflow-hidden bg-surface-2 block border-b border-border cursor-pointer"
                  >
                    <SmartImage
                      src={coverUrl}
                      alt={post.title || 'HISINF'}
                      fill
                      unoptimized
                      className="object-cover sepia-[.18] archival-plate-img group-hover:scale-105 group-hover:sepia-0 transition-all duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  </Link>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-mono text-muted mb-2">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                          <span>
                            {formattedDate || (isKaa ? 'Jańa' : 'Yangi')}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Eye className="w-3 h-3 text-teal" aria-hidden="true" />
                          <span>{post.views || 0}</span>
                        </div>
                      </div>

                      <Link
                        href={`/maqolalar/${post.slug}`}
                        prefetch={true}
                        className="block cursor-pointer"
                      >
                        <h3 className="font-serif font-semibold text-xl text-fg group-hover:text-primary transition-colors line-clamp-2 leading-snug">
                          {post.title || (isKaa ? 'Atamasız maqala' : 'Nomsiz maqola')}
                        </h3>
                      </Link>

                      <p className="mt-2 text-xs text-muted line-clamp-3 leading-relaxed">
                        {cleanDesc}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-border flex items-center justify-between gap-2">
                      <StarRating
                        postId={post.id}
                        initialStars={post.stars as number}
                        initialCount={post.ratingsCount as number}
                        initialAverage={post.ratingAverage as number}
                        size="sm"
                        locale={locale}
                      />

                      <Link
                        href={`/maqolalar/${post.slug}`}
                        prefetch={true}
                        className="text-xs font-mono font-semibold text-primary hover:text-teal flex items-center gap-1 group-hover:translate-x-0.5 transition-all"
                      >
                        <span>{tPost('readMore')}</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      {/* ================= V. TARIXIY DAVRLAR ================= */}
      {periods.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <Reveal>
            <div className="flex items-center gap-4 pb-4 border-b border-line">
              <span className="archival-numeral font-display text-3xl sm:text-4xl text-primary leading-none shrink-0">
                V
              </span>
              <div>
                <Kicker>{isKaa ? 'Dáwirler' : 'Davrlar'}</Kicker>
                <h2 className="font-display font-semibold text-3xl sm:text-4xl text-fg mt-1">
                  {t('periodsTitle')}
                </h2>
              </div>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 border-t border-l border-line">
            {periods.map((period, idx) => {
              const dotColors = ['var(--p-brick)', 'var(--p-teal)', 'var(--p-ochre)', 'var(--p-olive)']
              const dotColor = dotColors[idx % dotColors.length]
              const spanClass = getAdaptiveSpan(idx, periods.length, 4)
              return (
                <Link
                  key={period.id}
                  href="/xronologiya"
                  className={`${spanClass} p-6 border-r border-b border-line bg-card/65 hover:bg-surface-2/85 transition-colors flex flex-col justify-between min-h-[190px] group`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-muted">0{idx + 1}</span>
                    <span
                      aria-hidden="true"
                      className="w-3 h-3 rotate-45"
                      style={{ backgroundColor: dotColor }}
                    />
                  </div>
                  <h3 className="font-serif font-semibold text-xl text-fg group-hover:text-primary transition-colors mt-4">
                    {period.title}
                  </h3>
                  {period.description && (
                    <p className="mt-2 text-xs text-muted line-clamp-2 leading-relaxed">
                      {period.description}
                    </p>
                  )}
                  <span
                    className="mt-4 font-mono text-xs font-semibold block"
                    style={{ color: dotColor }}
                  >
                    {period.yearsLabel ||
                      (period.startYear
                        ? `${period.startYear} — ${period.endYear || (isKaa ? 'házir' : 'hozir')}`
                        : '1924')}
                  </span>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      {/* ================= VI. FIKR-MULOHAZALAR ================= */}
      {homePostId && (
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 space-y-6">
          <DiamondDivider className="text-border" />
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full gold-badge text-xs font-mono font-medium">
              <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('homeCommentsTitle')}</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-display font-semibold text-fg">
              {t('homeCommentsTitle')}
            </h2>
            <p className="text-sm font-serif text-muted max-w-xl mx-auto">
              {t('homeCommentsSubtitle')}
            </p>
          </div>

          <PostComments postId={homePostId} initialComments={homeComments} />
        </section>
      )}
    </div>
  )
}
