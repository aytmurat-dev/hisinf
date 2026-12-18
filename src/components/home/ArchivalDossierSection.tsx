'use client'

import React, { useState } from 'react'
import { Link } from '@/i18n/navigation'
import {
  Landmark,
  ScrollText,
  Languages,
  ArrowRight,
  Compass,
  MapPin,
  Users,
  Calendar,
} from 'lucide-react'
import { Kicker } from '@/components/primitives/Kicker'

type DossierTab = 'comparison' | 'decrees' | 'scripts'

interface RepublicCompareItem {
  id: string
  nameUz: string
  nameKaa: string
  statusUz: string
  statusKaa: string
  capitalUz: string
  capitalKaa: string
  populationNum: number // in thousands (1926 census estimate)
  populationLabelUz: string
  populationLabelKaa: string
  sharePercent: number
  areaUz: string
  areaKaa: string
  sourceUz: string
  sourceKaa: string
  accent: string
}

const REPUBLIC_COMPARE: RepublicCompareItem[] = [
  {
    id: 'uzbekistan-ssr',
    nameUz: 'Oʻzbekiston SSR',
    nameKaa: 'Ózbekstan SSR',
    statusUz: 'Ittifoqdosh Respublika (27.X.1924)',
    statusKaa: 'Awqamlas Respublika (27.X.1924)',
    capitalUz: 'Samarqand (1925–1930) → Toshkent',
    capitalKaa: 'Samarqand (1925–1930) → Tashkent',
    populationNum: 4445,
    populationLabelUz: '4,45 mln kishi',
    populationLabelKaa: '4,45 mln adam',
    sharePercent: 72,
    areaUz: '312 ming kv.km (TojASSR bilan)',
    areaKaa: '312 mıń kv.km (TájASSR menen)',
    sourceUz: 'Turkiston ASSR + Buxoro XSR + Xorazm XSR',
    sourceKaa: 'Túrkstan ASSR + Buxara XSR + Xorezm XSR',
    accent: 'var(--p-ochre)',
  },
  {
    id: 'kazakh-assr',
    nameUz: 'Qozogʻiston ASSR',
    nameKaa: 'Qazaqstan ASSR',
    statusUz: 'RSFSR tarkibida Muxtor Respublika (1925-yildan)',
    statusKaa: 'RSFSR quramında Avtonomiyalı Respublika',
    capitalUz: 'Qiziloʻrda (1925–1929) → Olmaota',
    capitalKaa: 'Qızılorda (1925–1929) → Almata',
    populationNum: 6200,
    populationLabelUz: '~6,2 mln kishi',
    populationLabelKaa: '~6,2 mln adam',
    sharePercent: 100,
    areaUz: '2,7 mln kv.km',
    areaKaa: '2,7 mln kv.km',
    sourceUz: 'Qirgʻiz ASSR + Sirdaryo va Yettisuv viloyatlari',
    sourceKaa: 'Qırǵız ASSR + Sırdárya hám Jetisuw wálayatları',
    accent: 'var(--p-brick)',
  },
  {
    id: 'turkmen-ssr',
    nameUz: 'Turkmaniston SSR',
    nameKaa: 'Túrkmenstan SSR',
    statusUz: 'Ittifoqdosh Respublika (27.X.1924)',
    statusKaa: 'Awqamlas Respublika (27.X.1924)',
    capitalUz: 'Poltoratsk (Ashxobod)',
    capitalKaa: 'Poltoratsk (Ashxabad)',
    populationNum: 1000,
    populationLabelUz: '~1,0 mln kishi',
    populationLabelKaa: '~1,0 mln adam',
    sharePercent: 26,
    areaUz: '443 ming kv.km',
    areaKaa: '443 mıń kv.km',
    sourceUz: 'Kaspiyorti viloyati + Buxoro va Xorazm turkman tumanlari',
    sourceKaa: 'Kaspayanı wálayatı + Buxara hám Xorezm túrkmen rayonları',
    accent: 'var(--p-teal)',
  },
  {
    id: 'kara-kirghiz-ao',
    nameUz: 'Qora-Qirgʻiz MV',
    nameKaa: 'Qara-Qırǵız AW',
    statusUz: 'Muxtor Viloyat (14.X.1924)',
    statusKaa: 'Avtonomiyalı Wálayat (14.X.1924)',
    capitalUz: 'Pishpek (Bishkek)',
    capitalKaa: 'Pishpek (Bishkek)',
    populationNum: 993,
    populationLabelUz: '~993 ming kishi',
    populationLabelKaa: '~993 mıń adam',
    sharePercent: 24,
    areaUz: '198 ming kv.km',
    areaKaa: '198 mıń kv.km',
    sourceUz: 'Turkiston ASSR Yettisuv va Fargʻona togʻli okruglari',
    sourceKaa: 'Túrkstan ASSR Jetisuw hám Ferǵana tawlı okruglari',
    accent: 'var(--p-olive)',
  },
  {
    id: 'tajik-assr',
    nameUz: 'Tojikiston ASSR',
    nameKaa: 'Tájikstan ASSR',
    statusUz: 'OʻzSSR tarkibida ASSR (14.X.1924)',
    statusKaa: 'ÓzSSR quramında ASSR (14.X.1924)',
    capitalUz: 'Dyushambe (Dushanbe)',
    capitalKaa: 'Dyushambe (Dushanbe)',
    populationNum: 827,
    populationLabelUz: '~827 ming kishi',
    populationLabelKaa: '~827 mıń adam',
    sharePercent: 20,
    areaUz: '135 ming kv.km',
    areaKaa: '135 mıń kv.km',
    sourceUz: 'Sharqiy Buxoro bekliklari + Togʻli Badaxshon',
    sourceKaa: 'Shıǵıs Buxara beklikleri + Tawlı Badaxshan',
    accent: 'var(--gold)',
  },
  {
    id: 'karakalpak-ao',
    nameUz: 'Qoraqalpogʻiston MV',
    nameKaa: 'Qaraqalpaqstan AW',
    statusUz: 'Muxtor Viloyat (11.V.1925)',
    statusKaa: 'Avtonomiyalı Wálayat (11.V.1925)',
    capitalUz: 'Toʻrtkoʻl (1925–1932) → Nukus',
    capitalKaa: 'Tórtkúl (1925–1932) → Nókis',
    populationNum: 305,
    populationLabelUz: '304 539 kishi',
    populationLabelKaa: '304 539 adam',
    sharePercent: 14,
    areaUz: '113 ming kv.km (4 okrug)',
    areaKaa: '113 mıń kv.km (4 okrug)',
    sourceUz: 'Amudaryo boʻlimi (TASSR) + Qoʻngʻirot–Xoʻjayli (XXSR)',
    sourceKaa: 'Ámiwdárya bólimi + Qońırat–Xojeli (XXSR)',
    accent: 'var(--p-indigo)',
  },
]

