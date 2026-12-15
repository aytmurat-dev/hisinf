'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import Image from 'next/image'
import { Link } from '@/i18n/navigation'
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Compass,
  ArrowRight,
  ZoomIn,
  ZoomOut,
  Info,
  MapPin,
  Sparkles,
  Calendar,
  Maximize2,
  Minimize2,
  Search,
  Focus,
  Languages,
  Move,
} from 'lucide-react'

// --- Types ---
export type EpochYear = 1917 | 1920 | 1924 | 1925 | 1930 | 1936

export interface HistoricalSite {
  id: string
  nameUz: string
  nameKaa: string
  nameRu: string
  /** Coordinates on the 700x407 real archival map image */
  x: number
  y: number
  labelDx?: number
  labelDy?: number
  statusByYear: Record<
    EpochYear,
    {
      typeUz: string
      typeKaa: string
      isCapital?: boolean
      isSubCapital?: boolean
    }
  >
  delimitationRoleUz: string
  delimitationRoleKaa: string
  descriptionUz: string
  descriptionKaa: string
  articleSlug?: string
}

export interface Territory {
  id: string
  nameUz: string
  nameKaa: string
  nameRu: string
  shortUz: string
  shortKaa: string
  dateLabel: string
  color: string
  strokeColor: string
  capitalUz: string
  capitalKaa: string
  areaUz: string
  areaKaa: string
  legalStatusUz: string
  legalStatusKaa: string
  populationUz: string
  populationKaa: string
  decreeUz: string
  decreeKaa: string
  /** SVG path aligned to the 700x407 real archival map image */
  path: string
  labelX: number
  labelY: number
  focusZoom: number
}

export interface MovementVector {
  id: string
  /** Map percentage coordinates (0..100) synced to viewBox="0 0 100 100" */
  fromX: number
  fromY: number
  toX: number
  toY: number
  /** Perpendicular arc curve offset in SVG % units */
  curveOffset?: number
  fromLabelUz: string
  fromLabelKaa: string
  toLabelUz: string
  toLabelKaa: string
  isPrimary?: boolean
}

export interface DelimitationStep {
  id: string
  stepNumber: number
  titleUz: string
  titleKaa: string
  shortNoteUz: string
  shortNoteKaa: string
  dateLabelUz: string
  dateLabelKaa: string
  territoryId?: string
  siteId?: string
  originFocusX: number
  originFocusY: number
  originZoom: number
  focusX: number
  focusY: number
  focusZoom: number
  cardCorner?: 'top-left' | 'top-right' | 'bottom-left'
  campaignVectors: MovementVector[]
  descriptionUz: string
  descriptionKaa: string
  decreeUz: string
  decreeKaa: string
}

const STEP_TOTAL_VIRTUAL_MS = 4800
const ORIGIN_PHASE_END_MS = 950
const ARROW_START_MS = 300
const ARROW_DURATION_MS = 1200

function buildArcGeometry(v: MovementVector) {
  const dx = v.toX - v.fromX
  const dy = v.toY - v.fromY
  const dist = Math.hypot(dx, dy) || 1
  const midX = (v.fromX + v.toX) / 2
  const midY = (v.fromY + v.toY) / 2
  const offset = v.curveOffset ?? 0
  const cx = midX + (-dy / dist) * offset
  const cy = midY + (dx / dist) * offset
  return {
    cx,
    cy,
    pathD: `M ${v.fromX} ${v.fromY} Q ${cx.toFixed(2)} ${cy.toFixed(2)} ${v.toX} ${v.toY}`,
  }
}

function sampleBezierPoint(v: MovementVector, cx: number, cy: number, t: number) {
  const mt = 1 - t
  const x = mt * mt * v.fromX + 2 * mt * t * cx + t * t * v.toX
  const y = mt * mt * v.fromY + 2 * mt * t * cy + t * t * v.toY
  const dx = 2 * mt * (cx - v.fromX) + 2 * t * (v.toX - cx)
  const dy = 2 * mt * (cy - v.fromY) + 2 * t * (v.toY - cy)
  const angleDeg = (Math.atan2(dy * 4.07, dx * 7.0) * 180) / Math.PI
  return { x, y, angleDeg }
}

// --- Territories mapped directly onto public/images/delimitation-1924-original.png (700x407) ---
const DELIMITATION_1924_TERRITORIES: Territory[] = [
  {
    id: 'kazakh-assr',
    nameUz: 'Qozogʻiston ASSR (1925-yilgacha Qirgʻiziston ASSR)',
    nameKaa: 'Qazaqstan ASSR (1925-jılǵa shekem Qırǵızstan ASSR)',
    nameRu: 'КАЗАХСКАЯ АССР (до 1925 г. Киргизская АССР)',
    shortUz: 'Qozogʻiston ASSR',
    shortKaa: 'Qazaqstan ASSR',
    dateLabel: 'RSFSR tarkibida',
    color: '#c96862',
    strokeColor: '#8c2f1b',
    capitalUz: 'Orenburg (1920–1925) → Qiziloʻrda (1925–1929)',
    capitalKaa: 'Orenburg (1920–1925) → Qızılorda (1925–1929)',
    areaUz: 'Taxminan 2,7 mln kv.km (Sirdaryo va Yettisuv qoʻshilgach)',
    areaKaa: 'Shama menen 2,7 mln kv.km (Sırdárya hám Jetisuw qosılǵannan soń)',
    legalStatusUz: 'RSFSR tarkibidagi Muxtor Sovet Respublikasi (1936-yildan Qozogʻiston SSR)',
    legalStatusKaa: 'RSFSR quramındaǵı Avtonomiyalı Sovet Respublikası',
    populationUz: '1926-yilgi roʻyxatda ~6,2 mln kishi',
    populationKaa: '1926-jılǵı esapta ~6,2 mln adam',
    decreeUz:
      'Turkiston ASSRning qozoqlar yashaydigan Sirdaryo va Yettisuv viloyatlari qoʻshilib, 1925-yil aprelda rasman Qozogʻiston ASSR deb nomlandi.',
    decreeKaa:
      'Túrkstan ASSRnıń Sırdárya hám Jetisuw wálayatları qosılıp, 1925-jıl aprelde Qazaqstan ASSR dep ataldı.',
    path: 'M 3 31 L 675 31 L 680 33 L 680 40 L 676 46 L 679 74 L 677 77 L 678 80 L 670 87 L 659 88 L 649 86 L 642 87 L 638 90 L 633 109 L 638 122 L 637 134 L 623 142 L 618 141 L 609 144 L 607 147 L 602 144 L 598 145 L 597 148 L 601 153 L 604 166 L 609 176 L 609 187 L 606 190 L 605 196 L 578 199 L 528 209 L 505 199 L 475 197 L 397 248 L 392 240 L 388 243 L 377 241 L 371 250 L 364 253 L 365 265 L 362 271 L 353 276 L 350 274 L 341 275 L 336 269 L 327 267 L 318 261 L 315 256 L 310 255 L 308 251 L 302 249 L 297 242 L 280 244 L 300 234 L 305 217 L 302 197 L 291 186 L 276 183 L 260 183 L 247 184 L 231 189 L 225 188 L 229 184 L 229 172 L 234 167 L 235 161 L 245 155 L 248 149 L 246 143 L 241 141 L 235 134 L 235 129 L 244 113 L 241 108 L 233 109 L 222 107 L 218 111 L 218 118 L 211 116 L 205 123 L 193 121 L 187 125 L 180 146 L 180 172 L 177 178 L 185 182 L 192 177 L 195 181 L 181 184 L 173 197 L 173 202 L 169 209 L 151 214 L 143 229 L 135 229 L 102 216 L 97 216 L 86 204 L 75 205 L 71 212 L 68 213 L 65 201 L 70 197 L 72 187 L 69 184 L 63 184 L 55 176 L 51 164 L 47 160 L 48 151 L 42 139 L 55 139 L 57 134 L 53 122 L 54 118 L 67 119 L 81 130 L 89 130 L 95 137 L 105 132 L 108 125 L 104 112 L 104 106 L 106 104 L 104 87 L 102 84 L 97 83 L 95 77 L 90 74 L 80 72 L 75 67 L 73 68 L 62 64 L 48 75 L 34 73 L 25 84 L 13 88 L 10 91 L 3 91 Z M 500 101 L 496 104 L 482 104 L 477 108 L 476 112 L 473 113 L 472 117 L 467 121 L 463 130 L 465 139 L 469 140 L 472 144 L 475 143 L 477 137 L 476 127 L 484 121 L 489 113 L 496 109 L 505 112 L 513 109 L 513 104 L 507 101 Z',
    labelX: 345,
    labelY: 56,
    focusZoom: 1.35,
  },
  {
    id: 'turkmen-ssr',
    nameUz: 'Turkmaniston SSR (27.X.1924)',
    nameKaa: 'Túrkmenstan SSR (27.X.1924)',
    nameRu: 'ТУРКМЕНСКАЯ ССР (27.X.1924)',
    shortUz: 'Turkmaniston SSR',
    shortKaa: 'Túrkmenstan SSR',
    dateLabel: '27.X.1924',
    color: '#2f5d62',
    strokeColor: '#1f4448',
    capitalUz: 'Poltoratsk (Ashxobod)',
    capitalKaa: 'Poltoratsk (Ashxabad)',
    areaUz: 'Taxminan 443 ming kv.km',
    areaKaa: 'Shama menen 443 mıń kv.km',
    legalStatusUz: 'SSSR tarkibidagi Ittifoqdosh Respublika',
    legalStatusKaa: 'SSSR quramındaǵı Awqamlas Respublika',
    populationUz: '1926-yilgi roʻyxatda ~1,0 mln kishi',
    populationKaa: '1926-jılǵı esapta ~1,0 mln adam',
    decreeUz:
      '1924-yil 27-oktabrdagi SSSR MIQ II sessiyasi qarori. Turkiston ASSRning Turkman (Kaspiyorti) viloyati hamda Buxoro va Xorazmning turkman tumanlari birlashtirildi.',
    decreeKaa:
      '1924-jıl 27-oktyabrdegi SSSR OAK qararı. Túrkstan, Buxara hám Xorezmniń túrkmen rayonları birlestirildi.',
    path: 'M 174 202 L 180 205 L 182 204 L 196 214 L 203 215 L 206 221 L 205 239 L 208 246 L 223 248 L 234 244 L 236 248 L 240 249 L 244 263 L 247 265 L 246 269 L 249 273 L 249 281 L 253 284 L 255 283 L 257 288 L 261 289 L 260 291 L 264 294 L 264 299 L 272 300 L 287 324 L 293 327 L 294 331 L 302 334 L 307 344 L 313 346 L 303 357 L 294 359 L 289 363 L 287 376 L 284 379 L 276 383 L 260 385 L 256 390 L 255 400 L 241 402 L 232 399 L 228 394 L 216 390 L 213 385 L 215 372 L 212 364 L 204 358 L 197 357 L 190 350 L 188 344 L 182 339 L 180 333 L 161 329 L 159 325 L 145 319 L 144 315 L 137 308 L 112 308 L 105 310 L 82 326 L 77 322 L 71 323 L 69 321 L 71 318 L 69 314 L 69 304 L 71 302 L 71 289 L 73 287 L 73 281 L 69 271 L 71 271 L 75 263 L 75 258 L 72 255 L 64 256 L 58 251 L 58 246 L 64 242 L 65 234 L 70 234 L 77 238 L 83 237 L 87 240 L 98 240 L 100 234 L 92 227 L 92 215 L 131 230 L 142 232 L 148 227 L 149 219 L 152 215 L 170 211 Z',
    labelX: 148,
    labelY: 288,
    focusZoom: 1.85,
  },
  {
    id: 'uzbekistan-ssr',
    nameUz: 'Oʻzbekiston SSR (27.X.1924)',
    nameKaa: 'Ózbekstan SSR (27.X.1924)',
    nameRu: 'УЗБЕКСКАЯ ССР (27.X.1924)',
    shortUz: 'Oʻzbekiston SSR',
    shortKaa: 'Ózbekstan SSR',
    dateLabel: '27.X.1924',
    color: '#b7791f',
    strokeColor: '#8c2f1b',
    capitalUz: 'Samarqand (1925–1930) → Toshkent (1930 dan)',
    capitalKaa: 'Samarqand (1925–1930) → Tashkent (1930 dan)',
    areaUz: 'Taxminan 312 ming kv.km (Tojikiston ASSR bilan birga)',
    areaKaa: 'Shama menen 312 mıń kv.km (Tájikstan ASSR menen birge)',
    legalStatusUz: 'Ittifoqdosh Sovet Sotsialistik Respublikasi (1925-yil 13-maydan SSSR tarkibida)',
    legalStatusKaa: 'Awqamlas Sovet Sotsialistlik Respublikası (1925-jıl 13-maydan SSSR quramında)',
    populationUz: '4 445 000 kishi (Tojikiston ASSR bilan 5,27 mln; Oʻrta Osiyo aholisining 48,7%)',
    populationKaa: '4 445 000 adam (Tájikstan ASSR menen 5,27 mln; Orta Aziya xalqınıń 48,7%)',
    decreeUz:
      '1924-yil 27-oktabr SSSR MIQ tarixiy qarori bilan tashkil topdi. 18-noyabrda Fayzulla Xoʻjayev raisligida OʻzSSR Revkomi tuzildi; 1925-yil 13-fevralda Buxoroda I Qurultoy Deklaratsiyasi qabul qilindi.',
    decreeKaa:
      '1924-jıl 27-oktyabr SSSR OAK qararı menen dúzildi. Fayzulla Xojayev Revkom baslıǵı boldı; 1925-jıl 13-fevralda Buxarada Deklaraciya qabıl etildi.',
    path: 'M 209 220 L 214 220 L 215 226 L 220 228 L 222 232 L 228 234 L 231 243 L 224 246 L 210 245 L 208 243 L 207 237 L 210 234 L 208 229 Z M 391 240 L 394 241 L 395 247 L 399 250 L 411 247 L 419 250 L 428 245 L 440 243 L 444 248 L 451 251 L 453 255 L 461 257 L 464 261 L 464 266 L 455 268 L 452 272 L 446 272 L 442 274 L 440 278 L 427 279 L 426 283 L 430 287 L 424 291 L 421 290 L 421 285 L 413 283 L 410 286 L 411 290 L 397 290 L 381 305 L 368 306 L 360 310 L 355 321 L 355 331 L 356 339 L 361 349 L 362 359 L 358 359 L 350 354 L 326 352 L 324 348 L 318 348 L 316 345 L 309 343 L 304 333 L 289 324 L 277 303 L 277 298 L 268 296 L 266 292 L 258 286 L 257 282 L 252 280 L 245 256 L 247 250 L 257 247 L 264 247 L 269 244 L 279 245 L 297 242 L 302 249 L 308 251 L 310 255 L 315 256 L 318 261 L 327 265 L 336 269 L 341 275 L 350 274 L 355 276 L 362 271 L 365 265 L 364 253 L 371 250 L 377 241 L 388 243 Z',
    labelX: 306,
    labelY: 260,
    focusZoom: 1.95,
  },
  {
    id: 'tajik-assr',
    nameUz: 'Tojikiston ASSR (14.X.1924)',
    nameKaa: 'Tájikstan ASSR (14.X.1924)',
    nameRu: 'ТАДЖИКСКАЯ АССР (14.X.1924)',
    shortUz: 'Tojikiston ASSR',
    shortKaa: 'Tájikstan ASSR',
    dateLabel: '14.X.1924',
    color: '#8c2f1b',
    strokeColor: '#5e1c0e',
    capitalUz: 'Dyushambe (Dushanbe)',
    capitalKaa: 'Dyushambe (Dushanbe)',
    areaUz: 'Taxminan 135 ming kv.km (Togʻli Badaxshon bilan)',
    areaKaa: 'Shama menen 135 mıń kv.km (Tawlı Badaxshan menen)',
    legalStatusUz: 'Oʻzbekiston SSR tarkibidagi Muxtor Respublika (1929-yildan Tojikiston SSR)',
    legalStatusKaa: 'Ózbekstan SSR quramındaǵı Avtonomiyalı Respublika (1929-jıldan Tájikstan SSR)',
    populationUz: 'Taxminan 740–827 ming kishi',
    populationKaa: 'Shama menen 740–827 mıń adam',
    decreeUz:
      '1924-yil 14-oktabrdagi qaror bilan Sharqiy Buxoro va Pomir hududlarida Oʻzbekiston SSR tarkibida tuzildi. 1929-yilda Xoʻjand okrugi qoʻshilib alohida ittifoqdosh respublika boʻldi.',
    decreeKaa:
      '1924-jıl 14-oktyabrdegi qarar menen Shıǵıs Buxara hám Pomir jerlerinde Ózbekstan SSR quramında dúzildi.',
    path: 'M 399 293 L 409 293 L 413 296 L 426 295 L 433 298 L 441 296 L 447 304 L 454 302 L 456 299 L 462 299 L 465 295 L 471 296 L 476 294 L 478 296 L 476 302 L 478 311 L 483 317 L 491 318 L 493 325 L 500 326 L 505 335 L 504 345 L 500 348 L 476 344 L 470 345 L 466 347 L 464 353 L 453 362 L 440 366 L 437 361 L 437 343 L 429 338 L 429 331 L 422 325 L 418 329 L 414 326 L 409 329 L 398 329 L 398 334 L 403 336 L 400 346 L 390 349 L 385 356 L 370 354 L 365 358 L 364 346 L 360 339 L 358 329 L 361 315 L 371 309 L 383 308 Z',
    labelX: 434,
    labelY: 310,
    focusZoom: 2.25,
  },
  {
    id: 'karakalpak-ao',
    nameUz: 'Qoraqalpogʻiston Muxtor Viloyati (11.V.1925)',
    nameKaa: 'Qaraqalpaqstan Avtonomiyalı Wálayatı (11.V.1925)',
    nameRu: 'КАРА-КАЛПАКСКАЯ АО (11.V.1925)',
    shortUz: 'Qoraqalpogʻiston MV',
    shortKaa: 'Qaraqalpaqstan AW',
    dateLabel: '11.V.1925',
    color: '#a07a3c',
    strokeColor: '#78531b',
    capitalUz: 'Toʻrtkoʻl (1925–1932) → Nukus (1932 dan)',
    capitalKaa: 'Tórtkúl (1925–1932) → Nókis (1932 dan)',
    areaUz: 'Taxminan 113 ming kv.km (4 okrug: Toʻrtkoʻl, Chimboy, Xoʻjayli, Qoʻngʻirot)',
    areaKaa: 'Shama menen 113 mıń kv.km (Tórtkúl, Shımbay, Xojeli, Qońırat)',
    legalStatusUz: 'Muxtor Viloyat (1925–1930 Qozogʻiston ASSR, 1930–1936 RSFSR, 1936-yildan OʻzSSR tarkibida)',
    legalStatusKaa: 'Avtonomiyalı Wálayat (1932-jıldan QQASSR, 1936-jıldan ÓzSSR quramında)',
    populationUz: '304 539 kishi (1926-yil: 38,1% qoraqalpoqlar, 28,2% qozoqlar, 27,6% oʻzbeklar)',
    populationKaa: '304 539 adam (1926-jıl: 38,1% qaraqalpaqlar, 28,2% qazaqlar, 27,6% ózbekler)',
    decreeUz:
      '1925-yil 12–19-fevralda Toʻrtkoʻlda I Taʼsis syezdi boʻlib oʻtdi (Abu Qudabayev, Allayar Doʻstnazarov). 1925-yil 11-mayda RSFSR BMIQ tomonidan rasman tasdiqlandi.',
    decreeKaa:
      '1925-jıl 12–19-fevralda Tórtkúlde I Shólkemlestiriw siezdi ótti. 1925-jıl 11-mayda rásmiy tastıyıqlandı.',
    path: 'M 196 184 L 209 189 L 226 192 L 263 186 L 289 189 L 300 202 L 302 215 L 298 230 L 278 241 L 247 250 L 244 253 L 239 245 L 231 243 L 228 234 L 222 232 L 220 228 L 215 226 L 214 220 L 207 222 L 204 213 L 195 212 L 185 204 L 176 201 L 183 187 Z',
    labelX: 242,
    labelY: 194,
    focusZoom: 2.3,
  },
  {
    id: 'kara-kirghiz-ao',
    nameUz: 'Qora-Qirgʻiz Muxtor Viloyati (14.X.1924)',
    nameKaa: 'Qara-Qırǵız Avtonomiyalı Wálayatı (14.X.1924)',
    nameRu: 'КАРА-КИРГИЗСКАЯ АО (14.X.1924)',
    shortUz: 'Qora-Qirgʻiz MV',
    shortKaa: 'Qara-Qırǵız AW',
    dateLabel: '14.X.1924',
    color: '#5f6b2e',
    strokeColor: '#3f481c',
    capitalUz: 'Pishpek (1926-yildan Frunze / hozirgi Bishkek)',
    capitalKaa: 'Pishpek (Frunze / Bishkek)',
    areaUz: 'Taxminan 198 ming kv.km',
    areaKaa: 'Shama menen 198 mıń kv.km',
    legalStatusUz: 'RSFSR tarkibidagi Muxtor Viloyat (1926-yildan Qirgʻiziston ASSR, 1936-yildan Qirgʻiziston SSR)',
    legalStatusKaa: 'RSFSR quramındaǵı Avtonomiyalı Wálayat (1926-jıldan Qırǵızstan ASSR)',
    populationUz: '1926-yilgi roʻyxatda ~993 ming kishi',
    populationKaa: '1926-jılǵı esapta ~993 mıń adam',
    decreeUz:
      '1924-yil 14-oktabrda Turkiston ASSRning togʻli hududlari asosida tuzilib, 1925-yil mayda Qirgʻiziston Muxtor Viloyati deb qayta nomlandi.',
    decreeKaa:
      '1924-jıl 14-oktyabrde Túrkstan ASSRnıń tawlı aymaqları tiykarında dúzilgen.',
    path: 'M 599 199 L 603 199 L 602 223 L 598 229 L 593 232 L 592 236 L 573 244 L 565 255 L 543 257 L 538 269 L 504 268 L 495 272 L 463 279 L 443 286 L 443 289 L 447 289 L 462 283 L 486 279 L 481 284 L 479 300 L 482 309 L 491 318 L 485 318 L 480 314 L 476 304 L 478 296 L 474 293 L 471 294 L 471 296 L 426 296 L 424 293 L 420 296 L 411 295 L 411 284 L 421 285 L 421 290 L 424 292 L 425 289 L 430 287 L 426 283 L 427 279 L 440 278 L 446 272 L 449 273 L 455 268 L 463 267 L 464 261 L 461 257 L 453 255 L 451 251 L 444 248 L 440 243 L 431 244 L 419 250 L 414 247 L 404 247 L 416 241 L 437 225 L 477 200 L 502 202 L 523 212 L 530 212 Z',
    labelX: 526,
    labelY: 244,
    focusZoom: 2.0,
  },
]

