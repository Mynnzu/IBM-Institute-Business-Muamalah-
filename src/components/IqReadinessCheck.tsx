import { useMemo, useState } from 'react';
import { ArrowRight, Check, RotateCcw } from 'lucide-react';
import { READINESS_CHECK_CONFIG } from '../data/instituteData';
import { evaluateReadiness } from '../lib/filters';
import { Link } from '../lib/router';

export function IqReadinessCheck() {
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const result = useMemo(
    () => evaluateReadiness(answers, READINESS_CHECK_CONFIG.prompts),
    [answers]
  );

  const handleSelect = (promptId: string, value: number) => {
    setAnswers((prev) => ({ ...prev, [promptId]: value }));
  };

  return (
    <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-16">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8A6D1D]">
            {READINESS_CHECK_CONFIG.eyebrow}
          </p>
          <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#0F1D30]">
            {READINESS_CHECK_CONFIG.heading}
          </h2>
          <p className="mt-3 text-[16.5px] text-[#0F1D30]/80 leading-relaxed">
            {READINESS_CHECK_CONFIG.intro}
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <span className="text-sm font-medium text-[#0F1D30]/75 tabular-nums whitespace-nowrap">
            {result.answeredCount} / {result.totalCount} pillars rated
          </span>
          {result.answeredCount > 0 && (
            <button
              type="button"
              onClick={() => setAnswers({})}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F1D30] hover:text-[#8A6D1D] underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 border border-[#DCE1E7] bg-white rounded-[4px] divide-y divide-[#DCE1E7]">
          {READINESS_CHECK_CONFIG.prompts.map((prompt, index) => {
            const selected = answers[prompt.id];
            return (
              <div key={prompt.id} className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#0F1D30]/65">
                  <span className="font-semibold uppercase tracking-wider text-[#8A6D1D] tabular-nums">
                    Pillar 0{index + 1} · {prompt.pillarTitle}
                  </span>
                  <span>{prompt.focusArea}</span>
                </div>
                <p className="mt-2 text-[17px] font-medium text-[#0F1D30] leading-relaxed">
                  {prompt.statement}
                </p>
                <div
                  role="group"
                  aria-label={`Readiness rating for ${prompt.pillarTitle}`}
                  className="mt-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5"
                >
                  {READINESS_CHECK_CONFIG.scaleLabels.map((scale) => {
                    const isSelected = selected === scale.value;
                    return (
                      <button
                        key={scale.value}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => handleSelect(prompt.id, scale.value)}
                        className={`text-left px-3.5 py-2.5 min-h-[44px] rounded-[4px] border text-xs transition-colors duration-150 ${
                          isSelected
                            ? 'bg-[#0F1D30] text-white border-[#0F1D30]'
                            : 'bg-[#F6F7F8] text-[#0F1D30] border-[#DCE1E7] hover:border-[#0F1D30]/40'
                        }`}
                      >
                        <span className="flex items-center justify-between gap-1 font-semibold tabular-nums">
                          <span>Level {scale.value}</span>
                          {isSelected && <Check className="h-3.5 w-3.5 text-[#DEC084]" aria-hidden="true" />}
                        </span>
                        <span
                          className={`block mt-0.5 text-[12px] leading-snug ${
                            isSelected ? 'text-white/80' : 'text-[#0F1D30]/70'
                          }`}
                        >
                          {scale.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <aside
          aria-live="polite"
          className="lg:col-span-4 lg:sticky lg:top-20 bg-[#0F1D30] text-white rounded-[4px] p-6 sm:p-7"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#DEC084]">
            Live Capability Summary
          </p>
          <p className="mt-1 text-sm text-white/75 tabular-nums">
            {result.answeredCount} of {result.totalCount} statements assessed
          </p>

          <div className="mt-4 pt-4 border-t border-white/15">
            <p className="text-xs uppercase tracking-wider text-white/65">
              {result.isComplete ? 'Overall Organisational Band' : 'Provisional Band'}
            </p>
            <p className="mt-1 font-serif text-xl font-semibold text-white">
              {result.overallBand ?? 'Awaiting responses'}
            </p>
          </div>

          <div className="mt-4 divide-y divide-white/15 border-t border-b border-white/15">
            {result.pillars.map((pillar) => (
              <div key={pillar.pillarId} className="py-3 flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-white">{pillar.pillarTitle}</span>
                <span className="text-xs font-semibold text-[#DEC084] whitespace-nowrap">
                  {pillar.band ?? 'Pending'}
                </span>
              </div>
            ))}
          </div>

          {result.answeredCount > 0 && (
            <div className="mt-5 space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#DEC084]">
                  Suggested Priority Focus
                </p>
                <p className="mt-1.5 text-sm text-white/80 leading-relaxed">
                  {result.guidanceSummary}
                </p>
              </div>
              <Link
                to={result.recommendedPath}
                className="inline-flex w-full items-center justify-center gap-2 bg-[#8A6D1D] hover:bg-[#725916] text-white font-semibold text-sm px-4 py-2.5 min-h-[44px] rounded-[4px] transition-colors"
              >
                <span>{result.recommendedLabel}</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