const ARCHIVAL_DECREES = [
  {
    code: 'ARXIV · № 01',
    dateUz: '1924-yil 12-iyun',
    dateKaa: '1924-jıl 12-iyun',
    titleUz: 'Milliy-hududiy chegaralanish toʻgʻrisida asosiy qaror',
    titleKaa: 'Milliy-aymaqlıq shegaralanıw haqqında tiykarǵı qarar',
    quoteUz:
      '«Turkiston, Buxoro va Xorazm xalqlarining etnik chegaralari hamda iqtisodiy bogʻliqligi hisobga olinib, mustaqil milliy respublikalar va muxtor viloyatlar tuzilsin.»',
    quoteKaa:
      '«Túrkstan, Buxara hám Xorezm xalıqlarınıń etnikalıq shegaraları esapqa alınıp, milliy respublikalar hám avtonomiyalı wálayatlar dúzilsin.»',
    href: '/xronologiya',
  },
  {
    code: 'ARXIV · № 02',
    dateUz: '1924-yil 27-oktabr',
    dateKaa: '1924-jıl 27-oktyabr',
    titleUz: 'SSSR MIQ II sessiyasi: Oʻzbekiston SSR va Turkmaniston SSR',
    titleKaa: 'SSSR OAK II sessiyası: Ózbekstan SSR hám Túrkmenstan SSR',
    quoteUz:
      '«Oʻzbek xalqining ixtiyoriy birlashuvi natijasida Oʻzbekiston Sovet Sotsialistik Respublikasi hamda uning tarkibida Tojikiston ASSR tashkil topdi; poytaxt etib Samarqand shahri belgilandi.»',
    quoteKaa:
      '«Ózbek xalqınıń birlesiwi nátiyjesinde Ózbekstan SSR dúzildi; Samarqand qalası birinshi paytaxt etip belgilendi.»',
    href: '/xarita',
  },
  {
    code: 'ARXIV · № 03',
    dateUz: '1925-yil 13–17-fevral · Buxoro',
    dateKaa: '1925-jıl 13–17-fevral · Buxara',
    titleUz: 'Oʻzbekiston Sovetlarining I Taʼsis Qurultoyi Deklaratsiyasi',
    titleKaa: 'Ózbekstan Sovetleriniń I Shólkemlestiriw Qurultayı Deklaraciyası',
    quoteUz:
      '«Fayzulla Xoʻjayev XKS raisi, Yoʻldosh Oxunboboyev esa OʻzSSR MIQ raisi etib saylandi; davlat hokimiyat organlari Samarqand shahrida ish boshladi.»',
    quoteKaa:
      '«Fayzulla Xojayev XKS baslıǵı, Yoldosh Oxunbobayev OAK baslıǵı etip saylandı; mámleketlik uyımlar Samarqandta is basladı.»',
    href: '/maqolalar',
  },
  {
    code: 'ARXIV · № 04',
    dateUz: '1925-yil 12–19-fevral / 11-may · Toʻrtkoʻl',
    dateKaa: '1925-jıl 12–19-fevral / 11-may · Tórtkúl',
    titleUz: 'Qoraqalpogʻiston Muxtor Viloyati I Taʼsis Syezdi',
    titleKaa: 'Qaraqalpaqstan Avtonomiyalı Wálayatı I Shólkemlestiriw Siezdi',
    quoteUz:
      '«Toʻrtkoʻl, Chimboy, Xoʻjayli va Qoʻngʻirot okruglari birlashtirilib, Abu Qudabayev va Allayar Doʻstnazarov tashabbusi bilan Toʻrtkoʻl markazida muxtoriyat eʼlon qilindi.»',
    quoteKaa:
      '«Tórtkúl, Shımbay, Xojeli hám Qońırat okruglari birlestirilip, Ábiw Qudabaev hám Allayar Dosnazarov baslaması menen avtonomiya daǵaza etildi.»',
    href: '/shaxslar',
  },
]