// --- Historical Cities pinned precisely onto public/images/delimitation-1924-original.png (700x407) ---
export const HISTORICAL_SITES: HistoricalSite[] = [
  {
    id: 'samarqand',
    nameUz: 'Samarqand',
    nameKaa: 'Samarqand',
    nameRu: 'Самарканд',
    x: 336,
    y: 299,
    labelDx: 0,
    labelDy: 14,
    statusByYear: {
      1917: { typeUz: 'Samarqand viloyati markazi', typeKaa: 'Samarqand wálayatı orayı' },
      1920: { typeUz: 'Turkiston ASSR Samarqand viloyati', typeKaa: 'Túrkstan ASSR Samarqand wálayatı' },
      1924: { typeUz: '★ Oʻzbekiston SSR Bosh Poytaxti', typeKaa: '★ Ózbekstan SSR Bas Paytaxtı', isCapital: true },
      1925: { typeUz: '★ Oʻzbekiston SSR Poytaxti (1925–1930)', typeKaa: '★ Ózbekstan SSR Paytaxtı (1925–1930)', isCapital: true },
      1930: { typeUz: 'Poytaxt Toshkentga koʻchirilgach viloyat markazi', typeKaa: 'Paytaxt Tashkentke kóshirilgennen soń wálayat orayı' },
      1936: { typeUz: 'Tarixiy, ilmiy va madaniy markaz', typeKaa: 'Tariyxıy, ilimiy hám mádeniyat orayı' },
    },
    delimitationRoleUz:
      '1924-yilgi chegaralanishda Oʻzbekiston SSRning birinchi davlat poytaxti etib belgilangan (1925–1930). OʻzSSR Revkomi, vazirliklar va ilk oliy taʼlim maskanlari aynan Samarqandda faoliyat boshlagan.',
    delimitationRoleKaa:
      '1924-jılǵı shegaralanıwda Ózbekstan SSRnıń birinshi mámleketlik paytaxtı etip belgilengen (1925–1930).',
    descriptionUz: 'Asl arxiv xaritasida qoʻsh halqa (★ poytaxt belgisi) bilan koʻrsatilgan bosh markaz.',
    descriptionKaa: 'Arxiv kartasında qos sheńber (★ paytaxt belgisi) menen kórsetilgen bas oray.',
    articleSlug: 'milliy-hududiy-chegaralanish-va-qoraqalpogiston-1924-1925',
  },
  {
    id: 'tortkol',
    nameUz: 'Toʻrtkoʻl',
    nameKaa: 'Tórtkúl',
    nameRu: 'Турткуль',
    x: 234,
    y: 237,
    labelDx: 26,
    labelDy: 13,
    statusByYear: {
      1917: { typeUz: 'Petroaleksandrovsk (Amudaryo boʻlimi markazi)', typeKaa: 'Petroaleksandrovsk (Ámiwdárya bólimi orayı)' },
      1920: { typeUz: 'Turkiston ASSR Amudaryo viloyati markazi', typeKaa: 'Túrkstan ASSR Ámiwdárya wálayatı orayı' },
      1924: { typeUz: '◆ Qoraqalpogʻiston MV Markazi', typeKaa: '◆ Qaraqalpaqstan AW Orayı', isSubCapital: true },
      1925: { typeUz: '◆ Qoraqalpogʻiston MV Poytaxti (1925–1932)', typeKaa: '◆ Qaraqalpaqstan AW Paytaxtı (1925–1932)', isSubCapital: true },
      1930: { typeUz: 'Qoraqalpogʻiston ASSR poytaxti', typeKaa: 'Qaraqalpaqstan ASSR paytaxtı', isSubCapital: true },
      1936: { typeUz: 'Tarixiy shahar', typeKaa: 'Tariyxıy qala' },
    },
    delimitationRoleUz:
      '1925-yil 12–19-fevral kunlari Toʻrtkoʻlda Qoraqalpogʻiston Sovetlarining I Taʼsis syezdi oʻtkazilgan va Qoraqalpogʻiston Muxtor Viloyati rasman eʼlon qilingan.',
    delimitationRoleKaa:
      '1925-jıl 12–19-fevral kúnleri Tórtkúlde Qaraqalpaqstan Sovetleriniń I Shólkemlestiriw siezdi ótkerilgen hám Avtonomiya járiyalanǵan.',
    descriptionUz: 'Qoraqalpogʻistonning birinchi poytaxti (1925–1932). Amudaryo toshqini xavfi tufayli 1932-yilda poytaxt Nukusga koʻchirilgan.',
    descriptionKaa: 'Qaraqalpaqstannıń birinshi paytaxtı (1925–1932). Ámiwdárya tasqını qáwpi sebepli 1932-jılda paytaxt Nókiske kóshirilgen.',
    articleSlug: 'milliy-hududiy-chegaralanish-va-qoraqalpogiston-1924-1925',
  },
  {
    id: 'toshkent',
    nameUz: 'Toshkent',
    nameKaa: 'Tashkent',
    nameRu: 'Ташкент',
    x: 389,
    y: 244,
    statusByYear: {
      1917: { typeUz: 'Turkiston oʻlkasi markazi', typeKaa: 'Túrkstan úlkesi orayı' },
      1920: { typeUz: '★ Turkiston ASSR poytaxti', typeKaa: '★ Túrkstan ASSR paytaxtı', isCapital: true },
      1924: { typeUz: 'Chegaralanish komissiyasi qarorgohi', typeKaa: 'Shegaralanıw komissiyası orayı' },
      1925: { typeUz: 'Toshkent okrugi markazi', typeKaa: 'Tashkent okrugı orayı' },
      1930: { typeUz: '★ Oʻzbekiston SSR poytaxti (1930 dan)', typeKaa: '★ Ózbekstan SSR paytaxtı (1930 dan)', isCapital: true },
      1936: { typeUz: '★ Oʻzbekiston SSR poytaxti', typeKaa: '★ Ózbekstan SSR paytaxtı', isCapital: true },
    },
    delimitationRoleUz:
      '1924-yil 16-sentabrda Turkiston ASSR MIQ chegaralanish toʻgʻrisidagi tarixiy qarorni Toshkentda qabul qilgan; Sredazbyuro va milliy komissiyalar shu yerda ishlagan.',
    delimitationRoleKaa:
      '1924-jıl 16-sentyabrde Túrkstan OAK shegaralanıw qararın Tashkentte qabıl etken.',
    descriptionUz: '1930-yildan Oʻzbekistonning poytaxti.',
    descriptionKaa: '1930-jıldan Ózbekstannıń bas paytaxtı.',
    articleSlug: 'milliy-hududiy-chegaralanish-va-qoraqalpogiston-1924-1925',
  },
  {
    id: 'buxoro',
    nameUz: 'Buxoro',
    nameKaa: 'Buxara',
    nameRu: 'Бухара',
    x: 283,
    y: 289,
    statusByYear: {
      1917: { typeUz: 'Buxoro amirligi poytaxti', typeKaa: 'Buxara ámirshiligi paytaxtı', isCapital: true },
      1920: { typeUz: '★ Buxoro XSR poytaxti', typeKaa: '★ Buxara XSR paytaxtı', isCapital: true },
      1924: { typeUz: 'Oʻzbekiston SSR Zarafshon okrugi', typeKaa: 'Ózbekstan SSR Zarafshan okrugı' },
      1925: { typeUz: 'I Umumoʻzbek Sovetlari qurultoyi oʻrni', typeKaa: 'I Pútkil Ózbekstan Sovetleri qurultayı ornı' },
      1930: { typeUz: 'Tarixiy va ilmiy markaz', typeKaa: 'Tariyxıy hám ilimiy oray' },
      1936: { typeUz: 'Buxoro viloyati markazi', typeKaa: 'Buxara wálayatı orayı' },
    },
    delimitationRoleUz:
      '1924-yil 20-sentabrda V Butunbuxoro qurultoyida chegaralanishga rozilik berilgan. 1925-yil 13-fevralda aynan Buxoroda Oʻzbekiston SSR tuzilgani toʻgʻrisida Deklaratsiya qabul qilingan.',
    delimitationRoleKaa:
      '1925-jıl 13-fevralda Buxarada Ózbekstan SSR dúzilgenligi haqqında Deklaraciya daǵaza etilgen.',
    descriptionUz: 'Fayzulla Xoʻjayev va Abdurauf Fitrat vatani, jadidchilik markazi.',
    descriptionKaa: 'Fayzulla Xojayev hám Fitrat watanı, jadidshilik orayı.',
    articleSlug: 'xorazm-va-buxoro-xalq-respublikalari-1920-1924',
  },
  {
    id: 'xiva',
    nameUz: 'Xiva',
    nameKaa: 'Xiywa',
    nameRu: 'Хива',
    x: 216,
    y: 230,
    labelDx: -22,
    labelDy: 13,
    statusByYear: {
      1917: { typeUz: 'Xiva xonligi poytaxti', typeKaa: 'Xiywa xanlıǵı paytaxtı', isCapital: true },
      1920: { typeUz: '★ Xorazm XSR poytaxti', typeKaa: '★ Xorezm XSR paytaxtı', isCapital: true },
      1924: { typeUz: 'OʻzSSR Xorazm okrugi markazi', typeKaa: 'ÓzSSR Xorezm okrugı orayı' },
      1925: { typeUz: 'Tarixiy qalʼa shahri', typeKaa: 'Tariyxıy qala' },
      1930: { typeUz: 'Xorazm okrugi shahri', typeKaa: 'Xorezm okrugı qalası' },
      1936: { typeUz: 'Tarixiy meros shahri', typeKaa: 'Tariyxıy miyras qalası' },
    },
    delimitationRoleUz:
      '1924-yil 29-oktabrda V Butunxorazm qurultoyi Xorazmning oʻzbek tumanlarini Oʻzbekiston SSRga, qoraqalpoq tumanlarini Qoraqalpogʻiston MVga va turkman tumanlarini Turkmaniston SSRga oʻtkazishni tasdiqladi.',
    delimitationRoleKaa:
      'Shegaralanıw nátiyjesinde Xorezmniń ózbek rayonları Ózbekstanǵa, qaraqalpaq rayonları Qaraqalpaqstanǵa, túrkmen rayonları Túrkmenstanǵa qosıldı.',
    descriptionUz: 'Ichan qalʼa majmuasi va qadimiy Xorazm davlatchiligi markazi.',
    descriptionKaa: 'Iyshan qala kompleksi hám áyyemgi Xorezm mámleketshiligi orayı.',
    articleSlug: 'xorazm-va-buxoro-xalq-respublikalari-1920-1924',
  },
  {
    id: 'ashxobod',
    nameUz: 'Ashxobod',
    nameKaa: 'Ashxabad',
    nameRu: 'Ашхабад',
    x: 164,
    y: 329,
    labelDx: 0,
    labelDy: -11,
    statusByYear: {
      1917: { typeUz: 'Kaspiyorti viloyati markazi', typeKaa: 'Kaspayanı wálayatı orayı' },
      1920: { typeUz: 'Poltoratsk (Turkiston ASSR)', typeKaa: 'Poltoratsk (Túrkstan ASSR)' },
      1924: { typeUz: '★ Turkmaniston SSR poytaxti', typeKaa: '★ Túrkmenstan SSR paytaxtı', isCapital: true },
      1925: { typeUz: '★ Turkmaniston SSR poytaxti', typeKaa: '★ Túrkmenstan SSR paytaxtı', isCapital: true },
      1930: { typeUz: '★ Turkmaniston SSR poytaxti', typeKaa: '★ Túrkmenstan SSR paytaxtı', isCapital: true },
      1936: { typeUz: '★ Turkmaniston SSR poytaxti', typeKaa: '★ Túrkmenstan SSR paytaxtı', isCapital: true },
    },
    delimitationRoleUz: '1924-yil 27-oktabrda tashkil topgan Turkmaniston SSRning bosh poytaxti.',
    delimitationRoleKaa: '1924-jıl 27-oktyabrde dúzilgen Túrkmenstan SSRnıń bas paytaxtı.',
    descriptionUz: 'Arxiv xaritasida qoʻsh halqa (★ poytaxt) bilan belgilangan.',
    descriptionKaa: 'Arxiv kartasında qos sheńber (★ paytaxt) menen belgilengen.',
  },
  {
    id: 'dushanbe',
    nameUz: 'Dushanbe',
    nameKaa: 'Dushanbe',
    nameRu: 'Душанбе',
    x: 376,
    y: 328,
    labelDx: -16,
    labelDy: 14,
    statusByYear: {
      1917: { typeUz: 'Sharqiy Buxoro bekligi', typeKaa: 'Shıǵıs Buxara bekligi' },
      1920: { typeUz: 'Dyushambe qishlogʻi', typeKaa: 'Dyushambe awılı' },
      1924: { typeUz: '★ Tojikiston ASSR markazi (OʻzSSR)', typeKaa: '★ Tájikstan ASSR orayı (ÓzSSR)', isCapital: true },
      1925: { typeUz: '★ Tojikiston ASSR poytaxti', typeKaa: '★ Tájikstan ASSR paytaxtı', isCapital: true },
      1930: { typeUz: '★ Tojikiston SSR poytaxti (Stalinobod)', typeKaa: '★ Tájikstan SSR paytaxtı (Stalinabad)', isCapital: true },
      1936: { typeUz: '★ Tojikiston SSR poytaxti', typeKaa: '★ Tájikstan SSR paytaxtı', isCapital: true },
    },
    delimitationRoleUz: '1924-yil 14-oktabrda Oʻzbekiston SSR tarkibida tuzilgan Tojikiston ASSR poytaxti.',
    delimitationRoleKaa: '1924-jıl 14-oktyabrde Ózbekstan SSR quramında dúzilgen Tájikstan ASSR paytaxtı.',
    descriptionUz: 'Hisor vodiysida joylashgan markaziy shahar.',
    descriptionKaa: 'Hisar oypatlıǵında ornalasqan oraylıq qala.',
  },
  {
    id: 'xorug',
    nameUz: 'Xorugʻ',
    nameKaa: 'Xorug',
    nameRu: 'Хорог',
    x: 438,
    y: 351,
    labelDx: 14,
    labelDy: 13,
    statusByYear: {
      1917: { typeUz: 'Pomir chegara posti', typeKaa: 'Pomir shegara postı' },
      1920: { typeUz: 'Sharqiy Pomir okrugi', typeKaa: 'Shıǵıs Pomir okrugı' },
      1924: { typeUz: 'Togʻli Badaxshon MV markazi', typeKaa: 'Tawlı Badaxshan AW orayı' },
      1925: { typeUz: 'Togʻli Badaxshon markazi', typeKaa: 'Tawlı Badaxshan orayı' },
      1930: { typeUz: 'Pomir markazi', typeKaa: 'Pomir orayı' },
      1936: { typeUz: 'Togʻli Badaxshon markazi', typeKaa: 'Tawlı Badaxshan orayı' },
    },
    delimitationRoleUz: '1925-yil 2-yanvarda tashkil topgan Togʻli Badaxshon Muxtor Viloyati markazi.',
    delimitationRoleKaa: '1925-jıl 2-yanvarda dúzilgen Tawlı Badaxshan Avtonomiyalı Wálayatı orayı.',
    descriptionUz: 'Pomir togʻlaridagi strategik hudud markazi.',
    descriptionKaa: 'Pomir tawlarındaǵı strategiyalıq aymaq orayı.',
  },
  {
    id: 'pishpek',
    nameUz: 'Pishpek (Bishkek)',
    nameKaa: 'Pishpek (Bishkek)',
    nameRu: 'Пишпек',
    x: 484,
    y: 209,
    labelDx: 0,
    labelDy: 14,
    statusByYear: {
      1917: { typeUz: 'Yettisuv viloyati uyezdi', typeKaa: 'Jetisuw wálayatı uyezdi' },
      1920: { typeUz: 'Turkiston ASSR shahri', typeKaa: 'Túrkstan ASSR qalası' },
      1924: { typeUz: '★ Qora-Qirgʻiz MV markazi', typeKaa: '★ Qara-Qırǵız AW orayı', isCapital: true },
      1925: { typeUz: '★ Qirgʻiziston MV poytaxti', typeKaa: '★ Qırǵızstan AW paytaxtı', isCapital: true },
      1930: { typeUz: '★ Qirgʻiziston ASSR poytaxti', typeKaa: '★ Qırǵızstan ASSR paytaxtı', isCapital: true },
      1936: { typeUz: '★ Qirgʻiziston SSR poytaxti', typeKaa: '★ Qırǵızstan SSR paytaxtı', isCapital: true },
    },
    delimitationRoleUz: '1924-yil 14-oktabrda tuzilgan Qora-Qirgʻiz Muxtor Viloyatining bosh markazi.',
    delimitationRoleKaa: '1924-jıl 14-oktyabrde dúzilgen Qara-Qırǵız Avtonomiyalı Wálayatınıń bas orayı.',
    descriptionUz: 'Chuy vodiysidagi maʼmuriy markaz.',
    descriptionKaa: 'Chuy oypatlıǵındaǵı administrativlik oray.',
  },
  {
    id: 'alma-ata',
    nameUz: 'Olmaota',
    nameKaa: 'Almata',
    nameRu: 'Алма-Ата',
    x: 528,
    y: 194,
    labelDx: 0,
    labelDy: -11,
    statusByYear: {
      1917: { typeUz: 'Verniy (Yettisuv viloyati markazi)', typeKaa: 'Verniy (Jetisuw wálayatı orayı)' },
      1920: { typeUz: 'Yettisuv viloyati', typeKaa: 'Jetisuw wálayatı' },
      1924: { typeUz: 'Qozogʻiston ASSR janubi-sharqiy markazi', typeKaa: 'Qazaqstan ASSR qubla-shıǵıs orayı' },
      1925: { typeUz: 'Qozogʻiston ASSR shahri', typeKaa: 'Qazaqstan ASSR qalası' },
      1930: { typeUz: '★ Qozogʻiston ASSR poytaxti (1929 dan)', typeKaa: '★ Qazaqstan ASSR paytaxtı (1929 dan)', isCapital: true },
      1936: { typeUz: '★ Qozogʻiston SSR poytaxti', typeKaa: '★ Qazaqstan SSR paytaxtı', isCapital: true },
    },
    delimitationRoleUz: 'Yettisuv viloyatining Qozogʻiston ASSRga oʻtkazilgan yirik shahri (1929-yildan poytaxt).',
    delimitationRoleKaa: 'Jetisuw wálayatınıń Qazaqstan ASSRge ótkerilgen iri qalası.',
    descriptionUz: 'Tyan-Shan etaklaridagi yirik markaz.',
    descriptionKaa: 'Tyanshan eteklerindegi iri oray.',
  },
  {
    id: 'kazalinsk',
    nameUz: 'Qazali (Kazalinsk)',
    nameKaa: 'Qazalı (Kazalinsk)',
    nameRu: 'Казалинск',
    x: 248,
    y: 126,
    statusByYear: {
      1917: { typeUz: 'Sirdaryo viloyati qalʼa shahri', typeKaa: 'Sırdárya wálayatı qorǵan qalası' },
      1920: { typeUz: 'Turkiston ASSR temir yoʻl punkti', typeKaa: 'Túrkstan ASSR temirjol punktı' },
      1924: { typeUz: 'Qozogʻiston ASSR Sirdaryo okrugi', typeKaa: 'Qazaqstan ASSR Sırdárya okrugı' },
      1925: { typeUz: 'Orolboʻyi temir yoʻl stansiyasi', typeKaa: 'Aralboyı temirjol stanciyası' },
      1930: { typeUz: 'Transport tuguni', typeKaa: 'Transport túyini' },
      1936: { typeUz: 'Qiziloʻrda viloyati shahri', typeKaa: 'Qızılorda wálayatı qalası' },
    },
    delimitationRoleUz: 'Sirdaryo quyi oqimi va Orenburg–Toshkent temir yoʻlidagi strategik shahar.',
    delimitationRoleKaa: 'Sırdárya tómengi aǵımı hám Orenburg–Tashkent temirjolındaǵı strategiyalıq qala.',
    descriptionUz: 'Orolboʻyining shimoliy darvozasi.',
    descriptionKaa: 'Aralboyınıń arqa dárwazası.',
  },
]

