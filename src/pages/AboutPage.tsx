import { useMemo, useState } from 'react';
import { ArrowRight, Mail, Phone, Search } from 'lucide-react';
import {
  ABOUT_CONTENT,
  FOUR_PILLARS,
  GLOSSARY_TERMS,
  type GlossaryCategory,
} from '../data/instituteData';
import { useContentStore } from '../lib/contentStore';
import { useEnquiryDrawer } from '../lib/enquiryDrawer';
import { filterGlossaryTerms } from '../lib/filters';
import { Link } from '../lib/router';
import { IqReadinessCheck } from '../components/IqReadinessCheck';
import { SocialIcon } from '../components/SocialIcon';

const GLOSSARY_CATEGORIES: Array<'All' | GlossaryCategory> = [
  'All',
  'Islamic Finance & Ethics',
  'Governance & Risk',
  'Halal & Social Sector',
];

export function AboutPage() {
  const { siteIdentity } = useContentStore();
  const { openEnquiry } = useEnquiryDrawer();
  const [glossaryCategory, setGlossaryCategory] = useState<'All' | GlossaryCategory>('All');
  const [glossaryQuery, setGlossaryQuery] = useState('');

  const filteredGlossary = useMemo(
    () => filterGlossaryTerms(GLOSSARY_TERMS, glossaryCategory, glossaryQuery),
    [glossaryCategory, glossaryQuery]
  );

  return (
    <div>
      {/* Header & Independence Positioning */}
      <section className="border-b border-[#DCE1E7] bg-white">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8A6D1D]">
                {siteIdentity.location ? `About Us · ${siteIdentity.location}` : 'About Us'}
              </p>
              <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold text-[#0F1D30] leading-tight">
                {ABOUT_CONTENT.headline}
              </h1>
              <p className="mt-4 text-[17.5px] text-[#0F1D30]/80 leading-relaxed max-w-[62ch]">
                {ABOUT_CONTENT.intro}
              </p>
              {siteIdentity.workingIdentityNotice.trim() && (
                <p className="mt-4 text-sm text-[#0F1D30]/65 italic">
                  {siteIdentity.workingIdentityNotice}
                </p>
              )}
            </div>

            <aside className="lg:col-span-5 border border-[#DCE1E7] bg-[#F6F7F8] rounded-[4px] p-6 sm:p-7">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8A6D1D]">
                {ABOUT_CONTENT.separationBannerTitle}
              </p>
              <h2 className="mt-2 font-serif text-xl font-semibold text-[#0F1D30]">
                Separate from InQ Wealth Advisory
              </h2>
              <p className="mt-2.5 text-[15.5px] text-[#0F1D30]/80 leading-relaxed">
                {ABOUT_CONTENT.separationBannerBody}
              </p>
              <div className="mt-5 pt-4 border-t border-[#DCE1E7]">
                <button
                  type="button"
                  onClick={() =>
                    openEnquiry({
                      serviceInterest: 'Institutional Advisory',
                      subject: 'Institutional Partnership Enquiry',
                    })
                  }
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F1D30] hover:text-[#8A6D1D] underline decoration-[#8A6D1D]/70 underline-offset-4"
                >
                  <span>Discuss an institutional partnership</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Vision, Mission, Core Values — Unified 3-Column Architectural Triptych */}
      <section className="border-b border-[#DCE1E7] bg-[#F6F7F8]">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-16 lg:py-20">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8A6D1D]">
              Identity
            </p>
            <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#0F1D30]">
              Vision, Mission &amp; Values
            </h2>
          </div>

          <div className="border border-[#DCE1E7] bg-white rounded-[4px] grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#DCE1E7]">
            {ABOUT_CONTENT.visionMissionValues.map((item, idx) => (
              <div key={item.label} className="p-7 sm:p-8 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold tabular-nums uppercase tracking-[0.14em] text-[#8A6D1D]">
                    0{idx + 1} · {item.label}
                  </p>
                  <h3 className="mt-3 font-serif text-xl font-semibold text-[#0F1D30]">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-[15.5px] leading-relaxed text-[#0F1D30]/75">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Deep Ink Band: Integrated Four-Pillar Approach (Open Typographic Matrix) */}
      <section id="approach" className="bg-[#0F1D30] text-white border-b border-[#DCE1E7]">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-16 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#DEC084]">
              Four Pillars
            </p>
            <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-white">
              {ABOUT_CONTENT.approachHeading}
            </h2>
            <p className="mt-3.5 text-[17px] text-white/75 leading-relaxed">
              {ABOUT_CONTENT.approachIntro}
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-10">
            {FOUR_PILLARS.map((pillar) => (
              <div key={pillar.number} className="pt-6 border-t border-white/15">
                <p className="font-serif text-3xl font-semibold tabular-nums text-[#DEC084]/80 leading-none">
                  {pillar.number}
                </p>
                <h3 className="mt-4 font-serif text-xl font-semibold text-white">{pillar.title}</h3>
                <p className="mt-2.5 text-[15px] text-white/75 leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership, Governance & Primary Contact Attribution */}
      <section id="leadership" className="border-b border-[#DCE1E7] bg-white">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-16 lg:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#DCE1E7]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8A6D1D]">
                {ABOUT_CONTENT.expertiseEyebrow}
              </p>
              <h2 className="mt-1.5 font-serif text-2xl sm:text-3xl font-semibold text-[#0F1D30]">
                {ABOUT_CONTENT.expertiseHeading}
              </h2>
              <p className="mt-2 text-[16px] text-[#0F1D30]/75">
                {siteIdentity.location
                  ? `Partner enquiries and programme scoping are coordinated from our ${siteIdentity.location} secretariat.`
                  : 'Partner enquiries and programme scoping are coordinated through our institutional secretariat.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => openEnquiry()}
              className="text-[15px] font-medium text-[#0F1D30] hover:text-[#8A6D1D] underline decoration-[#8A6D1D]/70 underline-offset-4 whitespace-nowrap shrink-0"
            >
              Submit an institutional enquiry
            </button>
          </div>

          <div className="mt-6 mb-8 border border-[#DCE1E7] bg-[#F6F7F8] rounded-[4px] p-6 grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8A6D1D]">
                {siteIdentity.showIndividualLeader
                  ? siteIdentity.contactRole
                  : 'Institutional Secretariat'}
              </p>
              <p className="mt-1.5 font-serif text-lg font-semibold text-[#0F1D30]">
                {siteIdentity.showIndividualLeader && siteIdentity.contactPerson
                  ? siteIdentity.contactPerson
                  : siteIdentity.fullName}
              </p>
              {siteIdentity.location && (
                <p className="mt-1 text-xs text-[#0F1D30]/65">{siteIdentity.location}</p>
              )}
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0F1D30]/60">
                Official Email
              </p>
              <a
                href={`mailto:${siteIdentity.email}`}
                className="mt-1.5 inline-flex items-center gap-1.5 text-[15px] font-medium text-[#0F1D30] hover:text-[#8A6D1D] underline decoration-[#8A6D1D]/60 underline-offset-4 break-all"
              >
                <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{siteIdentity.email}</span>
              </a>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0F1D30]/60">
                Telephone &amp; Social
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                {siteIdentity.phone && (
                  <a
                    href={`tel:${siteIdentity.phone}`}
                    className="inline-flex items-center gap-1.5 text-[15px] font-medium tabular-nums text-[#0F1D30] hover:text-[#8A6D1D]"
                  >
                    <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{siteIdentity.phone}</span>
                  </a>
                )}
                <div className="flex items-center gap-2">
                  {siteIdentity.linkedinUrl && (
                    <a
                      href={siteIdentity.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="InQ LinkedIn"
                      title="LinkedIn"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#DCE1E7] bg-white text-[#0F1D30] hover:border-[#8A6D1D] hover:text-[#8A6D1D] transition-colors"
                    >
                      <SocialIcon platform="linkedin" className="h-4 w-4" />
                    </a>
                  )}
                  {siteIdentity.youtubeUrl && (
                    <a
                      href={siteIdentity.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="InQ YouTube"
                      title="YouTube"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#DCE1E7] bg-white text-[#0F1D30] hover:border-[#8A6D1D] hover:text-[#8A6D1D] transition-colors"
                    >
                      <SocialIcon platform="youtube" className="h-4 w-4" />
                    </a>
                  )}
                  {siteIdentity.whatsappUrl && (
                    <a
                      href={siteIdentity.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="InQ WhatsApp"
                      title="WhatsApp"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#DCE1E7] bg-white text-[#0F1D30] hover:border-[#8A6D1D] hover:text-[#8A6D1D] transition-colors"
                    >
                      <SocialIcon platform="whatsapp" className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto border border-[#DCE1E7] rounded-[4px] bg-white">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#0F1D30] bg-[#0F1D30] text-xs uppercase tracking-wider text-white">
                  <th className="py-3.5 px-4 font-semibold">Role</th>
                  <th className="py-3.5 px-4 font-semibold">Practice Division</th>
                  <th className="py-3.5 px-4 font-semibold">Attribution</th>
                  <th className="py-3.5 px-4 font-semibold">Mandate &amp; Remit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE1E7] text-[15.5px]">
                {ABOUT_CONTENT.teamRoles.map((member, idx) => {
                  const displayRole =
                    idx === 0 && siteIdentity.showIndividualLeader && siteIdentity.contactRole
                      ? siteIdentity.contactRole
                      : idx === 0 && !siteIdentity.showIndividualLeader
                      ? 'Institutional Secretariat'
                      : member.role;
                  const displayHolder =
                    idx === 0
                      ? siteIdentity.showIndividualLeader && siteIdentity.contactPerson
                        ? siteIdentity.contactPerson
                        : `${siteIdentity.parentMark} Secretariat`
                      : member.holder;
                  return (
                    <tr key={member.role} className="hover:bg-[#F6F7F8]/80 transition-colors">
                      <td className="py-4 px-4 font-serif font-semibold text-[#0F1D30] align-top">
                        {displayRole}
                      </td>
                      <td className="py-4 px-4 text-[#0F1D30]/80 align-top">{member.division}</td>
                      <td className="py-4 px-4 text-[#8A6D1D] font-medium align-top">
                        {displayHolder}
                      </td>
                      <td className="py-4 px-4 text-[#0F1D30]/80 align-top">{member.remit}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Four-Pillar Readiness Self-Check */}
      <section id="readiness-check" className="border-b border-[#DCE1E7] bg-[#F6F7F8]">
        <IqReadinessCheck />
      </section>

      {/* Sector Terminology Glossary — Open Broadsheet Reference Ledger */}
      <section id="glossary" className="bg-white">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#DCE1E7]">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8A6D1D]">
                Reference Terminology
              </p>
              <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#0F1D30]">
                Islamic Finance, Halal &amp; Governance Glossary
              </h2>
            </div>
            <span className="text-sm text-[#0F1D30]/65 tabular-nums whitespace-nowrap">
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
                    className={`px-3.5 py-2 min-h-[40px] text-sm font-medium rounded-[4px] border transition-colors duration-150 whitespace-nowrap ${
                      active
                        ? 'bg-[#0F1D30] text-white border-[#0F1D30]'
                        : 'bg-white text-[#0F1D30] border-[#DCE1E7] hover:border-[#0F1D30]/40'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72">
              <Search
                className="h-4 w-4 text-[#0F1D30]/50 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="glossary-search" className="sr-only">
                Filter glossary terms
              </label>
              <input
                id="glossary-search"
                type="search"
                value={glossaryQuery}
                onChange={(event) => setGlossaryQuery(event.target.value)}
                placeholder="Filter glossary terms..."
                className="w-full border border-[#DCE1E7] rounded-[4px] pl-9 pr-3 py-2 text-sm text-[#0F1D30] bg-white"
              />
            </div>
          </div>

          <div className="mt-8 border-t border-[#0F1D30]/20 divide-y divide-[#DCE1E7]">
            {filteredGlossary.length === 0 ? (
              <div className="py-10 text-center">
                <p className="font-serif text-lg font-semibold text-[#0F1D30]">
                  No glossary terms match your current filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setGlossaryCategory('All');
                    setGlossaryQuery('');
                  }}
                  className="mt-3 text-sm font-semibold text-[#0F1D30] underline decoration-[#8A6D1D] underline-offset-4"
                >
                  Reset glossary filters
                </button>
              </div>
            ) : (
              filteredGlossary.map((entry) => (
                <div
                  key={entry.id}
                  className="py-6 grid grid-cols-1 lg:grid-cols-12 gap-4 items-baseline"
                >
                  <div className="lg:col-span-4">
                    <h3 className="font-serif text-xl font-semibold text-[#0F1D30]">{entry.term}</h3>
                    <p className="mt-1 text-xs font-medium uppercase tracking-wider text-[#8A6D1D]">
                      {entry.category}
                    </p>
                  </div>
                  <div className="lg:col-span-5">
                    <p className="text-[16px] text-[#0F1D30]/80 leading-relaxed">
                      {entry.definition}
                    </p>
                  </div>
                  <div className="lg:col-span-3 lg:text-right">
                    <Link
                      to={entry.relatedPath}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F1D30] hover:text-[#8A6D1D] underline decoration-[#8A6D1D]/70 underline-offset-4"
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
