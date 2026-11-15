import { useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, RotateCcw } from 'lucide-react';
import {
  ABOUT_CONTENT,
  IQ_READINESS_CONFIG,
  type IqTenetId,
} from '../data/instituteData';
import { evaluateIqReadiness } from '../lib/filters';
import { Link } from '../lib/router';
import { SampleTag } from './SampleTag';

const TENET_STEPS: Array<{
  id: IqTenetId;
  number: string;
  title: string;
  description: string;
}> = [
  {
    id: 'insight',
    number: '01',
    title: ABOUT_CONTENT.tenets[0].title,
    description: ABOUT_CONTENT.tenets[0].description,
  },
  {
    id: 'mission',
    number: '02',
    title: ABOUT_CONTENT.tenets[1].title,
    description: ABOUT_CONTENT.tenets[1].description,
  },
  {
    id: 'journey',
    number: '03',
    title: ABOUT_CONTENT.tenets[2].title,
    description: ABOUT_CONTENT.tenets[2].description,
  },
];

type WizardStep = 0 | 1 | 2 | 'summary';

export function IqReadinessCheck() {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [activeStep, setActiveStep] = useState<WizardStep>(0);
  const [stepNotice, setStepNotice] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const iqResult = useMemo(
    () => evaluateIqReadiness(answers, IQ_READINESS_CONFIG.prompts),
    [answers]
  );

  const currentTenet = typeof activeStep === 'number' ? TENET_STEPS[activeStep] : null;
  const currentPrompts = useMemo(() => {
    if (!currentTenet) return [];
    return IQ_READINESS_CONFIG.prompts.filter((p) => p.tenetId === currentTenet.id);
  }, [currentTenet]);

  const currentStepAnsweredCount = currentPrompts.filter(
    (p) => typeof answers[p.id] === 'number'
  ).length;
  const currentStepComplete =
    currentPrompts.length > 0 && currentStepAnsweredCount === currentPrompts.length;

  const handleSelectAnswer = (promptId: string, value: number) => {
    setAnswers((prev) => ({ ...prev, [promptId]: value }));
    if (stepNotice) setStepNotice(null);
  };

  const handleNext = () => {
    if (typeof activeStep !== 'number') return;
    if (!currentStepComplete) {
      setStepNotice(
        `Please rate both statements under ${currentTenet?.title ?? 'this tenet'} to continue.`
      );
      return;
    }
    setStepNotice(null);
    if (activeStep < 2) {
      setActiveStep((activeStep + 1) as 1 | 2);
    } else {
      setActiveStep('summary');
    }
  };

  const handlePrevious = () => {
    setStepNotice(null);
    if (activeStep === 'summary') {
      setActiveStep(2);
    } else if (activeStep > 0) {
      setActiveStep((activeStep - 1) as 0 | 1);
    }
  };

  const handleReset = () => {
    setAnswers({});
    setActiveStep(0);
    setStepNotice(null);
  };

  return (
    <div ref={containerRef} className="mx-auto max-w-[1200px] px-5 sm:px-8 py-14">
      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2.5">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5D4F8A]">
              {IQ_READINESS_CONFIG.eyebrow}
            </p>
            <SampleTag />
          </div>
          <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#242F41]">
            {IQ_READINESS_CONFIG.heading}
          </h2>
          <p className="mt-3 text-[16.5px] text-[#242F41]/85 leading-relaxed">
            {IQ_READINESS_CONFIG.intro}
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <span className="text-sm font-medium text-[#242F41]/80 tabular-nums whitespace-nowrap">
            Progress: {iqResult.answeredCount} / {iqResult.totalCount} statements
          </span>
          {iqResult.answeredCount > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#3F6B80] hover:text-[#242F41] underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Start over</span>
            </button>
          )}
        </div>
      </div>

      {/* Stepper across the Three Tenets + Summary Assessment */}
      <nav
        aria-label="Intuitive Quotient readiness steps"
        className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
      >
        {TENET_STEPS.map((tenet, index) => {
          const tenetEval = iqResult.tenets.find((t) => t.tenetId === tenet.id);
          const isTenetDone = tenetEval ? tenetEval.answered === tenetEval.total : false;
          const isCurrent = activeStep === index;

          return (
            <button
              key={tenet.id}
              type="button"
              aria-current={isCurrent ? 'step' : undefined}
              onClick={() => {
                setStepNotice(null);
                setActiveStep(index as 0 | 1 | 2);
              }}
              className={`text-left p-4 rounded-[4px] border transition-colors duration-150 ${
                isCurrent
                  ? 'bg-[#242F41] text-white border-[#242F41]'
                  : 'bg-white text-[#242F41] border-[#CBD5E1] hover:border-[#8E7FBA]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-xs font-semibold tabular-nums uppercase tracking-wider ${
                    isCurrent ? 'text-[#BE9A87]' : 'text-[#5D4F8A]'
                  }`}
                >
                  Step {tenet.number} · Tenet
                </span>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-medium tabular-nums ${
                    isCurrent ? 'text-white/85' : 'text-[#242F41]/75'
                  }`}
                >
                  {isTenetDone && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  <span>
                    {tenetEval?.answered ?? 0}/{tenetEval?.total ?? 2}
                  </span>
                </span>
              </div>
              <p className="mt-1.5 font-serif text-[17px] font-semibold leading-snug">
                {tenet.title}
              </p>
            </button>
          );
        })}

        <button
          type="button"
          aria-current={activeStep === 'summary' ? 'step' : undefined}
          onClick={() => {
            setStepNotice(null);
            setActiveStep('summary');
          }}
          className={`text-left p-4 rounded-[4px] border transition-colors duration-150 ${
            activeStep === 'summary'
              ? 'bg-[#242F41] text-white border-[#242F41]'
              : 'bg-white text-[#242F41] border-[#CBD5E1] hover:border-[#8E7FBA]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className={`text-xs font-semibold tabular-nums uppercase tracking-wider ${
                activeStep === 'summary' ? 'text-[#BE9A87]' : 'text-[#5D4F8A]'
              }`}
            >
              Step 04 · Outcome
            </span>
            <span
              className={`text-xs font-medium tabular-nums ${
                activeStep === 'summary' ? 'text-white/85' : 'text-[#242F41]/75'
              }`}
            >
              {iqResult.isComplete ? 'Ready' : `${iqResult.answeredCount}/${iqResult.totalCount}`}
            </span>
          </div>
          <p className="mt-1.5 font-serif text-[17px] font-semibold leading-snug">
            Summary Assessment
          </p>
        </button>
      </nav>

      {/* Main Interactive Workspace */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Active Step Card (Tenet Questions OR Final Summary Assessment) */}
        <div className="lg:col-span-8">
          {activeStep !== 'summary' && currentTenet ? (
            <div className="border border-[#CBD5E1] bg-white rounded-[4px]">
              {/* Tenet Header */}
              <div className="p-6 border-b border-[#CBD5E1] bg-white">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#5D4F8A] tabular-nums">
                  Tenet {currentTenet.number} of 03
                </p>
                <h3 className="mt-1.5 font-serif text-2xl font-semibold text-[#242F41]">
                  {currentTenet.title}
                </h3>
                <p className="mt-2 text-[15.5px] text-[#242F41]/85 leading-relaxed max-w-[65ch]">
                  {currentTenet.description}
                </p>
              </div>

              {/* Questions for Active Tenet */}
              <div className="divide-y divide-[#E2E6E8]">
                {currentPrompts.map((prompt, qIndex) => {
                  const selectedValue = answers[prompt.id];
                  const globalNumber = (activeStep as number) * 2 + qIndex + 1;
                  return (
                    <div key={prompt.id} className="p-6">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#242F41]/75">
                        <span className="font-semibold uppercase tracking-wider text-[#5D4F8A] tabular-nums">
                          Statement 0{globalNumber}
                        </span>
                        <span>{prompt.focusArea}</span>
                      </div>
                      <p className="mt-2 text-[17px] font-medium text-[#242F41] leading-relaxed">
                        {prompt.statement}
                      </p>

                      <div
                        role="group"
                        aria-label={`Readiness rating for statement ${globalNumber}`}
                        className="mt-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5"
                      >
                        {IQ_READINESS_CONFIG.scaleLabels.map((scale) => {
                          const isSelected = selectedValue === scale.value;
                          return (
                            <button
                              key={scale.value}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => handleSelectAnswer(prompt.id, scale.value)}
                              className={`text-left px-3.5 py-2.5 rounded-[4px] border text-xs transition-colors duration-150 ${
                                isSelected
                                  ? 'bg-[#242F41] text-white border-[#242F41]'
                                  : 'bg-[#F5F6F7] text-[#242F41] border-[#E2E6E8] hover:border-[#8E7FBA]'
                              }`}
                            >
                              <span className="block font-semibold tabular-nums">
                                {scale.value}.{' '}
                                {scale.value === 1
                                  ? 'Initial'
                                  : scale.value === 2
                                  ? 'Informal'
                                  : scale.value === 3
                                  ? 'Documented'
                                  : 'Embedded'}
                              </span>
                              <span
                                className={`block mt-0.5 text-[11.5px] leading-snug ${
                                  isSelected ? 'text-white/85' : 'text-[#242F41]/75'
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

              {/* Validation notice + Navigation Footer */}
              <div className="p-6 border-t border-[#E2E6E8] bg-[#F5F6F7] space-y-4">
                {stepNotice && (
                  <p
                    role="alert"
                    className="border border-[#BE9A87] bg-white rounded-[4px] px-4 py-2.5 text-sm text-[#242F41]"
                  >
                    {stepNotice}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={activeStep === 0}
                    onClick={handlePrevious}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-[4px] border text-sm font-medium transition-colors duration-150 whitespace-nowrap ${
                      activeStep === 0
                        ? 'border-[#E2E6E8] text-[#242F41]/40 bg-white cursor-not-allowed'
                        : 'border-[#242F41]/30 text-[#242F41] bg-white hover:border-[#242F41]'
                    }`}
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Previous tenet</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-2 bg-[#BE9A87] hover:bg-[#B18A75] text-[#242F41] font-semibold text-sm px-5 py-2.5 rounded-[4px] transition-colors duration-150 whitespace-nowrap"
                  >
                    <span>
                      {activeStep < 2
                        ? `Next: ${TENET_STEPS[(activeStep + 1) as 1 | 2].title}`
                        : 'View summary assessment'}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Final Summary Assessment View */
            <div
              aria-live="polite"
              className="border border-[#E2E6E8] bg-white rounded-[4px] overflow-hidden"
            >
              <div className="p-6 border-b border-[#E2E6E8] bg-[#242F41] text-white">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#BE9A87]">
                  Final Summary Assessment
                </p>
                <div className="mt-2 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                  <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-white">
                    {iqResult.overallBand
                      ? `${iqResult.overallBand} Organisational Alignment`
                      : 'Assessment Incomplete'}
                  </h3>
                  <span className="text-sm text-white/80 tabular-nums whitespace-nowrap">
                    {iqResult.answeredCount} of {iqResult.totalCount} statements reflected
                  </span>
                </div>
              </div>

              <div className="p-6 space-y-6">
                {!iqResult.isComplete && (
                  <div className="border border-[#BE9A87] bg-[#F5F6F7] rounded-[4px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <p className="text-sm text-[#242F41]/90 leading-relaxed">
                      Some statements across the three tenets have not been rated yet. Complete all{' '}
                      {iqResult.totalCount} statements for a full organisational assessment.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        const firstIncomplete = TENET_STEPS.findIndex((t) => {
                          const ev = iqResult.tenets.find((item) => item.tenetId === t.id);
                          return ev ? ev.answered < ev.total : true;
                        });
                        setActiveStep((firstIncomplete >= 0 ? firstIncomplete : 0) as 0 | 1 | 2);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#242F41] text-white text-xs font-semibold rounded-[4px] whitespace-nowrap shrink-0"
                    >
                      <span>Complete remaining</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}

                {/* Per-Tenet Breakdown */}
                <div>
                  <h4 className="font-serif text-lg font-semibold text-[#242F41]">
                    Assessment Across the Three Tenets
                  </h4>
                  <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-4">
                    {TENET_STEPS.map((tenet, index) => {
                      const tenetEval = iqResult.tenets.find((t) => t.tenetId === tenet.id);
                      const isPriority =
                        iqResult.answeredCount > 0 && iqResult.priorityTenetId === tenet.id;
                      return (
                        <div
                          key={tenet.id}
                          className="border border-[#E2E6E8] bg-[#F5F6F7] rounded-[4px] p-4 flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold uppercase tracking-wider text-[#5D4F8A] tabular-nums">
                                Tenet {tenet.number}
                              </span>
                              <span className="text-xs text-[#242F41]/70 tabular-nums">
                                {tenetEval?.answered ?? 0}/{tenetEval?.total ?? 2}
                              </span>
                            </div>
                            <p className="mt-1 font-serif text-base font-semibold text-[#242F41]">
                              {tenet.title}
                            </p>
                            <p className="mt-2 text-lg font-serif font-semibold text-[#242F41]">
                              {tenetEval?.band ?? 'Pending'}
                            </p>
                            {isPriority && (
                              <p className="mt-1 text-xs font-medium text-[#5D4F8A]">
                                Primary area for near-term attention
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveStep(index as 0 | 1 | 2)}
                            className="mt-4 text-left text-xs font-medium text-[#3F6B80] hover:text-[#242F41] underline underline-offset-4"
                          >
                            Review responses
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Recommended Guidance & Pathways */}
                {iqResult.answeredCount > 0 && (
                  <div className="pt-5 border-t border-[#E2E6E8] space-y-5">
                    <div>
                      <h4 className="font-serif text-lg font-semibold text-[#242F41]">
                        Qualitative Priority Guidance
                      </h4>
                      <p className="mt-1.5 text-[16px] text-[#242F41]/85 leading-relaxed">
                        {iqResult.guidanceSummary}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#242F41]/75">
                          Relevant Advisory Services
                        </p>
                        <ul className="mt-2.5 space-y-2">
                          {iqResult.recommendedServices.map((service) => (
                            <li key={service.slug}>
                              <Link
                                to={`/advisory/${service.slug}`}
                                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#3F6B80] hover:text-[#242F41] underline underline-offset-4"
                              >
                                <span>{service.title}</span>
                                <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#242F41]/75">
                          Relevant Learning Programmes
                        </p>
                        <ul className="mt-2.5 space-y-2">
                          {iqResult.recommendedProgrammes.map((prog) => (
                            <li key={prog.slug}>
                              <Link
                                to={`/programmes/${prog.slug}`}
                                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#3F6B80] hover:text-[#242F41] underline underline-offset-4"
                              >
                                <span>{prog.title}</span>
                                <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                <div className="pt-5 border-t border-[#E2E6E8] flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handlePrevious}
                    className="inline-flex items-center gap-2 border border-[#242F41]/30 hover:border-[#242F41] bg-white text-[#242F41] font-medium text-sm px-4 py-2.5 rounded-[4px] transition-colors duration-150 whitespace-nowrap"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Back to Tenet 03</span>
                  </button>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center gap-1.5 border border-[#242F41]/30 hover:border-[#242F41] bg-white text-[#242F41] font-medium text-sm px-4 py-2.5 rounded-[4px] transition-colors duration-150 whitespace-nowrap"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Retake self-check</span>
                    </button>
                    <Link
                      to="/contact"
                      className="inline-flex items-center gap-2 bg-[#BE9A87] hover:bg-[#B18A75] text-[#242F41] font-semibold text-sm px-5 py-2.5 rounded-[4px] transition-colors duration-150 whitespace-nowrap"
                    >
                      <span>Discuss findings with faculty</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Live Tenet Readiness Tracker Sidebar */}
        <aside
          aria-live="polite"
          className="lg:col-span-4 border border-[#CBD5E1] bg-white rounded-[4px] p-6"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5D4F8A]">
            Live Readiness Tracker
          </p>
          <p className="mt-1 text-sm text-[#242F41]/75 tabular-nums">
            {iqResult.answeredCount} of {iqResult.totalCount} statements answered
          </p>

          <div className="mt-4 bg-[#F5F6F7] border border-[#CBD5E1] rounded-[4px] p-4">
            <p className="text-xs uppercase tracking-wider text-[#242F41]/70">
              {iqResult.isComplete ? 'Overall Qualitative Band' : 'Provisional Band'}
            </p>
            <p className="mt-1 font-serif text-xl font-semibold text-[#242F41]">
              {iqResult.overallBand ?? 'Awaiting responses'}
            </p>
          </div>

          <div className="mt-4 divide-y divide-[#CBD5E1] border-t border-b border-[#CBD5E1]">
            {iqResult.tenets.map((tenet) => (
              <div key={tenet.tenetId} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[#242F41]">{tenet.tenetTitle}</p>
                  <p className="text-xs text-[#242F41]/70 tabular-nums">
                    {tenet.answered}/{tenet.total} rated
                  </p>
                </div>
                <span className="border border-[#CBD5E1] bg-[#F5F6F7] px-2.5 py-1 rounded-[4px] text-xs font-semibold text-[#242F41] whitespace-nowrap">
                  {tenet.band ?? 'Pending'}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 text-xs text-[#242F41]/80 leading-relaxed space-y-2">
            <p className="font-semibold text-[#242F41]">Maturity Band Definitions</p>
            <p>
              <span className="font-semibold">Foundational:</span> Emerging practices requiring
              structured documentation and role clarity.
            </p>
            <p>
              <span className="font-semibold">Developing:</span> Active controls present in pockets;
              ready for cross-unit alignment.
            </p>
            <p>
              <span className="font-semibold">Aligned:</span> Embedded across quality workflows,
              audit checkpoints, and continuous learning.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