// --- 8 Chronological Auto-Play Steps with Animated Geo-Campaign Vectors ---
const DELIMITATION_STEPS: DelimitationStep[] = [
  {
    id: 'step-campaigns-1920',
    stepNumber: 1,
    titleUz: '1919–1920: Shimoldan Turkiston, Xiva va Buxoro tomon yurishlar',
    titleKaa: '1919–1920: Arqadan Túrkstan, Xiywa hám Buxaraǵa qaray júrisler',
    shortNoteUz:
      '1919–1920 — Shimoldan Orenburg–Toshkent temir yoʻli orqali Toshkent, Xiva va Buxoro tomon harbiy-siyosiy yurishlar amalga oshirildi.',
    shortNoteKaa:
      '1919–1920 — Arqadan Orenburg–Tashkent temirjolı arqalı Tashkent, Xiywa hám Buxaraǵa áskeriy-siyasiy júrisler ámelge asırıldı.',
    dateLabelUz: '1919 — 1920-yillar',
    dateLabelKaa: '1919 — 1920-jıllar',
    territoryId: undefined,
    siteId: 'xiva',
    originFocusX: 235,
    originFocusY: 110,
    originZoom: 1.55,
    focusX: 318,
    focusY: 248,
    focusZoom: 1.5,
    cardCorner: 'bottom-left',
    campaignVectors: [
      {
        id: 'vec-rsf-toshkent',
        fromX: 30.0,
        fromY: 12.0,
        toX: 55.6,
        toY: 60.0,
        curveOffset: -5.5,
        fromLabelUz: 'Shimol / RSFSR',
        fromLabelKaa: 'Arqa / RSFSR',
        toLabelUz: 'Toshkent',
        toLabelKaa: 'Tashkent',
        isPrimary: true,
      },
      {
        id: 'vec-rsf-xiva',
        fromX: 34.5,
        fromY: 29.0,
        toX: 30.9,
        toY: 56.5,
        curveOffset: -6.0,
        fromLabelUz: 'Orolboʻyi / Qazali',
        fromLabelKaa: 'Aralboyı / Qazalı',
        toLabelUz: 'Xiva (XXSR)',
        toLabelKaa: 'Xiywa (XXSR)',
      },
      {
        id: 'vec-tosh-buxoro',
        fromX: 55.6,
        fromY: 60.0,
        toX: 40.4,
        toY: 71.0,
        curveOffset: 5.0,
        fromLabelUz: 'Toshkent',
        fromLabelKaa: 'Tashkent',
        toLabelUz: 'Buxoro (BXSR)',
        toLabelKaa: 'Buxara (BXSR)',
      },
    ],
    descriptionUz:
      'Turkfront qoʻshinlari Orenburg–Qazali–Toshkent yoʻnalishi boʻylab kirib keldi; 1920-yil fevralda Xiva xonligi (XXSR), sentabrda Buxoro amirligi (BXSR) tugatilib Xalq Sovet Respublikalari tuzildi.',
    descriptionKaa:
      'Túrkfront kúshleri Orenburg–Qazalı–Tashkent baǵdarı boylap kirip keldi; 1920-jılı Xiywa hám Buxarada Xalıq Sovet Respublikaları dúzildi.',
    decreeUz: '1920-yilda Xorazm XSR (aprel) va Buxoro XSR (sentabr) tashkil etildi.',
    decreeKaa: '1920-jılda Xorezm XSR (aprel) hám Buxara XSR (sentyabr) dúzildi.',
  },
  {
    id: 'step-commission-1924',
    stepNumber: 2,
    titleUz: 'Chegaralanish qarorlari: Toshkent markazida birlashuv',
    titleKaa: 'Shegaralanıw qararları: Tashkent orayında muwapıqlasıw',
    shortNoteUz:
      '1924-yil iyun–sentabr — Buxoro, Xorazm va Turkiston vakillari Toshkentdagi hududiy komissiyalarda yangi respublikalar loyihasini tasdiqladi.',
    shortNoteKaa:
      '1924-jıl iyun–sentyabr — Buxara, Xorezm hám Túrkstan wákilleri Tashkentte jańa respublikalar shegarasın tastıyıqladı.',
    dateLabelUz: '1924-yil iyun — sentabr',
    dateLabelKaa: '1924-jıl iyun — sentyabr',
    territoryId: undefined,
    siteId: 'toshkent',
    originFocusX: 268,
    originFocusY: 266,
    originZoom: 1.65,
    focusX: 389,
    focusY: 244,
    focusZoom: 1.9,
    cardCorner: 'top-left',
    campaignVectors: [
      {
        id: 'vec-buxoro-toshkent',
        fromX: 40.4,
        fromY: 71.0,
        toX: 55.6,
        toY: 60.0,
        curveOffset: -4.5,
        fromLabelUz: 'Buxoro XSR',
        fromLabelKaa: 'Buxara XSR',
        toLabelUz: 'Toshkent markazi',
        toLabelKaa: 'Tashkent orayı',
        isPrimary: true,
      },
      {
        id: 'vec-xiva-toshkent',
        fromX: 30.9,
        fromY: 56.5,
        toX: 55.6,
        toY: 60.0,
        curveOffset: -6.5,
        fromLabelUz: 'Xorazm XSR',
        fromLabelKaa: 'Xorezm XSR',
        toLabelUz: 'Toshkent markazi',
        toLabelKaa: 'Tashkent orayı',
      },
    ],
    descriptionUz:
      '1924-yil 16-sentabrda Toshkentda Turkiston ASSR MIQ, 20-sentabrda V Butunbuxoro va 29-oktabrda V Butunxorazm qurultoylari chegaralanishga rozilik berdi.',
    descriptionKaa:
      '1924-jıl 16-sentyabrde Tashkentte Túrkstan OAK, 20-sentyabrde Buxara qurultayı shegaralanıw qararın qabıl etti.',
    decreeUz: '1924-yil 12-iyunda chegaralanish boʻyicha oliy siyosiy qaror qabul qilingan edi.',
    decreeKaa: '1924-jıl 12-iyunda shegaralanıw haqqında rásmiy qarar qabıllanǵan edi.',
  },
  {
    id: 'step-tajik',
    stepNumber: 3,
    titleUz: 'Tojikiston ASSRning Sharqiy Buxorodan ajratilishi',
    titleKaa: 'Tájikstan ASSRnıń Shıǵıs Buxaradan ajıratılıwı',
    shortNoteUz:
      '1924-yil 14-oktabr — Sharqiy Buxoro va Pomir hududlari Buxoro XSRdan ajratilib, OʻzSSR tarkibida Tojikiston ASSR tuzildi.',
    shortNoteKaa:
      '1924-jıl 14-oktyabr — Shıǵıs Buxara hám Pomir jerleri bóliniw arqalı ÓzSSR quramında Tájikstan ASSR dúzildi.',
    dateLabelUz: '1924-yil 14-oktabr',
    dateLabelKaa: '1924-jıl 14-oktyabr',
    territoryId: 'tajik-assr',
    siteId: 'dushanbe',
    originFocusX: 305,
    originFocusY: 295,
    originZoom: 1.85,
    focusX: 416,
    focusY: 328,
    focusZoom: 2.15,
    cardCorner: 'top-left',
    campaignVectors: [
      {
        id: 'vec-buxoro-dushanbe',
        fromX: 40.4,
        fromY: 71.0,
        toX: 53.7,
        toY: 80.6,
        curveOffset: 5.5,
        fromLabelUz: 'Buxoro XSR',
        fromLabelKaa: 'Buxara XSR',
        toLabelUz: 'Dushanbe (TojASSR)',
        toLabelKaa: 'Dushanbe (TájASSR)',
        isPrimary: true,
      },
      {
        id: 'vec-fargona-xorug',
        fromX: 59.5,
        fromY: 66.0,
        toX: 62.6,
        toY: 86.2,
        curveOffset: -4.0,
        fromLabelUz: 'Turkiston ASSR',
        fromLabelKaa: 'Túrkstan ASSR',
        toLabelUz: 'Xorugʻ (Pomir)',
        toLabelKaa: 'Xorug (Pomir)',
      },
    ],
    descriptionUz:
      'Sharqiy Buxoro va Pomir yerlarida Oʻzbekiston SSR tarkibida Tojikiston Muxtor Sovet Sotsialistik Respublikasi tuzildi (1929-yilgacha OʻzSSR tarkibida boʻlgan).',
    descriptionKaa:
      'Shıǵıs Buxara hám Pomir jerlerinde Ózbekstan SSR quramında Tájikstan ASSR dúzildi.',
    decreeUz: 'Poytaxti Dyushambe (Dushanbe) etib belgilandi.',
    decreeKaa: 'Paytaxtı Dyushambe (Dushanbe) etip belgilendi.',
  },
  {
    id: 'step-kara-kirghiz',
    stepNumber: 4,
    titleUz: 'Qora-Qirgʻiz Muxtor Viloyatining ajratilishi',
    titleKaa: 'Qara-Qırǵız Avtonomiyalı Wálayatınıń ajıratılıwı',
    shortNoteUz:
      '1924-yil 14-oktabr — Turkiston ASSRning sharqiy togʻli viloyatlari ajratilib, Pishpek markazida Qora-Qirgʻiz MV tashkil topdi.',
    shortNoteKaa:
      '1924-jıl 14-oktyabr — Túrkstan ASSRnıń shıǵıs tawlı wálayatları bóliniw arqalı Pishpekte Qara-Qırǵız AW dúzildi.',
    dateLabelUz: '1924-yil 14-oktabr',
    dateLabelKaa: '1924-jıl 14-oktyabr',
    territoryId: 'kara-kirghiz-ao',
    siteId: 'pishpek',
    originFocusX: 392,
    originFocusY: 244,
    originZoom: 1.85,
    focusX: 508,
    focusY: 220,
    focusZoom: 2.0,
    cardCorner: 'top-left',
    campaignVectors: [
      {
        id: 'vec-toshkent-pishpek',
        fromX: 55.6,
        fromY: 60.0,
        toX: 69.1,
        toY: 51.4,
        curveOffset: -5.0,
        fromLabelUz: 'Turkiston ASSR',
        fromLabelKaa: 'Túrkstan ASSR',
        toLabelUz: 'Pishpek (Qora-Qirgʻiz MV)',
        toLabelKaa: 'Pishpek (Qara-Qırǵız AW)',
        isPrimary: true,
      },
    ],
    descriptionUz:
      'Turkiston ASSR tarkibidagi qirgʻizlar yashaydigan Tyan-Shan va Issiqkoʻl viloyatlari ajratilib, RSFSR tarkibida Qora-Qirgʻiz muxtor viloyati tuzildi.',
    descriptionKaa:
      'Túrkstan ASSR quramındaǵı Tyanshan hám Íssıqkól aymaqları bólinip, Qara-Qırǵız avtonomiyası dúzildi.',
    decreeUz: 'Markazi Pishpek (hozirgi Bishkek) shahri.',
    decreeKaa: 'Orayı Pishpek (házirgi Bishkek) qalası.',
  },
  {
    id: 'step-uzbek',
    stepNumber: 5,
    titleUz: 'Oʻzbekiston SSR chegaralarining ajratilishi va Samarqand',
    titleKaa: 'Ózbekstan SSR shegaralarınıń ajıratılıwı hám Samarqand',
    shortNoteUz:
      '1924-yil 27-oktabr — Turkiston ASSR, Buxoro va Xorazm hududlaridan Oʻzbekiston SSR chegaralari ajratilib, Samarqand poytaxt etildi.',
    shortNoteKaa:
      '1924-jıl 27-oktyabr — Túrkstan ASSR, Buxara hám Xorezm jerlerinen Ózbekstan SSR shegaraları ajıratılıp, Samarqand paytaxt boldı.',
    dateLabelUz: '1924-yil 27-oktabr',
    dateLabelKaa: '1924-jıl 27-oktyabr',
    territoryId: 'uzbekistan-ssr',
    siteId: 'samarqand',
    originFocusX: 292,
    originFocusY: 256,
    originZoom: 1.68,
    focusX: 336,
    focusY: 278,
    focusZoom: 1.95,
    cardCorner: 'top-left',
    campaignVectors: [
      {
        id: 'vec-tosh-samarqand',
        fromX: 55.6,
        fromY: 60.0,
        toX: 48.0,
        toY: 73.5,
        curveOffset: -4.0,
        fromLabelUz: 'Turkiston ASSR',
        fromLabelKaa: 'Túrkstan ASSR',
        toLabelUz: 'Samarqand (OʻzSSR)',
        toLabelKaa: 'Samarqand (ÓzSSR)',
        isPrimary: true,
      },
      {
        id: 'vec-buxoro-samarqand',
        fromX: 40.4,
        fromY: 71.0,
        toX: 48.0,
        toY: 73.5,
        curveOffset: 3.5,
        fromLabelUz: 'Buxoro XSR',
        fromLabelKaa: 'Buxara XSR',
        toLabelUz: 'Samarqand',
        toLabelKaa: 'Samarqand',
      },
      {
        id: 'vec-xiva-samarqand',
        fromX: 30.9,
        fromY: 56.5,
        toX: 48.0,
        toY: 73.5,
        curveOffset: -5.5,
        fromLabelUz: 'Xorazm XSR',
        fromLabelKaa: 'Xorezm XSR',
        toLabelUz: 'Samarqand',
        toLabelKaa: 'Samarqand',
      },
    ],
    descriptionUz:
      'SSSR MIQ II sessiyasida Oʻzbekiston SSR tashkil etildi. Samarqand yangi ittifoqdosh respublikaning birinchi poytaxti etib belgilandi (1925–1930). Aholisi ~4,45 mln kishi.',
    descriptionKaa:
      'SSSR OAK II sessiyasında Ózbekstan SSR dúzildi. Samarqand respublikanıń birinshi paytaxtı etip belgilendi (1925–1930).',
    decreeUz: '1924-yil 18-noyabrda Fayzulla Xoʻjayev OʻzSSR Revkomi raisi etib tayinlandi.',
    decreeKaa: '1924-jıl 18-noyabrde Fayzulla Xojayev ÓzSSR Revkomı baslıǵı etip tayınlandı.',
  },
  {
    id: 'step-turkmen',
    stepNumber: 6,
    titleUz: 'Turkmaniston SSRning gʻarbiy hududlardan tuzilishi',
    titleKaa: 'Túrkmenstan SSRnıń batıs aymaqlardan dúziliwi',
    shortNoteUz:
      '1924-yil 27-oktabr — Kaspiyorti viloyati hamda Xorazm va Buxoroning turkman tumanlari birlashtirilib Turkmaniston SSR ajratildi.',
    shortNoteKaa:
      '1924-jıl 27-oktyabr — Kaspayanı wálayatı hám Xorezm–Buxaranıń túrkmen rayonlarınan Túrkmenstan SSR ajıratıldı.',
    dateLabelUz: '1924-yil 27-oktabr',
    dateLabelKaa: '1924-jıl 27-oktyabr',
    territoryId: 'turkmen-ssr',
    siteId: 'ashxobod',
    originFocusX: 296,
    originFocusY: 256,
    originZoom: 1.55,
    focusX: 168,
    focusY: 304,
    focusZoom: 1.85,
    cardCorner: 'top-right',
    campaignVectors: [
      {
        id: 'vec-turk-ashxobod',
        fromX: 55.6,
        fromY: 60.0,
        toX: 23.4,
        toY: 80.8,
        curveOffset: -7.5,
        fromLabelUz: 'Turkiston ASSR',
        fromLabelKaa: 'Túrkstan ASSR',
        toLabelUz: 'Ashxobod (TurkSSR)',
        toLabelKaa: 'Ashxabad (TúrkSSR)',
        isPrimary: true,
      },
      {
        id: 'vec-xorazm-ashxobod',
        fromX: 30.9,
        fromY: 56.5,
        toX: 23.4,
        toY: 80.8,
        curveOffset: -5.0,
        fromLabelUz: 'Xorazm / Buxoro',
        fromLabelKaa: 'Xorezm / Buxara',
        toLabelUz: 'Turkmaniston SSR',
        toLabelKaa: 'Túrkmenstan SSR',
      },
    ],
    descriptionUz:
      'Turkistonning Kaspiyorti viloyati hamda Xorazm va Buxorodagi turkman tumanlari birlashtirilib, ittifoqdosh Turkmaniston SSR tuzildi.',
    descriptionKaa:
      'Túrkstannıń Kaspayanı wálayatı hámde Xiywa hám Buxaradaǵı túrkmen rayonları birlestirilip, Túrkmenstan SSR dúzildi.',
    decreeUz: 'Poytaxti Poltoratsk (Ashxobod) shahri boʻldi.',
    decreeKaa: 'Paytaxtı Poltoratsk (Ashxabad) qalası boldı.',
  },
  {
    id: 'step-karakalpak',
    stepNumber: 7,
    titleUz: 'Qoraqalpogʻiston Muxtor Viloyatining Toʻrtkoʻlda ajratilishi',
    titleKaa: 'Qaraqalpaqstan Avtonomiyalı Wálayatınıń Tórtkúlde bóliniwi',
    shortNoteUz:
      '1925-yil fevral–may — Amudaryo boʻlimi va Xorazm shimoliy tumanlari ajratilib, Toʻrtkoʻl markazida Qoraqalpogʻiston MV tashkil etildi.',
    shortNoteKaa:
      '1925-jıl fevral–may — Ámiwdárya bólimi hám Xorezm arqasınan Tórtkúl orayında Qaraqalpaqstan AW dúzildi.',
    dateLabelUz: '1925-yil 12–19-fevral / 11-may',
    dateLabelKaa: '1925-jıl 12–19-fevral / 11-may',
    territoryId: 'karakalpak-ao',
    siteId: 'tortkol',
    originFocusX: 318,
    originFocusY: 222,
    originZoom: 1.85,
    focusX: 248,
    focusY: 214,
    focusZoom: 2.25,
    cardCorner: 'bottom-left',
    campaignVectors: [
      {
        id: 'vec-amudarya-tortkol',
        fromX: 43.0,
        fromY: 50.0,
        toX: 33.4,
        toY: 58.2,
        curveOffset: -4.0,
        fromLabelUz: 'Amudaryo boʻlimi (TASSR)',
        fromLabelKaa: 'Ámiwdárya bólimi',
        toLabelUz: 'Toʻrtkoʻl (Qoraqalpoq MV)',
        toLabelKaa: 'Tórtkúl (Qaraqalpaq AW)',
        isPrimary: true,
      },
      {
        id: 'vec-xorazm-qqao',
        fromX: 28.5,
        fromY: 51.0,
        toX: 33.4,
        toY: 58.2,
        curveOffset: 3.5,
        fromLabelUz: 'Qoʻngʻirot–Xoʻjayli (XXSR)',
        fromLabelKaa: 'Qońırat–Xojeli (XXSR)',
        toLabelUz: 'Toʻrtkoʻl',
        toLabelKaa: 'Tórtkúl',
      },
    ],
    descriptionUz:
      'Toʻrtkoʻlda I Taʼsis syezdi boʻlib oʻtdi. Allayar Doʻstnazarov va Abu Qudabayev rahbarligida Toʻrtkoʻl, Chimboy, Xoʻjayli va Qoʻngʻirot okruglari birlashtirildi.',
    descriptionKaa:
      'Tórtkúlde I Shólkemlestiriw siezdi ótti. Allayar Dosnazarov hám Ábiw Qudabaev basshılıǵında 4 okrug birlestirildi.',
    decreeUz: 'Birinchi poytaxti Toʻrtkoʻl (1925–1932). 1925-yil 11-mayda RSFSR BMIQ tasdiqladi.',
    decreeKaa: 'Birinshi paytaxtı Tórtkúl (1925–1932). 1925-jıl 11-mayda rásmiy tastıyıqlandı.',
  },
  {
    id: 'step-final',
    stepNumber: 8,
    titleUz: 'Qozogʻiston ASSR kengayishi va 1925-yil yakuniy xaritasi',
    titleKaa: 'Qazaqstan ASSR keńeyiwi hám 1925-jıl juwmaqlawshı kartası',
    shortNoteUz:
      '1925-yil — Turkiston ASSRning Sirdaryo va Yettisuv viloyatlari Qozogʻiston ASSRga qoʻshilib, 6 birlikdan iborat yangi xarita yakunlandi.',
    shortNoteKaa:
      '1925-jıl — Sırdárya hám Jetisuw wálayatları Qazaqstan ASSRǵa qosılıp, 6 birlikten ibarat jańa karta juwmaqlandı.',
    dateLabelUz: '1925-yil aprel — yakuniy natija',
    dateLabelKaa: '1925-jıl aprel — juwmaqlawshı nátiyje',
    territoryId: 'kazakh-assr',
    siteId: 'kazalinsk',
    originFocusX: 389,
    originFocusY: 220,
    originZoom: 1.5,
    focusX: 350,
    focusY: 204,
    focusZoom: 1.0,
    cardCorner: 'bottom-left',
    campaignVectors: [
      {
        id: 'vec-sirdaryo-kazakh',
        fromX: 54.0,
        fromY: 54.0,
        toX: 37.5,
        toY: 28.0,
        curveOffset: 5.5,
        fromLabelUz: 'Sirdaryo viloyati (TASSR)',
        fromLabelKaa: 'Sırdárya wálayatı',
        toLabelUz: 'Qozogʻiston ASSR',
        toLabelKaa: 'Qazaqstan ASSR',
        isPrimary: true,
      },
      {
        id: 'vec-yettisuv-kazakh',
        fromX: 69.0,
        fromY: 46.0,
        toX: 62.0,
        toY: 22.0,
        curveOffset: -5.0,
        fromLabelUz: 'Yettisuv (TASSR)',
        fromLabelKaa: 'Jetisuw (TASSR)',
        toLabelUz: 'Qozogʻiston ASSR',
        toLabelKaa: 'Qazaqstan ASSR',
      },
    ],
    descriptionUz:
      'Sirdaryo va Yettisuv viloyatlari qoʻshilib Qozogʻiston ASSR kengaydi va milliy-davlat chegaralanishi yakunlandi. 1936-yilda Qoraqalpogʻiston ASSR OʻzSSR tarkibiga kirdi.',
    descriptionKaa:
      'Sırdárya hám Jetisuw wálayatları qosılıp Qazaqstan ASSR keńeydi hám milliy shegaralanıw juwmaqlandı.',
    decreeUz: 'Asl 1924–1925 arxiv xaritasi: 6 ta milliy davlat va muxtor birlik.',
    decreeKaa: 'Asıl 1924–1925 arxiv kartası: 6 milliy mámleket hám avtonomiyalı birlik.',
  },
]

