'use client'

import React, { useState } from 'react'
import { Pause, Play } from 'lucide-react'

export interface MarqueeItem {
  name: string
  years: string
}

export function HistoricalMarqueeStrip({
  items,
  locale,
}: {
  items: MarqueeItem[]
  locale: string
}) {
  const [paused, setPaused] = useState(false)
  const isKaa = locale === 'kaa'
  const doubled = [...items, ...items]

  return (
    <div className="relative border-y border-gold/35 bg-ribbon text-ribbon-fg overflow-hidden py-3.5 shadow-sm">
      <div className="flex items-center">
        <div
          className="flex w-max animate-hf-marquee"
          style={{ animationPlayState: paused ? 'paused' : 'running' }}
        >
          {doubled.map((item, idx) => (
            <span
              key={idx}
              className="flex items-center gap-4 px-5 whitespace-nowrap font-serif text-lg"
            >
              <em className="italic">{item.name}</em>
              <span className="font-mono text-xs text-gold/90">{item.years}</span>
              <span
                aria-hidden="true"
                className="w-2 h-2 bg-primary rotate-45 inline-block shrink-0"
              />
            </span>
          ))}
        </div>
      </div>

      {/* WCAG 2.2.2 Pause/Play control */}
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? (isKaa ? 'Dawam etiw' : 'Davom ettirish') : isKaa ? 'Toqtatıw' : 'Toʻxtatish'}
        className="absolute right-3 top-1/2 -translate-y-1/2 z-10 inline-flex items-center gap-1 px-2.5 py-1 bg-card/95 text-fg border border-line text-[10px] font-mono font-semibold hover:bg-primary hover:text-primary-fg transition-colors cursor-pointer"
      >
        {paused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
        <span className="hidden sm:inline">
          {paused ? (isKaa ? 'Oynatıw' : 'Davom') : isKaa ? 'Pauza' : 'Pauza'}
        </span>
      </button>
    </div>
  )
}
