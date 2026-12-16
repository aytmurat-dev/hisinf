import React from 'react'
import { notFound } from 'next/navigation'
import { setRequestLocale, getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { Calendar, ArrowLeft, Compass, Eye, Sparkles, Quote, ArrowRight, BarChart3 } from 'lucide-react'
import { PostComments } from '@/components/PostComments'
import { SmartImage } from '@/components/SmartImage'
import { StarRating } from '@/components/StarRating'
import { ViewTracker } from '@/components/ViewTracker'
import { DiamondDivider } from '@/components/primitives/DiamondDivider'
import { formatNumericDate } from '@/lib/format-date'
import { getSafePostBySlug, getSafePayload, getInteractiveChapterBySlug, getInteractiveChapters } from '@/lib/safe-data'

export const dynamic = 'force-dynamic'

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const tNav = await getTranslations({ locale, namespace: 'nav' })

  const isKaa = locale === 'kaa'
  const post = await getSafePostBySlug(slug, locale)

  if (!post) {
    notFound()
  }

  const chapter = getInteractiveChapterBySlug(slug, locale)
  const allChapters = getInteractiveChapters(locale)
  const currentChapterIdx = allChapters.findIndex((c) => c.slug === slug)
  const nextChapter =
    currentChapterIdx >= 0 && currentChapterIdx < allChapters.length - 1
      ? allChapters[currentChapterIdx + 1]
      : null
  const prevChapter = currentChapterIdx > 0 ? allChapters[currentChapterIdx - 1] : null

  let formattedComments: Array<{
    id: number
    authorName: string
    body: string
    createdAt: string
  }> = []

  try {
    const payload = await getSafePayload()
    if (payload) {
      const { docs: comments } = await payload.find({
        collection: 'comments',
        where: { post: { equals: post.id } },
        sort: '-createdAt',
        depth: 0,
        overrideAccess: true,
      })
      formattedComments = comments.map((c) => ({
        id: c.id,
        authorName: c.authorName,
        body: c.body,
        createdAt: c.createdAt || new Date().toISOString(),
      }))
    }
  } catch {
    // Graceful fallback for comments
  }

  const coverUrl = post.coverImageUrl || '/placeholder.jpg'
  const periodTitle = post.period?.title || null

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 animate-fade-in">
      {/* Back button & Interactive Hub link */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/maqolalar"
          prefetch={true}
          className="inline-flex items-center gap-1.5 text-xs font-mono text-muted hover:text-primary transition-colors font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{tNav('posts')}</span>
        </Link>

        {chapter && (
          <Link
            href={`/maqolalar?chapter=${chapter.slug}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full gold-badge text-xs font-mono font-semibold hover:bg-gold/20 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isKaa ? 'Interaktiv rejimde ashıw' : 'Interaktiv rejimda ochish'}</span>
          </Link>
        )}
      </div>

      {/* Header Info */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {chapter && (
            <span className="px-3 py-1 bg-primary text-primary-fg text-xs font-mono font-bold">
              {isKaa ? `${chapter.number}-Bólim` : `${chapter.number}-Mavzu`}
            </span>
          )}
          {periodTitle && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-surface-2 border border-border text-xs font-mono font-medium text-fg">
              <Compass className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
              <span>{periodTitle}</span>
            </div>
          )}
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-display font-semibold text-fg leading-[1.08]">
          {post.title || (isKaa ? 'Atamasız jazba' : 'Nomsiz maqola')}
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-muted pt-1">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
            <span>
              {formatNumericDate(post.publishedAt) || (isKaa ? 'Jańa' : 'Yangi')}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5 text-teal" aria-hidden="true" />
            <span>
              {post.views || 0} {isKaa ? 'kóriw' : 'koʻrish'}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-gold font-bold">
              ★{' '}
              {(post.ratingsCount || 0) > 0
                ? ((post.ratingAverage || (post.stars || 0) / (post.ratingsCount || 1))).toFixed(1)
                : ((post.stars || 0) > 0 ? Number(post.stars).toFixed(1) : '0.0')}
            </span>
            <span>
              ({post.ratingsCount || 0} {isKaa ? 'dawıs' : 'baho'})
            </span>
          </div>
        </div>
      </div>

      <ViewTracker postId={post.id} />

      {/* Cover Image inside Archival Plate Frame */}
      {coverUrl && (
        <div className="p-3 bg-card border border-line shadow-offset-sm">
          <div className="relative h-64 sm:h-96 md:h-[440px] w-full overflow-hidden border border-line bg-surface-2">
            <SmartImage
              src={coverUrl}
              alt={post.title || 'HISINF'}
              fill
              priority
              unoptimized
              className="object-cover sepia-[.18]"
            />
          </div>
        </div>
      )}

      {/* Excerpt */}
      {post.excerpt && (
        <div className="p-5 bg-surface-2/60 border-l-4 border-primary text-base sm:text-lg text-fg font-serif leading-relaxed italic">
          {post.excerpt}
        </div>
      )}

      {/* Chapter Stats Grid */}
      {chapter && chapter.stats.length > 0 && (
        <div className="space-y-3 pt-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-primary" aria-hidden="true" />
            <h3 className="text-xs font-mono font-bold uppercase tracking-[0.14em] text-primary">
              {isKaa ? 'Arxiv sanları hám faktler' : 'Arxiv raqamlari va dalillar'}
            </h3>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {chapter.stats.map((s, idx) => (
              <div key={idx} className="p-4 bg-card border border-line space-y-1">
                <span className="font-display font-bold text-2xl text-primary block">
                  {s.number}
                </span>
                <span className="text-xs font-serif font-semibold text-fg block">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Historical Content */}
      <div className="prose-hisinf max-w-none whitespace-pre-line pt-2">{post.content}</div>

      {/* Archival Quotes */}
      {chapter && chapter.quotes.length > 0 && (
        <div className="space-y-4 pt-6">
          <DiamondDivider className="text-border" />
          <h3 className="text-xs font-mono font-bold uppercase tracking-[0.14em] text-primary flex items-center gap-1.5">
            <Quote className="w-4 h-4" aria-hidden="true" />
            <span>{isKaa ? 'Tariyxıy derekler' : 'Tarixiy manbalar'}</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {chapter.quotes.map((q, idx) => (
              <blockquote key={idx} className="p-5 bg-card border border-line space-y-3 curl">
                <p className="text-sm font-serif italic text-fg leading-relaxed">“{q.text}”</p>
                <footer className="text-xs text-muted pt-2 border-t border-border flex items-center justify-between">
                  <span className="font-semibold text-fg">{q.author}</span>
                  <span className="font-mono text-[11px]">{q.source}</span>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      )}

      {/* Star Rating Section */}
      <div className="my-8 p-6 bg-card border border-line shadow-offset-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h4 className="font-display font-semibold text-lg text-fg flex items-center gap-2">
            <span>★</span>
            <span>
              {isKaa
                ? 'Bul bólimge baha beriń (Juldızsha qoyıw)'
                : 'Ushbu boʻlimga baho bering (Yulduzcha qoʻyish)'}
            </span>
          </h4>
          <p className="text-xs text-muted mt-1">
            {isKaa
              ? 'Eń kóp juldız alǵan bólimler birinshi orınǵa shıǵadı'
              : 'Eng koʻp yulduz olgan mavzular birinchi oʻringa koʻtariladi'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <StarRating
            postId={post.id}
            initialStars={post.stars as number}
            initialCount={post.ratingsCount as number}
            initialAverage={post.ratingAverage as number}
            size="md"
            locale={locale}
          />
        </div>
      </div>

      {/* Previous / Next Chapter Navigator */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-border">
        {prevChapter ? (
          <Link
            href={`/maqolalar/${prevChapter.slug}`}
            className="p-4 border border-border hover:border-line bg-card transition-all flex flex-col justify-between space-y-1 group curl"
          >
            <span className="text-[11px] font-mono text-muted flex items-center gap-1">
              <ArrowLeft className="w-3 h-3 group-hover:-translate-x-1 transition-transform" />
              <span>{isKaa ? 'Aldıńǵı bólim' : 'Oldingi mavzu'}</span>
            </span>
            <span className="font-serif font-semibold text-base text-fg group-hover:text-primary line-clamp-1">
              {prevChapter.title}
            </span>
          </Link>
        ) : (
          <div />
        )}

        {nextChapter ? (
          <Link
            href={`/maqolalar/${nextChapter.slug}`}
            className="p-4 border border-border hover:border-line bg-card transition-all flex flex-col justify-between space-y-1 text-right group curl"
          >
            <span className="text-[11px] font-mono text-muted flex items-center justify-end gap-1">
              <span>{isKaa ? 'Keyingi bólim' : 'Keyingi mavzu'}</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
            </span>
            <span className="font-serif font-semibold text-base text-fg group-hover:text-primary line-clamp-1">
              {nextChapter.title}
            </span>
          </Link>
        ) : (
          <div />
        )}
      </div>

      {/* Comments Section */}
      <PostComments postId={post.id} initialComments={formattedComments} />
    </article>
  )
}
