import { ArrowRight, Calendar } from 'lucide-react';
import {
  HOME_CONTENT,
  THOUGHT_LEADERSHIP_ITEMS,
  UPCOMING_EVENTS,
} from '../data/instituteData';
import { Link } from '../lib/router';
import { GeometricStarPattern } from '../components/GeometricStarPattern';
import { SampleTag } from '../components/SampleTag';

export function HomePage() {
  const leadEvent = UPCOMING_EVENTS[0];
  const featuredArticles = THOUGHT_LEADERSHIP_ITEMS.slice(0, 2);

  return (
    <div>
      {/* Asymmetric Hero with fixed eight-point star geometric motif */}
      <section className="relative overflow-hidden border-b border-[#CBD5E1] [clip-path:inset(0)]">
        <GeometricStarPattern fixed />
        <div className="relative z-10 mx-auto max-w-[1200px] px-5 sm:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5D4F8A]">
                {HOME_CONTENT.eyebrow}
              </p>
              <h1 className="mt-4 font-serif text-3xl sm:text-4xl lg:text-[2.65rem] font-semibold leading-[1.16] text-[#242F41]">
                {HOME_CONTENT.headline}
              </h1>
              <p className="mt-5 text-[18px] leading-[1.6] text-[#242F41]/90 max-w-[60ch]">
                {HOME_CONTENT.intro}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to={HOME_CONTENT.primaryCta.path}
                  className="inline-flex items-center gap-2 bg-[#BE9A87] hover:bg-[#B18A75] text-[#242F41] font-semibold text-[15px] px-5 py-3 rounded-[4px] transition-colors duration-150 whitespace-nowrap"
                >
                  <span>{HOME_CONTENT.primaryCta.label}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to={HOME_CONTENT.secondaryCta.path}
                  className="inline-flex items-center gap-2 bg-white border border-[#242F41]/30 hover:border-[#242F41] text-[#242F41] font-medium text-[15px] px-5 py-3 rounded-[4px] transition-colors duration-150 whitespace-nowrap"
                >
                  <span>{HOME_CONTENT.secondaryCta.label}</span>
                </Link>
              </div>
            </div>

            {/* Right IQ specification panel */}
            <div className="lg:col-span-5 relative overflow-hidden border border-[#CBD5E1] bg-[#F5F6F7] rounded-[4px] p-7 sm:p-8 flex flex-col justify-between">
              <div className="relative z-10">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#3F6B80]">
                  {HOME_CONTENT.heroPanelLabel}
                </p>
                <h2 className="mt-2 font-serif text-2xl font-semibold text-[#242F41]">
                  {HOME_CONTENT.heroPanelTitle}
                </h2>
                <div className="mt-6 border-t border-[#242F41]/15 divide-y divide-[#242F41]/15">
                  {HOME_CONTENT.heroPanelPoints.map((point, index) => (
                    <div key={point} className="py-3.5 flex items-baseline gap-3">
                      <span className="text-xs font-semibold tabular-nums text-[#5D4F8A] shrink-0">
                        0{index + 1}
                      </span>
                      <p className="text-[16px] leading-snug text-[#242F41]">{point}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="relative z-10 mt-6 pt-4 border-t border-[#242F41]/15">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-1.5 text-[15px] font-medium text-[#3F6B80] hover:text-[#242F41] underline underline-offset-4 transition-colors duration-150"
                >
                  <span>Read about Intuitive Quotient and institutional scope</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          {/* Founding Mandate & Ethical Standard */}
          <div className="mt-10 border border-[#CBD5E1] bg-[#F5F6F7] rounded-[4px] p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-4 items-baseline">
            <div className="lg:col-span-3">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5D4F8A]">
                {HOME_CONTENT.creedLabel}
              </p>
            </div>
            <blockquote className="lg:col-span-9 font-serif italic text-[17.5px] sm:text-[18.5px] leading-relaxed text-[#242F41]">
              &ldquo;{HOME_CONTENT.creedStatement}&rdquo;
            </blockquote>
          </div>
        </div>
      </section>

      {/* Three Service Lines - Editorial framed cards */}
      <section className="border-b border-[#CBD5E1] bg-white">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5D4F8A]">
                {HOME_CONTENT.serviceLinesEyebrow}
              </p>
              <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#242F41]">
                {HOME_CONTENT.serviceLinesHeading}
              </h2>
            </div>
            <div className="lg:col-span-8 space-y-4">
              {HOME_CONTENT.serviceLines.map((line) => (
                <div
                  key={line.index}
                  className="border border-[#CBD5E1] bg-[#F5F6F7]/50 rounded-[4px] p-6 grid grid-cols-1 sm:grid-cols-12 gap-4 items-baseline"
                >
                  <div className="sm:col-span-1 text-sm font-semibold tabular-nums text-[#BE9A87]">
                    {line.index}
                  </div>
                  <div className="sm:col-span-4">
                    <h3 className="font-serif text-xl font-semibold text-[#242F41]">
                      {line.title}
                    </h3>
                  </div>
                  <div className="sm:col-span-7">
                    <p className="text-[17px] text-[#242F41]/85 leading-relaxed">
                      {line.description}
                    </p>
                    <Link
                      to={line.path}
                      className="mt-3 inline-flex items-center gap-1.5 text-[15px] font-medium text-[#3F6B80] hover:text-[#242F41] underline underline-offset-4 transition-colors duration-150"
                    >
                      <span>{line.cta}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Five Institutional Deliverables (Slide 03) */}
      <section id="deliverables" className="border-b border-[#CBD5E1] bg-[#F5F6F7]">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5D4F8A]">
                {HOME_CONTENT.deliverablesEyebrow}
              </p>
              <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#242F41] leading-snug">
                {HOME_CONTENT.deliverablesHeading}
              </h2>
              <p className="mt-3 text-[16px] text-[#242F41]/80 leading-relaxed">
                {HOME_CONTENT.deliverablesIntro}
              </p>
              <div className="mt-5">
                <Link
                  to="/about#team"
                  className="inline-flex items-center gap-1.5 text-[15px] font-medium text-[#3F6B80] hover:text-[#242F41] underline underline-offset-4"
                >
                  <span>Founder, governance &amp; prospectus</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className="lg:col-span-8 bg-white border border-[#CBD5E1] rounded-[4px] divide-y divide-[#CBD5E1]">
              {HOME_CONTENT.deliverables.map((item) => (
                <div
                  key={item.number}
                  className="p-5 sm:px-6 grid grid-cols-1 sm:grid-cols-12 gap-3 items-baseline"
                >
                  <div className="sm:col-span-1 text-xs font-semibold tabular-nums text-[#BE9A87]">
                    {item.number}
                  </div>
                  <div className="sm:col-span-11">
                    <h3 className="font-serif text-lg font-semibold text-[#242F41]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-[15.5px] text-[#242F41]/85 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Single Navy Band on Home: Focus Areas & Scope */}
      <section className="bg-[#242F41] text-white border-b border-[#CBD5E1]">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-14 lg:py-16">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#BE9A87]">
              {HOME_CONTENT.iqBandEyebrow}
            </p>
            <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-white">
              {HOME_CONTENT.iqBandHeading}
            </h2>
            <p className="mt-4 text-[17.5px] leading-relaxed text-white/85">
              {HOME_CONTENT.iqBandBody}
            </p>
          </div>

          <div className="mt-10 pt-8 border-t border-white/15 grid grid-cols-1 md:grid-cols-3 gap-6">
            {HOME_CONTENT.scopeColumns.map((col, idx) => (
              <div
                key={col.title}
                className="bg-[#1B2432] border border-white/15 rounded-[4px] p-5 space-y-2"
              >
                <p className="text-xs font-semibold tabular-nums tracking-wider uppercase text-[#BE9A87]">
                  Scope 0{idx + 1}
                </p>
                <h3 className="font-serif text-xl font-semibold text-white">{col.title}</h3>
                <p className="text-[16px] leading-relaxed text-white/80">{col.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial Split: Featured Research & Lead Event */}
      <section className="bg-white">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-14 lg:py-16">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#242F41]">
            {HOME_CONTENT.featuredTitle}
          </h2>

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Thought leadership excerpt list */}
            <div className="lg:col-span-7 border border-[#CBD5E1] bg-white rounded-[4px] p-6 sm:p-7 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-[#CBD5E1] pb-3">
                  <h3 className="font-serif text-lg font-semibold text-[#242F41]">
                    Recent Thought Leadership
                  </h3>
                  <Link
                    to="/thought-leadership"
                    className="text-sm font-medium text-[#3F6B80] hover:text-[#242F41] underline underline-offset-4"
                  >
                    View all
                  </Link>
                </div>
                <div className="divide-y divide-[#CBD5E1]">
                  {featuredArticles.map((item) => (
                    <article key={item.id} className="py-5">
                      <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#242F41]/75">
                        <span className="font-semibold text-[#5D4F8A]">{item.type}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.topic}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.date}</span>
                        {item.isSample && <SampleTag />}
                      </div>
                      <p className="mt-2 font-serif text-lg font-medium text-[#242F41]">
                        {item.summary}
                      </p>
                      <p className="mt-1.5 text-sm text-[#242F41]/75">{item.author}</p>
                      {item.slug && (
                        <Link
                          to={`/thought-leadership/${item.slug}`}
                          className="mt-2.5 inline-flex items-center gap-1.5 text-sm font-medium text-[#3F6B80] hover:text-[#242F41] underline underline-offset-4"
                        >
                          <span>Read sample article</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      )}
                    </article>
                  ))}
                </div>
              </div>
            </div>

            {/* Lead Upcoming Event */}
            <div className="lg:col-span-5 border border-[#CBD5E1] bg-[#F5F6F7] rounded-[4px] p-6 sm:p-7 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#5D4F8A]">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    Upcoming Gathering
                  </span>
                  {leadEvent.isSample && <SampleTag />}
                </div>
                <p className="mt-4 text-sm font-semibold tabular-nums text-[#242F41]/80">
                  {leadEvent.day} {leadEvent.monthYear} · {leadEvent.format}
                </p>
                <h3 className="mt-2 font-serif text-2xl font-semibold text-[#242F41] leading-snug">
                  {leadEvent.title}
                </h3>
                <p className="mt-3 text-[16px] text-[#242F41]/85 leading-relaxed">
                  {leadEvent.summary}
                </p>
                <p className="mt-3 text-sm text-[#242F41]/75">Venue: {leadEvent.venue}</p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#E2E6E8]">
                <Link
                  to="/news-events"
                  className="inline-flex items-center gap-1.5 bg-[#BE9A87] hover:bg-[#B18A75] text-[#242F41] font-semibold text-[15px] px-4 py-2.5 rounded-[4px] transition-colors duration-150"
                >
                  <span>View events &amp; register interest</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
