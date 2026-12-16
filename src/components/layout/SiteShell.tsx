'use client'

import React from 'react'
import { usePathname } from 'next/navigation'
import { useLocale } from 'next-intl'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { NavigationProgressBar } from './NavigationProgressBar'
import type { SafeSiteConfig } from '@/lib/site-config-types'

export function SiteShell({
  children,
  siteConfig,
}: {
  children: React.ReactNode
  siteConfig?: SafeSiteConfig
}) {
  const pathname = usePathname()
  const locale = useLocale()
  const isKaa = locale === 'kaa'
  const isAdmin = pathname.includes('/admin')

  if (isAdmin) {
    return (
      <>
        <NavigationProgressBar />
        <main id="main-content" tabIndex={-1} className="flex-1 min-h-screen">
          {children}
        </main>
      </>
    )
  }

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-fg focus:border focus:border-line focus:font-mono focus:text-xs"
      >
        {isKaa ? 'Tiykarǵı tekstke ótiw' : 'Asosiy matnga oʻtish'}
      </a>
      <NavigationProgressBar />
      <Header siteConfig={siteConfig} />
      <main id="main-content" tabIndex={-1} className="flex-1">
        {children}
      </main>
      <Footer siteConfig={siteConfig} />
    </>
  )
}
