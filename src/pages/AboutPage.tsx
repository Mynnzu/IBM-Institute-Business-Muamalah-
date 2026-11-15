import { useMemo, useState } from 'react';
import { ArrowRight, Download, ExternalLink, Mail, Phone, Search } from 'lucide-react';
import {
  ABOUT_CONTENT,
  GLOSSARY_TERMS,
  INSTITUTE_IDENTITY,
  type GlossaryCategory,
} from '../data/instituteData';
import { filterGlossaryTerms } from '../lib/filters';
import { Link } from '../lib/router';
import { IqReadinessCheck } from '../components/IqReadinessCheck';
import { MediaPlaceholder, SampleTag } from '../components/SampleTag';

const GLOSSARY_CATEGORIES: Array<'All' | GlossaryCategory> = [
  'All',
  "Mu'amalah & Ethics",
  'Maqasid al-Shariah',
  'Quality & Governance',
];

export function AboutPage() {
  const [glossaryCategory, setGlossaryCategory] = useState<'All' | GlossaryCategory>('All');
  const [glossaryQuery, setGlossaryQuery] = useState('');

  const filteredGlossary = useMemo(
    () => filterGlossaryTerms(GLOSSARY_TERMS, glossaryCategory, glossaryQuery),
    [glossaryCategory, glossaryQuery]
  );

  return (
    <div>
      {/* Page Header */}
      <section className="border-b border-[#CBD5E1] bg-white">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-12 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5D4F8A]">
                {ABOUT_CONTENT.eyebrow}
              </p>
              <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold text-[#242F41] leading-tight">
                {ABOUT_CONTENT.headline}
              </h1>
              <p className="mt-4 text-[18px] text-[#242F41]/85 leading-relaxed max-w-[62ch]">
                {ABOUT_CONTENT.intro}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={INSTITUTE_IDENTITY.prospectusUrl}
                  download="IBM-Intuitive-Quotient-Prospectus.pdf"
                  className="inline-flex items-center gap-2 bg-[#BE9A87] hover:bg-[#B18A75] text-[#242F41] font-semibold text-sm px-4 py-2.5 rounded-[4px] transition-colors duration-150 sm:whitespace-nowrap"
                >
                  <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{INSTITUTE_IDENTITY.prospectusLabel}</span>
                </a>
                <a
                  href={INSTITUTE_IDENTITY.prospectusUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 bg-white border border-[#242F41]/30 hover:border-[#242F41] text-[#242F41] font-medium text-sm px-4 py-2.5 rounded-[4px] transition-colors duration-150 sm:whitespace-nowrap"
                >
                  <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Open prospectus in new tab</span>
                </a>
              </div>
            </div>
            <div className="lg:col-span-5">
              <MediaPlaceholder
                label="Photo placeholder: seminar session and transdisciplinary research colloquium"
                aspect="16/9"
                variant="photo"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Concept and Scope */}
      <section className="border-b border-[#CBD5E1] bg-[#F5F6F7]">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#242F41]">
                {ABOUT_CONTENT.conceptHeading}
              </h2>
              <div className="mt-4 space-y-4 text-[17px] text-[#242F41]/85 leading-relaxed">
                {ABOUT_CONTENT.conceptBody.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>
            <div className="lg:col-span-7 border border-[#CBD5E1] bg-white rounded-[4px] divide-y divide-[#CBD5E1]">
              {ABOUT_CONTENT.scopeAreas.map((area, index) => (
                <div key={area.title} className="p-5 sm:px-6 grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-1 text-sm font-semibold tabular-nums text-[#BE9A87]">
                    0{index + 1}
                  </div>
                  <div className="sm:col-span-11">
                    <h3 className="font-serif text-xl font-semibold text-[#242F41]">
                      {area.title}
                    </h3>
                    <p className="mt-1.5 text-[16.5px] text-[#242F41]/85 leading-relaxed">
                      {area.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Single Navy Band on About: Intuitive Quotient & Philosophy */}
      <section id="iq-methodology" className="bg-[#242F41] text-white border-b border-[#CBD5E1]">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-14 lg:py-16">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#BE9A87]">
              Methodology &amp; Ethos
            </p>
            <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-white">
              {ABOUT_CONTENT.iqHeading}
            </h2>
            <p className="mt-4 text-[17.5px] leading-relaxed text-white/85">
              {ABOUT_CONTENT.iqIntro}
            </p>
          </div>

          <div className="mt-10 pt-8 border-t border-white/15">
            <h3 className="font-serif text-xl font-semibold text-white">
              {ABOUT_CONTENT.tenetsHeading}
            </h3>
            <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-6">
              {ABOUT_CONTENT.tenets.map((tenet) => (
                <div
                  key={tenet.number}
                  className="bg-[#1B2432] border border-white/15 rounded-[4px] p-5"
                >
                  <p className="text-xs font-semibold tabular-nums text-[#BE9A87]">
                    Tenet {tenet.number}
                  </p>
                  <h4 className="mt-1.5 font-serif text-xl font-semibold text-white">
                    {tenet.title}
                  </h4>
                  <p className="mt-2 text-[16px] text-white/80 leading-relaxed">
                    {tenet.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div id="philosophy" className="mt-12 pt-8 border-t border-white/15">
            <h3 className="font-serif text-xl font-semibold text-white">
              {ABOUT_CONTENT.philosophyHeading}
            </h3>
            <blockquote className="mt-4 bg-[#1B2432] border border-white/15 rounded-[4px] p-5 font-serif italic text-[17px] text-white/90 leading-relaxed max-w-4xl">
              &ldquo;{ABOUT_CONTENT.creedStatement}&rdquo;
            </blockquote>
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
              {ABOUT_CONTENT.philosophyPillars.map((pillar) => (
                <div key={pillar.label} className="bg-[#1B2432] border border-white/15 rounded-[4px] p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#BE9A87]">
                    {pillar.label}
                  </p>
                  <p className="mt-2 text-[16px] text-white/85 leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-white/15">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#BE9A87]">
                Three Pillars of Research Based Consulting and Solutioning (RBCS)
              </p>
              <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-6">
                {ABOUT_CONTENT.rbcsPillars.map((item) => (
                  <div
                    key={item.code}
                    className="bg-[#1B2432] border border-white/15 rounded-[4px] p-5"
                  >
                    <p className="text-xs font-semibold tabular-nums text-[#BE9A87]">{item.code}</p>
                    <h4 className="mt-1 font-serif text-lg font-semibold text-white">{item.title}</h4>
                    <p className="mt-1.5 text-[15px] text-white/80 leading-relaxed">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Team Section with Founder & Governance Table */}
      <section id="team" className="border-b border-[#CBD5E1] bg-white">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E2E6E8]">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#242F41]">
                {ABOUT_CONTENT.teamHeading}
              </h2>
              <p className="mt-2 text-[16px] text-[#242F41]/80">{ABOUT_CONTENT.teamNote}</p>
            </div>
            <Link
              to="/contact"
              className="text-[15px] font-medium text-[#3F6B80] hover:text-[#242F41] underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Contact Founder &amp; Secretariat
            </Link>
          </div>

          <div className="mt-6 mb-8 border border-[#CBD5E1] bg-[#F5F6F7] rounded-[4px] p-5 grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#5D4F8A]">
                Founder &amp; Principal
              </p>
              <p className="mt-1 font-serif text-lg font-semibold text-[#242F41]">
                {INSTITUTE_IDENTITY.founderFullName}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#242F41]/65">
                Direct Email
              </p>
              <a
                href={`mailto:${INSTITUTE_IDENTITY.email}`}
                className="mt-1 inline-flex items-center gap-1.5 text-[15px] font-medium text-[#3F6B80] hover:text-[#242F41] underline underline-offset-4"
              >
                <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{INSTITUTE_IDENTITY.email}</span>
              </a>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#242F41]/65">
                Telephone
              </p>
              <a
                href={`tel:${INSTITUTE_IDENTITY.phone}`}
                className="mt-1 inline-flex items-center gap-1.5 text-[15px] font-medium tabular-nums text-[#242F41] hover:text-[#3F6B80]"
              >
                <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{INSTITUTE_IDENTITY.phone}</span>
              </a>
            </div>
          </div>

          <div className="overflow-x-auto border border-[#CBD5E1] rounded-[4px] bg-white">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#CBD5E1] bg-[#F5F6F7] text-xs uppercase tracking-wider text-[#242F41]/75">
                  <th className="py-3.5 px-4 font-semibold">Role</th>
                  <th className="py-3.5 px-4 font-semibold">Division</th>
                  <th className="py-3.5 px-4 font-semibold">Appointed Lead</th>
                  <th className="py-3.5 px-4 font-semibold">Remit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#CBD5E1] text-[16px]">
                {ABOUT_CONTENT.teamRoles.map((member) => (
                  <tr key={member.role}>
                    <td className="py-4 px-4 font-serif font-semibold text-[#242F41] align-top">
                      {member.role}
                    </td>
                    <td className="py-4 px-4 text-[#242F41]/85 align-top">{member.division}</td>
                    <td className="py-4 px-4 text-[#5D4F8A] font-medium align-top">
                      {member.holder}
                    </td>
                    <td className="py-4 px-4 text-[#242F41]/85 align-top">{member.remit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Interactive IQ Readiness Check */}
      <section id="iq-readiness-check" className="border-b border-[#CBD5E1] bg-[#F5F6F7]">
        <IqReadinessCheck />
      </section>

      {/* Mu'amalah & Quality Standards Glossary */}
      <section id="glossary" className="bg-white">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#CBD5E1]">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5D4F8A]">
                Reference Terminology
              </p>
              <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#242F41]">
                Mu&apos;amalah &amp; Quality Standards Glossary
              </h2>
              <p className="mt-2 text-[16px] text-[#242F41]/80 leading-relaxed">
                Foundational concepts uniting Islamic commercial jurisprudence, Maqasid
                al-Shariah, and operational quality assurance.
              </p>
            </div>
            <span className="text-sm text-[#242F41]/75 tabular-nums whitespace-nowrap">
              Showing {filteredGlossary.length} of {GLOSSARY_TERMS.length} terms
            </span>
          </div>

          <div className="mt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div
              role="group"
              aria-label="Filter glossary terms by category"
              className="flex flex-wrap items-center gap-2"
            >
              {GLOSSARY_CATEGORIES.map((category) => {
                const active = glossaryCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setGlossaryCategory(category)}
                    className={`px-3.5 py-2 text-sm font-medium rounded-[4px] border transition-colors duration-150 whitespace-nowrap ${
                      active
                        ? 'bg-[#242F41] text-white border-[#242F41]'
                        : 'bg-white text-[#242F41] border-[#CBD5E1] hover:border-[#8E7FBA]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72">
              <Search
                className="h-4 w-4 text-[#242F41]/55 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="glossary-search" className="sr-only">
                Filter glossary terms by keyword
              </label>
              <input
                id="glossary-search"
                type="search"
                value={glossaryQuery}
                onChange={(event) => setGlossaryQuery(event.target.value)}
                placeholder="Filter glossary terms..."
                className="w-full border border-[#242F41]/25 rounded-[4px] pl-9 pr-3 py-2 text-sm text-[#242F41] bg-white"
              />
            </div>
          </div>

          <div className="mt-6 border border-[#CBD5E1] rounded-[4px] bg-white divide-y divide-[#CBD5E1]">
            {filteredGlossary.length === 0 ? (
              <div className="p-8 text-center">
                <p className="font-serif text-lg font-semibold text-[#242F41]">
                  No matching terms found
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setGlossaryCategory('All');
                    setGlossaryQuery('');
                  }}
                  className="mt-3 text-sm font-medium text-[#3F6B80] hover:text-[#242F41] underline underline-offset-4"
                >
                  Reset glossary filter
                </button>
              </div>
            ) : (
              filteredGlossary.map((entry) => (
                <div
                  key={entry.id}
                  className="p-5 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-4 items-baseline"
                >
                  <div className="lg:col-span-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-serif text-xl font-semibold text-[#242F41]">
                        {entry.term}
                      </h3>
                      {entry.isSample && <SampleTag />}
                    </div>
                    <p className="mt-1 text-xs font-medium uppercase tracking-wider text-[#5D4F8A]">
                      {entry.category}
                    </p>
                  </div>
                  <div className="lg:col-span-5">
                    <p className="text-[16px] text-[#242F41]/85 leading-relaxed">
                      {entry.definition}
                    </p>
                  </div>
                  <div className="lg:col-span-3 lg:text-right">
                    <Link
                      to={entry.relatedPath}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#3F6B80] hover:text-[#242F41] underline underline-offset-4"
                    >
                      <span>{entry.relatedLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
