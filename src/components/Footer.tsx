'use client'

import Image from 'next/image'
import { useTranslations, useLocale } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { MessageSquare, Phone, Heart } from 'lucide-react'
import type { SafeSiteConfig } from '@/lib/site-config-types'

export function Footer({ siteConfig }: { siteConfig?: SafeSiteConfig }) {
  const t = useTranslations('contact')
  const tNav = useTranslations('nav')
  const tFooter = useTranslations('footer')
  const locale = useLocale()
  const isKaa = locale === 'kaa'

  const tgUrl = siteConfig?.telegramUrl || 'https://t.me/sifaddinov'
  const tgHandle = siteConfig?.telegramHandle || '@sifaddinov'
  const phoneDisplay = siteConfig?.phone || '+998 88 172 54 55'
  const phoneHref = `tel:${phoneDisplay.replace(/\s+/g, '')}`

  return (
    <footer className="bg-surface-2/75 border-t border-line/50 pt-10 pb-8 mt-16 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4 pb-8">
          <span className="h-px flex-1 bg-border" />
          <span className="px-3 py-1 gold-badge text-[10px] font-mono uppercase tracking-[0.18em]">
            HISINF · 1924–{new Date().getFullYear()} · {isKaa ? 'TARIYXIY ARXIV' : 'TARIXIY ARXIV'}
          </span>
          <span className="h-px flex-1 bg-border" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-10 border-b border-border">
          {/* Col 1: About Portal */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full overflow-hidden border border-line/40 shrink-0 shadow-xs">
                <Image
                  src="/images/hisinf-icon.png"
                  alt={siteConfig?.siteName || 'HISINF'}
                  width={32}
                  height={32}
                  unoptimized
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="font-display font-bold text-xl tracking-[0.06em] text-fg">
                {siteConfig?.siteName || 'HISINF'}
              </span>
            </div>
            <p className="text-sm font-serif text-muted leading-relaxed max-w-sm">
              {siteConfig?.footerAbout || tFooter('about')}
            </p>
          </div>

          {/* Col 2: Bo'limlar */}
          <div className="space-y-3">
            <h3 className="font-mono font-semibold text-xs text-primary uppercase tracking-[0.14em]">
              {tFooter('sections')}
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm font-serif">
              <li>
                <Link href="/" prefetch={true} className="text-muted hover:text-primary transition-colors">
                  {tNav('home')}
                </Link>
              </li>
              <li>
                <Link href="/maqolalar" prefetch={true} className="text-muted hover:text-primary transition-colors">
                  {tNav('posts')}
                </Link>
              </li>
              <li>
                <Link href="/xronologiya" prefetch={true} className="text-muted hover:text-primary transition-colors">
                  {tNav('timeline')}
                </Link>
              </li>
              <li>
                <Link href="/shaxslar" prefetch={true} className="text-muted hover:text-primary transition-colors">
                  {tNav('persons')}
                </Link>
              </li>
              <li>
                <Link href="/xarita" prefetch={true} className="text-muted hover:text-primary transition-colors">
                  {tNav('map')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Adminga murojaat */}
          <div className="space-y-3">
            <h3 className="font-mono font-semibold text-xs text-primary uppercase tracking-[0.14em]">
              {t('adminContact')}
            </h3>
            <p className="text-xs text-muted">{tFooter('callDesc')}</p>

            <div className="flex flex-col gap-2.5 pt-1">
              <a
                href={tgUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 px-3.5 py-2 bg-card border border-border hover:border-teal text-xs font-medium text-fg hover:text-teal transition-colors group"
              >
                <svg
                  className="w-4 h-4 text-teal group-hover:scale-110 transition-transform fill-current shrink-0"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.52 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z" />
                </svg>
                <span>Telegram: {tgHandle}</span>
              </a>

              <a
                href={phoneHref}
                className="flex items-center gap-2.5 px-3.5 py-2 bg-card border border-border hover:border-primary text-xs font-medium text-fg hover:text-primary transition-colors group"
              >
                <Phone className="w-4 h-4 text-gold group-hover:scale-110 transition-transform shrink-0" aria-hidden="true" />
                <span>
                  {t('callAdmin')}: {phoneDisplay}
                </span>
              </a>

              <Link
                href="/chat"
                prefetch={true}
                className="flex items-center gap-2.5 px-3.5 py-2 bg-card border border-border hover:border-primary text-xs font-medium text-fg hover:text-primary transition-colors group"
              >
                <MessageSquare className="w-4 h-4 text-gold group-hover:scale-110 transition-transform shrink-0" aria-hidden="true" />
                <span>{t('fromWebsite')}</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-muted">
          <p>
            © {new Date().getFullYear()} {tFooter('copyright')}
          </p>
          <p className="flex items-center gap-1.5 text-[11px]">
            <span>{isKaa ? tFooter('dedication') : tFooter('dedication')}</span>
            <Heart className="w-3 h-3 text-primary inline fill-primary" aria-hidden="true" />
          </p>
        </div>
      </div>
    </footer>
  )
}