const SCRIPT_EVOLUTION = [
  {
    id: 'arabic',
    period: '1920 — 1929',
    titleUz: 'Isloh qilingan Arab-chigʻatoy imlosi',
    titleKaa: 'Reformalasqan Arab jazıwı',
    noteUz:
      'Jadid maʼrifatparvarlari (Fitrat, Munavvar Qori, Ashurali Zohiriy) unli harflarni soddalashtirgan “Yangi imlo” asosida ilk darslik va gazetalar chop etildi.',
    noteKaa:
      'Jadid aǵartıwshıları dawıslı seslerdi jetilistirgen «Jańa imla» negizinde dáslepki sabaqlıq hám gazetalar shıǵarıldı.',
    samples: [
      { word: 'Oʻzbekiston', wordKaa: 'Ózbekstan', glyph: 'اوزبیکستان' },
      { word: 'Samarqand', wordKaa: 'Samarqand', glyph: 'سمرقند' },
      { word: 'Qoraqalpogʻiston', wordKaa: 'Qaraqalpaqstan', glyph: 'قاراقالپاغستان' },
      { word: 'Toʻrtkoʻl', wordKaa: 'Tórtkúl', glyph: 'تورتکول' },
    ],
    press: ['«Taraqqiy»', '«Hurriyat»', '«Qizil Oʻzbekiston» (1924)', '«Erkin Qaraqalpaq» (1924)'],
  },
  {
    id: 'latin',
    period: '1929 — 1940',
    titleUz: 'Yagona Lotin Alifbosi (Yanalif)',
    titleKaa: 'Birden-bir Latın Álipbesi (Yańalif)',
    noteUz:
      '1929-yil Samarqand konferensiyasida lotin alifbosiga oʻtish tasdiqlandi; 1930-yillarda ommaviy savodxonlik maktablari va milliy nashrlar aynan shu imloda rivojlandi.',
    noteKaa:
      '1929-jılı latın jazıwına ótiw tastıyıqlandı; 1930-jıllardaǵı baspa sóz hám mektep sabaqlıqları usı imlada basıldı.',
    samples: [
      { word: 'Oʻzbekiston', wordKaa: 'Ózbekstan', glyph: 'Ozʙekiston' },
      { word: 'Samarqand', wordKaa: 'Samarqand', glyph: 'Samarqand' },
      { word: 'Qoraqalpogʻiston', wordKaa: 'Qaraqalpaqstan', glyph: 'Qaraqalpaqstan' },
      { word: 'Toʻrtkoʻl', wordKaa: 'Tórtkúl', glyph: 'Tortkol' },
    ],
    press: ['«Maorif va Oʻqituvchi»', '«Alanga»', '«Qızıl Qaraqalpaqstan»', '«Yer yuzi»'],
  },
  {
    id: 'cyrillic',
    period: '1940 — 1991',
    titleUz: 'Kirill imlosiga oʻtish davri',
    titleKaa: 'Kirill jazıwına ótiw dáwiri',
    noteUz:
      '1940-yil may oyida rasman kirill grafikasi joriy etildi. XX asrning ikkinchi yarmidagi aksariyat ilmiy ensiklopediyalar va arxiv hujjatlari shu alifboda saqlanib qoldi.',
    noteKaa:
      '1940-jıl may ayında rásmiy túrde kirill grafikası engizildi. XX ásirdiń ekinshi yarımındaǵı ilimiy miynetler usı jazıwda saqlanǵan.',
    samples: [
      { word: 'Oʻzbekiston', wordKaa: 'Ózbekstan', glyph: 'Ўзбекистон' },
      { word: 'Samarqand', wordKaa: 'Samarqand', glyph: 'Самарқанд' },
      { word: 'Qoraqalpogʻiston', wordKaa: 'Qaraqalpaqstan', glyph: 'Қорақалпоғистон' },
      { word: 'Toʻrtkoʻl', wordKaa: 'Tórtkúl', glyph: 'Тўрткўл' },
    ],
    press: ['«Sovet Oʻzbekistoni»', '«Fan va Turmush»', '«Sovet Qaraqalpaqstanı»', '«Sharq Yulduzi»'],
  },
]

