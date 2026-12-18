'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import { Link } from '@/i18n/navigation'
import {
  Presentation,
  Play,
  Pause,
  ArrowLeft,
  ArrowRight,
  X,
  Compass,
  Calendar,
  MapPin,
  Sparkles,
} from 'lucide-react'
import { DiamondDivider } from '@/components/primitives/DiamondDivider'

interface SlideData {
  numeral: string
  kickerUz: string
  kickerKaa: string
  titleUz: string
  titleKaa: string
  bodyUz: string
  bodyKaa: string
  factUz: string
  factKaa: string
  metrics?: Array<{ value: string; labelUz: string; labelKaa: string }>
  showMapPreview?: boolean
  ctaHref?: string
  ctaLabelUz?: string
  ctaLabelKaa?: string
}

const PRESENTATION_SLIDES: SlideData[] = [
  {
    numeral: 'I',
    kickerUz: '1917 — 1924 · Tarixiy zamin',
    kickerKaa: '1917 — 1924 · Tariyxıy negiz',
    titleUz: 'Uch tarixiy davlatdan yagona milliy chegaralarga',
    titleKaa: 'Úsh tariyxıy mámleketten milliy shegaralarǵa',
    bodyUz:
      'XX asr boshlarida Oʻrta Osiyo aholisi uch maʼmuriy tuzilma — Turkiston ASSR, Buxoro Xalq Sovet Respublikasi (BXSR) va Xorazm Xalq Sovet Respublikasi (XXSR) hududlarida boʻlinib yashardi. 1924-yilga kelib milliy-hududiy chegaralanish masalasi kun tartibiga chiqdi.',
    bodyKaa:
      'XX ásir baslarında Orta Aziya xalqı Túrkstan ASSR, Buxara XSR hám Xorezm XSR aymaqlarında bólinip jasaǵan. 1924-jılǵa kelip milliy-aymaqlıq shegaralanıw máselesi kún tártibine shıqtı.',
    factUz: '1924-yil 12-iyunda RKP(b) MK Siyosiy byurosi chegaralanish qarorini qabul qildi.',
    factKaa: '1924-jıl 12-iyunda milliy-aymaqlıq shegaralanıw haqqında rásmiy qarar qabıllandı.',
    metrics: [
      { value: '3 ta', labelUz: 'Sobiq respublika', labelKaa: 'Burınǵı respublika' },
      { value: '1924', labelUz: 'Chegaralanish yili', labelKaa: 'Shegaralanıw jılı' },
      { value: '6 ta', labelUz: 'Yangi milliy birlik', labelKaa: 'Jańa milliy birlik' },
    ],
  },
  {
    numeral: 'II',
    kickerUz: '1924-yil 16-sentabr — 27-oktabr',
    kickerKaa: '1924-jıl 16-sentyabr — 27-oktyabr',
    titleUz: 'Oʻzbekiston SSRning tashkil topishi va Samarqand poytaxtligi',
    titleKaa: 'Ózbekstan SSRnıń dúziliwi hám Samarqand paytaxtlıǵı',
    bodyUz:
      '1924-yil 16-sentabrda Toshkentda Turkiston ASSR MIQ, 20-sentabrda Buxoro va 29-oktabrda Xorazm qurultoylari chegaralanishga rozilik berdi. 1924-yil 27-oktabrda SSSR MIQ II sessiyasi Oʻzbekiston SSR tuzilishini qonuniylashtirdi. 1925–1930-yillarda Samarqand ilk poytaxt boʻldi.',
    bodyKaa:
      '1924-jıl 16-sentyabrde Túrkstan OAK, 20-sentyabrde Buxara qurultayı qarar qabıl etti. 27-oktyabrde Ózbekstan SSR rásmiy dúzildi. 1925–1930-jıllarda Samarqand birinshi paytaxt boldı.',
    factUz: '1924-yil 18-noyabrda Fayzulla Xoʻjayev raisligida OʻzSSR Revkomi tuzildi; 1925-yil 13-fevralda Buxoroda I Qurultoy Deklaratsiyasi qabul qilindi.',
    factKaa: 'Fayzulla Xojayev Revkom baslıǵı, Yoldosh Oxunbobayev bolsa OAK baslıǵı etip saylandı.',
    metrics: [
      { value: '27.X.1924', labelUz: 'Tashkil topgan sana', labelKaa: 'Dúzilgen sáne' },
      { value: '4,45 mln', labelUz: 'Aholi (1926)', labelKaa: 'Xalıq sanı (1926)' },
      { value: '48,7%', labelUz: 'Oʻrta Osiyo ulushi', labelKaa: 'Orta Aziya úlesi' },
    ],
  },
  {
    numeral: 'III',
    kickerUz: '1925-yil 12–19-fevral / 11-may · Toʻrtkoʻl',
    kickerKaa: '1925-jıl 12–19-fevral / 11-may · Tórtkúl',
    titleUz: 'Qoraqalpogʻiston Muxtor Viloyati va milliy birlik',
    titleKaa: 'Qaraqalpaqstan Avtonomiyalı Wálayatı hám milliy birlik',
    bodyUz:
      'Amudaryo boʻlimi hamda Xorazmning Qoʻngʻirot va Xoʻjayli tumanlari birlashtirilib, Toʻrtkoʻl, Chimboy, Xoʻjayli va Qoʻngʻirot okruglaridan iborat Qoraqalpogʻiston Muxtor Viloyati tuzildi. 1925-yil fevralda Toʻrtkoʻlda I Taʼsis syezdi boʻlib oʻtdi.',
    bodyKaa:
      'Ámiwdárya bólimi hám Xorezmniń Qońırat, Xojeli rayonları birlestirilip, Tórtkúl, Shımbay, Xojeli hám Qońırat okruglarinen ibarat Qaraqalpaqstan AW dúzildi.',
    factUz: 'Allayar Doʻstnazarov va Abu Qudabayev tashabbusi bilan Toʻrtkoʻl birinchi poytaxt (1925–1932) boʻldi; 1932-yilda ASSRga aylandi, 1936-yilda OʻzSSR tarkibiga kirdi.',
    factKaa: 'Allayar Dosnazarov hám Ábiw Qudabaev basshılıǵında Tórtkúl birinshi paytaxt boldı; 1936-jılda ÓzSSR quramına kirdi.',
    metrics: [
      { value: '11.V.1925', labelUz: 'Tasdiqlangan sana', labelKaa: 'Tastıyıqlanǵan sáne' },
      { value: '304,5 ming', labelUz: 'Aholi (1926)', labelKaa: 'Xalıq sanı (1926)' },
      { value: '4 okrug', labelUz: 'Maʼmuriy tarkib', labelKaa: 'Maʼmuriy quram' },
    ],
  },
  {
    numeral: 'IV',
    kickerUz: 'Asl arxiv hujjati · 1924–1925',
    kickerKaa: 'Asıl arxiv hújjeti · 1924–1925',
    titleUz: '1924–1925-yillar siyosiy xaritasi tahlili',
    titleKaa: '1924–1925-jıllar siyasiy kartası talqılawı',
    bodyUz:
      'Asl arxiv xaritasida chegaralanishdan oldingi nuqtali chegaralar ("Границы до размежевания") va yangi tashkil topgan 6 ta birlik: Oʻzbekiston SSR, Turkmaniston SSR, Tojikiston ASSR, Qoraqalpogʻiston MV, Qora-Qirgʻiz MV hamda Qozogʻiston ASSR aniq aks ettirilgan.',
    bodyKaa:
      'Asıl arxiv kartasında shegaralanıwǵa shekemgi noqatlı shegaralar hám jańa dúzilgen 6 birlik anıq kórsetilgen.',
    factUz: 'Xaritada Samarqand va Ashxobod qoʻsh halqa — ittifoqdosh respublikalar poytaxtlari sifatida belgilangan.',
    factKaa: 'Kartada Samarqand hám Ashxabad qos sheńber — awqamlas respublikalar paytaxtı sıpatında belgilengen.',
    showMapPreview: true,
    ctaHref: '/xarita',
    ctaLabelUz: 'Interaktiv xaritani ochish',
    ctaLabelKaa: 'Interaktiv kartanı ashıw',
  },
  {
    numeral: 'V',
    kickerUz: '1925 — 1938 · Maʼrifat va Xotira',
    kickerKaa: '1925 — 1938 · Aǵartıwshılıq hám Estelik',
    titleUz: 'Jadidlar merosi, yozuv islohotlari va 1937–1938 fojiasi',
    titleKaa: 'Jadidler miyrası, jazıw reformaları hám 1937–1938 qataǵanlıǵı',
    bodyUz:
      '1920-yillarda milliy matbuot, adabiyot va ilm-fan yuksaldi, biroq 1929-yilda arab alifbosi lotinga, 1940-yilda kirillga almashtirildi. 1937–1938-yillardagi "Katta qatagʻon"da Fayzulla Xoʻjayev, Allayar Doʻstnazarov, Fitrat, Qodiriy, Choʻlpon va yuzlab ziyolilar qurbon boʻldi.',
    bodyKaa:
      '1929-jılda arab jazıwı latınǵa, 1940-jılda kirillge almastırıldı. 1937–1938-jıllar qataǵanlıǵında Fayzulla Xojayev, Allayar Dosnazarov, Fitrat, Qodiriy hám Sholpan qurban boldı.',
    factUz: 'Bugungi mustaqil Oʻzbekiston va Qoraqalpogʻiston oʻsha fidoyi ajdodlar orzu qilgan milliy davlatchilikning davomidir.',
    factKaa: 'Búgingi ǵárezsiz Ózbekstan hám Qaraqalpaqstan sol pidáker babalarımız árman etken mámleketshiliktiń dawamı.',
    ctaHref: '/shaxslar',
    ctaLabelUz: 'Tarixiy shaxslar galereyasi',
    ctaLabelKaa: 'Tariyxıy tulǵalar galereyası',
  },
]