const PRE_1924_BOUNDARIES = [
  // Kazakh ASSR / Turkestan ASSR border: Aral NE coast -> above Kazalinsk -> SW Balkhash
  'M 237 108 L 246 98 L 249 88 L 252 76 L 259 73 L 266 76 L 269 86 L 274 94 L 286 100 L 302 102 L 320 104 L 334 114 L 344 128 L 354 146 L 362 158 L 376 162 L 390 160 L 402 158 L 418 160 L 434 164 L 452 168 L 464 164 L 474 151',
  // Kazakh ASSR / Turkestan ASSR border (east of Lake Balkhash): NE Balkhash -> USSR border
  'M 548 92 L 556 84 L 558 74 L 564 68 L 574 62 L 582 54 L 588 56 L 594 64 L 604 74 L 614 76 L 624 72 L 628 66',
  // Aral Sea W coast -> south of Turtkul -> across Bukhara/Samarkand -> Pamir
  'M 176 180 L 172 188 L 174 196 L 186 196 L 198 210 L 210 224 L 222 238 L 228 242 L 246 238 L 268 236 L 292 236 L 302 238 L 310 246 L 316 254 L 324 264 L 334 270 L 338 278 L 332 284 L 322 288 L 316 294 L 320 302 L 334 306 L 352 308 L 372 310 L 392 310 L 408 305 L 422 300 L 436 298 L 448 302 L 458 310 L 468 320 L 473 332 L 474 344',
  // Bukhara / Turkestan internal split toward Afghanistan
  'M 362 310 L 362 326 L 359 342 L 354 354',
  // Transcaspian (Turkestan ASSR) / Khorezm-Bukhara border across Turkmen SSR down to Amudarya
  'M 102 242 L 116 244 L 132 246 L 148 246 L 164 244 L 174 246 L 186 249 L 200 255 L 214 261 L 228 269 L 242 279 L 252 292 L 264 307 L 276 324 L 286 338 L 294 350',
]

