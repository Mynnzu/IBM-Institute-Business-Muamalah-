import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Edit3,
  ExternalLink,
  GraduationCap,
} from 'lucide-react';
import {
  DELIVERY_FORMATS,
  LEARNING_PLATFORMS,
  SAMPLE_MODULE_UNITS,
  TRAINING_CATEGORIES,
  TRAINING_COMPLIANCE_NOTICE,
  type ProgrammeItem,
  type TrainingCategoryCode,
} from '../data/instituteData';
import { useContentStore } from '../lib/contentStore';
import { useEnquiryDrawer } from '../lib/enquiryDrawer';
import {
  filterProgrammes,
  parseTrainingCategoryFilter,
  type CategoryFilter,
  type FormatFilter,
} from '../lib/filters';
import { formatMyr } from '../lib/phase2Utils';
import { useRouter } from '../lib/router';
import { CertificateVerificationSection } from '../components/CertificateVerificationSection';
import { CourseCheckoutModal } from '../components/CourseCheckoutModal';

export function TrainingPage() {
  const { search } = useRouter();
  const { siteIdentity, programmes, phase2Settings, openStudio } = useContentStore();
  const { openEnquiry } = useEnquiryDrawer();
  const [checkoutProgramme, setCheckoutProgramme] = useState<ProgrammeItem | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>(() =>
    parseTrainingCategoryFilter(search)
  );
  const [selectedFormat, setSelectedFormat] = useState<FormatFilter>('All');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [showClassroomGuide, setShowClassroomGuide] = useState(false);

  const [activeUnitId, setActiveUnitId] = useState<string>(SAMPLE_MODULE_UNITS[0].id);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  useEffect(() => {
    setSelectedCategory(parseTrainingCategoryFilter(search));
  }, [search]);

  const filteredProgrammes = useMemo(
    () => filterProgrammes(programmes, selectedCategory, selectedFormat),
    [programmes, selectedCategory, selectedFormat]
  );

  const activeUnit =
    SAMPLE_MODULE_UNITS.find((u) => u.id === activeUnitId) ?? SAMPLE_MODULE_UNITS[0];

  const handleCategoryChange = (cat: CategoryFilter) => {
    setSelectedCategory(cat);
    const nextUrl = cat === 'All' ? '/training' : `/training?category=${cat}`;
    window.history.replaceState({}, '', nextUrl);
  };

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const allExpanded =
    filteredProgrammes.length > 0 && filteredProgrammes.every((p) => Boolean(expandedIds[p.id]));

  const toggleAllExpanded = () => {
    const nextVal = !allExpanded;
    setExpandedIds((prev) => {
      const next = { ...prev };
      for (const p of filteredProgrammes) {
        next[p.id] = nextVal;
      }
      return next;
    });
  };

  return (
    <div>
      {/* Header */}
      <section className="border-b border-[#DCE1E7] bg-white">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-16 lg:py-20">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8A6D1D]">
                Training &amp; Education
              </p>
              <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold text-[#0F1D30] leading-tight">
                Practical training in leadership, finance, and governance.
              </h1>
              <p className="mt-4 text-[17px] text-[#0F1D30]/75 leading-relaxed">
                Workshops, executive sessions, and online learning via Moodle and Google Classroom.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => openStudio('programmes')}
                className="inline-flex items-center gap-1.5 border border-[#DCE1E7] hover:border-[#0F1D30] bg-[#F6F7F8] text-[#0F1D30] text-sm font-medium px-4 py-2.5 min-h-[44px] rounded-[4px] transition-colors whitespace-nowrap"
              >
                <Edit3 className="h-4 w-4 text-[#8A6D1D]" aria-hidden="true" />
                <span>Manage Programmes</span>
              </button>
              <button
                type="button"
                onClick={() => openEnquiry({ serviceInterest: 'Training Programme' })}
                className="inline-flex items-center gap-2 bg-[#8A6D1D] hover:bg-[#725916] text-white text-sm font-semibold px-4 py-2.5 min-h-[44px] rounded-[4px] transition-colors whitespace-nowrap"
              >
                <span>Discuss a Training Programme</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Scope & Accreditation Compliance Notice (RFP Section 5.3) */}
          <div className="mt-8 border border-[#DCE1E7] bg-[#F6F7F8] rounded-[4px] p-5 flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-[#8A6D1D] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-[#0F1D30]">
                {TRAINING_COMPLIANCE_NOTICE.heading}
              </p>
              <p className="mt-1 text-sm text-[#0F1D30]/75 leading-relaxed">
                {TRAINING_COMPLIANCE_NOTICE.body}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 01: Asymmetric Five Categories Explorer + Interactive Delivery Formats Filter Strip */}
      <section className="border-b border-[#DCE1E7] bg-[#F6F7F8]">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-16 lg:py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8A6D1D]">
                01 · Curriculum
              </p>
              <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#0F1D30]">
                Programme Categories &amp; Formats
              </h2>
            </div>
            {(selectedCategory !== 'All' || selectedFormat !== 'All') && (
              <button
                type="button"
                onClick={() => {
                  handleCategoryChange('All');
                  setSelectedFormat('All');
                }}
                className="text-sm font-semibold text-[#0F1D30] hover:text-[#8A6D1D] underline decoration-[#8A6D1D]/70 underline-offset-4 self-start md:self-auto whitespace-nowrap"
              >
                Reset active filters
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {TRAINING_CATEGORIES.map((cat, idx) => {
              const isSelected = selectedCategory === cat.code;
              const isLeadCategory = idx === 0;
              return (
                <button
                  key={cat.code}
                  type="button"
                  onClick={() => {
                    handleCategoryChange(isSelected ? 'All' : (cat.code as TrainingCategoryCode));
                    document
                      .getElementById('programme-catalogue')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`text-left border rounded-[4px] flex flex-col justify-between transition-colors duration-150 ${
                    isLeadCategory ? 'md:col-span-2 lg:col-span-2' : ''
                  } ${
                    isSelected
                      ? 'bg-[#0F1D30] text-white border-[#0F1D30]'
                      : 'bg-white text-[#0F1D30] border-[#DCE1E7] hover:border-[#0F1D30]/40'
                  }`}
                >
                  <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-xs font-semibold tabular-nums uppercase tracking-wider ${
                            isSelected ? 'text-[#DEC084]' : 'text-[#8A6D1D]'
                          }`}
                        >
                          {isLeadCategory ? `Flagship Track · Category ${cat.code}` : `Category ${cat.code}`}
                        </span>
                        <span
                          className={`text-xs font-medium ${
                            isSelected ? 'text-white/75' : 'text-[#0F1D30]/55'
                          }`}
                        >
                          {cat.indicativeTopics.length} core themes
                        </span>
                      </div>
                      <h3 className="mt-3 font-serif text-xl sm:text-2xl font-semibold leading-snug">
                        {cat.name}
                      </h3>
                      <p
                        className={`mt-2 text-[15px] leading-relaxed ${
                          isSelected ? 'text-white/80' : 'text-[#0F1D30]/75'
                        }`}
                      >
                        {cat.summary}
                      </p>
                      <ul
                        className={`mt-4 pt-3.5 border-t ${
                          isLeadCategory
                            ? 'grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5'
                            : 'space-y-1.5'
                        } text-sm ${
                          isSelected
                            ? 'border-white/15 text-white/90'
                            : 'border-[#DCE1E7] text-[#0F1D30]/80'
                        }`}
                      >
                        {cat.indicativeTopics.map((topic) => (
                          <li key={topic} className="flex items-baseline gap-2">
                            <span
                              className={`font-bold ${isSelected ? 'text-[#DEC084]' : 'text-[#8A6D1D]'}`}
                              aria-hidden="true"
                            >
                              ·
                            </span>
                            <span>{topic}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <p
                      className={`mt-5 text-xs font-semibold uppercase tracking-wider ${
                        isSelected ? 'text-[#DEC084]' : 'text-[#0F1D30]/75'
                      }`}
                    >
                      {isSelected ? 'Active Filter · Click to show all' : 'Filter Category ' + cat.code}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Interactive Delivery Formats Selector Strip */}
          <div className="mt-6 border border-[#DCE1E7] bg-white rounded-[4px] p-6 sm:p-7">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#DCE1E7]">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8A6D1D]">
                  Click a Format to Filter Catalogue
                </p>
                <h3 className="mt-1 font-serif text-xl font-semibold text-[#0F1D30]">
                  Four Delivery Formats
                </h3>
              </div>
              <button
                type="button"
                onClick={() =>
                  openEnquiry({
                    serviceInterest: 'Training Programme',
                    subject: 'Tailor-Made Institutional Cohort',
                  })
                }
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F1D30] hover:text-[#8A6D1D] underline decoration-[#8A6D1D]/70 underline-offset-4 whitespace-nowrap shrink-0"
              >
                <span>Request a tailor-made cohort</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {DELIVERY_FORMATS.map((fmt, idx) => {
                const active = selectedFormat === fmt;
                return (
                  <button
                    key={fmt}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setSelectedFormat(active ? 'All' : fmt);
                      document
                        .getElementById('programme-catalogue')
                        ?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className={`text-left p-3.5 rounded-[4px] border transition-colors flex items-baseline gap-2.5 ${
                      active
                        ? 'bg-[#0F1D30] text-white border-[#0F1D30]'
                        : 'bg-[#F6F7F8] text-[#0F1D30] border-[#DCE1E7] hover:border-[#0F1D30]/40'
                    }`}
                  >
                    <span
                      className={`text-xs font-semibold tabular-nums shrink-0 ${
                        active ? 'text-[#DEC084]' : 'text-[#8A6D1D]'
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    <span className="text-[14.5px] font-medium leading-snug">{fmt}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Section 02: Filterable Proposed Programmes — Open Broadsheet Hairline Ledger */}
      <section id="programme-catalogue" className="border-b border-[#DCE1E7] bg-white">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-16">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#DCE1E7]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8A6D1D]">
                02 · Programme Catalogue
              </p>
              <h2 className="mt-1.5 font-serif text-2xl sm:text-3xl font-semibold text-[#0F1D30]">
                Indicative Programme Outlines
              </h2>
              <p className="mt-1.5 text-[15.5px] text-[#0F1D30]/75">
                Editable via Admin Portal · Showing {filteredProgrammes.length} of {programmes.length}{' '}
                proposed modules
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
              <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2 w-full sm:w-auto min-w-0">
                <label
                  htmlFor="format-filter"
                  className="text-xs font-semibold uppercase tracking-wider text-[#0F1D30]/70 whitespace-nowrap"
                >
                  Delivery Format:
                </label>
                <select
                  id="format-filter"
                  value={selectedFormat}
                  onChange={(e) => setSelectedFormat(e.target.value as FormatFilter)}
                  className="w-full sm:w-auto max-w-full border border-[#DCE1E7] rounded-[4px] px-3 py-2 text-sm bg-white text-[#0F1D30]"
                >
                  <option value="All">All delivery formats</option>
                  {DELIVERY_FORMATS.map((fmt) => (
                    <option key={fmt} value={fmt}>
                      {fmt}
                    </option>
                  ))}
                </select>
              </div>
              {filteredProgrammes.length > 0 && (
                <button
                  type="button"
                  onClick={toggleAllExpanded}
                  className="border border-[#DCE1E7] hover:border-[#0F1D30] bg-[#F6F7F8] text-xs font-semibold text-[#0F1D30] px-3 py-2 min-h-[38px] rounded-[4px] whitespace-nowrap"
                >
                  {allExpanded ? 'Collapse all topics' : 'Expand all topics'}
                </button>
              )}
            </div>
          </div>

          <div
            role="group"
            aria-label="Filter programmes by category"
            className="mt-5 flex flex-wrap items-center gap-2"
          >
            {(['All', 'A', 'B', 'C', 'D', 'E'] as CategoryFilter[]).map((cat) => {
              const active = selectedCategory === cat;
              const info = TRAINING_CATEGORIES.find((c) => c.code === cat);
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleCategoryChange(cat)}
                  className={`px-3.5 py-2 min-h-[40px] text-sm font-medium rounded-[4px] border transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#0F1D30] text-white border-[#0F1D30]'
                      : 'bg-[#F6F7F8] text-[#0F1D30] border-[#DCE1E7] hover:border-[#0F1D30]/40'
                  }`}
                >
                  {cat === 'All' ? 'All Categories (A–E)' : `${cat}. ${info?.name}`}
                </button>
              );
            })}
          </div>

          <div className="mt-8">
            {filteredProgrammes.length === 0 ? (
              <div className="p-8 text-center border border-[#DCE1E7] rounded-[4px] bg-[#F6F7F8]">
                <p className="font-serif text-lg font-semibold text-[#0F1D30]">
                  No programmes match the current category and format filters.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    handleCategoryChange('All');
                    setSelectedFormat('All');
                  }}
                  className="mt-3 text-sm font-semibold text-[#0F1D30] underline decoration-[#8A6D1D] underline-offset-4"
                >
                  Show all programmes
                </button>
              </div>
            ) : (
              <div className="border-t border-[#0F1D30]/20 divide-y divide-[#DCE1E7]">
                {filteredProgrammes.map((prog) => {
                  const isExpanded = Boolean(expandedIds[prog.id]);
                  return (
                    <article key={prog.id} className="py-7">
                      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
                        <div className="max-w-3xl">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#0F1D30]/65">
                            <span className="font-semibold uppercase tracking-wider text-[#8A6D1D]">
                              Category {prog.categoryCode} · {prog.categoryLabel}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{prog.deliveryFormat}</span>
                            <span aria-hidden="true">·</span>
                            <span>{prog.platformRoute}</span>
                          </div>
                          <h3 className="mt-2 font-serif text-xl sm:text-2xl font-semibold text-[#0F1D30]">
                            {prog.title}
                          </h3>
                          <p className="mt-2 text-[16px] text-[#0F1D30]/80 leading-relaxed">
                            {prog.summary}
                          </p>
                          <p className="mt-2.5 text-sm text-[#0F1D30]/70">
                            <span className="font-semibold text-[#0F1D30]">Audience:</span>{' '}
                            {prog.targetAudience}{' '}
                            <span aria-hidden="true">·</span>{' '}
                            <span className="font-semibold text-[#0F1D30]">Duration:</span>{' '}
                            <span className="tabular-nums">{prog.duration}</span>
                            {phase2Settings.enablePaidEnrolment && (
                              <>
                                {' '}
                                <span aria-hidden="true">·</span>{' '}
                                <span className="font-semibold text-[#0F1D30]">Indicative Fee:</span>{' '}
                                <span className="font-semibold text-[#8A6D1D] tabular-nums">
                                  {formatMyr(prog.feeMyr ?? 0)}
                                </span>
                              </>
                            )}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                          <button
                            type="button"
                            aria-expanded={isExpanded}
                            onClick={() => toggleExpanded(prog.id)}
                            className="inline-flex items-center gap-1.5 border border-[#DCE1E7] hover:border-[#0F1D30] bg-white text-[#0F1D30] text-sm font-medium px-3.5 py-2 min-h-[44px] rounded-[4px] whitespace-nowrap"
                          >
                            <span>{isExpanded ? 'Hide topics' : 'Indicative topics'}</span>
                            <ChevronDown
                              className={`h-4 w-4 transition-transform ${
                                isExpanded ? 'rotate-180' : ''
                              }`}
                              aria-hidden="true"
                            />
                          </button>
                          {phase2Settings.enablePaidEnrolment && (
                            <button
                              type="button"
                              onClick={() => setCheckoutProgramme(prog)}
                              className="inline-flex items-center gap-1.5 bg-[#0F1D30] hover:bg-[#1B2B44] text-white text-sm font-semibold px-4 py-2 min-h-[44px] rounded-[4px] whitespace-nowrap"
                            >
                              <span>Enrol &amp; Checkout</span>
                              <ArrowRight className="h-4 w-4 text-[#DEC084]" aria-hidden="true" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              openEnquiry({
                                serviceInterest: 'Training Programme',
                                subject: prog.title,
                              })
                            }
                            className="inline-flex items-center gap-1.5 bg-[#8A6D1D] hover:bg-[#725916] text-white text-sm font-semibold px-4 py-2 min-h-[44px] rounded-[4px] whitespace-nowrap"
                          >
                            <span>Discuss programme</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="mt-5 p-5 sm:p-6 border border-[#DCE1E7] bg-[#F6F7F8] rounded-[4px] grid grid-cols-1 md:grid-cols-12 gap-6">
                          <div className="md:col-span-8">
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#8A6D1D]">
                              Indicative Syllabus Topics
                            </p>
                            <ul className="mt-2.5 space-y-1.5 text-[15px] text-[#0F1D30]/80">
                              {prog.indicativeTopics.map((topic) => (
                                <li key={topic} className="flex items-baseline gap-2">
                                  <span className="text-[#8A6D1D] font-bold" aria-hidden="true">
                                    ·
                                  </span>
                                  <span>{topic}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div className="md:col-span-4 text-sm text-[#0F1D30]/75 md:border-l md:border-[#DCE1E7] md:pl-6">
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#8A6D1D]">
                              Status Note
                            </p>
                            <p className="mt-1.5 leading-relaxed">{prog.statusNote}</p>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Section 03: Moodle & Google Classroom — Open Two-Column Architectural Split */}
      <section id="learning-portals" className="bg-[#0F1D30] text-white border-b border-[#DCE1E7]">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-16 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#DEC084]">
              03 · Learning Portals
            </p>
            <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-white">
              Moodle &amp; Google Classroom
            </h2>
            <p className="mt-3 text-[16.5px] text-white/75 leading-relaxed">
              Structured online courses run on Moodle; cohort workshops run on Google Classroom.
            </p>
          </div>

          <div className="mt-10 pt-8 border-t border-white/15 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-0">
            {/* Moodle Column */}
            <div className="lg:pr-10 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#DEC084]">
                    Portal 01 · Structured Online Courses
                  </span>
                  <GraduationCap className="h-5 w-5 text-[#DEC084]" aria-hidden="true" />
                </div>
                <h3 className="mt-3 font-serif text-2xl font-semibold text-white">
                  {LEARNING_PLATFORMS.moodle.name}
                </h3>
                <p className="mt-2.5 text-[15.5px] text-white/80 leading-relaxed">
                  {LEARNING_PLATFORMS.moodle.purpose}. {LEARNING_PLATFORMS.moodle.hostingArchitecture}
                </p>

                <div className="mt-6 pt-5 border-t border-white/15 space-y-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#DEC084]">
                    Learner Login Steps
                  </p>
                  <ol className="space-y-2 text-sm text-white/85">
                    {LEARNING_PLATFORMS.moodle.accessSteps.map((step, i) => (
                      <li key={step} className="flex items-baseline gap-2.5">
                        <span className="text-xs font-semibold tabular-nums text-[#DEC084]">
                          0{i + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                  <p className="pt-2 text-xs text-white/65">
                    Administration: {LEARNING_PLATFORMS.moodle.administrator}
                  </p>
                </div>
              </div>

              <div className="mt-7 pt-5 border-t border-white/15 flex flex-wrap items-center gap-4">
                <a
                  href={siteIdentity.moodleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#8A6D1D] hover:bg-[#725916] text-white text-sm font-semibold px-4 py-2.5 min-h-[44px] rounded-[4px] transition-colors whitespace-nowrap"
                >
                  <span>Open Moodle Learner Login</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() =>
                    openEnquiry({
                      serviceInterest: 'Training Programme',
                      subject: 'Moodle Learner Onboarding',
                    })
                  }
                  className="text-sm font-medium text-white/90 hover:text-[#DEC084] underline underline-offset-4"
                >
                  Request enrolment help
                </button>
              </div>
            </div>

            {/* Google Classroom Column */}
            <div className="pt-8 lg:pt-0 border-t lg:border-t-0 lg:border-l border-white/15 lg:pl-10 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#DEC084]">
                    Portal 02 · Cohort Workshops &amp; Seminars
                  </span>
                  <BookOpen className="h-5 w-5 text-[#DEC084]" aria-hidden="true" />
                </div>
                <h3 className="mt-3 font-serif text-2xl font-semibold text-white">
                  {LEARNING_PLATFORMS.googleClassroom.name}
                </h3>
                <p className="mt-2.5 text-[15.5px] text-white/80 leading-relaxed">
                  {LEARNING_PLATFORMS.googleClassroom.purpose}.{' '}
                  {LEARNING_PLATFORMS.googleClassroom.hostingArchitecture}
                </p>

                <div className="mt-6 pt-5 border-t border-white/15">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#DEC084]">
                      Guidance on Joining Classes
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowClassroomGuide((v) => !v)}
                      className="text-xs font-semibold text-white underline underline-offset-4"
                    >
                      {showClassroomGuide ? 'Collapse guide' : 'Expand step-by-step'}
                    </button>
                  </div>
                  <ol className="mt-2.5 space-y-2 text-sm text-white/85">
                    {LEARNING_PLATFORMS.googleClassroom.accessSteps.map((step, i) => (
                      <li key={step} className="flex items-baseline gap-2.5">
                        <span className="text-xs font-semibold tabular-nums text-[#DEC084]">
                          0{i + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                  {showClassroomGuide && (
                    <p className="mt-3 text-xs text-white/75 leading-relaxed pt-3 border-t border-white/10">
                      Institutional sponsors nominating groups receive a batch Class Invite Sheet from{' '}
                      {siteIdentity.showIndividualLeader && siteIdentity.contactPerson
                        ? `${siteIdentity.contactPerson}’s training team`
                        : `the ${siteIdentity.parentMark} training secretariat`}{' '}
                      48 hours ahead of workshop commencement.
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-7 pt-5 border-t border-white/15 flex flex-wrap items-center gap-4">
                <a
                  href={siteIdentity.googleClassroomUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#8A6D1D] hover:bg-[#725916] text-white text-sm font-semibold px-4 py-2.5 min-h-[44px] rounded-[4px] transition-colors whitespace-nowrap"
                >
                  <span>Open Google Classroom</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() =>
                    openEnquiry({
                      serviceInterest: 'Training Programme',
                      subject: 'Google Classroom Access Code',
                    })
                  }
                  className="text-sm font-medium text-white/90 hover:text-[#DEC084] underline underline-offset-4"
                >
                  Request cohort class code
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 04: Interactive Sample Module Preview Workspace */}
      <section className="bg-[#F6F7F8]">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-16">
          <div className="max-w-3xl mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8A6D1D]">
              04 · Interactive Study Excerpt
            </p>
            <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#0F1D30]">
              Preview a Sample Online Learning Unit
            </h2>
            <p className="mt-2 text-[16px] text-[#0F1D30]/75 leading-relaxed">
              Explore sample coursework themes across leadership, financial stewardship, and governance before launching into Moodle or Google Classroom.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4 space-y-3">
              {SAMPLE_MODULE_UNITS.map((unit) => {
                const active = unit.id === activeUnit.id;
                return (
                  <button
                    key={unit.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setActiveUnitId(unit.id);
                      setSelectedOption(null);
                    }}
                    className={`w-full text-left p-5 rounded-[4px] border transition-colors ${
                      active
                        ? 'bg-[#0F1D30] text-white border-[#0F1D30]'
                        : 'bg-white text-[#0F1D30] border-[#DCE1E7] hover:border-[#0F1D30]/40'
                    }`}
                  >
                    <p
                      className={`text-xs font-semibold uppercase tracking-wider ${
                        active ? 'text-[#DEC084]' : 'text-[#8A6D1D]'
                      }`}
                    >
                      {unit.categoryLabel}
                    </p>
                    <p className="mt-1.5 font-serif text-base font-semibold leading-snug">
                      {unit.title}
                    </p>
                    <p
                      className={`mt-2 text-xs ${
                        active ? 'text-white/75' : 'text-[#0F1D30]/65'
                      }`}
                    >
                      {unit.duration} · {unit.platformHint}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-8 border border-[#DCE1E7] bg-white rounded-[4px] p-6 sm:p-8 space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8A6D1D]">
                  {activeUnit.categoryLabel}
                </p>
                <h3 className="mt-1.5 font-serif text-2xl font-semibold text-[#0F1D30]">
                  {activeUnit.title}
                </h3>
              </div>

              <div className="pt-5 border-t border-[#DCE1E7]">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8A6D1D]">
                  Core Study Reading Excerpt
                </p>
                <p className="mt-2 text-[16.5px] text-[#0F1D30]/85 leading-relaxed">
                  {activeUnit.readingExcerpt}
                </p>
              </div>

              <div className="pt-5 border-t border-[#DCE1E7]">
                <p className="text-sm font-semibold text-[#0F1D30]">{activeUnit.checkQuestion}</p>
                <div className="mt-3 space-y-2.5">
                  {activeUnit.checkOptions.map((opt, idx) => {
                    const isPicked = selectedOption === idx;
                    const isCorrect = idx === activeUnit.correctOptionIndex;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setSelectedOption(idx)}
                        className={`w-full text-left px-4 py-3 min-h-[44px] rounded-[4px] border text-sm transition-colors flex items-start justify-between gap-3 ${
                          isPicked
                            ? isCorrect
                              ? 'border-[#0F1D30] bg-[#F6F7F8] text-[#0F1D30] font-medium'
                              : 'border-[#8A6D1D] bg-[#F6F7F8] text-[#0F1D30]'
                            : 'border-[#DCE1E7] bg-white hover:border-[#0F1D30]/40 text-[#0F1D30]'
                        }`}
                      >
                        <span className="flex items-start gap-2.5">
                          <span className="font-semibold tabular-nums text-[#8A6D1D]">
                            {String.fromCharCode(65 + idx)}.
                          </span>
                          <span>{opt}</span>
                        </span>
                        {isPicked && (
                          <span className="text-xs font-semibold whitespace-nowrap shrink-0 text-[#0F1D30]">
                            {isCorrect ? 'Recommended' : 'Selected'}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                {selectedOption !== null && (
                  <div className="mt-4 pt-4 border-t border-[#DCE1E7] flex items-start gap-2.5 text-sm text-[#0F1D30]/80">
                    {selectedOption === activeUnit.correctOptionIndex ? (
                      <CheckCircle2
                        className="h-4 w-4 text-[#0F1D30] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    ) : (
                      <AlertCircle
                        className="h-4 w-4 text-[#8A6D1D] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    )}
                    <div>
                      <p className="font-semibold text-[#0F1D30]">
                        {selectedOption === activeUnit.correctOptionIndex
                          ? 'Reflection Note (Aligned)'
                          : 'Guidance Note'}
                      </p>
                      <p className="mt-0.5">{activeUnit.checkExplanation}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* Section 05: Phase 2 Public Certificate Verification Portal */}
      {phase2Settings.enableCertificateVerification && <CertificateVerificationSection />}

      {/* Phase 2 Course Enrolment & Pro-Forma Checkout Modal */}
      <CourseCheckoutModal
        programme={checkoutProgramme}
        onClose={() => setCheckoutProgramme(null)}
      />
    </div>
  );
}
