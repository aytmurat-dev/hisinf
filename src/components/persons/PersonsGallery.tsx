'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { Link } from '@/i18n/navigation'
import { User, X, ArrowRight, ArrowLeft, Award, BookOpen, MapPin } from 'lucide-react'

export interface HistoricalPerson {
  id: string
  nameUz: string
  nameKaa: string
  lifespan: string
  roleUz: string
  roleKaa: string
  birthPlaceUz: string
  birthPlaceKaa: string
  badgeUz: string
  badgeKaa: string
  category: 'statesman' | 'karakalpak' | 'scholar'
  shortBioUz: string
  shortBioKaa: string
  role1924Uz: string
  role1924Kaa: string
  articleSlug?: string
  accentToken: string
}

export const HISTORICAL_PERSONS: HistoricalPerson[] = [
  {
    id: 'fayzulla-xojayev',
    nameUz: 'Fayzulla Xoʻjayev',
    nameKaa: 'Fayzulla Xojayev',
    lifespan: '1896 — 1938',
    roleUz: 'Oʻzbekiston SSR Xalq Komissarlari Soveti Raisi',
    roleKaa: 'Ózbekstan SSR Xalıq Komissarları Soveti Baslıǵı',
    birthPlaceUz: 'Buxoro',
    birthPlaceKaa: 'Buxara',
    badgeUz: 'Hukumat rahbari',
    badgeKaa: 'Húkimet basshısı',
    category: 'statesman',
    shortBioUz:
      'Atoqli davlat va siyosat arbobi, jadid yetakchisi. 1920–1924-yillarda Buxoro Xalq Sovet Respublikasi hukumati rahbari boʻlgan.',
    shortBioKaa:
      'Belgili mámleketlik ǵayratker, jadid jetekshisi. 1920–1924-jıllarda Buxara XSR húkimetin basqarǵan.',
    role1924Uz:
      '1924-yil noyabrda yangi tashkil etilgan Oʻzbekiston SSR Inqilobiy Qoʻmitasi (Revkom) raisi, 1925-yildan XKS raisi etib saylangan. Samarqandda Oʻzbekiston davlatchiligini shakllantirishda bosh rol oʻynagan.',
    role1924Kaa:
      '1924-jıl noyabrde jańa dúzilgen Ózbekstan SSR Revkomı baslıǵı, 1925-jıldan XKS baslıǵı etip saylanǵan.',
    articleSlug: 'milliy-hududiy-chegaralanish-va-qoraqalpogiston-1924-1925',
    accentToken: 'var(--primary)',
  },
  {
    id: 'allayar-dostnazarov',
    nameUz: 'Allayar Doʻstnazarov',
    nameKaa: 'Allayar Dosnazarov',
    lifespan: '1896 — 1937',
    roleUz: 'Qoraqalpogʻiston Muxtoriyati asoschilaridan biri',
    roleKaa: 'Qaraqalpaqstan Avtonomiyası tiykarın salıwshılardan biri',
    birthPlaceUz: 'Chimboy',
    birthPlaceKaa: 'Shımbay',
    badgeUz: 'Qoraqalpogʻiston fidoyisi',
    badgeKaa: 'Qaraqalpaqstan pidákeri',
    category: 'karakalpak',
    shortBioUz:
      'Qoraqalpoq milliy ozodlik va maʼrifat harakatining zabardast namoyandasi. Qoraqalpoq xalqining hududiy birlashuvi uchun jon kuydirgan arbob.',
    shortBioKaa:
      'Qaraqalpaq milliy azatlıq hám aǵartıwshılıq háreketiniń iri wákili. Qaraqalpaq xalqınıń aymaqlıq birligin támiyinlewge úlken úles qosqan.',
    role1924Uz:
      '1924-yilda boʻlingan qoraqalpoq yerlarini birlashtirib, Qoraqalpogʻiston Muxtor Viloyatini tuzish tashabbusini koʻtargan va 1925-yil fevralda Toʻrtkoʻldagi I syezdni tashkil etishda faol qatnashgan.',
    role1924Kaa:
      '1924-jılda bólingen qaraqalpaq aymaqların birlestirip, Qaraqalpaqstan Avtonomiyalı Wálayatın dúziw baslamasın alǵa súrgen.',
    articleSlug: 'milliy-hududiy-chegaralanish-va-qoraqalpogiston-1924-1925',
    accentToken: 'var(--teal)',
  },
  {
    id: 'abu-qudabayev',
    nameUz: 'Abu Qudabayev',
    nameKaa: 'Ábiw Qudabaev',
    lifespan: '1889 — 1938',
    roleUz: 'Qoraqalpogʻiston Muxtor Viloyati Ijroiya Qoʻmitasi Raisi',
    roleKaa: 'Qaraqalpaqstan Avtonomiyalı Wálayatı Atqarıw Komiteti Baslıǵı',
    birthPlaceUz: 'Toʻrtkoʻl',
    birthPlaceKaa: 'Tórtkúl',
    badgeUz: 'Qoraqalpogʻiston rahbari',
    badgeKaa: 'Qaraqalpaqstan basshısı',
    category: 'karakalpak',
    shortBioUz:
      'Qoraqalpoq davlat va jamoat arbobi, maʼrifatparvar. Yangi maktablar ochish, yoshlarni oʻqitish va madaniy muassasalarni barpo etishda ulkan xizmat qilgan.',
    shortBioKaa:
      'Qaraqalpaq mámleketlik ǵayratkeri, aǵartıwshı. Jańa mektepler ashtırıw hám kadrlar tayarlawda zárúr xızmet kórsetken.',
    role1924Uz:
      '1925-yil fevralda Toʻrtkoʻldagi I syezdda Qoraqalpogʻiston Muxtor Viloyati Ijroiya Qoʻmitasining birinchi raisi etib saylangan.',
    role1924Kaa:
      '1925-jıl fevralda Tórtkúldegi I siezdda Qaraqalpaqstan AW Atqarıw Komitetiniń birinshi baslıǵı etip saylanǵan.',
    articleSlug: 'milliy-hududiy-chegaralanish-va-qoraqalpogiston-1924-1925',
    accentToken: 'var(--p-indigo)',
  },
  {
    id: 'turor-risqulov',
    nameUz: 'Turor Risqulov',
    nameKaa: 'Turor Rısqulov',
    lifespan: '1894 — 1938',
    roleUz: 'Turkiston ASSR MIQ Raisi & Chegaralanish ishtirokchisi',
    roleKaa: 'Túrkstan ASSR OAK Baslıǵı',
    birthPlaceUz: 'Yettisuv',
    birthPlaceKaa: 'Jetisuw',
    badgeUz: 'Mintaqa yetakchisi',
    badgeKaa: 'Aymaq jetekshisi',
    category: 'statesman',
    shortBioUz:
      'Markaziy Osiyoda taniqli siyosiy yetakchi, mintaqa xalqlarining teng huquqliligi va iqtisodiy rivojlanishi tarafdori.',
    shortBioKaa:
      'Orta Aziyada belgili siyasatshı, aymaq xalıqlarınıń teń huqıqlılıǵı tárepdarı.',
    role1924Uz:
      '1924-yilgi chegaralanish loyihalarini muhokama qilishda barcha qardosh xalqlarning manfaatlarini teng hisobga olishni yoqlab chiqqan.',
    role1924Kaa:
      '1924-jılda shegaralanıw jobaların dodalawda qardosh xalıqlardıń máplerin esapqa alıwdı talap etken.',
    articleSlug: 'milliy-hududiy-chegaralanish-va-qoraqalpogiston-1924-1925',
    accentToken: 'var(--gold)',
  },
  {
    id: 'yoldosh-oxunboboyev',
    nameUz: 'Yoʻldosh Oxunboboyev',
    nameKaa: 'Yoldosh Oxunbobayev',
    lifespan: '1885 — 1943',
    roleUz: 'Oʻzbekiston SSR Markaziy Ijroiya Qoʻmitasi Raisi',
    roleKaa: 'Ózbekstan SSR Oraylıq Atqarıw Komiteti Baslıǵı',
    birthPlaceUz: 'Margʻilon',
    birthPlaceKaa: 'Margʻilon',
    badgeUz: 'Davlat arbobi',
    badgeKaa: 'Mámleket ǵayratkeri',
    category: 'statesman',
    shortBioUz:
      'Mehnatkash xalq vakili, Oʻzbekiston SSRning koʻp yillik oliy davlat rahbari boʻlib, xalq orasida "Yurt oqsoqoli" nomi bilan eʼzozlangan.',
    shortBioKaa:
      'Miynetkesh xalıq wákili, Ózbekstan SSRnıń kóp jıllıq joqarı mámleket basshısı.',
    role1924Uz:
      '1925-yil fevral oyida Buxoroda boʻlib oʻtgan I Taʼsis qurultoyida Oʻzbekiston SSR MIQ raisi etib saylangan.',
    role1924Kaa:
      '1925-jıl fevralda Buxarada bolıp ótken I Shólkemlestiriw qurultayında Ózbekstan SSR OAK baslıǵı etip saylanǵan.',
    articleSlug: 'milliy-hududiy-chegaralanish-va-qoraqalpogiston-1924-1925',
    accentToken: 'var(--p-olive)',
  },
  {
    id: 'qosim-avezov',
    nameUz: 'Qosim Avezov',
    nameKaa: 'Qosım Áwezov',
    lifespan: '1897 — 1938',
    roleUz: 'Qoraqalpogʻiston ASSR XKS Raisi & jamoat arbobi',
    roleKaa: 'Qaraqalpaqstan ASSR XKS Baslıǵı & jámiyetlik ǵayratker',
    birthPlaceUz: 'Chimboy',
    birthPlaceKaa: 'Shımbay',
    badgeUz: 'Qoraqalpogʻiston fidoyisi',
    badgeKaa: 'Qaraqalpaqstan pidákeri',
    category: 'karakalpak',
    shortBioUz:
      'Qoraqalpogʻistonning maʼmuriy va iqtisodiy tuzilmasini yaratishda faol ishtirok etgan, 1932-yilda QQASSR hukumatini boshqargan arbob.',
    shortBioKaa:
      'Qaraqalpaqstannıń maʼmuriy hám ekonomikalıq negizin qurıwda qatnasqan, 1932-jılda QQASSR húkimetin basqarǵan.',
    role1924Uz:
      'Amudaryo va Xorazm qoraqalpoq tumanlarining Toʻrtkoʻl atrofida birlashishida muhim tashkiliy ishlarni bajargan.',
    role1924Kaa:
      'Ámiwdárya hám Xorezm qaraqalpaq rayonlarınıń birlesiwinde zárúr shólkemlestiriw jumısların basqarǵan.',
    articleSlug: 'milliy-hududiy-chegaralanish-va-qoraqalpogiston-1924-1925',
    accentToken: 'var(--teal)',
  },
  {
    id: 'koptleu-nurmuhamedov',
    nameUz: 'Koptleu Nurmuhamedov',
    nameKaa: 'Kóptilew Nurmuxamedov',
    lifespan: '1903 — 1938',
    roleUz: 'Qoraqalpogʻiston ASSR MIQ Raisi',
    roleKaa: 'Qaraqalpaqstan ASSR OAK Baslıǵı',
    birthPlaceUz: 'Qoraqalpogʻiston',
    birthPlaceKaa: 'Qaraqalpaqstan',
    badgeUz: 'Qoraqalpogʻiston rahbari',
    badgeKaa: 'Qaraqalpaqstan basshısı',
    category: 'karakalpak',
    shortBioUz:
      'Qoraqalpogʻiston Muxtor Viloyatining Muxtor Respublikaga aylanishi davrida davlat qurilishi va maorif ishlariga rahbarlik qilgan arbob.',
    shortBioKaa:
      'Qaraqalpaqstan Avtonomiyalı Wálayatınıń Avtonomiyalı Respublikaǵa aylanıw dáwirinde mámleketlik qurılısqa basshılıq etken.',
    role1924Uz:
      '1932-yilda Qoraqalpogʻiston ASSR MIQ raisi boʻlib, poytaxtni Toʻrtkoʻldan Nukusga koʻchirish va 1936-yilda OʻzSSR tarkibiga qoʻshilish davrida faoliyat yuritgan.',
    role1924Kaa:
      '1932-jılda QQASSR OAK baslıǵı sıpatında paytaxttı Nókiske kóshiriw hám ÓzSSR quramına qosılıw dáwirinde iskerlik júritken.',
    articleSlug: 'milliy-hududiy-chegaralanish-va-qoraqalpogiston-1924-1925',
    accentToken: 'var(--p-sand)',
  },
  {
    id: 'akmal-ikromov',
    nameUz: 'Akmal Ikromov',
    nameKaa: 'Akmal Ikramov',
    lifespan: '1898 — 1938',
    roleUz: 'Oʻzbekiston Kompartiyasi yetakchisi',
    roleKaa: 'Ózbekstan Kompartiyası jetekshisi',
    birthPlaceUz: 'Toshkent',
    birthPlaceKaa: 'Tashkent',
    badgeUz: 'Davlat arbobi',
    badgeKaa: 'Mámleket ǵayratkeri',
    category: 'statesman',
    shortBioUz:
      '1925–1937-yillarda Oʻzbekistonning boshqaruv tizimida yetakchi rol oʻynagan davlat arbobi. 1938-yilda qatagʻon qurboni boʻlgan.',
    shortBioKaa:
      '1925–1937-jıllarda Ózbekstannıń basqarıw sistemasında tiykarǵı orın tutqan ǵayratker.',
    role1924Uz:
      '1924-yilgi chegaralanishdan soʻng respublika boshqaruvi, yer-suv islohoti va sanoatlashtirish jarayonlariga rahbarlik qilgan.',
    role1924Kaa:
      '1924-jılǵı shegaralanıwdan soń respublika basqarıwı hám jer-suw reformalarına basshılıq etken.',
    articleSlug: 'sovet-iqtisodiy-siyosati-paxta-monopoliyasi-va-jamoalashtirish',
    accentToken: 'var(--primary)',
  },
  {
    id: 'munavvarqori',
    nameUz: 'Munavvar Qori Abdurashidxonov',
    nameKaa: 'Munawwar Qari Abdurashidxanov',
    lifespan: '1878 — 1931',
    roleUz: 'Jadid maʼrifatparvari, Musulmon Dorilfununi asoschisi',
    roleKaa: 'Jadid aǵartıwshısı, Musılman Dorilfununı tiykarshısı',
    birthPlaceUz: 'Toshkent',
    birthPlaceKaa: 'Tashkent',
    badgeUz: 'Maʼrifatparvar jadid',
    badgeKaa: 'Aǵartıwshı jadid',
    category: 'scholar',
    shortBioUz:
      'Turkistonda yangi usul maktablari, milliy teatr, matbuot va 1918-yilgi Musulmon Xalq Dorilfununiga asos solgan alloma.',
    shortBioKaa:
      'Túrkstanda jańa usıl mektepleri, teatr hám 1918-jılǵı Musılman Xalıq Dorilfununınıń tiykarın salıwshı.',
    role1924Uz:
      'Milliy-hududiy chegaralanish arafasida oʻzbek xalqining maʼnaviy uygʻonishi va milliy tildagi taʼlim tizimiga zamin yaratgan.',
    role1924Kaa:
      'Milliy shegaralanıw aldında xalıqtıń mádeniy oyanıwı hám ana tilindegi bilimlendiriwge tiykar salǵan.',
    articleSlug: 'madaniy-hayot-maorif-yozuv-va-hujum-harakati',
    accentToken: 'var(--gold)',
  },
  {
    id: 'abdurauf-fitrat',
    nameUz: 'Abdurauf Fitrat',
    nameKaa: 'Abdurauf Fitrat',
    lifespan: '1886 — 1938',
    roleUz: 'Jadid adibi, olim va BXSR maorif noziri',
    roleKaa: 'Jadid jazıwshısı, alım hám BXSR aǵartıw noziri',
    birthPlaceUz: 'Buxoro',
    birthPlaceKaa: 'Buxara',
    badgeUz: 'Alloma va adib',
    badgeKaa: 'Allama hám jazıwshı',
    category: 'scholar',
    shortBioUz:
      'Buxoro jadidchiligining gʻoyaviy rahnamolaridan biri, "Munozara", "Hind sayyohi", "Abulfayzxon" asarlari muallifi va birinchi oʻzbek professorlaridan.',
    shortBioKaa:
      'Buxara jadidshiliginiń jetekshilerinen biri, kórnekli alım hám dramaturg.',
    role1924Uz:
      'Oʻzbek adabiy tili, ilm-fani va milliy maorifini shakllantirishda ulkan xizmat koʻrsatgan; 1938-yilda qatagʻon qilingan.',
    role1924Kaa:
      'Ózbek ádebiy tili, ilim-páni hám milliy aǵartıwshılıqtı qáliplestiriwde úlken xızmet kórsetken.',
    articleSlug: 'jadid-adabiyoti-choqqilari-va-siyosiy-qatagonlik',
    accentToken: 'var(--primary)',
  },
  {
    id: 'abdulla-qodiriy',
    nameUz: 'Abdulla Qodiriy (Julqunboy)',
    nameKaa: 'Abdulla Qodiriy (Julqunboy)',
    lifespan: '1894 — 1938',
    roleUz: 'Oʻzbek milliy romanchiligi asoschisi',
    roleKaa: 'Ózbek milliy romanınıń tiykarın salıwshı',
    birthPlaceUz: 'Toshkent',
    birthPlaceKaa: 'Tashkent',
    badgeUz: 'Adabiyot fidoiysi',
    badgeKaa: 'Ádebiyat pidákeri',
    category: 'scholar',
    shortBioUz:
      '"Oʻtkan kunlar" va "Mehrobdan chayon" romanlari muallifi, milliy oʻzlik va haqiqat kuychisi.',
    shortBioKaa:
      '"Ótken kúnler" hám "Mehrobdan shayan" romanlarınıń avtorı, ullı jazıwshı.',
    role1924Uz:
      '1924-yilda "Mushtum" jurnali va milliy matbuot orqali xalqning madaniy birlashuvida faol qalam tebratgan.',
    role1924Kaa:
      '1924-jılda milliy baspasóz arqalı xalıqtıń mádeniy birlesiwinde belsendi qálem tebretken.',
    articleSlug: 'jadid-adabiyoti-choqqilari-va-siyosiy-qatagonlik',
    accentToken: 'var(--p-indigo)',
  },
  {
    id: 'abdulhamid-cholpon',
    nameUz: 'Abdulhamid Choʻlpon',
    nameKaa: 'Abdulhamid Sholpan',
    lifespan: '1897 — 1938',
    roleUz: 'Vatanparvar shoir, nosir va tarjimon',
    roleKaa: 'Watansúyiwshi shayır, jazıwshı hám awdarmashı',
    birthPlaceUz: 'Andijon',
    birthPlaceKaa: 'Ándijan',
    badgeUz: 'Erk kuychisi',
    badgeKaa: 'Azatlıq shayırı',
    category: 'scholar',
    shortBioUz:
      '"Kecha va kunduz" romani hamda "Buzilgan oʻlkaga" sheʼriy toʻplamlari bilan milliy ozodlik va uygʻonish ruhini tarannum etgan zabardast shoir.',
    shortBioKaa:
      '"Kún hám tún" romanı hám azatlıq qosıqları menen tanılǵan ullı shayır.',
    role1924Uz:
      '1920-yillar adabiyoti va teatrida milliy oʻzlikni asrash gʻoyasini ilgari surgan; 1938-yil 4-oktabrda qatl etilgan.',
    role1924Kaa:
      '1920-jıllar ádebiyatında milliy ózlikti saqlaw ideyasın alǵa súrgen; 1938-jılda atılǵan.',
    articleSlug: 'jadid-adabiyoti-choqqilari-va-siyosiy-qatagonlik',
    accentToken: 'var(--teal)',
  },
]