export function HistoricalMap({ locale = 'uz' }: { locale: string }) {
  const isKaa = locale === 'kaa'

  // Selection & playback state
  const [selectedTerritory, setSelectedTerritory] = useState<Territory | null>(
    DELIMITATION_1924_TERRITORIES[2],
  )
  const [selectedSite, setSelectedSite] = useState<HistoricalSite | null>(HISTORICAL_SITES[0])
  const [hoveredTerritoryId, setHoveredTerritoryId] = useState<string | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const [playbackSpeed, setPlaybackSpeed] = useState<0.5 | 1 | 2>(1)
  const [stepElapsed, setStepElapsed] = useState(0)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)

  // Map interactive layers & camera state
  const [showPre1924Borders, setShowPre1924Borders] = useState(true)
  const [showCities, setShowCities] = useState(true)
  const [showLabelsOverlay, setShowLabelsOverlay] = useState(true)
  const [autoFocusCamera, setAutoFocusCamera] = useState(true)
  const [magnifierEnabled, setMagnifierEnabled] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)

  // Pan & Zoom state (pixel offset relative to container center + scale)
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const [loupePos, setLoupePos] = useState<{
    active: boolean
    vpX: number
    vpY: number
    relX: number
    relY: number
    imgW: number
    imgH: number
  }>({ active: false, vpX: 0, vpY: 0, relX: 0.5, relY: 0.5, imgW: 700, imgH: 407 })

  const viewportRef = useRef<HTMLDivElement | null>(null)
  const frameRef = useRef<HTMLDivElement | null>(null)
  const imgRef = useRef<HTMLImageElement | null>(null)
  const stepElapsedRef = useRef(0)
  const playbackSpeedRef = useRef<0.5 | 1 | 2>(1)
  const lastCameraKeyRef = useRef<string>('')
  const dragOriginRef = useRef<{
    pointerX: number
    pointerY: number
    startPanX: number
    startPanY: number
    moved: boolean
  } | null>(null)

  const currentStep = DELIMITATION_STEPS[currentStepIndex]
  const progressPercent = Math.min(100, (stepElapsed / STEP_TOTAL_VIRTUAL_MS) * 100)
  const rawDrawProgress = Math.max(
    0,
    Math.min(1, (stepElapsed - ARROW_START_MS) / ARROW_DURATION_MS),
  )
  const arrowDrawProgress =
    prefersReducedMotion && (isPlaying || stepElapsed > 0) ? 1 : rawDrawProgress
  const hasArrived = arrowDrawProgress >= 0.94

  useEffect(() => {
    playbackSpeedRef.current = playbackSpeed
  }, [playbackSpeed])

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setPrefersReducedMotion(mq.matches)
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const clampPan = useCallback((nextX: number, nextY: number, targetZoom: number) => {
    const vp = viewportRef.current
    if (!vp || targetZoom <= 1) return { x: 0, y: 0 }
    const maxX = (vp.clientWidth * (targetZoom - 1)) / 2 + 40
    const maxY = (vp.clientHeight * (targetZoom - 1)) / 2 + 40
    return {
      x: Math.max(-maxX, Math.min(maxX, nextX)),
      y: Math.max(-maxY, Math.min(maxY, nextY)),
    }
  }, [])

  const focusMapPoint = useCallback(
    (svgX: number, svgY: number, targetZoom: number) => {
      const frame = frameRef.current
      if (!frame || targetZoom <= 1) {
        setZoom(1)
        setPan({ x: 0, y: 0 })
        return
      }
      const normX = svgX / 700 - 0.5
      const normY = svgY / 407 - 0.5
      const rawPanX = -normX * frame.clientWidth * targetZoom
      const rawPanY = -normY * frame.clientHeight * targetZoom
      setZoom(targetZoom)
      setPan(clampPan(rawPanX, rawPanY, targetZoom))
    },
    [clampPan],
  )

  const resetView = useCallback(() => {
    lastCameraKeyRef.current = ''
    setZoom(1)
    setPan({ x: 0, y: 0 })
  }, [])

  // Frame-accurate playback timeline synced with playbackSpeed & Pause
  useEffect(() => {
    if (!isPlaying) return

    let rafId = 0
    let lastTime = performance.now()

    const tick = (now: number) => {
      const dt = Math.min(80, Math.max(0, now - lastTime))
      lastTime = now
      const next = stepElapsedRef.current + dt * playbackSpeedRef.current

      if (next >= STEP_TOTAL_VIRTUAL_MS) {
        stepElapsedRef.current = 0
        setStepElapsed(0)
        setCurrentStepIndex((curr) => (curr >= DELIMITATION_STEPS.length - 1 ? 0 : curr + 1))
      } else {
        stepElapsedRef.current = next
        setStepElapsed(next)
      }
      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [isPlaying])

  // Sync step metadata + two-phase origin->target camera auto-focus
  useEffect(() => {
    const step = DELIMITATION_STEPS[currentStepIndex]
    if (!step) return

    if (step.territoryId) {
      const foundT = DELIMITATION_1924_TERRITORIES.find((t) => t.id === step.territoryId)
      if (foundT) setSelectedTerritory(foundT)
    } else {
      setSelectedTerritory(null)
    }

    if (step.siteId) {
      const foundS = HISTORICAL_SITES.find((s) => s.id === step.siteId)
      if (foundS) setSelectedSite(foundS)
    }
  }, [currentStepIndex])

  useEffect(() => {
    const step = DELIMITATION_STEPS[currentStepIndex]
    if (!step || !autoFocusCamera) return

    if (isPlaying) {
      const phase = stepElapsed < ORIGIN_PHASE_END_MS ? 'origin' : 'target'
      const camKey = `${step.id}:${phase}`
      if (lastCameraKeyRef.current !== camKey) {
        lastCameraKeyRef.current = camKey
        if (phase === 'origin') {
          focusMapPoint(step.originFocusX, step.originFocusY, step.originZoom)
        } else {
          focusMapPoint(step.focusX, step.focusY, step.focusZoom)
        }
      }
    } else if (stepElapsed >= STEP_TOTAL_VIRTUAL_MS) {
      const camKey = `${step.id}:manual`
      if (lastCameraKeyRef.current !== camKey) {
        lastCameraKeyRef.current = camKey
        focusMapPoint(step.focusX, step.focusY, step.focusZoom)
      }
    }
  }, [currentStepIndex, stepElapsed, autoFocusCamera, isPlaying, focusMapPoint])

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      if (!prev) {
        if (stepElapsedRef.current >= STEP_TOTAL_VIRTUAL_MS) {
          stepElapsedRef.current = 0
          setStepElapsed(0)
        }
        lastCameraKeyRef.current = ''
      }
      return !prev
    })
  }, [])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false)
      }
      if (isFullscreen) {
        if (e.key === 'ArrowRight') {
          e.preventDefault()
          setIsPlaying(false)
          stepElapsedRef.current = STEP_TOTAL_VIRTUAL_MS
          setStepElapsed(STEP_TOTAL_VIRTUAL_MS)
          setCurrentStepIndex((c) => Math.min(DELIMITATION_STEPS.length - 1, c + 1))
        }
        if (e.key === 'ArrowLeft') {
          e.preventDefault()
          setIsPlaying(false)
          stepElapsedRef.current = STEP_TOTAL_VIRTUAL_MS
          setStepElapsed(STEP_TOTAL_VIRTUAL_MS)
          setCurrentStepIndex((c) => Math.max(0, c - 1))
        }
        if (e.key === ' ') {
          e.preventDefault()
          handleTogglePlay()
        }
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isFullscreen, handleTogglePlay])

  const handleStepChange = (index: number) => {
    lastCameraKeyRef.current = ''
    stepElapsedRef.current = STEP_TOTAL_VIRTUAL_MS
    setStepElapsed(STEP_TOTAL_VIRTUAL_MS)
    setCurrentStepIndex(index)
  }

  const handleManualTerritorySelect = (t: Territory) => {
    setIsPlaying(false)
    setSelectedTerritory(t)
    setSelectedSite(null)
    if (autoFocusCamera) {
      focusMapPoint(t.labelX, t.labelY, t.focusZoom)
    }
  }

  const handleManualSiteSelect = (s: HistoricalSite) => {
    setIsPlaying(false)
    setSelectedSite(s)
    setSelectedTerritory(null)
    if (autoFocusCamera) {
      focusMapPoint(s.x, s.y, 2.2)
    }
  }

  // Pointer drag-to-pan handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (magnifierEnabled) return
    if ((e.target as HTMLElement).closest('button, a, [data-map-interactive="true"]')) return
    dragOriginRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      startPanX: pan.x,
      startPanY: pan.y,
      moved: false,
    }
    e.currentTarget.setPointerCapture(e.pointerId)
    setIsDragging(true)
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (magnifierEnabled && imgRef.current && viewportRef.current) {
      const imgRect = imgRef.current.getBoundingClientRect()
      const vpRect = viewportRef.current.getBoundingClientRect()
      const relX = (e.clientX - imgRect.left) / imgRect.width
      const relY = (e.clientY - imgRect.top) / imgRect.height
      if (relX >= 0 && relX <= 1 && relY >= 0 && relY <= 1) {
        setLoupePos({
          active: true,
          vpX: e.clientX - vpRect.left,
          vpY: e.clientY - vpRect.top,
          relX,
          relY,
          imgW: imgRect.width,
          imgH: imgRect.height,
        })
      } else {
        setLoupePos((p) => ({ ...p, active: false }))
      }
    }

    const origin = dragOriginRef.current
    if (!origin) return
    const dx = e.clientX - origin.pointerX
    const dy = e.clientY - origin.pointerY
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      origin.moved = true
    }
    setPan(clampPan(origin.startPanX + dx, origin.startPanY + dy, zoom))
  }

  const handlePointerUp = () => {
    dragOriginRef.current = null
    setIsDragging(false)
  }

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!e.ctrlKey && zoom === 1 && e.deltaY > 0) return
    e.preventDefault()
    const delta = e.deltaY < 0 ? 0.22 : -0.22
    setZoom((prev) => {
      const next = Math.max(1, Math.min(3.2, Number((prev + delta).toFixed(2))))
      setPan((p) => clampPan(p.x, p.y, next))
      return next
    })
  }

  const hasActiveSpotlight = Boolean(
    selectedTerritory || (isPlaying && currentStep.territoryId) || hoveredTerritoryId,
  )

  return (
    <div
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 bg-bg p-3 sm:p-5 flex flex-col gap-4 overflow-y-auto'
          : 'flex flex-col space-y-6'
      }
    >
      {/* Top Banner & Mode Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 sm:p-5 bg-card border border-line shadow-offset-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/12 border border-primary/40 flex items-center justify-center text-primary shrink-0">
            <Compass className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display font-semibold text-xl text-fg tracking-tight">
              {isKaa
                ? '1924–1925 Milliy-aymaqlıq shegaralanıw rásmiy arxiv kartası'
                : '1924–1925 Milliy-davlat chegaralanishi asl arxiv xaritasi'}
            </h2>
            <p className="text-xs font-serif text-muted">
              {isKaa
                ? 'Tarıyxıy arxiv nusqası ústinde tolıq interaktiv izertlew, lupa hám avto-fokus prezentaciya'
                : 'Tarixiy arxiv nusxasi ustida toʻliq interaktiv tahlil, lupa va avto-fokusli taqdimot'}
            </p>
          </div>
        </div>

        {/* Quick Map Feature Toggles */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoFocusCamera((v) => !v)}
            aria-pressed={autoFocusCamera}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-mono transition-colors cursor-pointer ${
              autoFocusCamera
                ? 'bg-primary text-primary-fg border-line font-semibold'
                : 'bg-surface-2 text-fg border-border hover:border-line'
            }`}
          >
            <Focus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isKaa ? 'Avto-fokus' : 'Avto-fokus'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMagnifierEnabled((v) => !v)
              setLoupePos((p) => ({ ...p, active: false }))
            }}
            aria-pressed={magnifierEnabled}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-mono transition-colors cursor-pointer ${
              magnifierEnabled
                ? 'bg-teal text-primary-fg border-line font-semibold'
                : 'bg-surface-2 text-fg border-border hover:border-line'
            }`}
          >
            <Search className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isKaa ? 'Arxiv lupası (2.4x)' : 'Arxiv lupasi (2.4x)'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsFullscreen((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-line bg-card text-fg hover:bg-surface-2 text-xs font-mono transition-colors cursor-pointer"
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isKaa ? 'Kishireytiw' : 'Chiqish'}</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isKaa ? 'Tolıq ekran taqdimat' : 'Toʻliq ekran taqdimot'}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Map Box Layout */}
      <div className="flex flex-col lg:grid lg:grid-cols-[380px_minmax(0,1fr)] flex-1 min-h-[720px] border border-line shadow-offset bg-card overflow-hidden">
        {/* ================= LEFT SIDEBAR ================= */}
        <aside className="p-5 sm:p-6 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-line bg-card space-y-5 overflow-y-auto">
          <div className="space-y-5">
            {/* Historical Header */}
            <div>
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full gold-badge font-mono text-[11px] font-semibold uppercase tracking-[0.12em]">
                  <Sparkles className="w-3 h-3" aria-hidden="true" />
                  <span>1924 – 1925</span>
                </div>

                {isPlaying && (
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold text-primary">
                    <span className="w-2 h-2 rounded-full bg-primary animate-hf-pulse" />
                    <span>{isKaa ? 'Avto Ijro Aktiv' : 'Avto Ijro Faol'}</span>
                  </span>
                )}
              </div>

              <h3 className="font-display font-semibold text-2xl text-fg mt-2.5 leading-snug">
                {isKaa
                  ? 'Oraylıq Aziya Respublikalarınıń Milliy-Mámleketlik Shegaralanıwı'
                  : 'Oʻrta Osiyo Respublikalarining Milliy-Davlat Chegaralanishi'}
              </h3>
            </div>

            {/* ================= AUTO PLAY CONTROLLER ================= */}
            <div className="p-3.5 bg-surface-2/70 border border-border space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono uppercase tracking-wider font-semibold text-muted flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                  <span>{isKaa ? 'Avto Ijro' : 'Avto Ijro'}</span>
                </span>

                <div className="flex items-center gap-1.5">
                  <div className="flex items-center bg-card border border-border overflow-hidden text-[10px] font-mono font-bold">
                    {([0.5, 1, 2] as const).map((spd) => (
                      <button
                        key={spd}
                        type="button"
                        onClick={() => setPlaybackSpeed(spd)}
                        className={`px-2 py-1 transition-colors cursor-pointer ${
                          playbackSpeed === spd
                            ? 'bg-primary text-primary-fg'
                            : 'text-muted hover:text-fg'
                        }`}
                      >
                        {spd}x
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-colors border border-line cursor-pointer ${
                      isPlaying
                        ? 'bg-fg text-bg'
                        : 'bg-primary text-primary-fg hover:bg-teal'
                    }`}
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{isKaa ? 'Toqtatıw' : 'Toʻxtatish'}</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                        <span>{isKaa ? 'Baslaw' : 'Boshlash'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Step Title & Progress */}
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="font-serif font-semibold text-primary truncate">
                    {currentStep.stepNumber}/{DELIMITATION_STEPS.length}:{' '}
                    {isKaa ? currentStep.titleKaa : currentStep.titleUz}
                  </span>
                  <span className="text-[10px] font-mono text-muted shrink-0">
                    {isKaa ? currentStep.dateLabelKaa : currentStep.dateLabelUz}
                  </span>
                </div>

                <div className="relative w-full h-1.5 bg-border overflow-hidden">
                  <div
                    className="absolute top-0 left-0 h-full bg-primary transition-all duration-75 ease-linear"
                    style={{
                      width: isPlaying
                        ? `${((currentStepIndex + progressPercent / 100) / DELIMITATION_STEPS.length) * 100}%`
                        : `${((currentStepIndex + 1) / DELIMITATION_STEPS.length) * 100}%`,
                    }}
                  />
                </div>

                <div className="grid grid-cols-8 gap-1 pt-1">
                  {DELIMITATION_STEPS.map((s, idx) => {
                    const isCurrent = idx === currentStepIndex
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          setIsPlaying(false)
                          handleStepChange(idx)
                        }}
                        className={`h-2 transition-all cursor-pointer ${
                          isCurrent
                            ? 'bg-primary scale-y-125'
                            : idx < currentStepIndex
                            ? 'bg-gold/70'
                            : 'bg-border hover:bg-gold/40'
                        }`}
                        title={`${s.stepNumber}. ${isKaa ? s.titleKaa : s.titleUz}`}
                        aria-label={`${s.stepNumber}. ${isKaa ? s.titleKaa : s.titleUz}`}
                      />
                    )
                  })}
                </div>

                <div className="flex items-center justify-between pt-1 text-[11px] font-mono">
                  <button
                    type="button"
                    onClick={() => {
                      setIsPlaying(false)
                      handleStepChange(Math.max(0, currentStepIndex - 1))
                    }}
                    disabled={currentStepIndex === 0}
                    className="flex items-center gap-1 text-muted hover:text-fg disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
                  >
                    <SkipBack className="w-3 h-3" aria-hidden="true" />
                    <span>{isKaa ? 'Aldınǵı' : 'Oldingi'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsPlaying(false)
                      handleStepChange(Math.min(DELIMITATION_STEPS.length - 1, currentStepIndex + 1))
                    }}
                    disabled={currentStepIndex === DELIMITATION_STEPS.length - 1}
                    className="flex items-center gap-1 text-muted hover:text-fg disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
                  >
                    <span>{isKaa ? 'Keyingi' : 'Keyingi'}</span>
                    <SkipForward className="w-3 h-3" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* Republic Selector Buttons */}
            <div className="space-y-2">
              <span className="text-[11px] font-mono uppercase tracking-[0.12em] font-semibold text-muted block">
                {isKaa ? 'Respublikalardı tańlań:' : 'Respublikalarni tanlang:'}
              </span>
              <div className="grid grid-cols-1 gap-1.5">
                {DELIMITATION_1924_TERRITORIES.map((t) => {
                  const isSelected = selectedTerritory?.id === t.id
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleManualTerritorySelect(t)}
                      onMouseEnter={() => setHoveredTerritoryId(t.id)}
                      onMouseLeave={() => setHoveredTerritoryId(null)}
                      className={`flex items-center justify-between p-2.5 border text-left text-xs font-medium transition-all cursor-pointer ${
                        isSelected
                          ? 'border-line bg-surface-2 text-fg shadow-xs font-semibold'
                          : 'border-border hover:border-line bg-card text-fg'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-3.5 h-3.5 border border-line/50 shrink-0"
                          style={{ backgroundColor: t.color }}
                        />
                        <span className="truncate font-serif text-sm">
                          {isKaa ? t.nameKaa : t.nameUz}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-muted shrink-0 ml-2">
                        {t.dateLabel}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Selected Republic or City Info Panel */}
            {selectedTerritory ? (
              <div className="p-4 bg-surface-2/50 border border-line space-y-3 animate-fade-in">
                <div className="flex items-center justify-between">
                  <span
                    className="px-2.5 py-0.5 text-[10px] font-mono font-bold text-primary-fg"
                    style={{ backgroundColor: selectedTerritory.strokeColor }}
                  >
                    {selectedTerritory.dateLabel}
                  </span>
                  <span className="text-[10px] font-mono text-muted">1924–1925 Arxiv</span>
                </div>

                <h4 className="font-display font-semibold text-xl text-fg leading-snug">
                  {isKaa ? selectedTerritory.nameKaa : selectedTerritory.nameUz}
                </h4>

                <p className="text-xs font-serif italic text-primary">
                  {selectedTerritory.nameRu}
                </p>

                <div className="space-y-1.5 text-xs text-fg border-t border-border pt-2.5">
                  <p>
                    <strong className="text-muted">
                      {isKaa ? 'Paytaxtı:' : 'Poytaxti / Markazi:'}
                    </strong>{' '}
                    <span className="font-semibold text-primary">
                      {isKaa ? selectedTerritory.capitalKaa : selectedTerritory.capitalUz}
                    </span>
                  </p>
                  <p>
                    <strong className="text-muted">{isKaa ? 'Maydanı:' : 'Maydoni:'}</strong>{' '}
                    <span>{isKaa ? selectedTerritory.areaKaa : selectedTerritory.areaUz}</span>
                  </p>
                  <p>
                    <strong className="text-muted">{isKaa ? 'Aholisi:' : 'Aholisi:'}</strong>{' '}
                    <span>
                      {isKaa ? selectedTerritory.populationKaa : selectedTerritory.populationUz}
                    </span>
                  </p>
                  <p>
                    <strong className="text-muted">
                      {isKaa ? 'Huquqiy maqomi:' : 'Huquqiy maqomi:'}
                    </strong>{' '}
                    <span>
                      {isKaa ? selectedTerritory.legalStatusKaa : selectedTerritory.legalStatusUz}
                    </span>
                  </p>
                </div>

                <div className="p-3 bg-card border-l-3 border-primary text-xs text-fg space-y-1">
                  <strong className="text-primary block font-mono text-[10px] uppercase tracking-wider">
                    {isKaa ? 'Tariyxıy Qarar:' : 'Tarixiy Qaror:'}
                  </strong>
                  <p className="leading-relaxed font-serif">
                    {isKaa ? selectedTerritory.decreeKaa : selectedTerritory.decreeUz}
                  </p>
                </div>
              </div>
            ) : selectedSite ? (
              <div className="p-4 bg-surface-2/50 border border-line space-y-3 animate-fade-in">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-primary">
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {selectedSite.statusByYear[1924]?.isCapital
                        ? isKaa
                          ? '★ Bas Paytaxt'
                          : '★ Bosh Poytaxt'
                        : selectedSite.statusByYear[1924]?.isSubCapital
                        ? isKaa
                          ? '◆ Muxtoriyat Paytaxtı'
                          : '◆ Muxtoriyat Poytaxti'
                        : isKaa
                        ? 'Tariyxıy Qala'
                        : 'Tarixiy Shahar'}
                    </span>
                  </span>
                  <span className="text-[10px] font-mono text-muted">{selectedSite.nameRu}</span>
                </div>

                <h4 className="font-display font-semibold text-2xl text-fg">
                  {isKaa ? selectedSite.nameKaa : selectedSite.nameUz}
                </h4>

                <p className="text-xs font-mono text-teal">
                  1924:{' '}
                  {isKaa
                    ? selectedSite.statusByYear[1924].typeKaa
                    : selectedSite.statusByYear[1924].typeUz}
                </p>

                <p className="text-sm font-serif text-fg leading-relaxed">
                  {isKaa ? selectedSite.delimitationRoleKaa : selectedSite.delimitationRoleUz}
                </p>

                <p className="text-xs font-serif text-muted italic">
                  {isKaa ? selectedSite.descriptionKaa : selectedSite.descriptionUz}
                </p>

                {selectedSite.articleSlug && (
                  <Link
                    href={`/maqolalar/${selectedSite.articleSlug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-primary hover:text-teal pt-1"
                  >
                    <span>{isKaa ? 'Maqalada tolıq oqıw' : 'Maqolada toʻliq oʻqish'}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                )}
              </div>
            ) : (
              <div className="p-4 bg-surface-2/50 border border-line space-y-2">
                <h4 className="font-display font-semibold text-lg text-fg">
                  {isKaa ? currentStep.titleKaa : currentStep.titleUz}
                </h4>
                <p className="text-sm font-serif text-fg leading-relaxed">
                  {isKaa ? currentStep.descriptionKaa : currentStep.descriptionUz}
                </p>
                <p className="text-xs font-serif text-primary italic">
                  {isKaa ? currentStep.decreeKaa : currentStep.decreeUz}
                </p>
              </div>
            )}
          </div>

          {/* Bottom Info note */}
          <div className="text-[11px] text-muted p-3 bg-surface-2/40 border border-border space-y-1">
            <div className="flex items-center gap-1.5 font-mono font-semibold text-fg">
              <Info className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
              <span>{isKaa ? 'Karta boyınsha qollanba:' : 'Xarita boʻyicha eslatma:'}</span>
            </div>
            <p className="leading-relaxed">
              {isKaa
                ? 'Asıl 1924 arxiv kartasında qálegen respublika yamasa qalanı basıń, súyrep jıljıtıń hám lupadan paydalanıń.'
                : 'Asl 1924 arxiv xaritasi ustida istalgan respublika yoki shaharni bosing, sudrab suring va lupadan foydalaning.'}
            </p>
          </div>
        </aside>

        {/* ================= RIGHT REAL ARCHIVAL MAP CANVAS ================= */}
        <div className="relative flex-1 min-h-[580px] bg-bg bg-paper overflow-hidden flex flex-col justify-between p-4 sm:p-5 select-none">
          {/* Top Controls Toolbar */}
          <div className="relative z-20 flex flex-wrap items-center justify-between gap-2.5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-card/95 backdrop-blur-md border border-line shadow-xs text-xs font-serif font-semibold text-fg">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  isPlaying ? 'bg-primary animate-hf-pulse' : 'bg-gold'
                }`}
              />
              <span>
                {isPlaying
                  ? `${currentStep.stepNumber}/${DELIMITATION_STEPS.length}: ${
                      isKaa ? currentStep.titleKaa : currentStep.titleUz
                    }`
                  : isKaa
                  ? '1924–1925 Arxiv Kartası · Interaktiv'
                  : '1924–1925 Asl Arxiv Xaritasi · Interaktiv'}
              </span>
            </div>

            {/* Interactive Layer Toggles & Zoom */}
            <div className="flex flex-wrap items-center gap-1.5 bg-card/95 backdrop-blur-md p-1 border border-line shadow-xs text-xs">
              <button
                type="button"
                onClick={() => setShowPre1924Borders((v) => !v)}
                aria-pressed={showPre1924Borders}
                className={`px-2.5 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                  showPre1924Borders
                    ? 'bg-primary text-primary-fg font-semibold'
                    : 'text-muted hover:text-fg'
                }`}
              >
                {isKaa ? 'Aldınǵı shegara' : 'Avvalgi chegara'}
              </button>

              <button
                type="button"
                onClick={() => setShowCities((v) => !v)}
                aria-pressed={showCities}
                className={`px-2.5 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                  showCities
                    ? 'bg-primary text-primary-fg font-semibold'
                    : 'text-muted hover:text-fg'
                }`}
              >
                {isKaa ? 'Qalalar' : 'Shaharlar'}
              </button>

              <button
                type="button"
                onClick={() => setShowLabelsOverlay((v) => !v)}
                aria-pressed={showLabelsOverlay}
                className={`inline-flex items-center gap-1 px-2.5 py-1 font-mono text-[11px] border border-border transition-colors cursor-pointer ${
                  showLabelsOverlay
                    ? 'bg-teal text-primary-fg font-semibold'
                    : 'text-fg hover:bg-surface-2'
                }`}
                title="Oʻzbek / Qoraqalpoq yozuvlari qatlamini yoqish/oʻchirish"
              >
                <Languages className="w-3 h-3" aria-hidden="true" />
                <span>{showLabelsOverlay ? (isKaa ? 'KAA belgi' : 'UZ belgi') : 'RU 1924'}</span>
              </button>

              <div className="w-px h-4 bg-border mx-0.5" />

              <button
                type="button"
                onClick={() => {
                  setZoom((z) => {
                    const next = Math.min(3.2, Number((z + 0.3).toFixed(2)))
                    setPan((p) => clampPan(p.x, p.y, next))
                    return next
                  })
                }}
                className="p-1.5 text-muted hover:text-fg cursor-pointer"
                title={isKaa ? 'Úlkeytiw' : 'Kattalashtirish'}
                aria-label={isKaa ? 'Úlkeytiw' : 'Kattalashtirish'}
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setZoom((z) => {
                    const next = Math.max(1, Number((z - 0.3).toFixed(2)))
                    setPan((p) => clampPan(p.x, p.y, next))
                    return next
                  })
                }}
                className="p-1.5 text-muted hover:text-fg cursor-pointer"
                title={isKaa ? 'Kishireytiw' : 'Kichiklashtirish'}
                aria-label={isKaa ? 'Kishireytiw' : 'Kichiklashtirish'}
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={resetView}
                className="p-1.5 text-muted hover:text-fg cursor-pointer"
                title={isKaa ? 'Asıl ólshem' : 'Asl oʻlcham'}
                aria-label={isKaa ? 'Asıl ólshem' : 'Asl oʻlcham'}
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* ================= INTERACTIVE ARCHIVAL MAP VIEWPORT ================= */}
          <div
            ref={viewportRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onPointerLeave={() => setLoupePos((p) => ({ ...p, active: false }))}
            onWheel={handleWheel}
            onDoubleClick={() => {
              if (zoom > 1.2) resetView()
              else setZoom(1.85)
            }}
            style={{ touchAction: 'none' }}
            className={`relative flex-1 w-full my-3 flex items-center justify-center overflow-hidden border border-line bg-surface-2/60 p-2 sm:p-4 ${
              magnifierEnabled
                ? 'cursor-zoom-in'
                : isDragging
                ? 'cursor-grabbing'
                : zoom > 1
                ? 'cursor-grab'
                : 'cursor-default'
            }`}
          >
            {/* Floating Active Step Event Card (non-overlapping corner) */}
            <div
              key={currentStep.id}
              className={`absolute z-20 max-w-[235px] sm:max-w-xs p-2.5 sm:p-3 bg-card/95 backdrop-blur-md border border-line shadow-offset-sm pointer-events-none animate-fade-in ${
                currentStep.cardCorner === 'top-right'
                  ? 'top-2.5 right-2.5'
                  : currentStep.cardCorner === 'bottom-left'
                  ? 'bottom-2.5 left-2.5'
                  : 'top-2.5 left-2.5'
              }`}
            >
              <div className="flex items-center justify-between gap-2 pb-1 border-b border-border">
                <div className="flex items-center gap-1.5 text-primary text-[10px] sm:text-[11px] font-mono font-bold">
                  <Calendar className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>{isKaa ? currentStep.dateLabelKaa : currentStep.dateLabelUz}</span>
                </div>
                <span className="text-[10px] font-mono px-1.5 py-0.5 bg-surface-2 text-fg font-semibold shrink-0">
                  {currentStep.stepNumber} / {DELIMITATION_STEPS.length}
                </span>
              </div>
              <h4 className="font-serif font-semibold text-xs sm:text-sm text-fg mt-1.5 leading-snug">
                {isKaa ? currentStep.titleKaa : currentStep.titleUz}
              </h4>
              <p className="text-[11px] text-fg/85 mt-1 leading-snug">
                {isKaa ? currentStep.shortNoteKaa : currentStep.shortNoteUz}
              </p>
              {currentStep.campaignVectors.length > 0 && (
                <div className="mt-1.5 pt-1.5 border-t border-border/70 flex flex-wrap gap-1">
                  {currentStep.campaignVectors.slice(0, 2).map((vec) => (
                    <span
                      key={vec.id}
                      className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-primary/10 border border-primary/30 text-[9px] font-mono font-semibold text-primary"
                    >
                      <span>{isKaa ? vec.fromLabelKaa : vec.fromLabelUz}</span>
                      <span aria-hidden="true">→</span>
                      <span>{isKaa ? vec.toLabelKaa : vec.toLabelUz}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Zoom & Pan indicator */}
            <div className="absolute bottom-3 right-3 z-20 inline-flex items-center gap-2 px-2.5 py-1 bg-card/90 border border-border text-[10px] font-mono text-muted pointer-events-none">
              <Move className="w-3 h-3 text-primary" aria-hidden="true" />
              <span>{Math.round(zoom * 100)}%</span>
            </div>

            {/* Pan/Zoom Transformed Real Archival Map + Aligned Interactive Overlay */}
            <div
              ref={frameRef}
              className="relative w-full max-w-[920px] aspect-[700/407] border-2 border-line shadow-xl bg-card"
              style={{
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                transition: isDragging
                  ? 'none'
                  : prefersReducedMotion
                  ? 'transform 140ms linear'
                  : `transform ${Math.round(900 / playbackSpeed)}ms cubic-bezier(0.22, 1, 0.36, 1)`,
                transformOrigin: 'center center',
              }}
            >
              {/* THE REAL 1924-1925 ARCHIVAL MAP IMAGE */}
              <Image
                ref={imgRef}
                src="/images/delimitation-1924-original.png"
                alt={
                  isKaa
                    ? '1924–1925 Oraylıq Aziya respublikalarınıń milliy-mámleketlik shegaralanıwı rásmiy arxiv kartası'
                    : '1924–1925 Oʻrta Osiyo respublikalarining milliy-davlat chegaralanishi rasmiy arxiv xaritasi'
                }
                width={700}
                height={407}
                priority
                unoptimized
                draggable={false}
                className="w-full h-full object-fill block select-none pointer-events-none"
              />

              {/* COORDINATE-ALIGNED INTERACTIVE HOTSPOT & PIN OVERLAY (700x407 exact match) */}
              <svg
                viewBox="0 0 700 407"
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="none"
              >
                <defs>
                  <mask id="focus-spotlight-mask">
                    <rect width="700" height="407" fill="white" />
                    {DELIMITATION_1924_TERRITORIES.map((t) => {
                      const isActive =
                        (isPlaying && currentStep.territoryId === t.id) ||
                        selectedTerritory?.id === t.id ||
                        hoveredTerritoryId === t.id
                      return isActive ? (
                        <path key={t.id} d={t.path} fill="black" fillRule="evenodd" />
                      ) : null
                    })}
                  </mask>
                </defs>

                {/* Subtle sepia scrim over inactive regions when a territory is focused */}
                {hasActiveSpotlight && (
                  <rect
                    width="700"
                    height="407"
                    fill="#14100c"
                    fillOpacity="0.28"
                    mask="url(#focus-spotlight-mask)"
                    className="pointer-events-none transition-opacity duration-300"
                  />
                )}

                {/* Clickable Territory Hotspots aligned over the real map */}
                <g id="territory-hotspots">
                  {DELIMITATION_1924_TERRITORIES.map((t) => {
                    const isSelected = selectedTerritory?.id === t.id
                    const isStepActive = isPlaying && currentStep.territoryId === t.id
                    const isHovered = hoveredTerritoryId === t.id
                    const isHighlighted = isSelected || isStepActive || isHovered

                    return (
                      <g
                        key={t.id}
                        data-map-interactive="true"
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredTerritoryId(t.id)}
                        onMouseLeave={() => setHoveredTerritoryId(null)}
                        onClick={(e) => {
                          e.stopPropagation()
                          handleManualTerritorySelect(t)
                        }}
                      >
                        <path
                          d={t.path}
                          fillRule="evenodd"
                          fill={
                            isStepActive && hasArrived
                              ? '#8c2f1b'
                              : isHighlighted
                              ? t.color
                              : 'transparent'
                          }
                          fillOpacity={
                            isStepActive && hasArrived
                              ? 0.24
                              : isStepActive
                              ? 0.16
                              : isSelected
                              ? 0.12
                              : isHovered
                              ? 0.12
                              : 0
                          }
                          stroke={isHighlighted ? '#fff7ea' : 'transparent'}
                          strokeWidth={isStepActive ? 2.5 : 1.8}
                          strokeDasharray={isStepActive ? '5 3' : undefined}
                          className={`transition-all duration-300 ${
                            isStepActive && hasArrived ? 'animate-hm-territory' : ''
                          }`}
                        />
                        {isHighlighted && (
                          <path
                            d={t.path}
                            fillRule="evenodd"
                            fill="none"
                            stroke={t.strokeColor}
                            strokeWidth={1.2}
                            className="pointer-events-none"
                          />
                        )}
                      </g>
                    )
                  })}
                </g>

                {/* Pre-1924 Dotted Boundaries highlight ("Границы до размежевания") */}
                {showPre1924Borders && (
                  <g id="pre-1924-dotted-highlight" className="pointer-events-none">
                    {PRE_1924_BOUNDARIES.map((d, idx) => (
                      <path
                        key={idx}
                        d={d}
                        fill="none"
                        stroke="#8c2f1b"
                        strokeWidth="2.2"
                        strokeDasharray="4 4"
                        strokeOpacity="0.82"
                      />
                    ))}
                  </g>
                )}

                {/* Bilingual UZ / KAA Territory Callout Plaques (toggleable) */}
                {showLabelsOverlay &&
                  DELIMITATION_1924_TERRITORIES.map((t) => {
                    const isHighlighted =
                      selectedTerritory?.id === t.id ||
                      (isPlaying && currentStep.territoryId === t.id) ||
                      hoveredTerritoryId === t.id
                    const label = isKaa ? t.shortKaa : t.shortUz
                    const boxW = label.length * 5.8 + 14
                    return (
                      <g
                        key={`lbl-${t.id}`}
                        transform={`translate(${t.labelX}, ${t.labelY})`}
                        className="cursor-pointer"
                        data-map-interactive="true"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleManualTerritorySelect(t)
                        }}
                      >
                        <rect
                          x={-boxW / 2}
                          y={-9}
                          width={boxW}
                          height={16}
                          rx={2}
                          fill={isHighlighted ? '#8c2f1b' : '#fbf6ea'}
                          fillOpacity={isHighlighted ? 0.96 : 0.88}
                          stroke={isHighlighted ? '#fff7ea' : '#2b2017'}
                          strokeWidth="0.9"
                        />
                        <text
                          x="0"
                          y="2.5"
                          textAnchor="middle"
                          fontSize="8.5"
                          fontWeight="700"
                          fill={isHighlighted ? '#fff7ea' : '#261c14'}
                          className="font-serif select-none pointer-events-none"
                        >
                          {label}
                        </text>
                      </g>
                    )
                  })}

                {/* Interactive Historical City Pins aligned to the exact dots on the archival image */}
                {showCities && (
                  <g id="archival-city-pins">
                    {HISTORICAL_SITES.map((site) => {
                      const isSelected = selectedSite?.id === site.id
                      const isStepCity = isPlaying && currentStep.siteId === site.id
                      const isCapital = site.statusByYear[1924]?.isCapital
                      const isSubCapital = site.statusByYear[1924]?.isSubCapital
                      const displayName = showLabelsOverlay
                        ? isKaa
                          ? site.nameKaa
                          : site.nameUz
                        : site.nameRu
                      const tagW = displayName.length * 4.9 + (isCapital ? 16 : 10)

                      return (
                        <g
                          key={site.id}
                          transform={`translate(${site.x}, ${site.y})`}
                          className="cursor-pointer group"
                          data-map-interactive="true"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleManualSiteSelect(site)
                          }}
                        >
                          {/* Invisible comfortable hit area */}
                          <circle r="11" fill="transparent" />

                          {/* Animated Beacon on Active Step City */}
                          {(isStepCity || isSelected) && (
                            <g className="pointer-events-none">
                              <circle
                                r="14"
                                fill="none"
                                stroke="#8c2f1b"
                                strokeWidth="1.6"
                                strokeDasharray="3 2"
                              />
                              <circle r="9" fill="#8c2f1b" fillOpacity="0.22" />
                            </g>
                          )}

                          {/* Pin Marker */}
                          <circle
                            r={isStepCity || isSelected ? 4.5 : isCapital ? 4 : 3.2}
                            fill={
                              isStepCity || isSelected
                                ? '#8c2f1b'
                                : isCapital
                                ? '#8c2f1b'
                                : isSubCapital
                                ? '#244f54'
                                : '#261c14'
                            }
                            stroke="#fbf6ea"
                            strokeWidth="1.3"
                          />

                          {/* Floating City Label */}
                          {showLabelsOverlay && (
                            <g
                              transform={`translate(${site.labelDx ?? 0}, ${site.labelDy ?? -10})`}
                              className="pointer-events-none"
                            >
                              <rect
                                x={-tagW / 2}
                                y={-7}
                                width={tagW}
                                height={12}
                                rx={2}
                                fill={isStepCity || isSelected ? '#261c14' : '#fbf6ea'}
                                fillOpacity="0.94"
                                stroke={isStepCity || isSelected ? '#cfa968' : '#2b2017'}
                                strokeWidth="0.6"
                              />
                              <text
                                x="0"
                                y="1.5"
                                textAnchor="middle"
                                fontSize="7.4"
                                fontWeight="700"
                                fill={isStepCity || isSelected ? '#fff7ea' : '#261c14'}
                                className="font-sans select-none"
                              >
                                {isCapital ? '★ ' : isSubCapital ? '◆ ' : ''}
                                {displayName}
                              </text>
                            </g>
                          )}
                        </g>
                      )
                    })}
                  </g>
                )}
              </svg>

              {/* SYNCED SVG CAMPAIGN & DELIMITATION FLOW OVERLAY (viewBox="0 0 100 100") */}
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 w-full h-full z-10 overflow-visible"
                aria-hidden="true"
              >
                <defs>
                  <marker
                    id="campaign-arrowhead"
                    viewBox="0 0 10 10"
                    refX="7.5"
                    refY="5"
                    markerWidth="5.5"
                    markerHeight="5.5"
                    markerUnits="strokeWidth"
                    orient="auto"
                  >
                    <path
                      d="M 0 1.2 L 9 5 L 0 8.8 z"
                      fill="#8c2f1b"
                      stroke="#fff7ea"
                      strokeWidth="0.9"
                      strokeLinejoin="round"
                    />
                  </marker>
                </defs>

                {(isPlaying || stepElapsed > 0) &&
                  currentStep.campaignVectors.map((vec) => {
                    const { cx, cy, pathD } = buildArcGeometry(vec)
                    const showHeadMarker = arrowDrawProgress >= 0.94
                    const tip =
                      arrowDrawProgress > 0.03 && !showHeadMarker
                        ? sampleBezierPoint(vec, cx, cy, arrowDrawProgress)
                        : null

                    return (
                      <g key={`${currentStep.id}-${vec.id}`}>
                        {/* Subtle dashed trajectory preview track */}
                        <path
                          d={pathD}
                          fill="none"
                          stroke="#8c2f1b"
                          strokeWidth={vec.isPrimary ? 1.8 : 1.3}
                          strokeDasharray="3 3"
                          strokeOpacity="0.28"
                          vectorEffect="non-scaling-stroke"
                        />

                        {/* Cream outer contrast halo along drawn stroke */}
                        {arrowDrawProgress > 0 && (
                          <path
                            d={pathD}
                            pathLength={100}
                            fill="none"
                            stroke="#fff7ea"
                            strokeWidth={vec.isPrimary ? 5.2 : 3.8}
                            strokeLinecap="round"
                            strokeDasharray="100"
                            strokeDashoffset={100 * (1 - arrowDrawProgress)}
                            strokeOpacity="0.72"
                            vectorEffect="non-scaling-stroke"
                          />
                        )}

                        {/* Animated Crimson Arrow Path (1.2s at 1x) */}
                        {arrowDrawProgress > 0 && (
                          <path
                            d={pathD}
                            pathLength={100}
                            fill="none"
                            stroke="#8c2f1b"
                            strokeWidth={vec.isPrimary ? 3.0 : 2.1}
                            strokeLinecap="round"
                            strokeDasharray="100"
                            strokeDashoffset={100 * (1 - arrowDrawProgress)}
                            markerEnd={showHeadMarker ? 'url(#campaign-arrowhead)' : undefined}
                            vectorEffect="non-scaling-stroke"
                          />
                        )}

                        {/* Origin departure anchor pulse */}
                        <ellipse
                          cx={vec.fromX}
                          cy={vec.fromY}
                          rx={vec.isPrimary ? 1.15 : 0.85}
                          ry={(vec.isPrimary ? 1.15 : 0.85) * 1.72}
                          fill="#fff7ea"
                          stroke="#8c2f1b"
                          strokeWidth="1.6"
                          vectorEffect="non-scaling-stroke"
                        />

                        {/* Live traveling spearhead spark while drawing */}
                        {tip && (
                          <g transform={`translate(${tip.x}, ${tip.y})`}>
                            <ellipse
                              rx="1.6"
                              ry={1.6 * 1.72}
                              fill="#8c2f1b"
                              fillOpacity="0.32"
                            />
                            <ellipse
                              rx="0.95"
                              ry={0.95 * 1.72}
                              fill="#8c2f1b"
                              stroke="#fff7ea"
                              strokeWidth="1.2"
                              vectorEffect="non-scaling-stroke"
                            />
                          </g>
                        )}

                        {/* Destination impact ping + semi-transparent territory glow ring */}
                        {hasArrived && (
                          <g>
                            <ellipse
                              cx={vec.toX}
                              cy={vec.toY}
                              rx={vec.isPrimary ? 3.2 : 2.4}
                              ry={(vec.isPrimary ? 3.2 : 2.4) * 1.72}
                              fill="#8c2f1b"
                              fillOpacity="0.22"
                              stroke="#8c2f1b"
                              strokeWidth="1.6"
                              vectorEffect="non-scaling-stroke"
                              className="animate-hm-ring"
                            />
                            <ellipse
                              cx={vec.toX}
                              cy={vec.toY}
                              rx={vec.isPrimary ? 2.2 : 1.7}
                              ry={(vec.isPrimary ? 2.2 : 1.7) * 1.72}
                              fill="#8c2f1b"
                              fillOpacity="0.18"
                              stroke="#fff7ea"
                              strokeWidth="1.2"
                              vectorEffect="non-scaling-stroke"
                            />
                          </g>
                        )}
                      </g>
                    )
                  })}
              </svg>
            </div>

            {/* Brass-Rimmed Archive Magnifier Loupe (positioned in viewport space so zoom never drifts it) */}
            {magnifierEnabled && loupePos.active && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute z-30 w-40 h-40 rounded-full border-4 border-line shadow-2xl ring-2 ring-gold flex items-center justify-center"
                style={{
                  left: loupePos.vpX - 80,
                  top: loupePos.vpY - 80,
                  backgroundImage: 'url(/images/delimitation-1924-original.png)',
                  backgroundRepeat: 'no-repeat',
                  backgroundSize: `${loupePos.imgW * 2.4}px ${loupePos.imgH * 2.4}px`,
                  backgroundPosition: `${76 - loupePos.relX * loupePos.imgW * 2.4}px ${
                    76 - loupePos.relY * loupePos.imgH * 2.4
                  }px`,
                }}
              >
                <span className="w-2.5 h-2.5 rounded-full border border-primary bg-primary/25" />
              </div>
            )}
          </div>

          {/* ================= FLOATING ON-MAP AUTO PLAY DECK ================= */}
          <div className="relative z-20 my-1 p-3 sm:p-4 bg-card/95 backdrop-blur-md border border-line shadow-md space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold border border-line transition-colors cursor-pointer ${
                    isPlaying
                      ? 'bg-fg text-bg'
                      : 'bg-primary text-primary-fg hover:bg-teal'
                  }`}
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-4 h-4" aria-hidden="true" />
                      <span>{isKaa ? 'Toqtatıw' : 'Toʻxtatish'}</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                      <span>{isKaa ? 'Avto Ijro (Baslaw)' : 'Avto Ijro (Boshlash)'}</span>
                    </>
                  )}
                </button>

                <div className="flex items-center gap-1 bg-surface-2 p-1 border border-border">
                  <button
                    type="button"
                    onClick={() => {
                      setIsPlaying(false)
                      handleStepChange(Math.max(0, currentStepIndex - 1))
                    }}
                    disabled={currentStepIndex === 0}
                    className="p-1.5 text-fg hover:bg-card disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                    title={isKaa ? 'Aldınǵı bosqısh' : 'Oldingi bosqich'}
                    aria-label={isKaa ? 'Aldınǵı bosqısh' : 'Oldingi bosqich'}
                  >
                    <SkipBack className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsPlaying(false)
                      handleStepChange(Math.min(DELIMITATION_STEPS.length - 1, currentStepIndex + 1))
                    }}
                    disabled={currentStepIndex === DELIMITATION_STEPS.length - 1}
                    className="p-1.5 text-fg hover:bg-card disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                    title={isKaa ? 'Keyingi bosqısh' : 'Keyingi bosqich'}
                    aria-label={isKaa ? 'Keyingi bosqısh' : 'Keyingi bosqich'}
                  >
                    <SkipForward className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsPlaying(false)
                      stepElapsedRef.current = 0
                      setStepElapsed(0)
                      lastCameraKeyRef.current = ''
                      setCurrentStepIndex(0)
                      resetView()
                    }}
                    className="p-1.5 text-fg hover:bg-card cursor-pointer"
                    title={isKaa ? 'Qaytadan baslaw' : 'Boshidan boshlash'}
                    aria-label={isKaa ? 'Qaytadan baslaw' : 'Boshidan boshlash'}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-0.5 bg-surface-2 p-1 border border-border text-[11px] font-mono font-bold">
                  {([0.5, 1, 2] as const).map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => setPlaybackSpeed(spd)}
                      className={`px-2 py-1 transition-colors cursor-pointer ${
                        playbackSpeed === spd
                          ? 'bg-primary text-primary-fg'
                          : 'text-muted hover:text-fg'
                      }`}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 bg-surface-2 border border-border text-primary text-xs font-mono font-semibold">
                  {isKaa ? currentStep.dateLabelKaa : currentStep.dateLabelUz}
                </span>
                <span className="text-sm font-serif font-semibold text-fg hidden md:inline">
                  {currentStep.stepNumber}-bosqich:{' '}
                  {isKaa ? currentStep.titleKaa : currentStep.titleUz}
                </span>
              </div>
            </div>

            {/* Progress Bar & 8 Step Buttons */}
            <div className="space-y-1.5">
              <div className="relative w-full h-1.5 bg-border overflow-hidden">
                <div
                  className="absolute top-0 left-0 h-full bg-primary transition-all duration-75 ease-linear"
                  style={{
                    width: isPlaying
                      ? `${((currentStepIndex + progressPercent / 100) / DELIMITATION_STEPS.length) * 100}%`
                      : `${((currentStepIndex + 1) / DELIMITATION_STEPS.length) * 100}%`,
                  }}
                />
              </div>

              <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 pt-1">
                {DELIMITATION_STEPS.map((s, idx) => {
                  const isCurrent = idx === currentStepIndex
                  const isPassed = idx < currentStepIndex
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setIsPlaying(false)
                        handleStepChange(idx)
                      }}
                      className={`flex flex-col items-center justify-center p-1.5 border text-left transition-colors cursor-pointer ${
                        isCurrent
                          ? 'border-line bg-primary text-primary-fg font-semibold'
                          : isPassed
                          ? 'border-gold/50 bg-surface-2 text-fg'
                          : 'border-border hover:border-line text-muted'
                      }`}
                    >
                      <span className="text-[10px] font-mono leading-none font-bold">
                        {s.stepNumber}
                      </span>
                      <span className="text-[10px] font-serif truncate max-w-[84px] mt-0.5 leading-tight text-center">
                        {idx === 0
                          ? '1920 yurish'
                          : idx === 1
                          ? isKaa
                            ? '1924 qaror'
                            : '1924 qaror'
                          : idx === 2
                          ? isKaa
                            ? 'Tájikstan'
                            : 'Tojikiston'
                          : idx === 3
                          ? isKaa
                            ? 'Qara-Qırǵız'
                            : 'Qora-Qirgʻiz'
                          : idx === 4
                          ? isKaa
                            ? 'Ózbekstan'
                            : 'Oʻzbekiston'
                          : idx === 5
                          ? isKaa
                            ? 'Túrkmenstan'
                            : 'Turkmaniston'
                          : idx === 6
                          ? isKaa
                            ? 'Qaraqalpaq'
                            : 'Qoraqalpoq'
                          : isKaa
                          ? 'Qazaqstan'
                          : 'Yakun 1925'}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Bottom Cartographic Legend & Scale bar */}
          <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border text-[11px] text-muted font-serif">
            <div className="flex items-center gap-3">
              <div className="flex flex-col items-start font-mono text-[9px] text-fg">
                <div className="flex items-center w-28 h-2 border border-line">
                  <div className="w-1/2 h-full bg-fg" />
                  <div className="w-1/2 h-full bg-transparent" />
                </div>
                <div className="flex justify-between w-28 mt-0.5 text-[9px] font-bold">
                  <span>0</span>
                  <span>120</span>
                  <span>240 km</span>
                </div>
              </div>
              <span className="text-[10px] font-mono hidden sm:inline">
                Arxiv nusqasi · 1924–1925
              </span>
            </div>

            <div className="flex items-center gap-2 font-mono text-[10px] font-semibold text-fg">
              <span className="border-b-2 border-dotted border-primary w-8 inline-block" />
              <span>
                {isKaa
                  ? 'Chegaralanıwǵa shekemgi shegaralar (1924-jılǵa shekem)'
                  : 'Chegaralanishgacha boʻlgan chegaralar (1924-yilgacha)'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
