import { useMemo, useState } from 'react';
import { ArrowRight, ChevronDown, FileText, FlaskConical } from 'lucide-react';
import { RESEARCH_CONSULTANCY_CONTENT } from '../data/instituteData';
import { useEnquiryDrawer } from '../lib/enquiryDrawer';
import { Link } from '../lib/router';

type AdvisoryFilter = 'All' | 'Governance & Institutional' | 'Risk & Strategy' | 'Welfare & Charitable';

const ADVISORY_FILTER_OPTIONS: AdvisoryFilter[] = [
  'All',
  'Governance & Institutional',
  'Risk & Strategy',
  'Welfare & Charitable',
];

function matchesAdvisoryFilter(id: string, filter: AdvisoryFilter): boolean {
  if (filter === 'All') return true;
  if (filter === 'Governance & Institutional') {
    return id === 'adv-institutional' || id === 'adv-governance';
  }
  if (filter === 'Risk & Strategy') {
    return id === 'adv-risk' || id === 'adv-strategy';
  }
  return id === 'adv-charitable';
}

export function ResearchConsultancyPage() {
  const { openEnquiry } = useEnquiryDrawer();
  const [selectedAreaIndex, setSelectedAreaIndex] = useState<string>(
    RESEARCH_CONSULTANCY_CONTENT.researchAreas[0].index
  );
  const [selectedServiceIndex, setSelectedServiceIndex] = useState<number>(0);
  const [advisoryFilter, setAdvisoryFilter] = useState<AdvisoryFilter>('All');
  const [expandedPillarIds, setExpandedPillarIds] = useState<Record<string, boolean>>({
    [RESEARCH_CONSULTANCY_CONTENT.advisoryPillars[0].id]: true,
  });

  const activeResearchArea = useMemo(
    () =>
      RESEARCH_CONSULTANCY_CONTENT.researchAreas.find((a) => a.index === selectedAreaIndex) ??
      RESEARCH_CONSULTANCY_CONTENT.researchAreas[0],
    [selectedAreaIndex]
  );

  const activeResearchService =
    RESEARCH_CONSULTANCY_CONTENT.researchServices[selectedServiceIndex] ??
    RESEARCH_CONSULTANCY_CONTENT.researchServices[0];

  const visiblePillars = useMemo(
    () =>
      RESEARCH_CONSULTANCY_CONTENT.advisoryPillars.filter((pillar) =>
        matchesAdvisoryFilter(pillar.id, advisoryFilter)
      ),
    [advisoryFilter]
  );

  const allVisibleExpanded =
    visiblePillars.length > 0 && visiblePillars.every((p) => Boolean(expandedPillarIds[p.id]));

  const toggleAllVisiblePillars = () => {
    const nextState = !allVisibleExpanded;
    setExpandedPillarIds((prev) => {
      const copy = { ...prev };
      for (const pillar of visiblePillars) {
        copy[pillar.id] = nextState;
      }
      return copy;
    });
  };

  return (
    <div>
      {/* Editorial Hero with Chapter Index Navigation */}
      <section className="border-b border-[#DCE1E7] bg-white">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-16 lg:py-20">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8A6D1D]">
                {RESEARCH_CONSULTANCY_CONTENT.eyebrow}
              </p>
              <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold text-[#0F1D30] leading-tight">
                {RESEARCH_CONSULTANCY_CONTENT.headline}
              </h1>
              <p className="mt-4 text-[17.5px] text-[#0F1D30]/75 leading-relaxed">
                {RESEARCH_CONSULTANCY_CONTENT.intro}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => openEnquiry({ serviceInterest: 'Research Collaboration' })}
                className="inline-flex items-center gap-2 bg-[#8A6D1D] hover:bg-[#725916] text-white text-sm font-semibold px-4 py-2.5 min-h-[44px] rounded-[4px] transition-colors whitespace-nowrap"
              >
                <span>Discuss Research or Consultancy</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Chapter Index Jump Ribbon */}
          <nav
            aria-label="Research and consultancy page sections"
            className="mt-8 pt-5 border-t border-[#DCE1E7] flex flex-wrap items-center gap-x-8 gap-y-3 text-sm"
          >
            <a
              href="#research"
              className="inline-flex items-center gap-2 font-medium text-[#0F1D30] hover:text-[#8A6D1D] underline decoration-[#8A6D1D]/50 underline-offset-4 whitespace-nowrap"
            >
              <span className="text-xs font-semibold tabular-nums text-[#8A6D1D]">01</span>
              <span>Research Areas ({RESEARCH_CONSULTANCY_CONTENT.researchAreas.length})</span>
            </a>
            <a
              href="#research-methodology"
              className="inline-flex items-center gap-2 font-medium text-[#0F1D30] hover:text-[#8A6D1D] underline decoration-[#8A6D1D]/50 underline-offset-4 whitespace-nowrap"
            >
              <span className="text-xs font-semibold tabular-nums text-[#8A6D1D]">02</span>
              <span>Methodology &amp; Deliverables</span>
            </a>
            <a
              href="#advisory"
              className="inline-flex items-center gap-2 font-medium text-[#0F1D30] hover:text-[#8A6D1D] underline decoration-[#8A6D1D]/50 underline-offset-4 whitespace-nowrap"
            >
              <span className="text-xs font-semibold tabular-nums text-[#8A6D1D]">03</span>
              <span>
                Institutional Advisory ({RESEARCH_CONSULTANCY_CONTENT.advisoryPillars.length})
              </span>
            </a>
          </nav>
        </div>
      </section>

      {/* Section 01: Interactive Five Research Areas Matrix */}
      <section id="research" className="border-b border-[#DCE1E7] bg-[#F6F7F8]">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-16 lg:py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8A6D1D]">
                01 · Applied Research Focus Areas
              </p>
              <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#0F1D30]">
                {RESEARCH_CONSULTANCY_CONTENT.researchAreasHeading}
              </h2>
            </div>
            <p className="text-xs font-medium text-[#0F1D30]/65">
              Select a domain column to inspect collaboration scope
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Select research focus area"
            className="border border-[#DCE1E7] bg-white rounded-[4px] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 divide-y md:divide-y-0 lg:divide-x divide-[#DCE1E7] overflow-hidden"
          >
            {RESEARCH_CONSULTANCY_CONTENT.researchAreas.map((area) => {
              const isSelected = area.index === activeResearchArea.index;
              return (
                <button
                  key={area.index}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedAreaIndex(area.index)}
                  className={`p-6 text-left flex flex-col justify-between transition-colors duration-150 ${
                    isSelected
                      ? 'bg-[#0F1D30] text-white'
                      : 'bg-white text-[#0F1D30] hover:bg-[#F6F7F8]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-semibold tabular-nums uppercase tracking-wider ${
                          isSelected ? 'text-[#DEC084]' : 'text-[#8A6D1D]'
                        }`}
                      >
                        Area {area.index}
                      </span>
                      {isSelected && (
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#DEC084]">
                          Selected
                        </span>
                      )}
                    </div>
                    <h3 className="mt-3 font-serif text-lg font-semibold leading-snug">
                      {area.title}
                    </h3>
                    <p
                      className={`mt-2 text-sm leading-relaxed ${
                        isSelected ? 'text-white/80' : 'text-[#0F1D30]/75'
                      }`}
                    >
                      {area.detail}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Research Area Scope Panel */}
          <div className="mt-5 border border-[#DCE1E7] bg-white rounded-[4px] p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8A6D1D]">
                Active Focus Briefing · Area {activeResearchArea.index}
              </p>
              <h3 className="mt-1.5 font-serif text-xl font-semibold text-[#0F1D30]">
                {activeResearchArea.title}
              </h3>
              <p className="mt-1.5 text-[15.5px] text-[#0F1D30]/80 leading-relaxed">
                {activeResearchArea.detail}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/knowledge-hub#publications"
                className="inline-flex items-center gap-1.5 border border-[#DCE1E7] hover:border-[#0F1D30] bg-[#F6F7F8] text-[#0F1D30] text-sm font-medium px-4 py-2.5 min-h-[44px] rounded-[4px] whitespace-nowrap"
              >
                <span>Related briefs</span>
              </Link>
              <button
                type="button"
                onClick={() =>
                  openEnquiry({
                    serviceInterest: 'Research Collaboration',
                    subject: `Research Study: ${activeResearchArea.title}`,
                  })
                }
                className="inline-flex items-center gap-2 bg-[#8A6D1D] hover:bg-[#725916] text-white text-sm font-semibold px-4 py-2.5 min-h-[44px] rounded-[4px] transition-colors whitespace-nowrap"
              >
                <span>Scope study in {activeResearchArea.title}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Section 02: Asymmetric Services (Crisp White Methodology) vs Deliverables (Deep Ink Folio) */}
          <div id="research-methodology" className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Sheet: Research Methodology & Services */}
            <div className="lg:col-span-7 border border-[#DCE1E7] bg-white rounded-[4px] p-6 sm:p-7 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#DCE1E7]">
                  <div className="flex items-center gap-2.5">
                    <FlaskConical className="h-5 w-5 text-[#8A6D1D]" aria-hidden="true" />
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8A6D1D]">
                        02A · Execution Capabilities
                      </p>
                      <h3 className="font-serif text-xl font-semibold text-[#0F1D30]">
                        {RESEARCH_CONSULTANCY_CONTENT.researchServicesHeading}
                      </h3>
                    </div>
                  </div>
                  <span className="text-xs text-[#0F1D30]/60 tabular-nums whitespace-nowrap">
                    {RESEARCH_CONSULTANCY_CONTENT.researchServices.length} capabilities
                  </span>
                </div>

                <div className="mt-4 divide-y divide-[#DCE1E7]">
                  {RESEARCH_CONSULTANCY_CONTENT.researchServices.map((service, idx) => {
                    const isPicked = idx === selectedServiceIndex;
                    return (
                      <button
                        key={service}
                        type="button"
                        onClick={() => setSelectedServiceIndex(idx)}
                        className={`w-full text-left py-3 px-3 -mx-3 rounded-[4px] flex items-center justify-between gap-3 transition-colors ${
                          isPicked
                            ? 'bg-[#F6F7F8] font-semibold text-[#0F1D30]'
                            : 'text-[#0F1D30]/80 hover:bg-[#F6F7F8]'
                        }`}
                      >
                        <span className="flex items-baseline gap-3 text-[15.5px]">
                          <span className="text-xs font-semibold tabular-nums text-[#8A6D1D]">
                            0{idx + 1}
                          </span>
                          <span>{service}</span>
                        </span>
                        {isPicked && (
                          <span className="text-xs font-semibold text-[#0F1D30] whitespace-nowrap">
                            Selected
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-[#DCE1E7] flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[#0F1D30]/70">
                  Active selection:{' '}
                  <strong className="font-semibold text-[#0F1D30]">{activeResearchService}</strong>
                </span>
                <button
                  type="button"
                  onClick={() =>
                    openEnquiry({
                      serviceInterest: 'Research Collaboration',
                      subject: activeResearchService,
                    })
                  }
                  className="inline-flex items-center gap-1.5 border border-[#0F1D30] hover:bg-[#0F1D30] text-[#0F1D30] hover:text-white text-sm font-semibold px-4 py-2 min-h-[40px] rounded-[4px] transition-colors whitespace-nowrap"
                >
                  <span>Request scoping</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Right Folio: Tangible Outputs & Deliverables */}
            <div className="lg:col-span-5 bg-[#0F1D30] text-white rounded-[4px] p-6 sm:p-7 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/15">
                  <div className="flex items-center gap-2.5">
                    <FileText className="h-5 w-5 text-[#DEC084]" aria-hidden="true" />
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#DEC084]">
                        02B · Tangible Deliverables
                      </p>
                      <h3 className="font-serif text-xl font-semibold text-white">
                        {RESEARCH_CONSULTANCY_CONTENT.researchOutputsHeading}
                      </h3>
                    </div>
                  </div>
                </div>
                <ul className="mt-4 divide-y divide-white/15 text-[15.5px] text-white/90">
                  {RESEARCH_CONSULTANCY_CONTENT.researchOutputs.map((output, idx) => (
                    <li key={output} className="py-3.5 flex items-baseline gap-3">
                      <span className="text-xs font-semibold tabular-nums text-[#DEC084]">
                        0{idx + 1}
                      </span>
                      <span>{output}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-6 pt-5 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
                <Link
                  to="/knowledge-hub#publications"
                  className="text-sm font-medium text-[#DEC084] hover:text-white underline underline-offset-4"
                >
                  Browse published briefs
                </Link>
                <button
                  type="button"
                  onClick={() => openEnquiry({ serviceInterest: 'Research Collaboration' })}
                  className="inline-flex items-center gap-1.5 bg-[#8A6D1D] hover:bg-[#725916] text-white text-sm font-semibold px-4 py-2 min-h-[40px] rounded-[4px] transition-colors whitespace-nowrap"
                >
                  <span>Propose a joint study</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 03: Advisory Services — Open Broadsheet Mandate Ledger */}
      <section id="advisory" className="bg-white">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-16 lg:py-20">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#DCE1E7]">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8A6D1D]">
                03 · Consultancy &amp; Institutional Advisory
              </p>
              <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#0F1D30]">
                {RESEARCH_CONSULTANCY_CONTENT.advisoryHeading}
              </h2>
              <p className="mt-3 text-[16.5px] text-[#0F1D30]/80 leading-relaxed">
                {RESEARCH_CONSULTANCY_CONTENT.advisoryIntro}
              </p>
            </div>
            <button
              type="button"
              onClick={toggleAllVisiblePillars}
              className="inline-flex items-center gap-1.5 border border-[#DCE1E7] hover:border-[#0F1D30] bg-[#F6F7F8] text-xs font-semibold text-[#0F1D30] px-3.5 py-2 min-h-[40px] rounded-[4px] whitespace-nowrap shrink-0"
            >
              <span>{allVisibleExpanded ? 'Collapse all scopes' : 'Expand all scopes'}</span>
            </button>
          </div>

          {/* Interactive Mandate Focus Filters */}
          <div
            role="group"
            aria-label="Filter advisory services by focus"
            className="mt-5 flex flex-wrap items-center gap-2"
          >
            {ADVISORY_FILTER_OPTIONS.map((opt) => {
              const active = advisoryFilter === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setAdvisoryFilter(opt)}
                  className={`px-3.5 py-2 min-h-[40px] text-sm font-medium rounded-[4px] border transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#0F1D30] text-white border-[#0F1D30]'
                      : 'bg-[#F6F7F8] text-[#0F1D30] border-[#DCE1E7] hover:border-[#0F1D30]/40'
                  }`}
                >
                  {opt === 'All' ? 'All Advisory Mandates' : opt}
                </button>
              );
            })}
          </div>

          <div className="mt-8 border-t border-[#0F1D30]/20 divide-y divide-[#DCE1E7]">
            {visiblePillars.map((pillar) => {
              const isOpen = Boolean(expandedPillarIds[pillar.id]);
              return (
                <article key={pillar.id} className="py-7">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="max-w-3xl">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#0F1D30]/65">
                        <span className="font-semibold tabular-nums uppercase tracking-wider text-[#8A6D1D]">
                          Advisory {pillar.number}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#0F1D30]">{pillar.focusArea}</span>
                        <span aria-hidden="true">·</span>
                        <span>{pillar.indicativeTimeline}</span>
                      </div>
                      <h3 className="mt-1.5 font-serif text-xl sm:text-2xl font-semibold text-[#0F1D30]">
                        {pillar.title}
                      </h3>
                      <p className="mt-2 text-[16px] text-[#0F1D30]/80 leading-relaxed">
                        {pillar.summary}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() =>
                          setExpandedPillarIds((prev) => ({
                            ...prev,
                            [pillar.id]: !isOpen,
                          }))
                        }
                        className="inline-flex items-center gap-1.5 border border-[#DCE1E7] hover:border-[#0F1D30] bg-white text-[#0F1D30] text-sm font-medium px-3.5 py-2 min-h-[44px] rounded-[4px] whitespace-nowrap"
                      >
                        <span>{isOpen ? 'Hide scope' : 'View scope & outputs'}</span>
                        <ChevronDown
                          className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          openEnquiry({
                            serviceInterest: 'Institutional Advisory',
                            subject: pillar.title,
                          })
                        }
                        className="inline-flex items-center gap-1.5 bg-[#8A6D1D] hover:bg-[#725916] text-white text-sm font-semibold px-4 py-2 min-h-[44px] rounded-[4px] whitespace-nowrap"
                      >
                        <span>Enquire</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="mt-5 p-5 sm:p-6 border border-[#DCE1E7] bg-[#F6F7F8] rounded-[4px] grid grid-cols-1 md:grid-cols-12 gap-6">
                      <div className="md:col-span-7">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#8A6D1D]">
                          Scope &amp; Engagement Focus
                        </p>
                        <ul className="mt-2.5 space-y-2 text-[15.5px] text-[#0F1D30]/80">
                          {pillar.scopeDetails.map((detail) => (
                            <li key={detail} className="flex items-baseline gap-2.5">
                              <span className="text-[#8A6D1D] font-bold" aria-hidden="true">
                                ·
                              </span>
                              <span>{detail}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="md:col-span-5 md:border-l md:border-[#DCE1E7] md:pl-6">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#8A6D1D]">
                          Indicative Deliverables
                        </p>
                        <ul className="mt-2.5 space-y-1.5 text-[15px] text-[#0F1D30]/80">
                          {pillar.typicalOutputs.map((out) => (
                            <li key={out} className="flex items-baseline gap-2.5">
                              <span className="text-[#0F1D30] font-bold" aria-hidden="true">
                                ·
                              </span>
                              <span>{out}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