export function PersonsGallery({ locale = 'uz' }: { locale: string }) {
  const [selectedPerson, setSelectedPerson] = useState<HistoricalPerson | null>(null)
  const [filter, setFilter] = useState<'all' | 'statesman' | 'karakalpak' | 'scholar'>('all')

  const isKaa = locale === 'kaa'

  const filteredPersons = HISTORICAL_PERSONS.filter((p) => {
    if (filter === 'all') return true
    return p.category === filter
  })

  const activeModalIndex = selectedPerson
    ? filteredPersons.findIndex((p) => p.id === selectedPerson.id)
    : -1

  const stepPersonModal = useCallback(
    (delta: -1 | 1) => {
      if (filteredPersons.length === 0) return
      const currIdx = selectedPerson
        ? filteredPersons.findIndex((p) => p.id === selectedPerson.id)
        : 0
      const base = currIdx === -1 ? 0 : currIdx
      const nextIdx = (base + delta + filteredPersons.length) % filteredPersons.length
      setSelectedPerson(filteredPersons[nextIdx])
    },
    [filteredPersons, selectedPerson],
  )

  useEffect(() => {
    if (!selectedPerson) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedPerson(null)
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        stepPersonModal(1)
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        stepPersonModal(-1)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selectedPerson, stepPersonModal])

  return (
    <div className="space-y-8">
      {/* Category Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'all', label: isKaa ? 'Barlıq tulǵalar (12)' : 'Barcha shaxslar (12)' },
            { id: 'statesman', label: isKaa ? 'Mámleket basshıları' : 'Davlat rahbarlari' },
            {
              id: 'karakalpak',
              label: isKaa ? 'Qaraqalpaqstan pidákerleri' : 'Qoraqalpogʻiston fidoyilari',
            },
            { id: 'scholar', label: isKaa ? 'Jadidler hám jazıwshılar' : 'Jadidlar va adiblar' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            aria-pressed={filter === tab.id}
            className={`px-4 py-2 rounded-full text-xs font-mono transition-colors cursor-pointer border ${
              filter === tab.id
                ? 'bg-primary text-primary-fg border-line font-semibold'
                : 'bg-card text-muted border-border hover:border-line hover:text-fg'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Grid of Persons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredPersons.map((person, idx) => {
          const dossierCode = String(idx + 1).padStart(2, '0')
          return (
            <button
              key={person.id}
              type="button"
              onClick={() => setSelectedPerson(person)}
              className="group relative flex flex-col bg-card border border-line hover:shadow-offset-sm transition-all overflow-hidden cursor-pointer p-5 text-center items-center space-y-4 curl"
            >
              {/* Archival File Index Badge */}
              <div className="w-full flex items-center justify-between text-[10px] font-mono text-muted border-b border-border/70 pb-2">
                <span>ARXIV № {dossierCode}</span>
                <span className="inline-flex items-center gap-1 text-teal">
                  <MapPin className="w-2.5 h-2.5" aria-hidden="true" />
                  <span>{isKaa ? person.birthPlaceKaa : person.birthPlaceUz}</span>
                </span>
              </div>

              {/* Arched Archival Portrait Frame */}
              <div className="relative w-32 h-40 rounded-t-[64px] rounded-b-sm overflow-hidden border border-line bg-surface-2 p-2 shadow-inner group-hover:scale-[1.03] transition-transform duration-300">
                <div
                  className="w-full h-full rounded-t-[56px] rounded-b-xs flex flex-col items-center justify-center text-primary-fg relative"
                  style={{ backgroundColor: person.accentToken }}
                >
                  <span className="font-display font-bold text-4xl leading-none">
                    {(isKaa ? person.nameKaa : person.nameUz).charAt(0)}
                  </span>
                  <User className="w-8 h-8 opacity-75 mt-1" aria-hidden="true" />
                  <span className="font-mono text-[10px] tracking-widest uppercase opacity-85 mt-1">
                    {person.lifespan.split('—')[0].trim()}
                  </span>
                </div>
              </div>

              {/* Name & Role */}
              <div className="space-y-1.5 w-full">
                <span className="inline-block px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-wider font-semibold gold-badge">
                  {isKaa ? person.badgeKaa : person.badgeUz}
                </span>

                <h3 className="font-display font-semibold text-xl text-fg group-hover:text-primary transition-colors">
                  {isKaa ? person.nameKaa : person.nameUz}
                </h3>

                <p className="font-mono text-xs text-muted">{person.lifespan}</p>

                <p className="text-xs font-serif text-muted line-clamp-2 leading-relaxed pt-1">
                  {isKaa ? person.roleKaa : person.roleUz}
                </p>
              </div>

              <span className="text-xs font-mono font-semibold text-primary flex items-center gap-1 group-hover:translate-x-1 transition-transform pt-1 mt-auto">
                <span>{isKaa ? 'Tolıq maǵlıwmat' : 'Batafsil maʼlumot'}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </button>
          )
        })}
      </div>

      {/* Accessible Modal for Person Details via Portal (always above sticky Header z-40) */}
      {selectedPerson &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="person-modal-title"
            className="fixed inset-0 z-[100] bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fade-in"
            onClick={() => setSelectedPerson(null)}
          >
            <div
              className="w-full max-w-2xl my-auto bg-card border border-line shadow-offset p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto animate-scale-up"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
                <div className="flex items-center gap-4">
                  <div
                    className="w-16 h-16 border border-line text-primary-fg flex items-center justify-center shrink-0 font-display font-bold text-3xl"
                    style={{ backgroundColor: selectedPerson.accentToken }}
                  >
                    {(isKaa ? selectedPerson.nameKaa : selectedPerson.nameUz).charAt(0)}
                  </div>
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-widest text-primary font-bold">
                      {isKaa ? selectedPerson.badgeKaa : selectedPerson.badgeUz}
                    </span>
                    <h2
                      id="person-modal-title"
                      className="text-2xl sm:text-3xl font-display font-semibold text-fg"
                    >
                      {isKaa ? selectedPerson.nameKaa : selectedPerson.nameUz}
                    </h2>
                    <p className="font-mono text-xs text-muted">
                      {selectedPerson.lifespan} ·{' '}
                      {isKaa ? selectedPerson.birthPlaceKaa : selectedPerson.birthPlaceUz}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedPerson(null)}
                  aria-label={isKaa ? 'Jabıw' : 'Yopish'}
                  className="p-2 border border-border hover:border-line hover:bg-surface-2 text-muted hover:text-fg transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3">
                <h4 className="text-sm font-mono font-semibold text-primary">
                  {isKaa ? selectedPerson.roleKaa : selectedPerson.roleUz}
                </h4>
                <p className="text-base font-serif text-fg leading-relaxed">
                  {isKaa ? selectedPerson.shortBioKaa : selectedPerson.shortBioUz}
                </p>
              </div>

              <div className="p-4 bg-surface-2/70 border-l-4 border-primary space-y-2">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-primary">
                  <Award className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {isKaa
                      ? '1924-jılǵı shegaralanıwdaǵı ornı hám xızmeti'
                      : '1924-yilgi chegaralanishdagi oʻrni va xizmati'}
                  </span>
                </div>
                <p className="text-sm font-serif text-fg leading-relaxed">
                  {isKaa ? selectedPerson.role1924Kaa : selectedPerson.role1924Uz}
                </p>
              </div>

              <div className="pt-3 border-t border-border flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => stepPersonModal(-1)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 border border-line bg-surface-2 hover:bg-card text-xs font-mono text-fg transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isKaa ? 'Aldınǵı' : 'Oldingi'}</span>
                  </button>
                  <span className="text-[11px] font-mono text-muted px-1.5">
                    {(activeModalIndex === -1 ? 0 : activeModalIndex) + 1} /{' '}
                    {filteredPersons.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => stepPersonModal(1)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 border border-line bg-surface-2 hover:bg-card text-xs font-mono text-fg transition-colors cursor-pointer"
                  >
                    <span>{isKaa ? 'Keyingi' : 'Keyingi'}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                {selectedPerson.articleSlug && (
                  <Link
                    href={`/maqolalar/${selectedPerson.articleSlug}`}
                    onClick={() => setSelectedPerson(null)}
                    className="px-5 py-2 rounded-full bg-primary text-primary-fg border border-line text-xs font-mono font-semibold hover:bg-teal transition-colors inline-flex items-center gap-2 shadow-btn"
                  >
                    <BookOpen className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {isKaa ? 'Temaǵa baylanıslı maqalanı oqıw' : 'Mavzuga oid maqolani oʻqish'}
                    </span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}
