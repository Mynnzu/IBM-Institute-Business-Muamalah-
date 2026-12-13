import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from '../lib/router';
import { useContentStore } from '../lib/contentStore';
import { useEnquiryDrawer } from '../lib/enquiryDrawer';
import {
  SECTOR_PATHWAYS,
  buildSectorEnquiryPayload,
  getNextSectorIndex,
  resolveSectorPathway,
} from '../lib/sectorExplorer';

export function SectorEcosystemExplorer() {
  const { selectedAudienceId, setSelectedAudienceId } = useContentStore();
  const { openEnquiry } = useEnquiryDrawer();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const [activeId, setActiveId] = useState<string>(() =>
    selectedAudienceId ? resolveSectorPathway(selectedAudienceId).id : SECTOR_PATHWAYS[0].id
  );

  // Keep explorer synced if the visitor chooses an organisation type in Core Service Areas above
  useEffect(() => {
    if (!selectedAudienceId) return;
    const matched = SECTOR_PATHWAYS.find((s) => s.audienceOptionId === selectedAudienceId);
    if (matched) {
      setActiveId((prev) => (prev === matched.id ? prev : matched.id));
    }
  }, [selectedAudienceId]);

  const activeIndex = Math.max(
    0,
    SECTOR_PATHWAYS.findIndex((s) => s.id === activeId)
  );
  const activeSector = SECTOR_PATHWAYS[activeIndex] ?? SECTOR_PATHWAYS[0];

  const selectSectorByIndex = (index: number, moveFocus = false) => {
    const next = SECTOR_PATHWAYS[index];
    if (!next) return;
    setActiveId(next.id);
    setSelectedAudienceId(next.audienceOptionId);
    if (moveFocus) {
      tabRefs.current[index]?.focus();
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const nextIndex = getNextSectorIndex(index, event.key, SECTOR_PATHWAYS.length);
    if (nextIndex === null) return;
    event.preventDefault();
    selectSectorByIndex(nextIndex, true);
  };

  const handleEnquire = () => {
    openEnquiry(buildSectorEnquiryPayload(activeSector));
  };

  return (
    <div
      className="mt-12 border-t border-b border-white/15 grid grid-cols-1 lg:grid-cols-12 items-stretch"
      data-testid="sector-ecosystem-explorer"
    >
      {/* Left Rail: Interactive Vertical Sector Selector */}
      <div
        role="tablist"
        aria-label="Organisations and sectors we serve"
        aria-orientation="vertical"
        className="lg:col-span-5 divide-y divide-white/12 border-b lg:border-b-0 lg:border-r border-white/15 flex flex-col"
      >
        {SECTOR_PATHWAYS.map((sector, index) => {
          const isActive = sector.id === activeSector.id;
          return (
            <button
              key={sector.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              id={`sector-tab-${sector.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`sector-panel-${sector.id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => selectSectorByIndex(index, false)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={`group w-full text-left px-4 sm:px-5 py-5 flex items-center justify-between gap-4 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#DEC084] flex-1 ${
                isActive ? 'bg-white/[0.06]' : 'hover:bg-white/[0.03]'
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-baseline gap-3">
                  <span
                    className={`text-xs font-mono tabular-nums shrink-0 transition-colors duration-150 ${
                      isActive
                        ? 'text-[#DEC084] font-semibold'
                        : 'text-white/45 group-hover:text-[#DEC084]/80'
                    }`}
                  >
                    {sector.number}
                  </span>
                  <span
                    className={`font-serif text-lg font-semibold leading-snug transition-colors duration-150 ${
                      isActive ? 'text-white' : 'text-white/80 group-hover:text-white'
                    }`}
                  >
                    {sector.title}
                  </span>
                </div>
                <p
                  className={`mt-1.5 pl-7 text-[13.5px] leading-relaxed transition-colors duration-150 ${
                    isActive ? 'text-white/75' : 'text-white/55 group-hover:text-white/70'
                  }`}
                >
                  {sector.shortDescriptor}
                </p>
              </div>
              <ArrowRight
                className={`h-4 w-4 shrink-0 transition-all duration-150 ${
                  isActive
                    ? 'text-[#DEC084] opacity-100 translate-x-0'
                    : 'text-white/40 opacity-0 -translate-x-1 group-hover:opacity-75 group-hover:translate-x-0'
                }`}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>

      {/* Right Column: Live Tailored Pathway Dossier */}
      <div
        id={`sector-panel-${activeSector.id}`}
        role="tabpanel"
        aria-labelledby={`sector-tab-${activeSector.id}`}
        tabIndex={0}
        className="lg:col-span-7 py-8 sm:py-9 lg:py-10 lg:pl-10 flex flex-col justify-between focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DEC084]"
      >
        <div>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium tracking-[0.12em] uppercase text-[#DEC084]">
            <span className="font-mono tabular-nums">{activeSector.number}</span>
            <span aria-hidden="true" className="text-white/30">
              ·
            </span>
            <span>{activeSector.title}</span>
            <span aria-hidden="true" className="text-white/30">
              ·
            </span>
            <span className="text-white/60">Recommended Pathway</span>
          </div>

          <h3 className="mt-3.5 font-serif text-2xl sm:text-[26px] font-semibold text-white leading-snug [text-wrap:balance]">
            {activeSector.headline}
          </h3>

          <p className="mt-3.5 text-[15.5px] leading-[1.68] text-white/80 max-w-2xl">
            {activeSector.overview}
          </p>

          {/* Hairline Specification Strip (Museum Accession Definition List) */}
          <dl className="mt-7 grid grid-cols-1 sm:grid-cols-2 border-t border-b border-white/15 divide-y sm:divide-y-0 sm:divide-x divide-white/12">
            <div className="py-4 sm:pr-6">
              <dt className="text-[11px] font-medium uppercase tracking-[0.12em] text-white/55">
                Recommended Track
              </dt>
              <dd className="mt-1.5 text-[14.5px] font-medium text-white leading-snug">
                {activeSector.recommendedTrack}
              </dd>
            </div>
            <div className="py-4 sm:pl-6">
              <dt className="text-[11px] font-medium uppercase tracking-[0.12em] text-white/55">
                Primary Delivery
              </dt>
              <dd className="mt-1.5 text-[14.5px] font-medium text-white leading-snug">
                {activeSector.primaryDelivery}
              </dd>
            </div>
          </dl>

          {/* Typical Engagement Focus */}
          <div className="mt-7">
            <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#DEC084]">
              Typical Engagement Focus
            </p>
            <ol className="mt-3 divide-y divide-white/10">
              {activeSector.engagementFocus.map((point, idx) => (
                <li key={point} className="py-3 first:pt-1 last:pb-0 flex items-baseline gap-3.5">
                  <span className="text-xs font-mono tabular-nums text-white/45 shrink-0">
                    0{idx + 1}
                  </span>
                  <span className="text-[14.5px] leading-[1.6] text-white/80">{point}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Action Bar */}
        <div className="mt-8 pt-6 border-t border-white/15 flex flex-wrap items-center gap-x-6 gap-y-3">
          <button
            type="button"
            onClick={handleEnquire}
            aria-label={`Enquire for ${activeSector.title}`}
            className="inline-flex items-center gap-2 bg-[#8A6D1D] hover:bg-[#9D7D24] text-white text-sm font-semibold px-5 py-2.5 min-h-[44px] rounded-[4px] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DEC084]"
          >
            <span>Enquire for this sector</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <Link
            to={activeSector.recommendedPath}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-white/90 hover:text-[#DEC084] underline underline-offset-4 decoration-white/30 hover:decoration-[#DEC084] min-h-[44px] transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <span>{activeSector.recommendedLinkLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
