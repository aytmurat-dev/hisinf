'use client'

import { useLocale } from 'next-intl'
import { usePathname, useRouter } from '@/i18n/navigation'
import { Globe } from 'lucide-react'

export function LanguageSwitcher() {
  const locale = useLocale()
  const router = useRouter()
  const pathname = usePathname()

  const switchLocale = (newLocale: 'uz' | 'kaa') => {
    if (newLocale === locale) return
    router.replace(pathname, { locale: newLocale })
  }

  return (
    <div className="flex items-center gap-1 bg-surface-2/80 border border-border rounded-full p-0.5 text-xs">
      <div className="pl-2 text-muted">
        <Globe className="w-3.5 h-3.5 text-gold" aria-hidden="true" />
      </div>
      <button
        type="button"
        onClick={() => switchLocale('uz')}
        aria-pressed={locale === 'uz'}
        className={`px-2.5 py-1 rounded-full font-mono text-[11px] font-medium transition-colors cursor-pointer ${
          locale === 'uz'
            ? 'bg-primary text-primary-fg font-semibold shadow-xs'
            : 'text-fg hover:text-primary'
        }`}
      >
        OʻZ
      </button>
      <button
        type="button"
        onClick={() => switchLocale('kaa')}
        aria-pressed={locale === 'kaa'}
        className={`px-2.5 py-1 rounded-full font-mono text-[11px] font-medium transition-colors cursor-pointer ${
          locale === 'kaa'
            ? 'bg-primary text-primary-fg font-semibold shadow-xs'
            : 'text-fg hover:text-primary'
        }`}
      >
        QQ
      </button>
    </div>
  )
}
