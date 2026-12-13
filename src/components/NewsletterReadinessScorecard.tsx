import { useMemo, useState } from 'react';
import { ArrowRight, Compass, RotateCcw } from 'lucide-react';
import { useEnquiryDrawer } from '../lib/enquiryDrawer';
import {
  DEFAULT_READINESS_SCORES,
  READINESS_DIMENSIONS,
  buildReadinessEnquirySummary,
  computeRadarPolygonPoints,
  evaluateReadinessScorecard,
  getReadinessLevelLabel,
  mapSectorToEnquiryAudience,
  type NewsletterSector,
  type ReadinessDimensionId,
  type ReadinessScores,
} from '../lib/newsletterUtils';
import { Link } from '../lib/router';

interface NewsletterReadinessScorecardProps {
  activeSector: NewsletterSector;
  issueNumber: string;
}

export function NewsletterReadinessScorecard({
  activeSector,
  issueNumber,
}: NewsletterReadinessScorecardProps) {
  const { openEnquiry } = useEnquiryDrawer();
  const [scores, setScores] = useState<ReadinessScores>(DEFAULT_READINESS_SCORES);

  const evaluation = useMemo(() => evaluateReadinessScorecard(scores), [scores]);

  const radar = useMemo(() => computeRadarPolygonPoints(evaluation.clampedScores, 130, 82), [
    evaluation.clampedScores,
  ]);

  const isModified = useMemo(
    () =>
      READINESS_DIMENSIONS.some(
        (dim) => scores[dim.id] !== DEFAULT_READINESS_SCORES[dim.id]
      ),
    [scores]
  );

  const handleSliderChange = (id: ReadinessDimensionId, value: number) => {
    setScores((prev) => ({ ...prev, [id]: value }));
  };

  const handleReset = () => {
    setScores(DEFAULT_READINESS_SCORES);
  };

  const handleDiscussProfile = () => {
    const summary = buildReadinessEnquirySummary(evaluation, activeSector, issueNumber);
    openEnquiry({
      serviceInterest: evaluation.recommendedService,
      subject: `${evaluation.matchedCategoryCode}: ${evaluation.recommendationTitle}`,
      audience: mapSectorToEnquiryAudience(activeSector),
      message: summary,
    });
  };

  const ringLevels = [1, 2, 3, 4, 5];

  return (
    <section
      aria-labelledby="readiness-scorecard-heading"
      className="border border-[#DCE1E7] bg-white px-6 sm:px-10 py-9"
    >
      {/* Editorial Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#DCE1E7]">
        <div className="max-w-2xl">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#64748B]">
            03 · Readiness Scorecard &amp; Programme Matcher
          </p>
          <h4
            id="readiness-scorecard-heading"
            className="mt-2 font-serif text-xl sm:text-2xl font-semibold text-[#0F1D30] leading-snug [text-wrap:balance]"
          >
            Benchmark your organisation across four core capabilities
          </h4>
          <p className="mt-2 text-sm text-[#242F41]/75 leading-relaxed">
            Adjust the four sliders from 1 (Initial) to 5 (Mature) to plot your readiness profile,
            match the right InQ Training Category or Advisory track, and pre-fill an enquiry.
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="text-left md:text-right">
            <p className="text-xs font-medium text-[#64748B]">Readiness Index</p>
            <p className="font-serif text-2xl font-semibold text-[#0F1D30] tabular-nums">
              {evaluation.overallPercentage}% · {evaluation.maturityBand}
            </p>
          </div>
          {isModified && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 border border-[#DCE1E7] hover:border-[#0F1D30] bg-white text-[#0F1D30] text-xs font-semibold px-3 py-2 min-h-[38px] rounded-[3px] transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Main 12-Col Editorial Split: Open Hairline Sliders (left 6) + Radar & Pathway (right 6) */}
      <div className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: 4 Clean Hairline-Separated Sliders (Zero Nested Boxes) */}
        <div className="lg:col-span-6 divide-y divide-[#E5E8EC]">
          {READINESS_DIMENSIONS.map((dim, idx) => {
            const val = evaluation.clampedScores[dim.id];
            const levelLabel = getReadinessLevelLabel(val);
            const isPriority =
              evaluation.maturityBand !== 'Exemplary' && evaluation.priorityDimension.id === dim.id;

            return (
              <div key={dim.id} className="py-5 first:pt-1 last:pb-1">
                <div className="flex items-baseline justify-between gap-3">
                  <label
                    htmlFor={`readiness-slider-${dim.id}`}
                    className="text-[15px] font-semibold text-[#0F1D30]"
                  >
                    <span className="font-mono text-xs text-[#8A6D1D] tabular-nums mr-2">
                      0{idx + 1}
                    </span>
                    {dim.label}
                  </label>
                  <span className="text-xs font-mono font-semibold tabular-nums text-[#0F1D30] whitespace-nowrap shrink-0">
                    {val} / 5 · {levelLabel}
                  </span>
                </div>

                <p className="mt-1 text-xs text-[#64748B] leading-relaxed">{dim.description}</p>

                <div className="mt-3.5">
                  <input
                    id={`readiness-slider-${dim.id}`}
                    type="range"
                    min={1}
                    max={5}
                    step={1}
                    value={val}
                    aria-valuetext={`${val} out of 5, ${levelLabel}`}
                    onChange={(e) => handleSliderChange(dim.id, Number(e.target.value))}
                    className="w-full h-1.5 accent-[#8A6D1D] bg-[#DCE1E7] rounded-full cursor-pointer"
                  />
                  <div className="mt-2 flex items-center justify-between text-[11px] text-[#64748B]">
                    <span>1 · {dim.lowHint}</span>
                    {isPriority && (
                      <span className="font-semibold text-[#8A6D1D]">Priority Focus</span>
                    )}
                    <span>5 · {dim.highHint}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Quiet Flat Studio Radar + Flush Ink Recommendation Sheet */}
        <div className="lg:col-span-6 border border-[#DCE1E7] overflow-hidden">
          <div className="bg-[#F6F7F8] p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#DCE1E7]">
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#64748B]">
                Live Visual Readiness Profile
              </p>
              <span className="text-xs font-mono text-[#0F1D30] tabular-nums">
                Avg {evaluation.averageScore.toFixed(1)} / 5.0
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
              {/* 4-Axis SVG Diamond Radar Plot */}
              <div className="sm:col-span-6 flex justify-center">
                <svg
                  viewBox="-24 8 308 244"
                  role="img"
                  aria-label={`Readiness radar profile: Governance ${evaluation.clampedScores.governance} of 5, Waqf ${evaluation.clampedScores.waqf} of 5, Financial Literacy ${evaluation.clampedScores.literacy} of 5, Knowledge Sharing ${evaluation.clampedScores.knowledge} of 5`}
                  className="w-full max-w-[264px] h-auto"
                >
                  {ringLevels.map((lvl) => {
                    const r = (82 * lvl) / 5;
                    const pts = `${130},${130 - r} ${130 + r},${130} ${130},${130 + r} ${130 - r},${130}`;
                    return (
                      <polygon
                        key={lvl}
                        points={pts}
                        fill={lvl === 5 ? '#FFFFFF' : 'none'}
                        stroke="#CBD5E1"
                        strokeWidth={lvl === 5 ? '1.2' : '0.8'}
                      />
                    );
                  })}

                  <line x1="130" y1="48" x2="130" y2="212" stroke="#CBD5E1" strokeWidth="1" />
                  <line x1="48" y1="130" x2="212" y2="130" stroke="#CBD5E1" strokeWidth="1" />

                  <polygon
                    points={radar.pointsString}
                    fill="#0F1D30"
                    fillOpacity="0.16"
                    stroke="#0F1D30"
                    strokeWidth="2"
                  />

                  {radar.vertices.map((v) => (
                    <circle
                      key={v.id}
                      cx={v.x}
                      cy={v.y}
                      r="4.5"
                      fill="#8A6D1D"
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                  ))}

                  <text
                    x="130"
                    y="32"
                    textAnchor="middle"
                    className="fill-[#0F1D30] text-[11px] font-semibold"
                  >
                    Governance
                  </text>
                  <text
                    x="220"
                    y="134"
                    textAnchor="start"
                    className="fill-[#0F1D30] text-[11px] font-semibold"
                  >
                    Waqf
                  </text>
                  <text
                    x="130"
                    y="234"
                    textAnchor="middle"
                    className="fill-[#0F1D30] text-[11px] font-semibold"
                  >
                    Literacy
                  </text>
                  <text
                    x="40"
                    y="134"
                    textAnchor="end"
                    className="fill-[#0F1D30] text-[11px] font-semibold"
                  >
                    Knowledge
                  </text>
                </svg>
              </div>

              {/* Tabular Bar Breakdown */}
              <div className="sm:col-span-6 space-y-3.5">
                {READINESS_DIMENSIONS.map((dim) => {
                  const val = evaluation.clampedScores[dim.id];
                  const pct = (val / 5) * 100;
                  const isLowest =
                    evaluation.maturityBand !== 'Exemplary' &&
                    evaluation.priorityDimension.id === dim.id;
                  return (
                    <div key={dim.id}>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span
                          className={
                            isLowest
                              ? 'font-semibold text-[#8A6D1D]'
                              : 'font-medium text-[#242F41]'
                          }
                        >
                          {dim.shortLabel}
                        </span>
                        <span className="font-mono font-semibold tabular-nums text-[#0F1D30]">
                          {val}/5
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full bg-[#DCE1E7] overflow-hidden">
                        <div
                          style={{ width: `${pct}%` }}
                          className={`h-full transition-all duration-200 ${
                            isLowest ? 'bg-[#8A6D1D]' : 'bg-[#0F1D30]'
                          }`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Flush Matched Pathway Footer */}
          <div className="bg-[#0F1D30] text-white p-6 sm:p-7">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#DEC084]">
              <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="font-medium uppercase tracking-[0.12em]">
                Matched {evaluation.matchedCategoryCode}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-white/75">{evaluation.recommendedService}</span>
            </div>

            <h5 className="mt-2 font-serif text-xl font-semibold text-white leading-snug">
              {evaluation.recommendationTitle}
            </h5>

            <p className="mt-2 text-sm text-white/80 leading-relaxed">
              {evaluation.recommendationRationale}
            </p>

            <p className="mt-4 pt-3 border-t border-white/12 text-xs text-[#DEC084]/90">
              {evaluation.matchedCategoryLabel} · {evaluation.deliveryFormatHint}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleDiscussProfile}
                className="inline-flex items-center justify-center gap-2 bg-[#8A6D1D] hover:bg-[#725916] text-white text-sm font-semibold px-4 py-2.5 min-h-[42px] rounded-[3px] transition-colors whitespace-nowrap"
              >
                <span>Discuss My Readiness Profile</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <Link
                to={evaluation.explorePath}
                className="inline-flex items-center justify-center gap-1.5 text-white/90 hover:text-[#DEC084] text-xs font-semibold underline underline-offset-4 px-2 py-2 whitespace-nowrap"
              >
                <span>{evaluation.exploreLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
