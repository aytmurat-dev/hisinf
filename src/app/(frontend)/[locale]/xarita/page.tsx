import React from 'react'
import { setRequestLocale } from 'next-intl/server'
import { HistoricalMap } from '@/components/map/HistoricalMap'
import { Compass, ArrowRight } from 'lucide-react'
import { Link } from '@/i18n/navigation'

export const revalidate = 3600

export default async function MapPage({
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
      <div className="border-b border-line/30 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full gold-badge text-[11px] font-mono font-semibold uppercase tracking-[0.14em] mb-2">
            <Compass className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {isKaa
                ? '1924-jılǵı Milliy-aymaqlıq shegaralanıw'
                : '1924-yilgi Milliy-hududiy chegaralanish'}
            </span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-display font-semibold text-fg tracking-tight">
            {isKaa ? 'Interaktiv Tariyxıy Arxiv Kartası' : 'Interaktiv Tarixiy Arxiv Xaritasi'}
          </h1>
          <p className="mt-2 text-sm sm:text-base font-serif text-muted max-w-2xl leading-relaxed">
            {isKaa
              ? 'Túrkstan, Buxara hám Xorezm respublikalarınan jańa Ózbekstan SSR hám Qaraqalpaqstan Avtonomiyalı Wálayatınıń dúziliwi, birinshi paytaxtlar Samarqand hám Tórtkúl qalaları asl arxiv kartasında.'
              : 'Turkiston, Buxoro va Xorazm respublikalaridan yangi Oʻzbekiston SSR va Qoraqalpogʻiston Muxtor Viloyatining tashkil topishi, dastlabki poytaxtlar Samarqand va Toʻrtkoʻl shaharlari asl arxiv xaritasida.'}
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
            href="/shaxslar"
            className="px-4 py-2 rounded-full bg-card border border-line hover:bg-surface-2 text-xs font-mono font-semibold text-fg transition-colors flex items-center gap-1.5"
          >
            <span>{isKaa ? 'Tariyxıy Tulǵalar' : 'Tarixiy Shaxslar'}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Interactive Map Component */}
      <HistoricalMap locale={locale} />

      {/* Cartographic Symbols & Delimitation Key Guide */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
        <div className="p-4 bg-card border border-line shadow-offset-sm space-y-2">
          <div className="flex items-center gap-2.5 text-xs font-mono font-bold uppercase tracking-wider text-primary">
            <span className="inline-flex items-center">
              <span className="w-7 h-0.5 bg-primary inline-block" />
              <span
                aria-hidden="true"
                className="w-0 h-0 border-y-4 border-y-transparent border-l-6 border-l-primary inline-block"
              />
            </span>
            <span>{isKaa ? 'Júris hám bóliniw baǵdarı' : 'Yurish va ajralish yoʻnalishi'}</span>
          </div>
          <p className="text-xs font-serif text-muted leading-relaxed">
            {isKaa
              ? '1919–1920-jıllardaǵı Orenburg–Tashkent júrisleri hám 1924–1925-jıllarda jańa respublikalardıń dúziliw baǵdarların interaktiv túrde kórsetedi.'
              : '1919–1920-yillardagi Orenburg–Toshkent yurishlari hamda 1924–1925-yillarda hududlarning yangi respublikalarga ajratilishini koʻrsatadi.'}
          </p>
        </div>

        <div className="p-4 bg-card border border-line shadow-offset-sm space-y-2">
          <div className="flex items-center gap-2.5 text-xs font-mono font-bold uppercase tracking-wider text-fg">
            <span className="relative flex h-3.5 w-3.5 items-center justify-center">
              <span className="animate-hf-ping absolute inline-flex h-full w-full rounded-full bg-primary/50" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
            </span>
            <span>{isKaa ? 'Tiykarǵı nıshan hám paytaxt' : 'Nishon nuqtasi va poytaxt'}</span>
          </div>
          <p className="text-xs font-serif text-muted leading-relaxed">
            {isKaa
              ? 'Strelka jetip barǵan oraylıq qalalar (Tashkent, Xiywa, Buxara, Samarqand, Tórtkúl, Ashxabad) hám tastıyıqlanǵan aymaq shegaraları.'
              : 'Yoʻnalish yetib borgan siyosiy markazlar (Toshkent, Xiva, Buxoro, Samarqand, Toʻrtkoʻl, Ashxobod) va ajratilgan respublika hududi.'}
          </p>
        </div>

        <div className="p-4 bg-card border border-line shadow-offset-sm space-y-2">
          <div className="flex items-center gap-2.5 text-xs font-mono font-bold uppercase tracking-wider text-teal">
            <span className="border-b-2 border-dotted border-primary w-7 inline-block" />
            <span>{isKaa ? '1924-jılǵa shekemgi shegara' : '1924-yilgacha eski chegara'}</span>
          </div>
          <p className="text-xs font-serif text-muted leading-relaxed">
            {isKaa
              ? 'Asıl arxiv kartasındaǵı «Границы до размежевания» noqatlı sızıǵı Túrkstan, Buxara hám Xorezm ortasındaǵı burınǵı shegaralardı bildiredi.'
              : 'Asl arxiv xaritasidagi «Границы до размежевания» nuqtali chizigʻi chegaralanishgacha boʻlgan tarixiy hududiy boʻlinishni aks ettiradi.'}
          </p>
        </div>
      </section>
    </div>
  )
}
