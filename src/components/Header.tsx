'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { useTranslations, useLocale } from 'next-intl'
import { Link, usePathname } from '@/i18n/navigation'
import { LanguageSwitcher } from './LanguageSwitcher'
import { ThemeToggle } from './layout/ThemeToggle'
import { HeaderSearch } from './HeaderSearch'
import { Menu, X, Shield, LogOut } from 'lucide-react'
import type { SafeSiteConfig } from '@/lib/site-config-types'

export function Header({ siteConfig }: { siteConfig?: SafeSiteConfig }) {
  const t = useTranslations('nav')
  const locale = useLocale()
  const isKaa = locale === 'kaa'
  const pathname = usePathname()

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [currentUser, setCurrentUser] = useState<{ firstName: string; username: string; role?: string } | null>(null)

  useEffect(() => {
    fetch('/api/readers/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.user) {
          setCurrentUser(data.user)
        } else {
          setCurrentUser(null)
        }
      })
      .catch(() => setCurrentUser(null))
  }, [pathname])

  const handleLogout = async () => {
    await fetch('/api/readers/logout', { method: 'POST' })
    setCurrentUser(null)
    window.location.reload()
  }

  const isAdmin = currentUser?.role === 'admin' || currentUser?.role === 'superadmin'

  const navLinkClass = (active: boolean) =>
    `relative py-1 text-[11px] font-mono uppercase tracking-[0.14em] transition-colors ${
      active
        ? 'text-primary font-semibold after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-[1.5px] after:bg-primary'
        : 'text-fg/85 hover:text-primary'
    }`

  return (
    <header className="sticky top-0 z-40 bg-bg/92 backdrop-blur-md border-t-2 border-t-primary/80 border-b border-line/45 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Portal Name */}
          <div className="flex items-center gap-3 shrink-0">
            <Link href="/" prefetch={true} className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-full overflow-hidden border border-line/40 shadow-xs shrink-0 group-hover:scale-105 transition-transform">
                <Image
                  src="/images/hisinf-icon.png"
                  alt={siteConfig?.siteName || 'HISINF'}
                  width={36}
                  height={36}
                  unoptimized
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex flex-col">
                <span className="font-display font-bold text-xl tracking-[0.06em] text-fg group-hover:text-primary transition-colors leading-none">
                  {siteConfig?.siteName || 'HISINF'}
                </span>
                <span className="text-[9px] font-mono uppercase tracking-[0.16em] text-gold font-medium mt-0.5">
                  {siteConfig?.portalTagline || t('portalTagline')}
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Nav Links */}
          <nav
            aria-label={isKaa ? 'Tiykarǵı navigaciya' : 'Asosiy navigatsiya'}
            className="hidden md:flex items-center gap-6"
          >
            <Link href="/" prefetch={true} className={navLinkClass(pathname === '/')}>
              {t('home')}
            </Link>
            <Link
              href="/maqolalar"
              prefetch={true}
              className={navLinkClass(pathname.startsWith('/maqolalar'))}
            >
              {t('posts')}
            </Link>
            <Link
              href="/xronologiya"
              prefetch={true}
              className={navLinkClass(pathname.startsWith('/xronologiya'))}
            >
              {t('timeline')}
            </Link>
            <Link
              href="/shaxslar"
              prefetch={true}
              className={navLinkClass(pathname.startsWith('/shaxslar'))}
            >
              {t('persons')}
            </Link>
            <Link
              href="/xarita"
              prefetch={true}
              className={navLinkClass(pathname.startsWith('/xarita'))}
            >
              {t('map')}
            </Link>

            {isAdmin && (
              <Link
                href="/admin"
                prefetch={true}
                className="flex items-center gap-1.5 text-[11px] font-mono text-primary hover:text-teal font-medium transition-colors border border-primary/40 hover:border-primary px-3 py-1 rounded-full bg-primary/10"
              >
                <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t('admin')}</span>
              </Link>
            )}
          </nav>

          {/* Right Toolbar */}
          <div className="flex items-center gap-2.5">
            <HeaderSearch />

            <div className="flex items-center gap-1.5">
              <LanguageSwitcher />
              <ThemeToggle />
            </div>

            <div className="hidden sm:flex items-center">
              {currentUser ? (
                <div className="flex items-center gap-2 pl-2 border-l border-border">
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-2 border border-border text-xs font-medium text-fg">
                    <span className="text-primary">●</span>
                    <span className="max-w-[100px] truncate">{currentUser.firstName}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    title={t('logout')}
                    aria-label={t('logout')}
                    className="p-1.5 rounded-full hover:bg-surface-2 text-muted hover:text-primary transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <Link
                  href="/kirish"
                  prefetch={true}
                  className="flex items-center gap-1.5 px-4 py-1.5 bg-primary text-primary-fg border border-line rounded-full text-xs font-medium hover:bg-teal hover:text-primary-fg transition-colors cursor-pointer ml-1"
                >
                  <span>{t('login')}</span>
                </Link>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-1.5 rounded-lg text-fg hover:bg-surface-2 transition-colors cursor-pointer"
              aria-label={isKaa ? 'Menyu' : 'Menyu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-border bg-card px-4 py-4 space-y-3 animate-fade-in">
          <nav
            aria-label={isKaa ? 'Mobil navigaciya' : 'Mobil navigatsiya'}
            className="flex flex-col space-y-1.5"
          >
            <Link
              href="/"
              prefetch={true}
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg text-sm font-serif font-medium text-fg hover:bg-surface-2"
            >
              {t('home')}
            </Link>
            <Link
              href="/maqolalar"
              prefetch={true}
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg text-sm font-serif font-medium text-fg hover:bg-surface-2"
            >
              {t('posts')}
            </Link>
            <Link
              href="/xronologiya"
              prefetch={true}
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg text-sm font-serif font-medium text-fg hover:bg-surface-2"
            >
              {t('timeline')}
            </Link>
            <Link
              href="/shaxslar"
              prefetch={true}
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg text-sm font-serif font-medium text-fg hover:bg-surface-2"
            >
              {t('persons')}
            </Link>
            <Link
              href="/xarita"
              prefetch={true}
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg text-sm font-serif font-medium text-fg hover:bg-surface-2"
            >
              {t('map')}
            </Link>
            {isAdmin && (
              <Link
                href="/admin"
                prefetch={true}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg text-sm font-medium text-primary flex items-center gap-2 hover:bg-surface-2"
              >
                <Shield className="w-4 h-4" />
                <span>{t('admin')}</span>
              </Link>
            )}
          </nav>

          <div className="pt-3 border-t border-border flex items-center justify-between">
            {currentUser ? (
              <div className="flex items-center justify-between w-full">
                <span className="text-sm font-medium text-fg">
                  {currentUser.firstName} (@{currentUser.username})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    handleLogout()
                    setMobileMenuOpen(false)
                  }}
                  className="text-xs text-primary font-medium"
                >
                  {t('logout')}
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 w-full">
                <Link
                  href="/kirish"
                  prefetch={true}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 py-2 text-center text-xs font-semibold bg-primary text-primary-fg rounded-full"
                >
                  {t('login')}
                </Link>
                <Link
                  href="/royxatdan-otish"
                  prefetch={true}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 py-2 text-center text-xs font-semibold border border-line text-fg rounded-full"
                >
                  {t('register')}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
      <div aria-hidden="true" className="scroll-progress-bar" />
    </header>
  )
}
