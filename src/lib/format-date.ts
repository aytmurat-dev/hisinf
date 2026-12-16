import type { Locale } from '@/i18n/routing'

const MONTHS: Record<Locale, string[]> = {
  uz: [
    'yanvar',
    'fevral',
    'mart',
    'aprel',
    'may',
    'iyun',
    'iyul',
    'avgust',
    'sentabr',
    'oktabr',
    'noyabr',
    'dekabr',
  ],
  kaa: [
    'yanvar',
    'fevral',
    'mart',
    'aprel',
    'may',
    'iyun',
    'iyul',
    'avgust',
    'sentyabr',
    'oktyabr',
    'noyabr',
    'dekabr',
  ],
}

export function formatDate(isoString?: string | Date | null, locale: Locale = 'uz'): string {
  if (!isoString) return ''
  const date = typeof isoString === 'string' ? new Date(isoString) : isoString
  if (isNaN(date.getTime())) return ''

  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tashkent',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })

  const [yearStr, monthStr, dayStr] = formatter.format(date).split('-')
  const day = parseInt(dayStr, 10)
  const monthIdx = parseInt(monthStr, 10) - 1
  const monthName = MONTHS[locale]?.[monthIdx] || MONTHS.uz[monthIdx]

  return `${day}-${monthName}, ${yearStr}`
}

export function formatNumericDate(isoString?: string | Date | null): string {
  if (!isoString) return ''
  const date = typeof isoString === 'string' ? new Date(isoString) : isoString
  if (isNaN(date.getTime())) return ''

  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tashkent',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })

  const [yearStr, monthStr, dayStr] = formatter.format(date).split('-')
  return `${dayStr}.${monthStr}.${yearStr}`
}

export function sanitizeExcerpt(raw?: string | null, maxLen = 155): string {
  if (!raw || typeof raw !== 'string') return ''

  // Strip calendar / decorative pictographic emojis and normalize whitespace
  const cleaned = raw
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/gu, ' ')
    .replace(/^[\s\-–—•·:;,.]+/, '')
    .replace(/\s+/g, ' ')
    .trim()

  if (!cleaned) return ''
  if (cleaned.length <= maxLen) return cleaned

  const sliced = cleaned.slice(0, maxLen)
  const lastSpace = sliced.lastIndexOf(' ')
  const cleanCut = lastSpace > Math.floor(maxLen * 0.55) ? sliced.slice(0, lastSpace) : sliced
  return `${cleanCut.replace(/[,:;.\-–—]+$/, '').trim()}...`
}
