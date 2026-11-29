import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import Image from 'next/image'
import { Link } from '@/i18n/navigation'
import ScrollReveal from '@/components/ScrollReveal'
import ParallaxImage from '@/components/ParallaxImage'
import { PortableText } from 'next-sanity'
import { getOfferingPageContent } from '@/lib/sanity/queries'
import { urlFor } from '@/lib/sanity/client'
import { ptToStrings } from '@/lib/sanity/utils'
import PageNavTheme from '@/components/PageNavTheme'
import FAQSchema from '@/components/FAQSchema'

// ISR: re-fetch Sanity offering page data every hour.
export const revalidate = 3600

export async function generateMetadata({
  params,
}: {
  params: { locale: string }
}): Promise<Metadata> {
  const { locale } = params
  const [t, sanity] = await Promise.all([
    getTranslations({ locale, namespace: 'offering' }),
    getOfferingPageContent(locale),
  ])
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://bosko.studio'

  const slugMap: Record<string, string> = { en: 'offering', de: 'leistungen', pl: 'oferta' }
  const path = locale === 'en' ? '/offering' : `/${locale}/${slugMap[locale]}`

  const title       = sanity?.seoTitle ?? t('metaTitle')
  const description = sanity?.seoDescription ?? t('metaDescription')

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: `${siteUrl}${path}`,
      languages: {
        'x-default': `${siteUrl}/offering`,
        en: `${siteUrl}/offering`,
        de: `${siteUrl}/de/leistungen`,
        pl: `${siteUrl}/pl/oferta`,
      },
    },
  }
}

// ── Fallback image constants ──────────────────────────────────────────────────
const FALLBACK_BOOKSHELF = 'https://framerusercontent.com/images/9RomZBJL6uDE9riO4mhK43xA.jpg'
const FALLBACK_MOODBOARD = 'https://framerusercontent.com/images/rbIRqe2yxSTp84HPR7YpLWO59o.jpg'
const FALLBACK_FLOORPLAN = 'https://framerusercontent.com/images/MU12NSy3wj6azUf80fouUcr6Bpg.png'
const FALLBACK_HALLWAY   = 'https://framerusercontent.com/images/BLcEb8zhESV8vCYUNx12PnA9d5c.jpg'

// ── Fallback project types ────────────────────────────────────────────────────
const PROJECT_TYPES_EN = [
  {
    title: 'Complex Renovation',
    body: "Home is often your most valued asset. We know how to unlock the potential of any property and increase its worth for you and your family. Through thoughtful architectural planning, tailored curation and professional fulfilment, our interiors are both function-forward and high-design. Thanks to our experience, problem-solving attitude as well as a trusted international network of craftspeople, we're ready to realise projects across whole Europe.",
  },
  {
    title: 'Interiors Upgrade',
    body: 'From defining surface materials to final styling, we bring that tactile energy into a space through emotive textural pairings and joyful palettes. Our experience allows for accurate scope-setting and decisions that help avoid costly mistakes. Sometimes redesigning parts of the space can go a long way. We inject personality into already good bones, so at the end you can call the place uniquely yours.',
  },
  {
    title: 'Full-Scope Curation',
    body: 'We curate and source everything on your behalf — from a sofa, through lighting, to artworks and elements of decor. This can mean merging your selected existing pieces with new finds commissioned locally or sourced globally to create unique compositions throughout your home. Working on newly built or acquired spaces, we prepare a full furnishing and decor scheme based on a defined creative direction and take care of the procurement.',
  },
]

