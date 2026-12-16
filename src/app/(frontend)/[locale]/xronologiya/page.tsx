import React from 'react'
import { setRequestLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { ArrowRight, MapPin, CheckCircle2 } from 'lucide-react'
import { Kicker } from '@/components/primitives/Kicker'

export const revalidate = 3600

interface TimelineEvent {
  id: string
  dateLabelUz: string
  dateLabelKaa: string
  titleUz: string
  titleKaa: string
  badgeUz: string
  badgeKaa: string
  locationUz: string
  locationKaa: string
  descriptionUz: string
  descriptionKaa: string
  significanceUz: string
  significanceKaa: string
  articleSlug?: string
  isCrucial?: boolean
}

const TIMELINE_EVENTS: TimelineEvent[] = [
  {
    id: '1917-1923',
    dateLabelUz: '1917 — 1923-yillar',
    dateLabelKaa: '1917 — 1923-jıllar',
    titleUz: 'Tarixiy zamin: Turkiston, Buxoro va Xorazm respublikalari',
    titleKaa: 'Tariyxıy negiz: Túrkstan, Buxara hám Xorezm respublikaları',
    badgeUz: 'Zamin davri',
    badgeKaa: 'Negiz dáwiri',
    locationUz: 'Toshkent, Buxoro, Xiva',
    locationKaa: 'Tashkent, Buxara, Xiywa',
    descriptionUz:
      'Mintaqadagi xalqlar uch xil maʼmuriy tuzilmaga (Turkiston ASSR, BXSR va XXSR) boʻlinib yashar edi. Jadid maʼrifatparvarlari va milliy arboblar yagona milliy davlatchilik gʻoyasini ilgari surdilar.',
    descriptionKaa:
      'Aymaqtaǵı xalıqlar úsh túrli mámleketlik dúziliske (Túrkstan ASSR, BXSR hám XXSR) bólingen edi. Jadid aǵartıwshıları hám milliy basshılar milliy mámleketshilik ideyasın kóterip shıqtı.',
    significanceUz: 'Yagona milliy chegaralarga ega boʻlish zaruriyatining anglab yetilishi.',
    significanceKaa: 'Birden-bir milliy shegaralarǵa iye bolıw zárúrliginiń túsiniwi.',
    articleSlug: 'xorazm-va-buxoro-xalq-respublikalari-1920-1924',
  },
  {
    id: '1924-jan-jun',
    dateLabelUz: '1924-yil 31-yanvar — 12-iyun',
    dateLabelKaa: '1924-jıl 31-yanvar — 12-iyun',
    titleUz: 'Milliy komissiyalar va Siyosiy byuro qarori',
    titleKaa: 'Milliy komissiyalar hám Siyosiy byuro qararı',
    badgeUz: 'Tayyorgarlik',
    badgeKaa: 'Tayarlıq',
    locationUz: 'Toshkent, Moskva',
    locationKaa: 'Tashkent, Moskva',
    descriptionUz:
      '31-yanvarda RKP(b) MK Tashkiliy byurosi chegaralanish masalasini koʻrib chiqdi. Sredazbyuro huzurida oʻzbek, qoraqalpoq, qozoq, qirgʻiz va turkman milliy komissiyalari tuzildi; 12-iyunda esa chegaralanish toʻgʻrisida asosiy qaror qabul qilindi.',
    descriptionKaa:
      '31-yanvarda shegaralanıw komissiyası dúzildi, Oraylıq Aziya byurosı janında milliy komissiyalar isledi hám 12-iyunda shegaralanıw haqqında tiykarǵı qarar qabıllandı.',
    significanceUz: 'Etnik, demografik va xoʻjalik xaritalarining ilmiy asosda ishlab chiqilishi.',
    significanceKaa: 'Etnikalıq hám ekonomikalıq kartalardıń ilimiy tiykarda islep shıǵılıwı.',
    articleSlug: 'milliy-hududiy-chegaralanish-va-qoraqalpogiston-1924-1925',
  },
  {
    id: '1924-sep-16',
    dateLabelUz: '1924-yil 16–20-sentabr',
    dateLabelKaa: '1924-jıl 16–20-sentyabr',
    titleUz: 'Turkiston MIQ va Buxoro V qurultoyining qarorlari',
    titleKaa: 'Túrkstan OAK hám Buxara V qurultayınıń qararları',
    badgeUz: 'Qaror qabul qilinishi',
    badgeKaa: 'Qarar qabıllanıwı',
    locationUz: 'Toshkent, Buxoro',
    locationKaa: 'Tashkent, Buxara',
    descriptionUz:
      '16-sentabrda Toshkentda Turkiston ASSR MIQ favqulodda sessiyasi, 20-sentabrda V Butunbuxoro va 29-oktabrda V Butunxorazm qurultoylari milliy-davlat chegaralanishini maʼqulladi.',
    descriptionKaa:
      '16-sentyabrde Tashkentte Túrkstan ASSR OAK sessiyası, 20-sentyabrde Buxara hám 29-oktyabrde Xorezm qurultayları shegaralanıwdı maqulladı.',
    significanceUz: 'Mintaqadagi uchala davlatning oliy vakillik organlari qayta tuzilishga rozilik berdi.',
    significanceKaa: 'Aymaqtaǵı úsh mámlekettiń joqarı organları qayta dúziliwge razılıq berdi.',
    articleSlug: 'milliy-hududiy-chegaralanish-va-qoraqalpogiston-1924-1925',
  },
  {
    id: '1924-oct-27',
    dateLabelUz: '1924-yil 14–27-oktabr ★',
    dateLabelKaa: '1924-jıl 14–27-oktyabr ★',
    titleUz: 'Oʻzbekiston SSR, Turkmaniston SSR, Tojikiston ASSR va Qoraqalpogʻiston MVning tuzilishi',
    titleKaa: 'Ózbekstan SSR, Túrkmenstan SSR, Tájikstan ASSR hám Qaraqalpaqstan AW dúziliwi',
    badgeUz: 'Eng muhim sana',
    badgeKaa: 'Eń áhmiyetli sáne',
    locationUz: 'Moskva / Samarqand / Toʻrtkoʻl',
    locationKaa: 'Moskva / Samarqand / Tórtkúl',
    descriptionUz:
      '14-oktabrda RSFSR BMIQ, 27-oktabrda esa SSSR MIQ II sessiyasi qarorni tasdiqladi. Oʻzbekiston SSR va Turkmaniston SSR ittifoqdosh respublikalar sifatida, Tojikiston ASSR (OʻzSSR tarkibida) hamda Qoraqalpogʻiston va Qora-Qirgʻiz muxtor viloyatlari tashkil topdi.',
    descriptionKaa:
      '14-oktyabrde RSFSR BMIQ, 27-oktyabrde SSSR OAK tariyxıy qarardı tastıyıqladı. Ózbekstan SSR hám Túrkmenstan SSR awqamlas respublikalar, Qaraqalpaqstan bolsa avtonomiyalı wálayat sıpatında dúzildi.',
    significanceUz: 'Zamonaviy Oʻzbekiston va Qoraqalpogʻiston chegaralari va davlatchiligining huquqiy asosi.',
    significanceKaa: 'Házirgi Ózbekstan hám Qaraqalpaqstan shegaraları hám mámleketshiliginiń huqıqıy tiykarı.',
    articleSlug: 'milliy-hududiy-chegaralanish-va-qoraqalpogiston-1924-1925',
    isCrucial: true,
  },
  {
    id: '1924-nov-dec',
    dateLabelUz: '1924-yil 18-noyabr — 5-dekabr',
    dateLabelKaa: '1924-jıl 18-noyabr — 5-dekabr',
    titleUz: 'Oʻzbekiston Inqilobiy Qoʻmitasi (Revkom) va Fayzulla Xoʻjayev rahbarligi',
    titleKaa: 'Ózbekstan Revolyutsiyalıq Komiteti (Revkom) hám Fayzulla Xojayev basshılıǵı',
    badgeUz: 'Ijro hokimiyati',
    badgeKaa: 'Atqarıw húkimeti',
    locationUz: 'Toshkent / Samarqand',
    locationKaa: 'Tashkent / Samarqand',
    descriptionUz:
      '18-noyabrda Fayzulla Xoʻjayev raisligida Oʻzbekiston SSR Revkomi tuzildi va 5-dekabrda respublika tashkil topgani haqida murojaatnoma eʼlon qilindi. Yangi vazirliklar Samarqandda shakllantirildi.',
    descriptionKaa:
      '18-noyabrde Fayzulla Xojayev basshılıǵında Ózbekstan SSR Revkomı dúzildi hám 5-dekabrde xalıqqa múrájatnama daǵaza etildi.',
    significanceUz: 'Oʻzbekiston mustaqil ijroiya boshqaruviga va xalq komissarliklariga ega boʻldi.',
    significanceKaa: 'Ózbekstan óz atqarıw basqarıwına hám komissarlıqlarına iye boldı.',
    articleSlug: 'milliy-hududiy-chegaralanish-va-qoraqalpogiston-1924-1925',
  },
  {
    id: '1925-feb-bukhara',
    dateLabelUz: '1925-yil 13–17-fevral',
    dateLabelKaa: '1925-jıl 13–17-fevral',
    titleUz: 'Oʻzbekiston Sovetlarining I Taʼsis qurultoyi va Davlatchilik Deklaratsiyasi',
    titleKaa: 'Ózbekstan Sovetleriniń I Shólkemlestiriw qurultayı hám Deklaraciya',
    badgeUz: 'Qurultoy',
    badgeKaa: 'Qurultay',
    locationUz: 'Buxoro / Samarqand',
    locationKaa: 'Buxara / Samarqand',
    descriptionUz:
      'Buxoroda boʻlib oʻtgan qurultoyda Oʻzbekiston SSR tuzilganligi toʻgʻrisidagi Deklaratsiya eʼlon qilindi. Yoʻldosh Oxunboboyev MIQ raisi, Fayzulla Xoʻjayev XKS raisi etib saylandi, Samarqand poytaxt (1925–1930) etib tasdiqlandi.',
    descriptionKaa:
      'Buxaradaǵı qurultayda Ózbekstan SSR dúzilgenligi haqqında Deklaraciya daǵaza etildi. Y. Oxunbobayev OAK baslıǵı, F. Xojayev XKS baslıǵı etip saylandı.',
    significanceUz: '1925-yil 13-mayda Oʻzbekiston SSR rasman SSSR tarkibiga qabul qilindi.',
    significanceKaa: '1925-jıl 13-mayda Ózbekstan SSR rásmiy SSSR quramına qabıl etildi.',
    articleSlug: 'milliy-hududiy-chegaralanish-va-qoraqalpogiston-1924-1925',
  },
  {
    id: '1925-feb-turtkol',
    dateLabelUz: '1925-yil 12–19-fevral / 11-may ★',
    dateLabelKaa: '1925-jıl 12–19-fevral / 11-may ★',
    titleUz: 'Qoraqalpogʻiston sovetlarining I Taʼsis syezdi (Toʻrtkoʻl)',
    titleKaa: 'Qaraqalpaqstan sovetleriniń I Shólkemlestiriw siezdi (Tórtkúl)',
    badgeUz: 'Qoraqalpogʻiston muxtoriyati',
    badgeKaa: 'Qaraqalpaqstan avtonomiyası',
    locationUz: 'Toʻrtkoʻl',
    locationKaa: 'Tórtkúl',
    descriptionUz:
      'Toʻrtkoʻl shahrida Allayar Doʻstnazarov va Abu Qudabayev tashabbusi bilan I Taʼsis syezdi oʻtkazildi. Toʻrtkoʻl, Chimboy, Xoʻjayli va Qoʻngʻirot okruglari birlashtirilib, 11-mayda RSFSR BMIQ tomonidan rasman tasdiqlandi.',
    descriptionKaa:
      'Tórtkúl qalasında Allayar Dosnazarov hám Ábiw Qudabaev baslaması menen I Siezd ótkerildi. Tórtkúl, Shımbay, Xojeli hám Qońırat okruglari birlestirilip, 11-mayda tastıyıqlandı.',
    significanceUz: 'Qoraqalpoq xalqining tarqoq yerlari yagona muxtor viloyatga (poytaxti Toʻrtkoʻl) birlashdi.',
    significanceKaa: 'Qaraqalpaq xalqınıń bólinip ketken aymaqları bir pútin avtonomiyalı wálayatqa birlesti.',
    articleSlug: 'milliy-hududiy-chegaralanish-va-qoraqalpogiston-1924-1925',
    isCrucial: true,
  },
  {
    id: '1929-1936',
    dateLabelUz: '1929 — 1936-yillar',
    dateLabelKaa: '1929 — 1936-jıllar',
    titleUz: 'Poytaxtning Toshkentga koʻchishi, QQASSR va 1936-yil Konstitutsiyasi',
    titleKaa: 'Paytaxttıń Tashkentke kóshiwi, QQASSR hám 1936-jıl Konstituciyası',
    badgeUz: 'Mustahkamlanish',
    badgeKaa: 'Bekkemlew',
    locationUz: 'Toshkent, Nukus, Toʻrtkoʻl',
    locationKaa: 'Tashkent, Nókis, Tórtkúl',
    descriptionUz:
      '1929-yilda Tojikiston ASSR alohida ittifoqdosh respublikaga aylandi. 1930-yilda Oʻzbekiston poytaxti Samarqanddan Toshkentga koʻchirildi. 1932-yil 20-martda QQASSR tuzildi (poytaxt Nukusga koʻchishi boshlandi). 1936-yil 5-dekabrdagi Konstitutsiyaga muvofiq Qoraqalpogʻiston ASSR Oʻzbekiston SSR tarkibiga kirdi.',
    descriptionKaa:
      '1930-jılda paytaxt Tashkentke kóshirildi. 1932-jıl 20-martta QQASSR dúzildi. 1936-jıl 5-dekabrdegi Konstituciya boyınsha Qaraqalpaqstan ASSR Ózbekstan SSR quramına kirdi.',
    significanceUz: 'Bugungi Oʻzbekiston va Qoraqalpogʻiston yaxlit davlat hududining uzil-kesil shakllanishi.',
    significanceKaa: 'Búgingi Ózbekstan hám Qaraqalpaqstan yaxlit aymaǵınıń qáliplesiwi.',
    articleSlug: 'milliy-hududiy-chegaralanish-va-qoraqalpogiston-1924-1925',
  },
]

export default async function TimelinePage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)

  const isKaa = locale === 'kaa'

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 animate-fade-in">
      {/* Header */}
      <div className="border-b border-line pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <Kicker>
            {isKaa ? '1917–1936 Waqıyalar dizbegi' : '1917–1936 Voqealar ketma-ketligi'}
          </Kicker>
          <h1 className="text-3xl sm:text-5xl font-display font-semibold text-fg">
            {isKaa ? '1924 Xronologiyası' : '1924 Xronologiyasi'}
          </h1>
          <p className="text-sm sm:text-base font-serif text-muted max-w-2xl leading-relaxed">
            {isKaa
              ? 'Milliy-aymaqlıq shegaralanıwdıń baslanıwınan baslap Ózbekstan SSR hám Qaraqalpaqstan Avtonomiyalı Wálayatınıń dúziliwine shekemgi tiykarǵı basqıshlar.'
              : 'Milliy-hududiy chegaralanishning boshlanishidan tortib Oʻzbekiston SSR va Qoraqalpogʻiston Muxtor Viloyatining tashkil topishigacha boʻlgan taqdiriy bosqichlar.'}
          </p>
        </div>

        <Link
          href="/xarita"
          className="px-5 py-2.5 rounded-full bg-primary text-primary-fg border border-line text-xs font-mono font-semibold hover:bg-teal transition-colors inline-flex items-center gap-2 shadow-btn self-start md:self-auto"
        >
          <span>{isKaa ? 'Arxiv kartasında kóriw' : 'Arxiv xaritasida koʻrish'}</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>

      {/* Epoch Quick-Jump Anchor Strip */}
      <nav
        aria-label={isKaa ? 'Dáwirler boyınsha tez ótiw' : 'Davrlar boʻyicha tezkor oʻtish'}
        className="flex flex-wrap items-center gap-2 p-2 bg-card border border-line shadow-xs"
      >
        {[
          { id: '1917-1923', label: isKaa ? '1917–1923 Negiz' : '1917–1923 Zamin' },
          { id: '1924-jan-jun', label: isKaa ? '1924 Tayarlıq' : '1924 Tayyorgarlik' },
          { id: '1924-oct-27', label: '27·X·1924 ★' },
          { id: '1925-feb-turtkol', label: isKaa ? '11·V·1925 · Tórtkúl' : '11·V·1925 · Toʻrtkoʻl' },
          { id: '1929-1936', label: isKaa ? '1929–1936 Konstituciya' : '1929–1936 Konstitutsiya' },
        ].map((anchor) => (
          <a
            key={anchor.id}
            href={`#${anchor.id}`}
            className="px-3 py-1.5 bg-surface-2/80 hover:bg-primary hover:text-primary-fg border border-border text-xs font-mono font-semibold text-fg transition-colors"
          >
            {anchor.label}
          </a>
        ))}
      </nav>

      {/* Visual Timeline Spine */}
      <div className="relative pl-6 sm:pl-10 space-y-8 before:absolute before:left-[11px] sm:before:left-[19px] before:top-3 before:bottom-3 before:w-[2px] before:bg-gradient-to-b before:from-primary before:via-gold before:to-teal">
        {TIMELINE_EVENTS.map((event) => {
          return (
            <div key={event.id} id={event.id} className="relative group scroll-reveal scroll-mt-24">
              <div
                className={`absolute -left-[23px] sm:-left-[31px] top-4 w-6 h-6 rounded-full flex items-center justify-center transition-transform group-hover:scale-125 ${
                  event.isCrucial
                    ? 'bg-primary ring-4 ring-primary/25 shadow-md text-primary-fg'
                    : 'bg-card border-2 border-primary text-primary'
                }`}
              >
                <div
                  className={`w-2 h-2 rotate-45 ${
                    event.isCrucial ? 'bg-primary-fg' : 'bg-primary'
                  }`}
                />
              </div>

              <div
                className={`p-6 sm:p-7 bg-card border transition-all hover:shadow-offset-sm space-y-4 curl ${
                  event.isCrucial
                    ? 'border-line shadow-offset-sm ring-1 ring-primary/25'
                    : 'border-border hover:border-line'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className={`px-3 py-1 text-xs font-mono font-bold ${
                        event.isCrucial
                          ? 'bg-primary text-primary-fg'
                          : 'bg-surface-2 text-primary border border-border'
                      }`}
                    >
                      {isKaa ? event.dateLabelKaa : event.dateLabelUz}
                    </span>

                    <span className="text-xs font-mono text-muted flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                      <span>{isKaa ? event.locationKaa : event.locationUz}</span>
                    </span>
                  </div>

                  <span className="text-[11px] font-mono tracking-wider uppercase text-teal font-semibold px-2.5 py-0.5 bg-teal/10 border border-teal/30">
                    {isKaa ? event.badgeKaa : event.badgeUz}
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-display font-semibold text-fg group-hover:text-primary transition-colors">
                  {isKaa ? event.titleKaa : event.titleUz}
                </h3>

                <p className="text-sm sm:text-base font-serif text-fg/90 leading-relaxed">
                  {isKaa ? event.descriptionKaa : event.descriptionUz}
                </p>

                <div className="p-3.5 bg-surface-2/60 border border-border flex items-start gap-2.5 text-xs">
                  <CheckCircle2 className="w-4 h-4 text-teal shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <span className="font-semibold text-fg">
                      {isKaa ? 'Tariyxıy áhmiyeti: ' : 'Tarixiy ahamiyati: '}
                    </span>
                    <span className="text-muted">
                      {isKaa ? event.significanceKaa : event.significanceUz}
                    </span>
                  </div>
                </div>

                {event.articleSlug && (
                  <div className="pt-1 flex justify-end">
                    <Link
                      href={`/maqolalar/${event.articleSlug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-primary hover:text-teal group-hover:translate-x-1 transition-all"
                    >
                      <span>{isKaa ? 'Tolıq maqalanı oqıw' : 'Batafsil maqolani oʻqish'}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
