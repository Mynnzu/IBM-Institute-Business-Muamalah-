import { ArrowRight, BookOpen, Calendar, GraduationCap } from 'lucide-react';
import { FOUR_PILLARS, HOME_CONTENT, TRAINING_CATEGORIES } from '../data/instituteData';
import { useContentStore } from '../lib/contentStore';
import { Link } from '../lib/router';
import { CoreServiceAreasSection } from '../components/CoreServiceAreasSection';
import { FaqAccordionSection } from '../components/FaqAccordionSection';
import { GeometricStarPattern } from '../components/GeometricStarPattern';
import { HomeHeroShowcase } from '../components/HomeHeroShowcase';
import { HomeNewsletterTeaser } from '../components/HomeNewsletterTeaser';
import { SectorEcosystemExplorer } from '../components/SectorEcosystemExplorer';
import { SocialIcon } from '../components/SocialIcon';

export function HomePage() {
  const { siteIdentity, events, knowledgeItems, programmes, selectedAudience } = useContentStore();
  const leadEvent = events[0];
  const featuredItems = knowledgeItems.slice(0, 3);
  const primaryCtaPath = selectedAudience
    ? `/knowledge-hub?service=${encodeURIComponent(
        selectedAudience.defaultServiceInterest
      )}&audience=${encodeURIComponent(selectedAudience.label)}#enquiry-form`
    : HOME_CONTENT.primaryCta.path;

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#DCE1E7] bg-white [clip-path:inset(0)]">
        <GeometricStarPattern fixed />
        <div className="relative z-10 mx-auto max-w-[1200px] px-5 sm:px-8 pt-10 pb-16 lg:pt-14 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between py-1">
              <div>
                <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#8A6D1D]">
                  {siteIdentity.fullName}
                </p>
                <h1 className="mt-4 font-serif text-3xl sm:text-4xl lg:text-[3rem] font-semibold leading-[1.1] tracking-[-0.015em] text-[#0F1D30] [text-wrap:balance]">
                  {siteIdentity.tagline}
                </h1>
                <p className="mt-5 text-[17px] leading-[1.68] text-[#242F41]/85 max-w-[52ch]">
                  {HOME_CONTENT.intro}
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <Link
                    to={primaryCtaPath}
                    className="inline-flex items-center gap-2.5 bg-[#0F1D30] hover:bg-[#192D47] text-white font-semibold text-[15px] px-6 py-3 min-h-[46px] rounded-[3px] transition-colors duration-150 whitespace-nowrap"
                  >
                    <span>{HOME_CONTENT.primaryCta.label}</span>
                    <ArrowRight className="h-4 w-4 text-[#DEC084]" aria-hidden="true" />
                  </Link>
                  <Link
                    to={HOME_CONTENT.secondaryCta.path}
                    className="inline-flex items-center gap-2 bg-white border border-[#0F1D30]/25 hover:border-[#0F1D30] text-[#0F1D30] font-medium text-[15px] px-5 py-3 min-h-[46px] rounded-[3px] transition-colors duration-150 whitespace-nowrap"
                  >
                    <span>{HOME_CONTENT.secondaryCta.label}</span>
                  </Link>
                </div>
              </div>

              {/* Quiet Institutional Independence & Governance Trust Line */}
              <div className="mt-8 pt-5 border-t border-[#DCE1E7] flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <p className="text-[13.5px] leading-relaxed text-[#475569]">
                  <strong className="font-semibold text-[#0F1D30]">
                    Separate &amp; Purpose-Built
                  </strong>{' '}
                  — Independent from InQ Wealth Advisory.
                </p>
                <Link
                  to="/about"
                  className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#0F1D30] hover:text-[#8A6D1D] underline underline-offset-4 decoration-[#CBD5E1] hover:decoration-[#8A6D1D] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>About InQ &amp; governance</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Right Editorial Visual & Live Upcoming Briefing Showcase */}
            <div className="lg:col-span-5 flex flex-col">
              <HomeHeroShowcase leadEvent={leadEvent} siteLocation={siteIdentity.location} />
            </div>
          </div>

          {/* Above-the-Fold Credibility & Scope Operational Strip */}
          <dl className="mt-10 lg:mt-12 border border-[#DCE1E7] rounded-[3px] bg-white/95 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-[#DCE1E7]">
            <div className="py-5 px-5 lg:pl-5 lg:pr-6">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.13em] text-[#8A6D1D]">
                Curriculum Scope
              </dt>
              <dd className="mt-1.5 font-serif text-[17px] font-semibold text-[#0F1D30] tabular-nums">
                {TRAINING_CATEGORIES.length} Tracks · {programmes.length} Programmes
              </dd>
              <p className="mt-1 text-[13px] text-[#475569] leading-snug">
                Categories A–E across leadership, finance &amp; governance
              </p>
            </div>

            <div className="py-5 px-5 lg:px-6 sm:border-l lg:border-l-0 border-[#DCE1E7]">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.13em] text-[#8A6D1D]">
                Learning Delivery
              </dt>
              <dd className="mt-1.5 font-serif text-[17px] font-semibold text-[#0F1D30]">
                Moodle &amp; Classroom
              </dd>
              <p className="mt-1 text-[13px] text-[#475569] leading-snug">
                Structured online cohorts &amp; in-person workshops
              </p>
            </div>

            <div className="py-5 px-5 lg:px-6 sm:border-t lg:border-t-0 border-[#DCE1E7]">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.13em] text-[#8A6D1D]">
                Research &amp; Advisory
              </dt>
              <dd className="mt-1.5 font-serif text-[17px] font-semibold text-[#0F1D30]">
                Policy, Risk &amp; Impact
              </dd>
              <p className="mt-1 text-[13px] text-[#475569] leading-snug">
                Governance audits, feasibility &amp; charitable fund stewardship
              </p>
            </div>

            <div className="py-5 px-5 lg:pl-6 lg:pr-5 sm:border-t sm:border-l lg:border-t-0 lg:border-l-0 border-[#DCE1E7]">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.13em] text-[#8A6D1D]">
                Secretariat Base
              </dt>
              <dd className="mt-1.5 font-serif text-[17px] font-semibold text-[#0F1D30]">
                {siteIdentity.location.split(',').slice(0, 2).join(',')}
              </dd>
              <p className="mt-1 text-[13px] text-[#475569] leading-snug">
                Serving corporates, universities, agencies &amp; NGOs
              </p>
            </div>
          </dl>

          {/* Founding Mandate — Editorial Monograph Pull-Quote (Hairline Rules, Zero Box) */}
          <figure className="mt-14 py-8 border-b border-[#DCE1E7] grid grid-cols-1 md:grid-cols-12 gap-6 items-baseline">
            <figcaption className="md:col-span-3 text-xs font-medium uppercase tracking-[0.14em] text-[#8A6D1D]">
              {HOME_CONTENT.mandateLabel}
            </figcaption>
            <blockquote className="md:col-span-9 font-serif italic text-xl sm:text-[1.45rem] leading-[1.55] text-[#0F1D30] max-w-[54ch]">
              “{HOME_CONTENT.mandateQuote}”
            </blockquote>
          </figure>

          {/* Four Institutional Pillars — Architectural Typographic Matrix (No Floating Cards) */}
          <div className="mt-16">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#64748B]">
                  {HOME_CONTENT.pillarsEyebrow}
                </p>
                <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#0F1D30]">
                  {HOME_CONTENT.pillarsHeading}
                </h2>
              </div>
              <p className="text-sm text-[#242F41]/75 max-w-sm leading-relaxed">
                {HOME_CONTENT.pillarsIntro}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-[#0F1D30]/20">
              {FOUR_PILLARS.map((pillar, idx) => (
                <div
                  key={pillar.number}
                  className={`py-7 sm:py-8 flex flex-col justify-between border-b border-[#DCE1E7] lg:border-b-0 ${
                    idx > 0 ? 'lg:border-l lg:border-[#DCE1E7] lg:pl-7' : ''
                  } ${idx < 3 ? 'lg:pr-7' : ''} ${
                    idx % 2 === 1 ? 'sm:pl-7 sm:border-l sm:border-[#DCE1E7]' : 'sm:pr-7'
                  }`}
                >
                  <div>
                    <span className="font-serif text-2xl font-normal tabular-nums text-[#8A6D1D]/90">
                      {pillar.number}
                    </span>
                    <h3 className="mt-4 font-serif text-xl font-semibold text-[#0F1D30] leading-snug">
                      {pillar.title}
                    </h3>
                    <p className="mt-3 text-[15px] text-[#242F41]/80 leading-[1.65]">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Three Core Service Areas */}
      <CoreServiceAreasSection />

      {/* Sector Focus & Target Audiences — Deep Ink Monograph Band (Open Hairline Grid, Zero Dark Boxes) */}
      <section className="bg-[#0F1D30] text-white border-b border-[#0F1D30]">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#DEC084]">
                {HOME_CONTENT.audiencesEyebrow}
              </p>
              <h2 className="mt-2.5 font-serif text-2xl sm:text-3xl font-semibold text-white leading-tight [text-wrap:balance]">
                {HOME_CONTENT.audiencesHeading}
              </h2>
            </div>
            <p className="lg:col-span-5 text-[15.5px] leading-relaxed text-white/75">
              {HOME_CONTENT.audiencesIntro}
            </p>
          </div>

          <SectorEcosystemExplorer />

          {/* Connected Learning & Institutional Channels — Clean Horizontal Directory Strip */}
          <div className="mt-12">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-6">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#DEC084]">
                Connected Learning &amp; Institutional Channels
              </p>
              <p className="text-xs text-white/60">
                Direct access to InQ portals, seminar recordings &amp; contact channels
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 border-t border-b border-white/15 divide-y sm:divide-y-0 sm:divide-x divide-white/12">
              <Link
                to="/training#learning-portals"
                className="group py-5 px-4 first:pl-0 hover:bg-white/[0.04] flex items-center justify-between gap-3 transition-colors"
              >
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-white/55">Courses</p>
                  <p className="font-serif text-base font-semibold text-white group-hover:text-[#DEC084] transition-colors mt-0.5">
                    Moodle
                  </p>
                </div>
                <GraduationCap className="h-4 w-4 text-[#DEC084]/85 shrink-0" aria-hidden="true" />
              </Link>

              <Link
                to="/training#learning-portals"
                className="group py-5 px-4 hover:bg-white/[0.04] flex items-center justify-between gap-3 transition-colors"
              >
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-white/55">Workshops</p>
                  <p className="font-serif text-base font-semibold text-white group-hover:text-[#DEC084] transition-colors mt-0.5">
                    Classroom
                  </p>
                </div>
                <BookOpen className="h-4 w-4 text-[#DEC084]/85 shrink-0" aria-hidden="true" />
              </Link>

              <a
                href={siteIdentity.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group py-5 px-4 hover:bg-white/[0.04] flex items-center justify-between gap-3 transition-colors"
              >
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-white/55">Videos</p>
                  <p className="font-serif text-base font-semibold text-white group-hover:text-[#DEC084] transition-colors mt-0.5">
                    YouTube
                  </p>
                </div>
                <SocialIcon platform="youtube" className="h-4 w-4 text-[#DEC084]/85 shrink-0" />
              </a>

              <a
                href={siteIdentity.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group py-5 px-4 hover:bg-white/[0.04] flex items-center justify-between gap-3 transition-colors"
              >
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-white/55">Network</p>
                  <p className="font-serif text-base font-semibold text-white group-hover:text-[#DEC084] transition-colors mt-0.5">
                    LinkedIn
                  </p>
                </div>
                <SocialIcon platform="linkedin" className="h-4 w-4 text-[#DEC084]/85 shrink-0" />
              </a>

              <a
                href={siteIdentity.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group py-5 px-4 last:pr-0 hover:bg-white/[0.04] flex items-center justify-between gap-3 transition-colors"
              >
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-white/55">Direct Desk</p>
                  <p className="font-serif text-base font-semibold text-white group-hover:text-[#DEC084] transition-colors mt-0.5">
                    WhatsApp
                  </p>
                </div>
                <SocialIcon platform="whatsapp" className="h-4 w-4 text-[#DEC084]/85 shrink-0" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Knowledge Hub & Lead Event Split — Open Broadsheet List + Quiet Dossier */}
      <section className="bg-white">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-20 lg:py-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#0F1D30]/20">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#64748B]">
                Recent Dispatches &amp; Schedule
              </p>
              <h2 className="mt-1.5 font-serif text-2xl sm:text-3xl font-semibold text-[#0F1D30]">
                {HOME_CONTENT.featuredTitle}
              </h2>
            </div>
            <Link
              to="/knowledge-hub"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F1D30] hover:text-[#8A6D1D] underline underline-offset-4 whitespace-nowrap shrink-0 transition-colors"
            >
              <span>All publications &amp; events</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left: Open Editorial Reading List (No Outer Card Box) */}
            <div className="lg:col-span-7 divide-y divide-[#DCE1E7]">
              {featuredItems.map((item) => (
                <article
                  key={item.id}
                  className="group relative py-6 first:pt-0 last:pb-0 transition-colors"
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                    <span className="font-semibold text-[#8A6D1D]">{item.type}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.date}</span>
                  </div>
                  <h3 className="mt-2 font-serif text-xl font-semibold text-[#0F1D30] group-hover:text-[#8A6D1D] leading-snug transition-colors">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[15px] text-[#242F41]/80 leading-relaxed line-clamp-2 max-w-[60ch]">
                    {item.summary}
                  </p>
                  <Link
                    to={`/knowledge-hub?type=${encodeURIComponent(item.type)}#publications`}
                    className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F1D30] group-hover:text-[#8A6D1D] underline underline-offset-4 after:absolute after:inset-0 focus-visible:outline-none transition-colors"
                  >
                    <span>Read brief</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </article>
              ))}
            </div>

            {/* Right: Quiet Stone Architectural Event Dossier */}
            {leadEvent && (
              <aside className="lg:col-span-5 bg-[#F6F7F8] border border-[#DCE1E7] p-8 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#DCE1E7]">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.12em] text-[#8A6D1D]">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      Upcoming Session
                    </span>
                    <span className="text-xs font-mono tabular-nums text-[#64748B]">
                      {leadEvent.dateTime}
                    </span>
                  </div>
                  <h3 className="mt-5 font-serif text-2xl font-semibold text-[#0F1D30] leading-snug">
                    {leadEvent.programmeTitle}
                  </h3>
                  <p className="mt-3 text-[15px] text-[#242F41]/80 leading-relaxed">
                    {leadEvent.programmeDetails}
                  </p>
                  <dl className="mt-6 pt-5 border-t border-[#DCE1E7] space-y-2 text-sm">
                    <div className="flex gap-2">
                      <dt className="font-semibold text-[#0F1D30] shrink-0">Venue:</dt>
                      <dd className="text-[#242F41]/80">{leadEvent.venue}</dd>
                    </div>
                    <div className="flex gap-2">
                      <dt className="font-semibold text-[#0F1D30] shrink-0">Audience:</dt>
                      <dd className="text-[#242F41]/80">{leadEvent.targetAudience}</dd>
                    </div>
                  </dl>
                </div>
                <div className="mt-8 pt-5 border-t border-[#DCE1E7]">
                  <Link
                    to={`/knowledge-hub?service=Event+Registration+%2F+Enquiry&subject=${encodeURIComponent(
                      leadEvent.programmeTitle
                    )}#enquiry-form`}
                    className="inline-flex w-full sm:w-auto items-center justify-center gap-2 bg-[#8A6D1D] hover:bg-[#725916] text-white font-semibold text-sm px-5 py-3 min-h-[44px] rounded-[3px] transition-colors duration-150 whitespace-nowrap"
                  >
                    <span>{leadEvent.registrationLabel}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </aside>
            )}
          </div>
        </div>
      </section>

      {/* Interactive Newsletter Live Poll, Countdown & Subscribe Band */}
      <HomeNewsletterTeaser />

      {/* Comprehensive FAQ Accordion Section */}
      <FaqAccordionSection />
    </div>
  );
}
