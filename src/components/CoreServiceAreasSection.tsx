import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  GraduationCap,
  Scale,
} from 'lucide-react';
import {
  CORE_AREAS_AUDIENCE_UI,
  HOME_CONTENT,
  type AudienceRepresentationOption,
} from '../data/instituteData';
import { useContentStore } from '../lib/contentStore';
import { Link } from '../lib/router';
import {
  SERVICE_PLATES,
  findScrollCenteredCardIndex,
  type ScrollCardBounds,
  type ServicePlateIndex,
} from '../lib/starStackGeometry';
import { InteractiveStarStackCanvas } from './InteractiveStarStackCanvas';

function ResearchChartSearchIcon({
  className = 'h-5 w-5',
  strokeWidth = 1.6,
}: {
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {/* Chart axis and bars */}
      <path d="M3 4v14a2 2 0 0 0 2 2h14" />
      <path d="M7 16v-4" />
      <path d="M11 16v-7" />
      <path d="M15 16v-2.5" />
      {/* Magnifying glass positioned cleanly over the chart */}
      <circle cx="15.5" cy="8.5" r="3.5" />
      <path d="m18 11 2.75 2.75" />
    </svg>
  );
}

export function CoreServiceAreasSection() {
  const { audienceOptions, selectedAudienceId, selectedAudience, setSelectedAudienceId } =
    useContentStore();

  const [selectedPlate, setSelectedPlate] = useState<ServicePlateIndex | null>(null);
  const [hoveredCard, setHoveredCard] = useState<ServicePlateIndex | null>(null);
  const [focusedCard, setFocusedCard] = useState<ServicePlateIndex | null>(null);
  const [hoveredPlate, setHoveredPlate] = useState<ServicePlateIndex | null>(null);
  const [scrollActivePlate, setScrollActivePlate] = useState<ServicePlateIndex | null>(null);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [liveAnnouncement, setLiveAnnouncement] = useState<string>('');

  const cardRefs = useRef<Array<HTMLElement | null>>([null, null, null]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => setPrefersReducedMotion(event.matches);
    setPrefersReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Desktop-only passive scroll midpoint activation for cards 01, 02, 03
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (prefersReducedMotion) {
      setScrollActivePlate(null);
      return;
    }

    let rafPending = false;
    const evaluateScroll = () => {
      rafPending = false;
      if (window.innerWidth < 1024 || prefersReducedMotion) {
        setScrollActivePlate(null);
        return;
      }

      const bounds: ScrollCardBounds[] = [];
      for (let i = 0; i < 3; i += 1) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        bounds.push({
          index: i as ServicePlateIndex,
          top: rect.top,
          bottom: rect.bottom,
        });
      }
      const centered = findScrollCenteredCardIndex(bounds, window.innerHeight);
      setScrollActivePlate((prev) => (prev === centered ? prev : centered));
    };

    const onScrollOrResize = () => {
      if (rafPending) return;
      rafPending = true;
      requestAnimationFrame(evaluateScroll);
    };

    evaluateScroll();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [prefersReducedMotion]);

  const handleUserInteract = useCallback(() => {
    setHasInteracted(true);
  }, []);

  const handleSelectPlate = useCallback((plate: ServicePlateIndex) => {
    setHasInteracted(true);
    setSelectedPlate((prev) => (prev === plate ? null : plate));
  }, []);

  const handleToggleAudience = useCallback(
    (option: AudienceRepresentationOption) => {
      setHasInteracted(true);
      setSelectedPlate(null);

      if (selectedAudienceId === option.id) {
        setSelectedAudienceId(null);
        setLiveAnnouncement(
          `${option.label} cleared. Suggested service highlights removed.`
        );
      } else {
        setSelectedAudienceId(option.id);
        const suggestedLabels = option.suggestedPlateIndices.map(
          (idx) => SERVICE_PLATES[idx].title
        );
        setLiveAnnouncement(
          `${option.label} selected. Suggested for you: ${suggestedLabels.join(' and ')}.`
        );
      }
    },
    [selectedAudienceId, setSelectedAudienceId]
  );

  const pointerActivePlate: ServicePlateIndex | null =
    hoveredCard ?? focusedCard ?? hoveredPlate;

  const highlightedPlates: ServicePlateIndex[] = useMemo(() => {
    if (pointerActivePlate !== null) {
      return [pointerActivePlate];
    }
    if (selectedPlate !== null) {
      return [selectedPlate];
    }
    if (selectedAudience && selectedAudience.suggestedPlateIndices.length > 0) {
      return selectedAudience.suggestedPlateIndices;
    }
    if (!prefersReducedMotion && scrollActivePlate !== null) {
      return [scrollActivePlate];
    }
    return [];
  }, [
    pointerActivePlate,
    selectedPlate,
    selectedAudience,
    prefersReducedMotion,
    scrollActivePlate,
  ]);

  const singleHighlightedPlate: ServicePlateIndex | null =
    highlightedPlates.length === 1 ? highlightedPlates[0] : null;

  return (
    <section
      aria-labelledby="core-service-areas-heading"
      className="border-b border-[#DCE1E7] bg-[#F6F7F8]"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Left Column: Sticky on desktop while cards scroll past; regular flow on phone */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8A6D1D]">
              {HOME_CONTENT.coreAreasEyebrow}
            </p>
            <h2
              id="core-service-areas-heading"
              className="mt-2.5 font-serif text-2xl sm:text-3xl font-semibold text-[#0B2545] leading-tight"
            >
              {HOME_CONTENT.coreAreasHeading}
            </h2>
            <p className="mt-3.5 text-[16px] text-[#0B2545]/80 leading-relaxed max-w-[40ch]">
              Practical pathways linking board advisory, applied research, and tailored learning.
            </p>

            {/* Borderless transparent stage aligned cleanly to page background */}
            <div className="mt-6 w-full max-w-[360px] lg:max-w-none mx-auto">
              <InteractiveStarStackCanvas
                highlightedPlates={highlightedPlates}
                selectedPlate={selectedPlate}
                hasInteracted={hasInteracted}
                onUserInteract={handleUserInteract}
                onSelectPlate={handleSelectPlate}
                onHoverPlate={setHoveredPlate}
              />

              <div className="mt-1 min-h-[28px] flex items-center justify-center">
                {singleHighlightedPlate !== null ? (
                  <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#8A6D1D]/45 bg-white px-2.5 py-0.5 text-xs font-semibold text-[#0B2545] shadow-xs">
                    <span className="text-[#8A6D1D] tabular-nums">
                      {SERVICE_PLATES[singleHighlightedPlate].cardIndex}
                    </span>
                    <span aria-hidden="true" className="text-[#8A6D1D]">
                      ·
                    </span>
                    <span>{SERVICE_PLATES[singleHighlightedPlate].title}</span>
                  </span>
                ) : (
                  highlightedPlates.length > 1 &&
                  selectedAudience && (
                    <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#8A6D1D]/45 bg-white px-2.5 py-0.5 text-xs font-semibold text-[#0B2545] shadow-xs">
                      <span className="text-[#8A6D1D] tabular-nums">
                        {highlightedPlates.map((i) => SERVICE_PLATES[i].cardIndex).join(' & ')}
                      </span>
                      <span aria-hidden="true" className="text-[#8A6D1D]">
                        ·
                      </span>
                      <span>{selectedAudience.label}</span>
                    </span>
                  )
                )}
              </div>

              <div className="mt-2 flex items-center justify-center">
                <p className="text-sm font-medium text-[#0B2545]">Practical outcomes</p>
              </div>
            </div>
          </div>

          {/* Right Column: Audience Selector + Three Service Cards */}
          <div className="lg:col-span-7">
            {/* Screen-reader live region announcing audience selection */}
            <div role="status" aria-live="polite" className="sr-only">
              {liveAnnouncement}
            </div>

            {/* Editable Audience Representation Selector — Clean Hairline Filter Strip */}
            <div
              role="group"
              aria-label="Filter suggested core service areas by organisation type"
              className="mb-8 pb-6 border-b border-[#DCE1E7]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="text-xs font-medium uppercase tracking-[0.12em] text-[#64748B]">
                  {CORE_AREAS_AUDIENCE_UI.selectorLabel}
                </span>
                {selectedAudience && (
                  <span className="text-xs font-medium text-[#8A6D1D]">
                    {CORE_AREAS_AUDIENCE_UI.clearHint}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {audienceOptions.map((option) => {
                  const isChosen = selectedAudienceId === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={isChosen}
                      onClick={() => handleToggleAudience(option)}
                      className={`inline-flex items-center rounded-[3px] border px-3 py-1.5 min-h-[38px] text-[13.5px] transition-colors focus-visible:outline-2 focus-visible:outline-[#0F1D30] focus-visible:outline-offset-2 whitespace-nowrap ${
                        isChosen
                          ? 'border-[#0F1D30] bg-[#0F1D30] text-white font-semibold'
                          : 'border-[#DCE1E7] bg-white text-[#0F1D30] font-medium hover:border-[#0F1D30]/50'
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-4">
              {HOME_CONTENT.coreAreas.map((area, idx) => {
                const plateIdx = idx as ServicePlateIndex;
                const isSelected = selectedPlate === plateIdx;
                const isSuggested = Boolean(
                  selectedAudience?.suggestedPlateIndices.includes(plateIdx)
                );
                const isHighlighted = highlightedPlates.includes(plateIdx);

                return (
                  <article
                    key={area.index}
                    ref={(el) => {
                      cardRefs.current[idx] = el;
                    }}
                    data-plate-index={plateIdx}
                    data-selected={isSelected ? 'true' : 'false'}
                    data-suggested={isSuggested ? 'true' : 'false'}
                    onMouseEnter={() => {
                      handleUserInteract();
                      setHoveredCard(plateIdx);
                    }}
                    onMouseLeave={() => {
                      setHoveredCard((prev) => (prev === plateIdx ? null : prev));
                    }}
                    onFocusCapture={() => {
                      handleUserInteract();
                      setFocusedCard(plateIdx);
                    }}
                    onBlurCapture={(event) => {
                      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                        setFocusedCard((prev) => (prev === plateIdx ? null : prev));
                      }
                    }}
                    className={`group relative border bg-white p-6 sm:p-7 transition-colors duration-150 ${
                      isSelected
                        ? 'border-[#0F1D30] ring-1 ring-[#0F1D30]'
                        : isHighlighted
                          ? 'border-[#0F1D30]/60'
                          : 'border-[#DCE1E7] hover:border-[#0F1D30]/45'
                    }`}
                  >
                    {/* Accessible card selection button (keyboard + tap highlight toggle) */}
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      aria-label={`${area.title}: highlight plate ${area.index} in the core service areas diagram`}
                      onClick={() => handleSelectPlate(plateIdx)}
                      className="absolute inset-0 z-0 w-full h-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0F1D30] focus-visible:outline-offset-2"
                    />

                    <div className="relative z-10 pointer-events-none">
                      <div className="flex items-baseline justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-3 min-w-0">
                          <span
                            className={`inline-flex items-center justify-center shrink-0 transition-colors ${
                              isHighlighted ? 'text-[#8A6D1D]' : 'text-[#0F1D30]/70'
                            }`}
                          >
                            {plateIdx === 0 ? (
                              <Scale className="h-[18px] w-[18px]" strokeWidth={1.6} aria-hidden="true" />
                            ) : plateIdx === 1 ? (
                              <ResearchChartSearchIcon className="h-[18px] w-[18px]" strokeWidth={1.6} />
                            ) : (
                              <GraduationCap
                                className="h-[18px] w-[18px]"
                                strokeWidth={1.6}
                                aria-hidden="true"
                              />
                            )}
                          </span>
                          <h3 className="font-serif text-xl font-semibold text-[#0F1D30] leading-snug">
                            {area.title}
                          </h3>
                          {isSuggested && (
                            <span className="text-xs font-semibold text-[#8A6D1D] whitespace-nowrap">
                              · {CORE_AREAS_AUDIENCE_UI.suggestedBadgeLabel}
                            </span>
                          )}
                        </div>
                        <span className="text-xs font-mono tabular-nums tracking-wider text-[#64748B] shrink-0">
                          {area.index}
                        </span>
                      </div>

                      <div className="mt-3 sm:pl-[30px]">
                        <p className="text-[15.5px] text-[#242F41]/80 leading-relaxed">
                          {area.description}
                        </p>
                        <div className="mt-4">
                          <Link
                            to={area.path}
                            className="pointer-events-auto relative z-20 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F1D30] hover:text-[#8A6D1D] underline underline-offset-4 transition-colors duration-150"
                          >
                            <span>{area.cta}</span>
                            <ArrowRight
                              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:group-hover:translate-x-0"
                              aria-hidden="true"
                            />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
