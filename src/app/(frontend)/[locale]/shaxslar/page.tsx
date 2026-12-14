import React from 'react'
import { setRequestLocale } from 'next-intl/server'
import { PersonsGallery } from '@/components/persons/PersonsGallery'
import { ArrowRight } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { Kicker } from '@/components/primitives/Kicker'

export const revalidate = 3600

export default async function PersonsPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)

  const isKaa = locale === 'kaa'

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fade-in">
      {/* Header Info */}
      <div className="border-b border-line pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <Kicker>{isKaa ? '1924-jıl qaharmanları' : '1924-yil qahramonlari'}</Kicker>
          <h1 className="text-3xl sm:text-5xl font-display font-semibold text-fg">
            {isKaa ? 'Tariyxıy Tulǵalar' : 'Tarixiy Shaxslar'}
          </h1>
          <p className="text-sm sm:text-base font-serif text-muted max-w-2xl leading-relaxed">
            {isKaa
              ? '1924-jılǵı Milliy-aymaqlıq shegaralanıw, Ózbekstan SSR hám Qaraqalpaqstan Avtonomiyalı Wálayatınıń dúziliwine úlken úles qosqan mámleketlik hám jámiyetlik ǵayratkerler.'
              : '1924-yilgi Milliy-hududiy chegaralanish, Oʻzbekiston SSR va Qoraqalpogʻiston Muxtor Viloyatining tashkil topishida fidoyilik koʻrsatgan davlat va jamoat arboblari.'}
          </p>
        </div>

        {/* Quick Links */}
        <div className="flex items-center gap-3">
          <Link
            href="/xronologiya"
            className="px-4 py-2 rounded-full bg-card border border-line hover:bg-surface-2 text-xs font-mono font-semibold text-fg transition-colors flex items-center gap-1.5"
          >
            <span>{isKaa ? '1924 Xronologiyası' : '1924 Xronologiyasi'}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
          <Link
            href="/xarita"
            className="px-4 py-2 rounded-full bg-primary text-primary-fg border border-line hover:bg-teal text-xs font-mono font-semibold transition-colors flex items-center gap-1.5"
          >
            <span>{isKaa ? 'Arxiv Kartası' : 'Arxiv Xaritasi'}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Persons Gallery Component */}
      <PersonsGallery locale={locale} />
    </div>
  )
}