export function ArchivalDossierSection({ locale }: { locale: string }) {
  const isKaa = locale === 'kaa'
  const [activeTab, setActiveTab] = useState<DossierTab>('comparison')
  const [selectedUnit, setSelectedUnit] = useState<RepublicCompareItem>(REPUBLIC_COMPARE[0])
  const [selectedScript, setSelectedScript] = useState(SCRIPT_EVOLUTION[0])

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Editorial Section Heading */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-line">
        <div className="flex items-center gap-4">
          <span className="archival-numeral font-display text-3xl sm:text-4xl text-primary leading-none shrink-0">
            II
          </span>
          <div>
            <Kicker>
              {isKaa
                ? 'Arxiv hújjetleri hám tariyxıy salıstırıw'
                : 'Arxiv hujjatlari va tarixiy taqqoslash'}
            </Kicker>
            <h2 className="font-display font-semibold text-3xl sm:text-4xl text-fg mt-1">
              {isKaa
                ? '1920–1940 Mámleketlik hám Mádeniy Transformaciya'
                : '1920–1940 Davlatchilik va Madaniy Transformatsiya'}
            </h2>
          </div>
        </div>

        {/* Mode Switcher Tabs */}
        <div
          role="tablist"
          aria-label={isKaa ? 'Arxiv bólimleri' : 'Arxiv boʻlimlari'}
          className="inline-flex flex-wrap lg:flex-nowrap items-center gap-1 p-1 bg-surface-2 border border-line self-start lg:self-auto shrink-0"
        >
          {(
            [
              {
                id: 'comparison',
                icon: Landmark,
                label: isKaa ? '3ten 6 birlikke' : '3 dan 6 birlikka',
              },
              {
                id: 'decrees',
                icon: ScrollText,
                label: isKaa ? 'Asıl Dekretler' : 'Asl Dekretlar',
              },
              {
                id: 'scripts',
                icon: Languages,
                label: isKaa ? 'Jazıw reformaları' : 'Yozuv islohotlari',
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon
            const isSelected = activeTab === tab.id
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono whitespace-nowrap transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-primary text-primary-fg font-semibold shadow-xs'
                    : 'text-fg/80 hover:bg-card hover:text-primary'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* TAB 1: 3 Old States -> 6 National Republics Comparison */}
      {activeTab === 'comparison' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
          {/* Left: Interactive 6 Units Bar List */}
          <div className="lg:col-span-7 p-5 sm:p-6 bg-card border border-line shadow-offset-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border">
              <div className="space-y-0.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted block">
                  {isKaa ? '1924–1925 Shegaralanıw nátiyjesi' : '1924–1925 Chegaralanish natijasi'}
                </span>
                <h3 className="font-display font-semibold text-2xl text-fg">
                  {isKaa
                    ? 'Túrkstan, Buxara hám Xorezmden dúzilgen 6 birlik'
                    : 'Turkiston, Buxoro va Xorazmdan tashkil topgan 6 birlik'}
                </h3>
              </div>
              <span className="px-2.5 py-1 gold-badge text-[10.5px] font-mono font-semibold">
                {isKaa ? '1926-jıl esabı' : '1926 Roʻyxat'}
              </span>
            </div>

            <div className="space-y-3">
              {REPUBLIC_COMPARE.map((unit) => {
                const isActive = selectedUnit.id === unit.id
                return (
                  <button
                    key={unit.id}
                    type="button"
                    onClick={() => setSelectedUnit(unit)}
                    className={`w-full text-left p-3 border transition-all cursor-pointer ${
                      isActive
                        ? 'border-primary/80 bg-surface-2 shadow-xs ring-1 ring-primary/20'
                        : 'border-border hover:border-line bg-bg/60 hover:bg-surface-2/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rotate-45 shrink-0"
                          style={{ backgroundColor: unit.accent }}
                        />
                        <span className="font-serif font-semibold text-base text-fg truncate">
                          {isKaa ? unit.nameKaa : unit.nameUz}
                        </span>
                      </div>
                      <span className="font-mono text-xs font-bold text-primary shrink-0">
                        {isKaa ? unit.populationLabelKaa : unit.populationLabelUz}
                      </span>
                    </div>

                    <div className="w-full h-2 bg-border/60 overflow-hidden">
                      <div
                        className="h-full transition-all duration-500"
                        style={{
                          width: `${unit.sharePercent}%`,
                          backgroundColor: unit.accent,
                        }}
                      />
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Right: Selected Unit Archival Passport Dossier (compact, aligned height) */}
          <div className="lg:col-span-5 p-5 sm:p-6 bg-card border border-line shadow-offset-sm archival-corners flex flex-col justify-between space-y-4 self-start lg:self-stretch">
            <div className="space-y-3.5">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-primary font-bold">
                  {isKaa ? 'MILLIY PASPORT' : 'MILLIY PASPORT'}
                </span>
                <span className="text-[11px] font-mono text-muted">1924 — 1926</span>
              </div>

              <div className="flex items-start gap-3">
                <span
                  className="w-4 h-12 shrink-0 mt-1 border border-line/40"
                  style={{ backgroundColor: selectedUnit.accent }}
                />
                <div>
                  <h3 className="font-display font-semibold text-3xl text-fg leading-none">
                    {isKaa ? selectedUnit.nameKaa : selectedUnit.nameUz}
                  </h3>
                  <p className="text-xs font-mono text-teal mt-1.5 font-semibold">
                    {isKaa ? selectedUnit.statusKaa : selectedUnit.statusUz}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 pt-2 border-t border-border text-sm font-serif">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-muted block">
                      {isKaa ? 'Paytaxtı / Orayı' : 'Poytaxti / Markazi'}
                    </span>
                    <span className="font-semibold text-fg">
                      {isKaa ? selectedUnit.capitalKaa : selectedUnit.capitalUz}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Users className="w-4 h-4 text-teal shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-muted block">
                      {isKaa ? 'Xalıq sanı hám maydanı' : 'Aholisi va maydoni'}
                    </span>
                    <span className="text-fg">
                      {isKaa ? selectedUnit.populationLabelKaa : selectedUnit.populationLabelUz} ·{' '}
                      {isKaa ? selectedUnit.areaKaa : selectedUnit.areaUz}
                    </span>
                  </div>
                </div>

                <div className="p-3.5 bg-surface-2/70 border-l-3 border-primary">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-primary font-bold block mb-1">
                    {isKaa ? 'Qaysı aymaqlardan dúzildi:' : 'Qaysi hududlardan tashkil topdi:'}
                  </span>
                  <span className="text-xs font-serif text-fg leading-relaxed">
                    {isKaa ? selectedUnit.sourceKaa : selectedUnit.sourceUz}
                  </span>
                </div>
              </div>
            </div>

            <Link
              href="/xarita"
              className="w-full py-2.5 px-4 bg-primary text-primary-fg border border-line hover:bg-teal transition-colors font-mono text-xs font-semibold inline-flex items-center justify-center gap-2 shadow-btn"
            >
              <Compass className="w-4 h-4" aria-hidden="true" />
              <span>
                {isKaa ? 'Interaktiv kartada kóriw' : 'Interaktiv xaritada koʻrish'}
              </span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}

      {/* TAB 2: Archival Decrees & Quotes */}
      {activeTab === 'decrees' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
          {ARCHIVAL_DECREES.map((dec) => (
            <article
              key={dec.code}
              className="p-6 bg-card border border-line shadow-offset-sm archival-corners flex flex-col justify-between space-y-4 curl"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-border">
                  <span className="font-mono text-[10.5px] font-bold tracking-widest text-primary">
                    {dec.code}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-muted">
                    <Calendar className="w-3.5 h-3.5 text-gold" aria-hidden="true" />
                    <span>{isKaa ? dec.dateKaa : dec.dateUz}</span>
                  </span>
                </div>

                <h3 className="font-display font-semibold text-xl sm:text-2xl text-fg leading-snug">
                  {isKaa ? dec.titleKaa : dec.titleUz}
                </h3>

                <blockquote className="p-4 bg-surface-2/70 border-l-3 border-gold font-serif italic text-sm text-fg/90 leading-relaxed">
                  {isKaa ? dec.quoteKaa : dec.quoteUz}
                </blockquote>
              </div>

              <Link
                href={dec.href}
                className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-primary hover:text-teal pt-1 self-end"
              >
                <span>{isKaa ? 'Manbanı ashıw' : 'Manbani ochish'}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      )}

      {/* TAB 3: Alphabet & Press Evolution 1920-1940 */}
      {activeTab === 'scripts' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
          <div className="lg:col-span-4 space-y-3">
            {SCRIPT_EVOLUTION.map((sc) => {
              const isSelected = selectedScript.id === sc.id
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setSelectedScript(sc)}
                  className={`w-full text-left p-4 border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-primary text-primary-fg border-line shadow-offset-sm'
                      : 'bg-card border-line hover:bg-surface-2 text-fg'
                  }`}
                >
                  <span
                    className={`font-mono text-[10.5px] uppercase tracking-widest block ${
                      isSelected ? 'text-primary-fg/80' : 'text-gold font-semibold'
                    }`}
                  >
                    {sc.period}
                  </span>
                  <h3 className="font-display font-semibold text-xl mt-1">
                    {isKaa ? sc.titleKaa : sc.titleUz}
                  </h3>
                </button>
              )
            })}
          </div>

          <div className="lg:col-span-8 p-6 bg-card border border-line shadow-offset-sm space-y-5 archival-corners">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
              <div>
                <span className="font-mono text-xs text-primary font-bold">
                  {selectedScript.period}
                </span>
                <h3 className="font-display font-semibold text-2xl sm:text-3xl text-fg">
                  {isKaa ? selectedScript.titleKaa : selectedScript.titleUz}
                </h3>
              </div>
              <span className="px-2.5 py-1 gold-badge font-mono text-[10.5px]">
                {isKaa ? 'Arxiv imlo úlgisi' : 'Arxiv imlo namunasi'}
              </span>
            </div>

            <p className="font-serif text-base text-fg/90 leading-relaxed">
              {isKaa ? selectedScript.noteKaa : selectedScript.noteUz}
            </p>

            {/* Orthography Specimen Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {selectedScript.samples.map((s) => (
                <div
                  key={s.word}
                  className="p-3.5 bg-surface-2/80 border border-border text-center space-y-1.5"
                >
                  <span className="font-display text-2xl text-primary block leading-snug">
                    {s.glyph}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-muted block">
                    {isKaa ? s.wordKaa : s.word}
                  </span>
                </div>
              ))}
            </div>

            {/* Period Press Mastheads */}
            <div className="pt-2 border-t border-border flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10.5px] uppercase tracking-wider text-muted mr-1">
                {isKaa ? 'Dáwir baspasózi:' : 'Davr matbuoti:'}
              </span>
              {selectedScript.press.map((paper) => (
                <span
                  key={paper}
                  className="px-2.5 py-1 bg-card border border-line text-xs font-serif font-medium text-fg"
                >
                  {paper}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
