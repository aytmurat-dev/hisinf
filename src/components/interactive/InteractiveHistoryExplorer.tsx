'use client'

import React, { useState, useMemo, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { Link } from '@/i18n/navigation'
import {
  BookOpen,
  Clock,
  BarChart3,
  Users,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Volume2,
  VolumeX,
  Search,
  ExternalLink,
  ChevronRight,
  Quote,
  MapPin,
  Layers,
  Presentation,
  X,
} from 'lucide-react'
import { SmartImage } from '@/components/SmartImage'
import { DiamondDivider } from '@/components/primitives/DiamondDivider'
import type { InteractiveChapter } from '@/data/interactive-history-data'

interface InteractiveHistoryExplorerProps {
  chapters: InteractiveChapter[]
  locale: string
  initialChapterIndex?: number
}

type ExplorerMode = 'reading' | 'timeline' | 'stats' | 'persons'

export function InteractiveHistoryExplorer({
  chapters,
  locale,
  initialChapterIndex = 0,
}: InteractiveHistoryExplorerProps) {
  const isKaa = locale === 'kaa'
  const [selectedChapterIndex, setSelectedChapterIndex] = useState(initialChapterIndex)
  const [activeMode, setActiveMode] = useState<ExplorerMode>('reading')
  const [searchQuery, setSearchQuery] = useState('')
  const [isPlayingAudio, setIsPlayingAudio] = useState(false)
  const [expandedSection, setExpandedSection] = useState<number | null>(0)
  const [presentationOpen, setPresentationOpen] = useState(false)
  const [slideIndex, setSlideIndex] = useState(0)

  const activeChapter = chapters[selectedChapterIndex] || chapters[0]

  // Stop speech synthesis on chapter change or unmount
  const stopAudio = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
    setIsPlayingAudio(false)
  }, [])

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  const toggleAudioSummary = () => {
    if (isPlayingAudio) {
      stopAudio()
      return
    }
    setIsPlayingAudio(true)
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel()
        const utterance = new SpeechSynthesisUtterance(`${activeChapter.title}. ${activeChapter.summary}`)
        utterance.lang = 'uz-UZ'
        utterance.rate = 0.96
        utterance.onend = () => setIsPlayingAudio(false)
        utterance.onerror = () => setIsPlayingAudio(false)
        window.speechSynthesis.speak(utterance)
      } catch {
        // Fallback if speech synthesis throws
      }
    }
  }

  // Filtered chapters for search
  const filteredChapters = useMemo(() => {
    if (!searchQuery.trim()) return chapters
    const q = searchQuery.toLowerCase().trim()
    return chapters.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        c.badges.some((b) => b.toLowerCase().includes(q)),
    )
  }, [chapters, searchQuery])

  // Presentation slides derived from activeChapter
  const presentationSlides = useMemo(() => {
    if (!activeChapter) return []
    const slides: Array<{
      kicker: string
      title: string
      body: string
      highlight?: string
      stats?: typeof activeChapter.stats
      quote?: (typeof activeChapter.quotes)[0]
    }> = [
      {
        kicker: `${activeChapter.number}-${isKaa ? 'bólim' : 'mavzu'} · ${activeChapter.period}`,
        title: activeChapter.title,
        body: activeChapter.summary,
        stats: activeChapter.stats.slice(0, 4),
      },
      ...activeChapter.sections.map((sec, idx) => ({
        kicker: `${isKaa ? 'Boʻlim' : 'Qism'} ${idx + 1} / ${activeChapter.sections.length}`,
        title: sec.title,
        body: sec.content,
        highlight: sec.keyNote,
      })),
    ]
    if (activeChapter.quotes.length > 0) {
      slides.push({
        kicker: isKaa ? 'Tariyxıy derek' : 'Tarixiy manba',
        title: isKaa ? 'Arxiv hújjetleri hám shıǵarmalar' : 'Arxiv hujjatlari va iqtiboslar',
        body: activeChapter.quotes[0].text,
        quote: activeChapter.quotes[0],
      })
    }
    return slides
  }, [activeChapter, isKaa])

  useEffect(() => {
    if (!presentationOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPresentationOpen(false)
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault()
        setSlideIndex((i) => Math.min(presentationSlides.length - 1, i + 1))
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        setSlideIndex((i) => Math.max(0, i - 1))
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [presentationOpen, presentationSlides.length])

  if (!activeChapter) return null

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Top Banner & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-card border border-line shadow-offset-sm archival-corners">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full gold-badge text-[11px] font-mono font-semibold uppercase tracking-[0.14em]">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isKaa ? '1920–1940 Tariyxıy Derekler' : '1920–1940 Tarixiy Manbalar'}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-display font-semibold text-fg tracking-tight">
            {isKaa ? 'Interaktiv Tariyxıy Modul' : 'Interaktiv Tarixiy Modul'}
          </h1>
          <p className="text-sm font-serif text-muted max-w-2xl">
            {isKaa
              ? 'Kitap hám arxiv derekleri tiykarındaǵı 5 tiykarǵı tariyxıy bólim, waqıyalar dizbegi, arxiv sanları hám tariyxıy tulǵalar'
              : 'Tarixiy kitob va arxiv manbalari asosidagi 5 ta asosiy boʻlim, xronologiya, arxiv koʻrsatkichlari va tarixiy shaxslar'}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setSlideIndex(0)
              setPresentationOpen(true)
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-primary text-primary-fg border border-line text-xs font-semibold hover:bg-teal transition-colors shadow-btn cursor-pointer"
          >
            <Presentation className="w-4 h-4" aria-hidden="true" />
            <span>{isKaa ? 'Taqdimatdı ashıw' : 'Taqdimot rejimini ochish'}</span>
          </button>

          <div className="relative w-full md:w-64">
            <Search
              className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label={isKaa ? 'Temalardan izlew' : 'Mavzular yoki faktlardan qidirish'}
              placeholder={isKaa ? 'Temalardan izlew...' : 'Mavzu yoki fakt qidirish...'}
              className="w-full pl-9 pr-4 py-2.5 text-xs rounded-full bg-bg border border-border text-fg placeholder:text-muted focus:outline-hidden focus:border-primary transition-colors"
            />
          </div>
        </div>
      </div>

      {/* 5 Chapters Selector Bar */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-muted flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
            <span>{isKaa ? 'Tariyxıy Bólimler (5 Tema)' : 'Tarixiy Boʻlimlar (5 Mavzu)'}</span>
          </span>
          <span className="text-xs font-mono text-primary font-semibold">
            {selectedChapterIndex + 1} / {chapters.length}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {filteredChapters.map((ch, idx) => {
            const isSelected = ch.id === activeChapter.id
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => {
                  stopAudio()
                  const originalIndex = chapters.findIndex((c) => c.id === ch.id)
                  setSelectedChapterIndex(originalIndex >= 0 ? originalIndex : idx)
                  setExpandedSection(0)
                }}
                className={`text-left p-4 border transition-all flex flex-col justify-between space-y-2.5 cursor-pointer group curl ${
                  isSelected
                    ? 'bg-card border-line shadow-offset-sm ring-1 ring-primary/30'
                    : 'bg-card/80 border-border hover:border-line hover:bg-card'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`w-7 h-7 text-xs font-bold font-mono flex items-center justify-center border transition-colors ${
                      isSelected
                        ? 'bg-primary text-primary-fg border-line'
                        : 'bg-surface-2 text-muted border-border group-hover:text-fg'
                    }`}
                  >
                    {ch.number}
                  </span>
                  <span className="text-[10px] font-mono font-medium text-muted">
                    {ch.period.split(' ')[0]}
                  </span>
                </div>

                <h3
                  className={`font-serif font-semibold text-sm line-clamp-2 leading-snug transition-colors ${
                    isSelected ? 'text-primary' : 'text-fg group-hover:text-primary'
                  }`}
                >
                  {ch.title}
                </h3>

                <div className="flex items-center justify-between text-[10px] font-mono text-muted pt-1.5 border-t border-border/70">
                  <span>{ch.readTime}</span>
                  <ChevronRight
                    className={`w-3.5 h-3.5 transition-transform ${
                      isSelected
                        ? 'translate-x-0.5 text-primary'
                        : 'text-muted group-hover:translate-x-0.5'
                    }`}
                    aria-hidden="true"
                  />
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Active Chapter Showcase Card */}
      <div className="bg-card border border-line shadow-offset overflow-hidden">
        {/* Header Hero Area */}
        <div className="relative isolate p-6 sm:p-8 text-primary-fg overflow-hidden min-h-[240px] flex flex-col justify-end border-b border-line bg-[#1d1712]">
          <SmartImage
            src={activeChapter.coverImage}
            alt={activeChapter.title}
            fill
            unoptimized
            className="object-cover z-0 sepia-[.28]"
          />
          <div
            className="absolute inset-0 z-0"
            style={{
              background:
                'linear-gradient(to top, rgba(20,16,12,0.94) 0%, rgba(28,21,15,0.78) 58%, rgba(28,21,15,0.48) 100%)',
            }}
          />

          <div className="max-w-4xl space-y-3 relative z-10">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-0.5 rounded-full bg-primary text-primary-fg border border-primary-fg/30 text-[11px] font-mono font-semibold">
                {isKaa ? `${activeChapter.number}-Bólim` : `${activeChapter.number}-Mavzu`}
              </span>
              <span className="px-3 py-0.5 rounded-full bg-black/50 backdrop-blur-xs text-[#cfa968] border border-white/20 text-[11px] font-mono">
                {activeChapter.period}
              </span>
              {activeChapter.badges.map((badge, bIdx) => (
                <span
                  key={bIdx}
                  className="px-2.5 py-0.5 rounded-full bg-white/10 backdrop-blur-xs text-[#f4ecdc] text-[11px] font-sans hidden sm:inline-block"
                >
                  {badge}
                </span>
              ))}
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-display font-semibold leading-tight text-[#fff7ea]">
              {activeChapter.title}
            </h2>

            <p className="text-xs sm:text-sm font-serif text-[#e4d8c3] line-clamp-2 leading-relaxed">
              {activeChapter.excerpt}
            </p>
          </div>
        </div>

        {/* Interactive Mode Tabs */}
        <div className="border-b border-border px-4 sm:px-6 bg-surface-2/60 flex flex-wrap items-center justify-between gap-2 py-3">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2" role="tablist">
            {(
              [
                {
                  id: 'reading',
                  icon: BookOpen,
                  label: isKaa ? 'Sabaqlıq & Konspekt' : 'Darslik & Konspekt',
                },
                {
                  id: 'timeline',
                  icon: Clock,
                  label: isKaa ? 'Waqıyalar Dizbegi' : 'Voqealar Lentasi',
                },
                {
                  id: 'stats',
                  icon: BarChart3,
                  label: isKaa ? 'Arxiv Sanları' : 'Arxiv Raqamlari',
                },
                {
                  id: 'persons',
                  icon: Users,
                  label: isKaa ? 'Tariyxıy Tulǵalar' : 'Tarixiy Shaxslar',
                },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon
              const isActive = activeMode === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveMode(tab.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer border ${
                    isActive
                      ? 'bg-primary text-primary-fg border-line font-semibold shadow-xs'
                      : 'bg-card border-border text-fg hover:border-line'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </div>

          <Link
            href={`/maqolalar/${activeChapter.slug}`}
            className="text-xs font-mono text-primary hover:text-teal flex items-center gap-1 font-semibold border-b border-primary/50 pb-0.5"
          >
            <span>{isKaa ? 'Tolıq maqalanı ashıw' : 'Toʻliq maqolani ochish'}</span>
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </Link>
        </div>

        {/* Tab 1: Reading Mode & Expandable Sections */}
        {activeMode === 'reading' && (
          <div className="p-6 sm:p-8 space-y-6 animate-fade-in">
            {/* Audio Summary */}
            <div className="p-4 bg-surface-2/70 border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={toggleAudioSummary}
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-transform active:scale-95 cursor-pointer border border-line ${
                    isPlayingAudio
                      ? 'bg-primary text-primary-fg animate-hf-pulse'
                      : 'bg-card text-fg hover:bg-primary hover:text-primary-fg'
                  }`}
                  aria-label={isKaa ? 'Dawıslı konspekt' : 'Ovozli tarixiy konspekt'}
                >
                  {isPlayingAudio ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>
                <div>
                  <h4 className="text-sm font-serif font-semibold text-fg">
                    {isKaa ? 'Dawıslı tariyxıy konspekt' : 'Ovozli tarixiy konspekt'}
                  </h4>
                  <p className="text-xs text-muted">
                    {isPlayingAudio
                      ? isKaa
                        ? 'Konspekt oqılmaqta (toqtatıw ushın basıń)...'
                        : 'Konspekt eshittirilmoqda (toʻxtatish uchun bosing)...'
                      : isKaa
                      ? 'Bólim mazmunın dawıslı tıńlaw ushın basıń'
                      : 'Boʻlimning qisqacha mazmunini tinglash uchun bosing'}
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-mono px-3 py-1 border border-border bg-card text-muted self-start sm:self-auto">
                {activeChapter.readTime}
              </span>
            </div>

            {/* Overview Box */}
            <div className="p-5 bg-surface-2/50 border-l-4 border-primary space-y-2">
              <h4 className="text-[11px] font-mono uppercase tracking-[0.14em] font-semibold text-primary">
                {isKaa ? 'Bólim mazmunı' : 'Boʻlim mazmuni'}
              </h4>
              <p className="text-base text-fg leading-relaxed font-serif">
                {activeChapter.summary}
              </p>
            </div>

            {/* Expandable Chapter Sections */}
            <div className="space-y-3">
              {activeChapter.sections.map((section, sIdx) => {
                const isExpanded = expandedSection === sIdx
                return (
                  <div
                    key={sIdx}
                    className="border border-border overflow-hidden transition-all bg-card"
                  >
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => setExpandedSection(isExpanded ? null : sIdx)}
                      className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-surface-2/50 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-7 h-7 bg-primary/12 text-primary border border-primary/30 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                          {sIdx + 1}
                        </span>
                        <h4 className="font-serif font-semibold text-base sm:text-lg text-fg">
                          {section.title}
                        </h4>
                      </div>
                      <ChevronRight
                        className={`w-4 h-4 text-muted transition-transform duration-200 shrink-0 ${
                          isExpanded ? 'rotate-90 text-primary' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    {isExpanded && (
                      <div className="p-5 pt-0 border-t border-border/70 space-y-4 animate-fade-in text-sm sm:text-base text-fg leading-relaxed">
                        <p className="pt-4 font-serif whitespace-pre-line">{section.content}</p>
                        {section.keyNote && (
                          <div className="p-4 bg-gold/10 border-l-4 border-gold text-sm text-fg font-serif italic">
                            {section.keyNote}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {/* Archival Quotes Drawer */}
            {activeChapter.quotes.length > 0 && (
              <div className="space-y-4 pt-4">
                <DiamondDivider className="text-border" />
                <h4 className="text-[11px] font-mono uppercase tracking-[0.14em] font-semibold text-primary flex items-center gap-1.5">
                  <Quote className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {isKaa ? 'Tariyxıy derekler hám úzindiler' : 'Tarixiy manbalar va iqtiboslar'}
                  </span>
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeChapter.quotes.map((q, qIdx) => (
                    <blockquote
                      key={qIdx}
                      className="p-5 bg-surface-2/50 border border-border flex flex-col justify-between space-y-3 curl"
                    >
                      <p className="text-sm sm:text-base font-serif italic text-fg leading-relaxed">
                        “{q.text}”
                      </p>
                      <footer className="text-xs text-muted pt-2.5 border-t border-border flex items-center justify-between gap-2">
                        <span className="font-semibold text-fg">{q.author}</span>
                        <span className="font-mono text-[11px]">{q.source}</span>
                      </footer>
                    </blockquote>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Timeline Stepper Mode */}
        {activeMode === 'timeline' && (
          <div className="p-6 sm:p-8 space-y-6 animate-fade-in">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold text-2xl text-fg">
                {isKaa ? 'Waqıyalar xronologiyası' : 'Voqealar xronologiyasi'}
              </h3>
              <span className="text-xs font-mono text-muted">
                {activeChapter.timeline.length} {isKaa ? 'tiykarǵı waqıya' : 'asosiy bosqich'}
              </span>
            </div>

            <div className="relative pl-6 sm:pl-8 border-l-2 border-primary/40 space-y-6 my-4">
              {activeChapter.timeline.map((event, tIdx) => (
                <div key={tIdx} className="relative group">
                  <div className="absolute -left-[31px] sm:-left-[39px] top-2 w-4 h-4 rotate-45 bg-card border-2 border-primary group-hover:bg-primary transition-colors" />

                  <div className="p-5 bg-surface-2/40 border border-border hover:border-line transition-all space-y-2 curl">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-primary-fg bg-primary px-2.5 py-0.5">
                          {event.year}
                        </span>
                        {event.date && (
                          <span className="text-muted font-mono font-medium">{event.date}</span>
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11px] text-teal font-mono">
                        <MapPin className="w-3 h-3" aria-hidden="true" />
                        <span>{event.location}</span>
                      </span>
                    </div>

                    <h4 className="font-serif font-semibold text-lg text-fg">{event.title}</h4>
                    <p className="text-sm font-serif text-muted leading-relaxed">
                      {event.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Archival Stats Mode */}
        {activeMode === 'stats' && (
          <div className="p-6 sm:p-8 space-y-6 animate-fade-in">
            <div>
              <h3 className="font-display font-semibold text-2xl text-fg">
                {isKaa
                  ? 'Arxiv sanları hám tariyxıy kórsetkishler'
                  : 'Arxiv raqamlari va tarixiy koʻrsatkichlar'}
              </h3>
              <p className="text-xs text-muted mt-1">
                {isKaa
                  ? 'Kitapta hám arxiv hújjetlerinde keltirilgen rásmiy statistika'
                  : 'Kitobda va arxiv hujjatlarida keltirilgan rasmiy statistika'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {activeChapter.stats.map((stat, sIdx) => (
                <div
                  key={sIdx}
                  className="p-5 bg-surface-2/50 border border-line hover:shadow-offset-sm transition-all flex flex-col justify-between space-y-3 group"
                >
                  <div className="space-y-1.5">
                    <span className="font-display font-bold text-3xl text-primary block group-hover:translate-x-0.5 transition-transform">
                      {stat.number}
                    </span>
                    <h4 className="font-serif font-semibold text-sm text-fg">{stat.label}</h4>
                  </div>
                  <p className="text-xs text-muted leading-relaxed pt-2.5 border-t border-border">
                    {stat.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 4: Historical Persons Mode */}
        {activeMode === 'persons' && (
          <div className="p-6 sm:p-8 space-y-6 animate-fade-in">
            <div>
              <h3 className="font-display font-semibold text-2xl text-fg">
                {isKaa ? 'Ushı bólimdegi tariyxıy tulǵalar' : 'Ushbu boʻlimdagi tarixiy shaxslar'}
              </h3>
              <p className="text-xs text-muted mt-1">
                {isKaa
                  ? 'Sol dáwirde xalıq mápi ushın gúresken mámleketlik ǵayratkerler hám jadidler'
                  : 'Oʻsha davrda xalq manfaatlari uchun kurashgan davlat arboblari va jadidlar'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {activeChapter.persons.map((person, pIdx) => (
                <div
                  key={pIdx}
                  className="p-5 bg-surface-2/40 border border-border hover:border-line transition-all flex flex-col justify-between space-y-3 curl"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="w-9 h-9 bg-primary text-primary-fg border border-line font-display font-bold flex items-center justify-center text-lg">
                        {person.name.charAt(0)}
                      </span>
                      <span className="text-[11px] font-mono text-teal font-medium">
                        {person.years}
                      </span>
                    </div>

                    <h4 className="font-serif font-semibold text-lg text-fg">{person.name}</h4>
                    <p className="text-xs font-mono text-primary">{person.role}</p>
                  </div>

                  <p className="text-xs font-serif text-muted leading-relaxed pt-2.5 border-t border-border">
                    {person.bio}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Chapter Presentation Modal via Portal */}
      {presentationOpen &&
        presentationSlides.length > 0 &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeChapter.title}
            className="fixed inset-0 z-[100] bg-bg bg-paper flex flex-col justify-between p-4 sm:p-8 animate-fade-in overflow-y-auto"
          >
            <div className="max-w-5xl w-full mx-auto flex items-center justify-between gap-4 border-b border-line pb-4">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 bg-primary text-primary-fg font-mono text-xs font-semibold">
                  {slideIndex + 1} / {presentationSlides.length}
                </span>
                <span className="font-mono text-xs uppercase tracking-[0.14em] text-muted hidden sm:inline">
                  {presentationSlides[slideIndex]?.kicker}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setPresentationOpen(false)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-line bg-card text-fg hover:bg-primary hover:text-primary-fg text-xs font-mono cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
                <span>{isKaa ? 'Jabıw' : 'Yopish'}</span>
              </button>
            </div>

            <div className="max-w-4xl w-full mx-auto my-auto py-8 space-y-6 animate-fade-in" key={slideIndex}>
              <span className="inline-block font-mono text-xs uppercase tracking-[0.16em] text-primary">
                {presentationSlides[slideIndex]?.kicker}
              </span>

              <h2 className="font-display font-semibold text-3xl sm:text-5xl text-fg leading-tight">
                {presentationSlides[slideIndex]?.title}
              </h2>

              <DiamondDivider className="text-border" />

              {presentationSlides[slideIndex]?.quote ? (
                <blockquote className="p-6 sm:p-8 bg-card border border-line shadow-offset space-y-4">
                  <p className="font-serif italic text-xl sm:text-2xl text-fg leading-relaxed">
                    “{presentationSlides[slideIndex].quote!.text}”
                  </p>
                  <footer className="font-mono text-xs text-muted pt-3 border-t border-border flex justify-between">
                    <span className="text-primary font-semibold">
                      — {presentationSlides[slideIndex].quote!.author}
                    </span>
                    <span>{presentationSlides[slideIndex].quote!.source}</span>
                  </footer>
                </blockquote>
              ) : (
                <p className="font-serif text-lg sm:text-xl text-fg/90 leading-relaxed whitespace-pre-line">
                  {presentationSlides[slideIndex]?.body}
                </p>
              )}

              {presentationSlides[slideIndex]?.highlight && (
                <div className="p-4 bg-gold/12 border-l-4 border-gold font-serif italic text-base text-fg">
                  {presentationSlides[slideIndex].highlight}
                </div>
              )}

              {presentationSlides[slideIndex]?.stats && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  {presentationSlides[slideIndex].stats!.map((st, idx) => (
                    <div key={idx} className="p-4 bg-card border border-line">
                      <span className="font-display font-bold text-2xl text-primary block">
                        {st.number}
                      </span>
                      <span className="font-serif text-xs text-muted">{st.label}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="max-w-5xl w-full mx-auto flex items-center justify-between gap-4 border-t border-line pt-4">
              <button
                type="button"
                onClick={() => setSlideIndex((i) => Math.max(0, i - 1))}
                disabled={slideIndex === 0}
                className="inline-flex items-center gap-2 px-4 py-2 border border-line bg-card text-fg text-xs font-mono disabled:opacity-40 cursor-pointer hover:bg-surface-2"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{isKaa ? 'Aldınǵı slayd' : 'Oldingi slayd'}</span>
              </button>

              <div className="flex items-center gap-1.5">
                {presentationSlides.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Slayd ${idx + 1}`}
                    onClick={() => setSlideIndex(idx)}
                    className={`h-2 transition-all cursor-pointer ${
                      idx === slideIndex ? 'w-8 bg-primary' : 'w-2 bg-border hover:bg-gold'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => setSlideIndex((i) => Math.min(presentationSlides.length - 1, i + 1))}
                disabled={slideIndex === presentationSlides.length - 1}
                className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-fg border border-line text-xs font-mono disabled:opacity-40 cursor-pointer hover:bg-teal"
              >
                <span>{isKaa ? 'Keyingi slayd' : 'Keyingi slayd'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}