const PROJECT_TYPES_DE = [
  {
    title: 'Komplexe Renovierung',
    body: 'Das Zuhause ist oft dein wertvollstes Gut. Wir wissen, wie wir das Potenzial jeder Immobilie freisetzen und ihren Wert für dich und deine Familie steigern können. Durch durchdachte Architekturplanung, maßgeschneiderte Kuration und professionelle Umsetzung sind unsere Interieurs sowohl funktional als auch hochkarätig gestaltet. Dank unserer Erfahrung, unserem lösungsorientierten Ansatz und einem vertrauensvollen internationalen Netzwerk aus Handwerkern realisieren wir Projekte in ganz Europa.',
  },
  {
    title: 'Interieur-Upgrade',
    body: 'Von der Materialwahl bis zum finalen Styling bringen wir taktile Energie in einen Raum — durch emotionale Materialkombinationen und lebendige Paletten. Unsere Erfahrung ermöglicht präzise Umfangsdefinitionen und Entscheidungen, die kostspielige Fehler vermeiden. Manchmal verändert die Neugestaltung von Teilen des Raums alles. Wir verleihen bereits guter Substanz Persönlichkeit — damit der Ort am Ende unverwechselbar deins ist.',
  },
  {
    title: 'Vollständige Kuration',
    body: 'Wir kuratieren und beschaffen alles in deinem Namen — vom Sofa über Leuchten bis hin zu Kunstwerken und Dekorationselementen. Das kann bedeuten, ausgewählte Bestandsstücke mit neuen Funden zu vereinen — lokal in Auftrag gegeben oder weltweit beschafft — um einzigartige Kompositionen im gesamten Zuhause zu schaffen. Bei Neubauten oder neu erworbenen Räumen erarbeiten wir ein vollständiges Einrichtungs- und Dekorationskonzept auf Basis einer definierten kreativen Ausrichtung und übernehmen die gesamte Beschaffung.',
  },
]

const PROJECT_TYPES_PL = [
  {
    title: 'Kapitalny remont z nadzorem',
    body: 'Dom jest często Twoim najcenniejszym dobrem. Wiemy, jak uwolnić potencjał każdej nieruchomości i zwiększyć jej wartość dla Ciebie i Twojej rodziny. Przez przemyślane planowanie architektoniczne, indywidualną kurację i profesjonalną realizację nasze wnętrza są zarówno funkcjonalne, jak i wysokiej jakości. Dzięki doświadczeniu, nastawieniu na rozwiązania i zaufanej międzynarodowej sieci rzemieślników jesteśmy gotowi realizować projekty w całej Europie.',
  },
  {
    title: 'Metamorfoza wnętrza',
    body: 'Od doboru materiałów po finalny styling — wnosimy taktylną energię do przestrzeni przez emocjonalne zestawienia faktur i radosne palety. Nasze doświadczenie pozwala na precyzyjne określenie zakresu i decyzje, które pomagają uniknąć kosztownych błędów. Czasem przeprojektowanie części przestrzeni robi ogromną różnicę. Dodajemy osobowość do już dobrej substancji — żeby miejsce mogło być niepowtarzalnie Twoje.',
  },
  {
    title: 'Kompleksowa aranżacja',
    body: 'Dobieramy i pozyskujemy wszystko w Twoim imieniu — od sofy, przez oświetlenie, po dzieła sztuki i elementy dekoracyjne. Może to oznaczać połączenie wybranych istniejących przedmiotów z nowymi znaleziskami zamawianymi lokalnie lub pozyskiwanymi globalnie, tworząc unikalne kompozycje w całym domu. Pracując w nowo wybudowanych lub nabytych przestrzeniach, przygotowujemy kompletny schemat aranżacji i dekoracji oparty na zdefiniowanym kierunku twórczym i zajmujemy się całą realizacją zakupów.',
  },
]

const FALLBACK_PROJECT_TYPES: Record<string, typeof PROJECT_TYPES_EN> = {
  en: PROJECT_TYPES_EN,
  de: PROJECT_TYPES_DE,
  pl: PROJECT_TYPES_PL,
}

