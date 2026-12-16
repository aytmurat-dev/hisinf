import React from 'react'
import type { Metadata, Viewport } from 'next'
import { NextIntlClientProvider, hasLocale } from 'next-intl'
import { getMessages, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { routing } from '@/i18n/routing'
import { ThemeProvider } from '@/components/layout/ThemeProvider'
import { InkCursor } from '@/components/fx/InkCursor'
import '../globals.css'

import { cormorantGaramond, ebGaramond, plexSans, plexMono } from '../fonts'
import { cn } from '@/lib/cn'

import { SiteShell } from '@/components/layout/SiteShell'
import { getSafeSiteConfig } from '@/lib/safe-data'

export function generateStaticParams() {
  return []
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const isKaa = locale === 'kaa'

  return {
    title: isKaa
      ? 'HISINF — 1924 Milliy-Aymaqlıq Shegaralanıw hám Tariyxıy Miyras Portalı'
      : 'HISINF — 1924 Milliy-Hududiy Chegaralanish va Tarixiy Meros Portali',
    description: isKaa
      ? 'Ózbekstan hám Qaraqalpaqstan tariyxı, 1924–1925-jıllardaǵı milliy-mámleketlik shegaralanıw, arxiv kartası hám tariyxıy derekler portalı'
      : 'Oʻzbekiston va Qoraqalpogʻiston tarixi, 1924–1925-yillardagi milliy-davlat chegaralanishi, arxiv xaritasi va tarixiy manbalar portali',
    icons: {
      icon: [
        { url: '/images/hisinf-icon.png', type: 'image/png' },
        { url: '/favicon.svg', type: 'image/svg+xml' },
      ],
      apple: '/apple-icon.png',
    },
  }
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params

  if (!hasLocale(routing.locales, locale)) {
    notFound()
  }

  setRequestLocale(locale)
  const [messages, siteConfig] = await Promise.all([
    getMessages(),
    getSafeSiteConfig(locale),
  ])

  return (
    <html
      lang={locale}
      className={cn(
        cormorantGaramond.variable,
        ebGaramond.variable,
        plexSans.variable,
        plexMono.variable,
      )}
      suppressHydrationWarning
    >
      <head>
        <meta name="color-scheme" content="light dark" />
      </head>
      <body className="min-h-screen flex flex-col antialiased">
        <ThemeProvider>
          <InkCursor />
          <NextIntlClientProvider messages={messages} locale={locale}>
            <SiteShell siteConfig={siteConfig}>{children}</SiteShell>
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