export function PresentationDeckTrigger({
  locale,
  label,
}: {
  locale: string
  label: string
}) {
  const isKaa = locale === 'kaa'
  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState(0)
  const [autoPlay, setAutoPlay] = useState(false)

  const slide = useMemo(() => PRESENTATION_SLIDES[index] || PRESENTATION_SLIDES[0], [index])

  useEffect(() => {
    if (!open || !autoPlay) return
    const id = setInterval(() => {
      setIndex((curr) => (curr >= PRESENTATION_SLIDES.length - 1 ? 0 : curr + 1))
    }, 6500)
    return () => clearInterval(id)
  }, [open, autoPlay])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        setAutoPlay(false)
        setIndex((i) => Math.min(PRESENTATION_SLIDES.length - 1, i + 1))
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        setAutoPlay(false)
        setIndex((i) => Math.max(0, i - 1))
      }
      if (e.key === ' ') {
        e.preventDefault()
        setAutoPlay((p) => !p)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setIndex(0)
          setOpen(true)
        }}
        className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-fg border border-line font-semibold text-sm shadow-btn hover:bg-teal hover:-translate-y-0.5 transition-all cursor-pointer"
      >
        <Presentation className="w-4 h-4" aria-hidden="true" />
        <span>{label}</span>
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={isKaa ? 'Tariyxıy taqdimat' : 'Tarixiy taqdimot'}
            className="fixed inset-0 z-[100] bg-bg bg-paper flex flex-col justify-between p-4 sm:p-8 overflow-y-auto animate-fade-in"
          >
            {/* Top Bar */}
            <div className="max-w-6xl w-full mx-auto flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 bg-primary text-primary-fg font-mono text-xs font-semibold">
                  {slide.numeral} · {index + 1}/{PRESENTATION_SLIDES.length}
                </span>
                <span className="font-mono text-xs uppercase tracking-[0.14em] text-muted hidden sm:inline">
                  {isKaa ? slide.kickerKaa : slide.kickerUz}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAutoPlay((p) => !p)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 border border-line text-xs font-mono cursor-pointer transition-colors ${
                    autoPlay
                      ? 'bg-primary text-primary-fg'
                      : 'bg-card text-fg hover:bg-surface-2'
                  }`}
                >
                  {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>
                    {autoPlay
                      ? isKaa
                        ? 'Toqtatıw'
                        : 'Pauza'
                      : isKaa
                      ? 'Avto ijro'
                      : 'Avto ijro'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAutoPlay(false)
                    setOpen(false)
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-line bg-card text-fg hover:bg-primary hover:text-primary-fg text-xs font-mono cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" />
                  <span>{isKaa ? 'Jabıw' : 'Yopish'}</span>
                </button>
              </div>
            </div>

            {/* Slide Canvas */}
            <div
              key={slide.numeral}
              className="max-w-6xl w-full mx-auto my-auto py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center animate-fade-in"
            >
              <div
                className={
                  slide.showMapPreview
                    ? 'lg:col-span-6 space-y-5'
                    : 'lg:col-span-12 max-w-4xl mx-auto space-y-5'
                }
              >
                <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-primary">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isKaa ? slide.kickerKaa : slide.kickerUz}</span>
                </span>

                <h2 className="font-display font-semibold text-3xl sm:text-5xl text-fg leading-[1.08]">
                  {isKaa ? slide.titleKaa : slide.titleUz}
                </h2>

                <DiamondDivider className="text-border" />

                <p className="font-serif text-lg sm:text-xl text-fg/90 leading-relaxed">
                  {isKaa ? slide.bodyKaa : slide.bodyUz}
                </p>

                <div className="p-4 bg-surface-2 border-l-4 border-primary font-serif italic text-sm sm:text-base text-fg">
                  {isKaa ? slide.factKaa : slide.factUz}
                </div>

                {slide.metrics && (
                  <div className="grid grid-cols-3 gap-3 pt-2">
                    {slide.metrics.map((m, mIdx) => (
                      <div key={mIdx} className="p-4 bg-card border border-line">
                        <span className="font-display font-bold text-2xl sm:text-3xl text-primary block">
                          {m.value}
                        </span>
                        <span className="font-mono text-[11px] text-muted uppercase tracking-wider">
                          {isKaa ? m.labelKaa : m.labelUz}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {slide.ctaHref && (
                  <div className="pt-2">
                    <Link
                      href={slide.ctaHref}
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-primary-fg border border-line text-xs font-mono font-semibold hover:bg-teal transition-colors"
                    >
                      <Compass className="w-4 h-4" aria-hidden="true" />
                      <span>{isKaa ? slide.ctaLabelKaa : slide.ctaLabelUz}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                )}
              </div>

              {slide.showMapPreview && (
                <div className="lg:col-span-6">
                  <div className="p-3 bg-card border border-line shadow-offset">
                    <div className="relative overflow-hidden border border-line">
                      <Image
                        src="/images/delimitation-1924-original.png"
                        alt="1924–1925 Arxiv xaritasi"
                        width={700}
                        height={407}
                        unoptimized
                        className="w-full h-auto block archival-plate-img"
                      />
                      <svg
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        className="pointer-events-none absolute inset-0 w-full h-full"
                        aria-hidden="true"
                      >
                        <defs>
                          <marker
                            id="deck-arrow"
                            viewBox="0 0 10 10"
                            refX="7"
                            refY="5"
                            markerWidth="4.5"
                            markerHeight="4.5"
                            markerUnits="strokeWidth"
                            orient="auto"
                          >
                            <path
                              d="M 0 1 L 9 5 L 0 9 z"
                              fill="#8c2f1b"
                              stroke="#fff7ea"
                              strokeWidth="0.9"
                            />
                          </marker>
                        </defs>
                        <path
                          d="M 30 12 Q 48 34 55.6 60"
                          fill="none"
                          stroke="#8c2f1b"
                          strokeWidth="2.2"
                          strokeDasharray="3 2"
                          markerEnd="url(#deck-arrow)"
                          vectorEffect="non-scaling-stroke"
                        />
                        <path
                          d="M 55.6 60 Q 49 69 48 73.5"
                          fill="none"
                          stroke="#8c2f1b"
                          strokeWidth="2"
                          markerEnd="url(#deck-arrow)"
                          vectorEffect="non-scaling-stroke"
                        />
                        <path
                          d="M 43 50 Q 37 51 33.4 58.2"
                          fill="none"
                          stroke="#8c2f1b"
                          strokeWidth="2"
                          markerEnd="url(#deck-arrow)"
                          vectorEffect="non-scaling-stroke"
                        />
                        <ellipse
                          cx="48"
                          cy="73.5"
                          rx="2.3"
                          ry={2.3 * 1.72}
                          fill="#8c2f1b"
                          fillOpacity="0.22"
                          stroke="#8c2f1b"
                          strokeWidth="1.4"
                          vectorEffect="non-scaling-stroke"
                          className="animate-hm-ring"
                        />
                      </svg>
                    </div>
                    <div className="pt-2.5 flex items-center justify-between text-[11px] font-mono text-muted">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-primary" />
                        Samarqand · Toʻrtkoʻl · Toshkent
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-gold" />
                        1924–1925
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Controls */}
            <div className="max-w-6xl w-full mx-auto flex items-center justify-between gap-4 border-t border-line pt-4">
              <button
                type="button"
                onClick={() => {
                  setAutoPlay(false)
                  setIndex((i) => Math.max(0, i - 1))
                }}
                disabled={index === 0}
                className="inline-flex items-center gap-2 px-4 py-2 border border-line bg-card text-fg text-xs font-mono disabled:opacity-40 cursor-pointer hover:bg-surface-2"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{isKaa ? 'Aldınǵı' : 'Oldingi'}</span>
              </button>

              <div className="flex items-center gap-2">
                {PRESENTATION_SLIDES.map((s, idx) => (
                  <button
                    key={s.numeral}
                    type="button"
                    aria-label={`Slayd ${idx + 1}`}
                    onClick={() => {
                      setAutoPlay(false)
                      setIndex(idx)
                    }}
                    className={`h-2.5 transition-all cursor-pointer ${
                      idx === index ? 'w-10 bg-primary' : 'w-2.5 bg-border hover:bg-gold'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setAutoPlay(false)
                  setIndex((i) => Math.min(PRESENTATION_SLIDES.length - 1, i + 1))
                }}
                disabled={index === PRESENTATION_SLIDES.length - 1}
                className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-fg border border-line text-xs font-mono disabled:opacity-40 cursor-pointer hover:bg-teal"
              >
                <span>{isKaa ? 'Keyingi' : 'Keyingi'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}