export default async function OfferingPage({
  params,
}: {
  params: { locale: string }
}) {
  const { locale } = params
  setRequestLocale(locale)
  const [t, sanity] = await Promise.all([
    getTranslations({ locale, namespace: 'offering' }),
    getOfferingPageContent(locale),
  ])

  // Headline — Sanity first, translation fallback
  const headline = sanity?.heroHeadline ?? t('headline')

  // Main body — Sanity first, translation fallback
  const bodyParas = ptToStrings(sanity?.offeringBody)
  const mainBody1 = bodyParas[0] ?? t('mainBody1')

  // Scope & No items — Sanity first, translation fallback
  const scopeHeading = sanity?.scopeHeading ?? t('scopeHeading')
  const scopeItems = sanity?.scopeItems?.map((s) => s.label).filter(Boolean) as string[] ??
    (t.raw('scopeItems') as string[])
  const noHeading = sanity?.noHeading ?? t('noHeading')
  const noItems = sanity?.noItems?.map((n) => n.label).filter(Boolean) as string[] ??
    (t.raw('noItems') as string[])
  const reachOut = sanity?.reachOut ?? t('reachOut')

  // Tagline — Sanity first, translation fallback
  const tagline = sanity?.tagline ?? t('tagline')

  // Project types — Sanity first, fallback to locale-specific hardcoded data
  const projectTypesHeading = sanity?.projectTypesHeading ?? t('projectTypesHeading')
  const projectTypes = (sanity?.projectTypes && sanity.projectTypes.length > 0)
    ? sanity.projectTypes
    : (FALLBACK_PROJECT_TYPES[locale] ?? PROJECT_TYPES_EN)

  // Our process — Sanity only (no translation fallback; section hidden when empty)
  const processHeading    = sanity?.processHeading ?? 'Our process'
  const processIntro      = sanity?.processIntro
  const processPhases     = sanity?.processPhases ?? []
  const processClosingLine = sanity?.processClosingLine
  const processCtaHeading = sanity?.processCtaHeading ?? 'Interested in working with us?'
  const processCtaButton  = sanity?.processCtaButton ?? 'Book a complimentary consultation'
  const hasProcess = processIntro || processPhases.length > 0

  // Testimonial — Sanity first, translation fallback
  const testimonialQuote       = sanity?.testimonialQuote  ?? t('testimonialQuote')
  const testimonialAttribution = sanity?.testimonialAuthor ?? t('testimonialAttribution')

  // Images — pageImages array (positions 0–2) with per-slot fallbacks
  const imgs = sanity?.pageImages ?? []
  const bookselfUrl  = imgs[0]?.asset?._ref ? urlFor(imgs[0]).auto('format').url() : FALLBACK_BOOKSHELF
  const moodboardUrl = imgs[1]?.asset?._ref ? urlFor(imgs[1]).auto('format').url() : FALLBACK_MOODBOARD
  const floorplanUrl = imgs[2]?.asset?._ref ? urlFor(imgs[2]).auto('format').url() : FALLBACK_FLOORPLAN

  const hallwayUrl = sanity?.testimonialImage?.asset?._ref
    ? urlFor(sanity.testimonialImage).auto('format').url()
    : FALLBACK_HALLWAY

  return (
    <>
      <PageNavTheme color="#2d1d17" />
      <FAQSchema locale={locale} />
      {/* ─────────────────────────────────────────────────────────────────────
          HERO — headline lower-left + bookshelf portrait upper-right
      ───────────────────────────────────────────────────────────────────── */}
      <section
        className="overflow-hidden"
        style={{ paddingTop: 'var(--section-padding-y)' }}
        aria-label="Offering hero"
      >
        <div className="page-container">
          <div
            className="relative"
            style={{ minHeight: 'min(calc(44vw * 867 / 578), 620px)' }}
          >
            {/* Left — headline, pushed to bottom */}
            <div
              className="flex flex-col justify-end pr-8 md:pr-16"
              style={{
                width: '53%',
                minHeight: 'min(calc(44vw * 867 / 578), 620px)',
              }}
            >
              <ScrollReveal>
                <p className="label-serif mb-5">Studio Bosko</p>
              </ScrollReveal>
              <ScrollReveal delay={80}>
                <h1
                  className="font-signifier font-light text-balance text-[#2d1d17]"
                  style={{
                    fontSize: 'clamp(28px, 3.2vw, 46px)',
                    lineHeight: 1.18,
                    letterSpacing: '-0.3px',
                  }}
                >
                  {headline}
                </h1>
              </ScrollReveal>
            </div>

            {/* Right — bookshelf portrait, top-aligned */}
            <div
              className="absolute top-0 right-0 overflow-hidden bg-[#d4cbc0]"
              style={{ width: '44%', aspectRatio: '578 / 867' }}
            >
              <Image
                src={bookselfUrl}
                alt={imgs[0]?.alt ?? 'Curated bookshelf — Studio Bosko'}
                fill
                sizes="(max-width: 768px) 100vw, 44vw"
                className="object-cover"
                quality={90}
                priority
              />
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────────────
          FULL-BLEED MOODBOARD — 400px tall, centred crop, parallax
      ───────────────────────────────────────────────────────────────────── */}
      <div
        className="relative w-full overflow-hidden bg-[#d4cbc0] mt-10 md:mt-14"
        style={{ height: '400px' }}
      >
        <ParallaxImage
          src={moodboardUrl}
          alt={imgs[1]?.alt ?? 'Interior design moodboard — Studio Bosko'}
          sizes="100vw"
          speed={0.25}
        />
      </div>

      {/* ─────────────────────────────────────────────────────────────────────
          SCOPE SECTION — two-column: left label | right content
      ───────────────────────────────────────────────────────────────────── */}
      <section className="section-spacing" aria-label="Offering detail">
        <div className="page-container">
          <div className="grid grid-cols-1 md:grid-cols-[41%_1fr] gap-12 md:gap-16">

            {/* Left — section label */}
            <ScrollReveal>
              <p className="label-serif pt-1">{scopeHeading.replace(':', '')}</p>
            </ScrollReveal>

            {/* Right — body text + scope list + exclusions + CTA */}
            <div className="space-y-10">
              <ScrollReveal delay={80}>
                <p className="font-cadiz text-base md:text-[17px] leading-relaxed text-[#2d1d17]/80 mb-6">
                  {mainBody1}
                </p>
                <ul className="space-y-2 mb-8">
                  {scopeItems.map((item) => (
                    <li
                      key={item}
                      className="flex gap-3 font-cadiz text-sm md:text-[15px] text-[#2d1d17]/75 leading-relaxed"
                    >
                      <span className="shrink-0 text-[#2d1d17]/30 mt-0.5">—</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </ScrollReveal>

              <ScrollReveal delay={140}>
                <p className="font-signifier font-light text-sm tracking-wide text-[#2d1d17]/55 mb-3">
                  {noHeading}
                </p>
                <ul className="space-y-2 mb-6">
                  {noItems.map((item) => (
                    <li
                      key={item}
                      className="flex gap-3 font-cadiz text-sm text-[#2d1d17]/50 leading-relaxed"
                    >
                      <span className="shrink-0 mt-0.5">✕</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <p className="font-signifier font-light text-base italic text-[#2d1d17]/65 mb-8">
                  {tagline}
                </p>
              </ScrollReveal>

              <ScrollReveal delay={180}>
                <Link href={{ pathname: '/inquire' }} className="btn-primary inline-flex">
                  {reachOut} →
                </Link>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────────────
          FLOOR PLAN — right-aligned, natural size (no letterboxing)
      ───────────────────────────────────────────────────────────────────── */}
      <div className="page-container pb-[var(--section-padding-y)]">
        <ScrollReveal>
          <div className="md:ml-[41%]">
            <Image
              src={floorplanUrl}
              alt={imgs[2]?.alt ?? 'Interior design floor plan — Studio Bosko'}
              width={731}
              height={577}
              sizes="(max-width: 768px) 100vw, 56vw"
              className="w-full h-auto"
              quality={90}
            />
          </div>
        </ScrollReveal>
      </div>

      {/* ─────────────────────────────────────────────────────────────────────
          OUR PROCESS — label left | intro + phases + closing right
      ───────────────────────────────────────────────────────────────────── */}
      {hasProcess && (
        <section className="section-spacing" aria-label="Our process">
          <div className="page-container">
            <div className="grid grid-cols-1 md:grid-cols-[41%_1fr] gap-12 md:gap-16">

              {/* Left — section label */}
              <ScrollReveal>
                <p className="label-serif pt-1">{processHeading}</p>
              </ScrollReveal>

              {/* Right — intro, phases, closing */}
              <div>

                {/* Intro rich text */}
                {Array.isArray(processIntro) && processIntro.length > 0 && (
                  <ScrollReveal delay={80}>
                    <div className="font-cadiz text-base md:text-[17px] leading-relaxed text-[#2d1d17]/80 space-y-5 mb-12 [&>p]:mb-0">
                      <PortableText value={processIntro} />
                    </div>
                  </ScrollReveal>
                )}

                {/* Phases */}
                {processPhases.length > 0 && (
                  <ol className="space-y-10">
                    {processPhases.map((phase, i) => (
                      <ScrollReveal key={phase.title ?? i} delay={100 + i * 80}>
                        <li className="grid grid-cols-[2rem_1fr] gap-4 items-start">
                          {/* Phase number */}
                          <span
                            className="font-cadiz text-xs tracking-[0.12em] text-[#2d1d17]/35 pt-1 tabular-nums"
                            aria-hidden="true"
                          >
                            {String(i + 1).padStart(2, '0')}
                          </span>

                          <div>
                            <h3
                              className="font-signifier font-light text-[#2d1d17] mb-2"
                              style={{ fontSize: 'clamp(18px, 1.8vw, 24px)', lineHeight: 1.25 }}
                            >
                              {phase.title}
                            </h3>
                            {phase.description && (
                              <p className="font-cadiz text-[15px] leading-relaxed text-[#2d1d17]/70 mb-2">
                                {phase.description}
                              </p>
                            )}
                            {phase.duration && (
                              <p className="font-cadiz text-xs tracking-[0.1em] uppercase text-[#2d1d17]/40">
                                {phase.duration}
                              </p>
                            )}
                          </div>
                        </li>
                      </ScrollReveal>
                    ))}
                  </ol>
                )}

                {/* Closing line */}
                {Array.isArray(processClosingLine) && processClosingLine.length > 0 && (
                  <ScrollReveal delay={180}>
                    <div className="font-cadiz text-base md:text-[17px] leading-relaxed text-[#2d1d17]/80 mt-12 space-y-5 [&>p]:mb-0">
                      <PortableText value={processClosingLine} />
                    </div>
                  </ScrollReveal>
                )}

              </div>
            </div>
          </div>
        </section>
      )}

      {/* ─────────────────────────────────────────────────────────────────────
          PROJECT TYPES — label left | vertical stack right
      ───────────────────────────────────────────────────────────────────── */}
      <section
        className="section-spacing bg-[#d4cbc0]"
        aria-label="Types of projects"
      >
        <div className="page-container">
          <div className="grid grid-cols-1 md:grid-cols-[41%_1fr] gap-12 md:gap-16">

            {/* Left — section label */}
            <ScrollReveal>
              <p className="label-serif pt-1">{projectTypesHeading}</p>
            </ScrollReveal>

            {/* Right — vertical stack of project types */}
            <div className="space-y-12">
              {projectTypes.map(({ title, body }, i) => (
                <ScrollReveal key={title} delay={i * 100}>
                  <h2
                    className="font-signifier font-light text-[#2d1d17] mb-3"
                    style={{ fontSize: 'clamp(18px, 1.8vw, 24px)', lineHeight: 1.25 }}
                  >
                    {title}
                  </h2>
                  <p className="font-cadiz text-[15px] leading-relaxed text-[#2d1d17]/70">
                    {body}
                  </p>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────────────
          TESTIMONIAL — 50/50 full-bleed split
      ───────────────────────────────────────────────────────────────────── */}
      <section
        className="flex flex-col md:flex-row overflow-hidden"
        aria-label="Client testimonial"
      >
        {/* Left — hallway photo */}
        <div
          className="relative overflow-hidden bg-[#d4cbc0] w-full md:w-1/2"
          style={{ aspectRatio: '650 / 671' }}
        >
          <Image
            src={hallwayUrl}
            alt={sanity?.testimonialImage?.alt ?? 'Colour-drenched hallway — Studio Bosko'}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
            quality={90}
          />
        </div>

        {/* Right — green box with testimonial quote */}
        <div
          className="w-full md:w-1/2 flex items-center"
          style={{ backgroundColor: '#60BF83', minHeight: 'clamp(320px, 40vw, 671px)' }}
        >
          <div className="px-8 md:px-10 lg:px-14 xl:px-16 py-12 max-w-[500px]">
            <ScrollReveal>
              <blockquote
                className="font-signifier font-light text-[#2d1d17] mb-6"
                style={{
                  fontSize: 'clamp(18px, 2.2vw, 30px)',
                  lineHeight: 1.38,
                  letterSpacing: '-0.2px',
                }}
              >
                &ldquo;{testimonialQuote}&rdquo;
              </blockquote>
              <p className="font-cadiz text-sm text-[#2d1d17]/70">
                {testimonialAttribution}
              </p>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────────────
          CTA
      ───────────────────────────────────────────────────────────────────── */}
      <section className="section-spacing" aria-label="Start your project">
        <div className="page-container max-w-2xl text-center mx-auto">
          <ScrollReveal>
            <h2
              className="font-signifier font-normal mb-8 text-balance text-[#2d1d17]"
              style={{ fontSize: 'clamp(36px, 4vw, 54px)', lineHeight: 1.15 }}
            >
              {processCtaHeading}
            </h2>
          </ScrollReveal>
          <ScrollReveal delay={100}>
            <Link href={{ pathname: '/inquire' }} className="btn-primary">
              {processCtaButton} →
            </Link>
          </ScrollReveal>
        </div>
      </section>
    </>
  )
}
