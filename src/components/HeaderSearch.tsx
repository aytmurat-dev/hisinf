'use client'

import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useLocale, useTranslations } from 'next-intl'
import { useRouter } from '@/i18n/navigation'
import { Search, X, ArrowRight, BookOpen } from 'lucide-react'

interface SearchResult {
  id: number
  title: string
  slug: string
  snippet: string
  coverImageUrl: string | null
}

export function HeaderSearch() {
  const t = useTranslations('search')
  const locale = useLocale()
  const isKaa = locale === 'kaa'
  const router = useRouter()

  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedPost, setSelectedPost] = useState<SearchResult | null>(null)

  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!isOpen) return
    const timer = setTimeout(() => inputRef.current?.focus(), 40)
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false)
        setSelectedPost(null)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen])

  useEffect(() => {
    if (!query.trim() || query.length < 2) {
      setResults([])
      setLoading(false)
      return
    }

    const timer = setTimeout(async () => {
      setLoading(true)
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}&locale=${locale}`)
        const data = await res.json()
        setResults(data.results || [])
      } catch (err) {
        console.error('Search fetch error:', err)
      } finally {
        setLoading(false)
      }
    }, 240)

    return () => clearTimeout(timer)
  }, [query, locale])

  const highlightMatch = (text: string, term: string) => {
    if (!term || !text) return text
    const parts = text.split(new RegExp(`(${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'))
    return parts.map((part, i) =>
      part.toLowerCase() === term.toLowerCase() ? (
        <mark
          key={i}
          className="bg-gold/30 text-fg font-semibold rounded-xs px-0.5"
        >
          {part}
        </mark>
      ) : (
        part
      ),
    )
  }

  const handleOpenPost = (slug: string) => {
    router.push(`/maqolalar/${slug}`)
    setIsOpen(false)
    setQuery('')
    setSelectedPost(null)
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="w-8 h-8 rounded-full border border-border bg-card hover:border-line flex items-center justify-center text-fg hover:text-primary transition-colors cursor-pointer shrink-0"
        title={t('title')}
        aria-label={t('title')}
      >
        <Search className="w-4 h-4 text-primary" aria-hidden="true" />
      </button>

      {isOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t('title')}
            className="fixed inset-0 z-[100] bg-black/65 backdrop-blur-xs flex items-start justify-center p-4 pt-16 sm:pt-24 overflow-y-auto animate-fade-in"
            onClick={() => {
              setIsOpen(false)
              setSelectedPost(null)
            }}
          >
            <div
              className="w-full max-w-2xl bg-card border border-line shadow-offset overflow-hidden animate-scale-up"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Search Bar Header */}
              <div className="flex items-center gap-3 px-4 py-3.5 border-b border-line bg-surface-2/60">
                <Search className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value)
                    setSelectedPost(null)
                  }}
                  placeholder={t('placeholder')}
                  className="w-full bg-transparent border-none outline-none text-sm font-serif text-fg placeholder:text-muted"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('')
                      setResults([])
                      setSelectedPost(null)
                      inputRef.current?.focus()
                    }}
                    className="p-1 text-muted hover:text-fg cursor-pointer shrink-0"
                    aria-label={isKaa ? 'Tazalaw' : 'Tozalash'}
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false)
                    setSelectedPost(null)
                  }}
                  className="px-2.5 py-1 border border-border hover:border-line bg-card text-[11px] font-mono text-muted hover:text-fg cursor-pointer shrink-0"
                >
                  ESC
                </button>
              </div>

              {/* Search Results */}
              <div className="max-h-[60vh] overflow-y-auto p-3 sm:p-4 space-y-2.5">
                {!query.trim() || query.length < 2 ? (
                  <p className="py-6 text-center text-xs font-mono text-muted">
                    {isKaa
                      ? 'Izlew ushın keminde 2 hárip kirgiziń...'
                      : 'Qidirish uchun kamida 2 ta harf kiriting...'}
                  </p>
                ) : loading ? (
                  <div className="py-8 text-center text-xs font-mono text-muted">
                    {t('searching')}
                  </div>
                ) : results.length === 0 ? (
                  <div className="py-8 text-center text-xs font-mono text-muted">
                    {t('noResults')}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <div className="text-[11px] font-mono text-muted px-1 pb-1.5 border-b border-border">
                      {results.length} {t('resultsFound')}
                    </div>

                    {results.map((post) => {
                      const isSelected = selectedPost?.id === post.id

                      return (
                        <div
                          key={post.id}
                          onMouseEnter={() => router.prefetch(`/maqolalar/${post.slug}`)}
                          onClick={() => setSelectedPost(post)}
                          className={`p-3.5 border transition-all cursor-pointer ${
                            isSelected
                              ? 'border-line bg-surface-2 shadow-xs'
                              : 'border-border hover:border-line bg-bg/40 hover:bg-surface-2/50'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <BookOpen
                              className="w-4 h-4 text-primary shrink-0 mt-1"
                              aria-hidden="true"
                            />
                            <div className="flex-1 min-w-0">
                              <h4 className="text-base font-semibold text-fg font-serif leading-snug line-clamp-1">
                                {post.title}
                              </h4>

                              {/* Clean non-clipped Matching Context Snippet */}
                              <div className="mt-2 bg-surface-2/80 p-2.5 border border-border/70">
                                <span className="font-mono font-semibold text-gold block text-[10px] uppercase tracking-wider mb-1">
                                  {t('matchingContext')}
                                </span>
                                <p className="text-xs font-serif text-fg/85 line-clamp-2 leading-relaxed pb-0.5">
                                  {highlightMatch(post.snippet, query)}
                                </p>
                              </div>
                            </div>
                          </div>

                          {isSelected && (
                            <div className="mt-3 pt-2.5 border-t border-border flex justify-end">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleOpenPost(post.slug)
                                }}
                                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary text-primary-fg border border-line font-mono font-semibold text-xs hover:bg-teal transition-colors cursor-pointer"
                              >
                                <span>{t('openFullPost')}</span>
                                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}
