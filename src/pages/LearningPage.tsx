import { useEffect, useState } from 'react';
import { ArrowRight, Award, BookOpen, CheckCircle2 } from 'lucide-react';
import {
  LEARNING_CONTENT,
  PLATFORM_PREVIEW_CONTENT,
  PROGRAMMES,
  RBLD_FRAMEWORK,
  SELF_DIRECTED_READING_LISTS,
  type ProgrammeCategory,
} from '../data/instituteData';
import {
  filterProgrammes,
  parseProgrammeFilter,
  type ProgrammeFilter,
} from '../lib/filters';
import { Link, useRouter } from '../lib/router';
import { CertificatePreview } from '../components/CertificatePreview';
import { PrintButton } from '../components/PrintButton';
import { MediaPlaceholder, SampleTag } from '../components/SampleTag';

const CATEGORIES: ProgrammeFilter[] = [
  'All',
  'Certification',
  'Modular courses',
  'Executive and professional',
  'Customised in-house',
];

export function LearningPage() {
  const { search } = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<ProgrammeFilter>(() =>
    parseProgrammeFilter(search)
  );
  const [selectedReadingListId, setSelectedReadingListId] = useState<string>(
    SELF_DIRECTED_READING_LISTS[0].id
  );
  const [selectedUnitId, setSelectedUnitId] = useState<string>(
    PLATFORM_PREVIEW_CONTENT.units[0].id
  );
  const [selectedQuizAnswers, setSelectedQuizAnswers] = useState<Record<string, number>>({});
  const [selectedCertificateSlug, setSelectedCertificateSlug] = useState<string>(
    PROGRAMMES[0].slug
  );

  useEffect(() => {
    setSelectedCategory(parseProgrammeFilter(search));
  }, [search]);

  const filteredProgrammes = filterProgrammes(PROGRAMMES, selectedCategory);
  const activeReadingList =
    SELF_DIRECTED_READING_LISTS.find((item) => item.id === selectedReadingListId) ??
    SELF_DIRECTED_READING_LISTS[0];
  const activeUnit =
    PLATFORM_PREVIEW_CONTENT.units.find((unit) => unit.id === selectedUnitId) ??
    PLATFORM_PREVIEW_CONTENT.units[0];
  const activeQuizChoice = selectedQuizAnswers[activeUnit.id];

  const handlePreviewCertificate = (slug: string) => {
    setSelectedCertificateSlug(slug);
    const target = document.getElementById('certificate-preview');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div>
      {/* Header */}
      <section className="border-b border-[#CBD5E1] bg-white">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-12 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5D4F8A]">
                Learning and Development
              </p>
              <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold text-[#242F41] leading-tight">
                Business Mu&apos;amalah Learning Platform and executive pathways.
              </h1>
              <p className="mt-4 text-[18px] text-[#242F41]/85 leading-relaxed max-w-[62ch]">
                Our online lifelong learning platform covers religious sciences and ethics,
                Mu&apos;amalah principles and rulings, and practical business modules. Learners may
                earn a Certificate of Participation or a Certificate of Competency upon completing
                formal assessment.
              </p>
            </div>
            <div className="lg:col-span-5 border border-[#CBD5E1] bg-[#F5F6F7] rounded-[4px] p-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#5D4F8A]">
                Platform Pathways
              </p>
              <ul className="mt-3 divide-y divide-[#CBD5E1] text-[16px]">
                <li className="py-2.5">Religious sciences and commercial ethics</li>
                <li className="py-2.5">Mu&apos;amalah principles and rulings</li>
                <li className="py-2.5">Business, quality, and governance modules</li>
                <li className="py-2.5">
                  Certificate of Participation or Certificate of Competency after assessment
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Curriculum Architecture & Credentials */}
      <section className="border-b border-[#CBD5E1] bg-[#F5F6F7]">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-14">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5D4F8A]">
              {LEARNING_CONTENT.curriculumEyebrow}
            </p>
            <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#242F41]">
              {LEARNING_CONTENT.curriculumHeading}
            </h2>
            <p className="mt-3 text-[17px] text-[#242F41]/85 leading-relaxed">
              {LEARNING_CONTENT.curriculumIntro}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            {LEARNING_CONTENT.curriculumPillars.map((pillar) => (
              <div
                key={pillar.index}
                className="border border-[#CBD5E1] bg-white rounded-[4px] p-6 flex flex-col justify-between"
              >
                <div>
                  <span className="text-xs font-semibold tabular-nums tracking-wider text-[#BE9A87]">
                    Pillar {pillar.index}
                  </span>
                  <h3 className="mt-2 font-serif text-xl font-semibold text-[#242F41] leading-snug">
                    {pillar.title}
                  </h3>
                  <p className="mt-2.5 text-[15.5px] text-[#242F41]/85 leading-relaxed">
                    {pillar.summary}
                  </p>
                </div>
                <ul className="mt-5 pt-4 border-t border-[#CBD5E1] space-y-2 list-disc pl-4 text-[14.5px] text-[#242F41]/85">
                  {pillar.topics.map((topic) => (
                    <li key={topic}>{topic}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Certification of Study Comparison */}
          <div className="mt-10 border-t border-[#CBD5E1] pt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4">
              <h3 className="font-serif text-xl font-semibold text-[#242F41]">
                {LEARNING_CONTENT.credentialHeading}
              </h3>
              <p className="mt-2 text-[14.5px] text-[#242F41]/75 leading-relaxed">
                {LEARNING_CONTENT.credentialNote}
              </p>
            </div>
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {LEARNING_CONTENT.credentials.map((cred) => (
                <div key={cred.title} className="border border-[#CBD5E1] rounded-[4px] p-5 bg-white">
                  <h4 className="font-serif text-lg font-semibold text-[#242F41]">{cred.title}</h4>
                  <p className="mt-1.5 text-[15.5px] text-[#242F41]/85 leading-relaxed">
                    {cred.criteria}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Research Based Learning and Development (RBLD) Academy Strategies */}
      <section id="rbld-framework" className="border-b border-[#CBD5E1] bg-white">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-14">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5D4F8A]">
              {RBLD_FRAMEWORK.eyebrow}
            </p>
            <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#242F41]">
              {RBLD_FRAMEWORK.heading}
            </h2>
            <p className="mt-3 text-[17px] text-[#242F41]/85 leading-relaxed">
              {RBLD_FRAMEWORK.intro}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            {RBLD_FRAMEWORK.strategies.map((strategy) => (
              <div
                key={strategy.index}
                className="border border-[#CBD5E1] bg-[#F5F6F7] rounded-[4px] p-6 flex flex-col justify-between"
              >
                <div>
                  <span className="text-xs font-semibold tabular-nums tracking-wider text-[#BE9A87]">
                    Track {strategy.index}
                  </span>
                  <h3 className="mt-2 font-serif text-xl font-semibold text-[#242F41] leading-snug">
                    {strategy.title}
                  </h3>
                  <p className="mt-2.5 text-[15px] text-[#242F41]/85 leading-relaxed">
                    {strategy.summary}
                  </p>
                </div>
                <ul className="mt-5 pt-4 border-t border-[#CBD5E1] space-y-2 list-disc pl-4 text-[14.5px] font-medium text-[#242F41]">
                  {strategy.elements.map((element) => (
                    <li key={element}>{element}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Programme Catalogue Table with Category Filter */}
      <section className="border-b border-[#CBD5E1] bg-[#F5F6F7]">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#CBD5E1]">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#242F41]">
                Programme Catalogue
              </h2>
              <p className="mt-1.5 text-[16px] text-[#242F41]/80">
                Select a category to filter available sample programmes. Click any programme title
                to inspect the full specification.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <span className="text-sm text-[#242F41]/75 tabular-nums whitespace-nowrap">
                Showing {filteredProgrammes.length} of {PROGRAMMES.length}
              </span>
              <PrintButton label="Print catalogue" />
            </div>
          </div>

          {/* Category filter buttons */}
          <div
            role="group"
            aria-label="Filter programmes by category"
            className="mt-6 flex flex-wrap items-center gap-2"
          >
            {CATEGORIES.map((category: ProgrammeFilter | ProgrammeCategory) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(category)}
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

          {/* Compact list / table */}
          <div className="mt-6 overflow-x-auto border border-[#CBD5E1] rounded-[4px] bg-white">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#CBD5E1] bg-[#F5F6F7] text-xs uppercase tracking-wider text-[#242F41]/75">
                  <th className="py-3.5 px-4 font-semibold w-[40%]">Programme Title</th>
                  <th className="py-3.5 px-4 font-semibold w-[18%]">Category</th>
                  <th className="py-3.5 px-4 font-semibold w-[22%]">Delivery Mode</th>
                  <th className="py-3.5 px-4 font-semibold w-[12%]">Duration</th>
                  <th className="py-3.5 px-4 font-semibold text-right w-[8%]">Specification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#CBD5E1] text-[16px]">
                {filteredProgrammes.map((programme) => (
                  <tr key={programme.slug} className="hover:bg-[#F5F6F7] transition-colors duration-150">
                    <td className="py-4 px-4 align-top">
                      <Link
                        to={`/programmes/${programme.slug}`}
                        className="font-serif font-semibold text-[#242F41] hover:text-[#3F6B80] underline decoration-transparent hover:decoration-current underline-offset-4"
                      >
                        {programme.title}
                      </Link>
                      {programme.isSample && (
                        <span className="ml-2 inline-block align-middle">
                          <SampleTag />
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-[#242F41]/85 align-top whitespace-nowrap">
                      {programme.category}
                    </td>
                    <td className="py-4 px-4 text-[#242F41]/85 align-top whitespace-nowrap">
                      {programme.deliveryMode}
                    </td>
                    <td className="py-4 px-4 text-[#242F41]/85 align-top tabular-nums whitespace-nowrap">
                      {programme.duration}
                    </td>
                    <td className="py-4 px-4 align-top text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handlePreviewCertificate(programme.slug)}
                          aria-label={`Preview certificate for ${programme.title}`}
                          className="inline-flex items-center gap-1 text-sm font-medium text-[#5D4F8A] hover:text-[#242F41] underline underline-offset-4"
                        >
                          <Award className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Certificate</span>
                        </button>
                        <Link
                          to={`/programmes/${programme.slug}`}
                          className="inline-flex items-center gap-1 text-sm font-medium text-[#3F6B80] hover:text-[#242F41] underline underline-offset-4"
                        >
                          <span>View</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Digital Learning Resources: Self-Directed Reading Lists */}
      <section id="digital-resources" className="border-b border-[#CBD5E1] bg-white">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#CBD5E1]">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5D4F8A]">
                {LEARNING_CONTENT.digitalResourcesEyebrow}
              </p>
              <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#242F41]">
                {LEARNING_CONTENT.digitalResourcesHeading}
              </h2>
              <p className="mt-1.5 text-[16px] text-[#242F41]/80 leading-relaxed">
                {LEARNING_CONTENT.digitalResourcesIntro}
              </p>
            </div>
            <span className="text-sm text-[#242F41]/75 tabular-nums whitespace-nowrap">
              Showing {SELF_DIRECTED_READING_LISTS.length} sample lists
            </span>
          </div>

          {/* Compact list / table matching Programme Catalogue */}
          <div className="mt-6 overflow-x-auto border border-[#CBD5E1] rounded-[4px] bg-white">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#CBD5E1] bg-[#F5F6F7] text-xs uppercase tracking-wider text-[#242F41]/75">
                  <th className="py-3.5 px-4 font-semibold w-[40%]">Reading List Title</th>
                  <th className="py-3.5 px-4 font-semibold w-[18%]">Domain</th>
                  <th className="py-3.5 px-4 font-semibold w-[22%]">Platform Format</th>
                  <th className="py-3.5 px-4 font-semibold w-[12%]">Est. Study Time</th>
                  <th className="py-3.5 px-4 font-semibold text-right w-[8%]">Preview</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#CBD5E1] text-[16px]">
                {SELF_DIRECTED_READING_LISTS.map((list) => {
                  const isSelected = list.id === activeReadingList.id;
                  return (
                    <tr
                      key={list.id}
                      className={`transition-colors duration-150 ${
                        isSelected ? 'bg-[#F5F6F7]' : 'hover:bg-[#F5F6F7]'
                      }`}
                    >
                      <td className="py-4 px-4 align-top">
                        <button
                          type="button"
                          onClick={() => setSelectedReadingListId(list.id)}
                          aria-pressed={isSelected}
                          className="text-left font-serif font-semibold text-[#242F41] hover:text-[#3F6B80] underline decoration-transparent hover:decoration-current underline-offset-4"
                        >
                          {list.title}
                        </button>
                        {list.isSample && (
                          <span className="ml-2 inline-block align-middle">
                            <SampleTag />
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4 text-[#242F41]/85 align-top whitespace-nowrap">
                        {list.domain}
                      </td>
                      <td className="py-4 px-4 text-[#242F41]/85 align-top whitespace-nowrap">
                        {list.format}
                      </td>
                      <td className="py-4 px-4 text-[#242F41]/85 align-top tabular-nums whitespace-nowrap">
                        {list.studyTime}
                      </td>
                      <td className="py-4 px-4 align-top text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelectedReadingListId(list.id)}
                          aria-pressed={isSelected}
                          className={`inline-flex items-center gap-1 text-sm font-medium underline underline-offset-4 ${
                            isSelected
                              ? 'text-[#242F41] font-semibold'
                              : 'text-[#3F6B80] hover:text-[#242F41]'
                          }`}
                        >
                          <span>{isSelected ? 'Selected' : 'Inspect'}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Selected Reading List Outline Preview */}
          <div
            aria-live="polite"
            className="mt-6 border border-[#CBD5E1] bg-[#F5F6F7] rounded-[4px] p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#CBD5E1]">
              <div className="flex flex-wrap items-center gap-2.5">
                <BookOpen className="h-4 w-4 text-[#5D4F8A]" aria-hidden="true" />
                <span className="text-xs font-semibold uppercase tracking-wider text-[#5D4F8A]">
                  Selected Reading Sequence · {activeReadingList.domain}
                </span>
                {activeReadingList.isSample && <SampleTag />}
              </div>
              <span className="text-xs font-medium text-[#242F41]/75 tabular-nums">
                {activeReadingList.studyTime}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7">
                <h3 className="font-serif text-xl font-semibold text-[#242F41]">
                  {activeReadingList.title}
                </h3>
                <p className="mt-2 text-[15.5px] text-[#242F41]/85 leading-relaxed">
                  {activeReadingList.summary}
                </p>
                <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-[#242F41]/75">
                  Included Study Sections (Sample)
                </p>
                <ul className="mt-2 space-y-1.5 list-disc pl-5 text-[15px] text-[#242F41]/85">
                  {activeReadingList.sampleReadings.map((reading) => (
                    <li key={reading}>{reading}</li>
                  ))}
                </ul>
              </div>
              <div className="lg:col-span-5 border border-[#CBD5E1] bg-white rounded-[4px] p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#3F6B80]">
                  Guiding Reflection Prompt
                </p>
                <p className="mt-2 font-serif text-[16.5px] text-[#242F41] leading-relaxed">
                  &ldquo;{activeReadingList.reflectionPrompt}&rdquo;
                </p>
                <p className="mt-3 text-xs text-[#242F41]/75">
                  Hosted on the Business Mu&apos;amalah Learning Platform for self-paced study.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Online Learning Platform Workspace */}
      <section id="platform-preview" className="border-b border-[#CBD5E1] bg-[#F5F6F7]">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-14">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#CBD5E1]">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5D4F8A]">
                  {PLATFORM_PREVIEW_CONTENT.eyebrow}
                </p>
                <SampleTag />
              </div>
              <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#242F41]">
                {PLATFORM_PREVIEW_CONTENT.heading}
              </h2>
              <p className="mt-2 text-[16px] text-[#242F41]/80 leading-relaxed">
                {PLATFORM_PREVIEW_CONTENT.intro}
              </p>
            </div>

            <a
              href="#certificate-preview"
              className="inline-flex items-center gap-2 border border-[#242F41]/30 hover:border-[#242F41] bg-white hover:bg-[#F5F6F7] text-[#242F41] font-medium text-sm px-4 py-2.5 rounded-[4px] transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              <Award className="h-4 w-4 text-[#3F6B80] shrink-0" aria-hidden="true" />
              <span>Certificate of Competency preview</span>
            </a>
          </div>

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Sample Unit Selector */}
            <div className="lg:col-span-4 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#242F41]/75">
                Select Sample Module Unit
              </p>
              {PLATFORM_PREVIEW_CONTENT.units.map((unit) => {
                const selected = unit.id === activeUnit.id;
                return (
                  <button
                    key={unit.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setSelectedUnitId(unit.id)}
                    className={`w-full text-left p-4 rounded-[4px] border transition-colors duration-150 ${
                      selected
                        ? 'bg-[#242F41] text-white border-[#242F41]'
                        : 'bg-white text-[#242F41] border-[#CBD5E1] hover:border-[#8E7FBA]'
                    }`}
                  >
                    <span
                      className={`block text-[11px] font-semibold uppercase tracking-wider ${
                        selected ? 'text-[#BE9A87]' : 'text-[#5D4F8A]'
                      }`}
                    >
                      {unit.pillarLabel}
                    </span>
                    <span className="mt-1 block font-serif text-[16.5px] font-semibold leading-snug">
                      {unit.title}
                    </span>
                    <span
                      className={`mt-1.5 block text-xs tabular-nums ${
                        selected ? 'text-white/75' : 'text-[#242F41]/70'
                      }`}
                    >
                      {unit.duration}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Module Workspace */}
            <div
              aria-live="polite"
              className="lg:col-span-8 border border-[#CBD5E1] bg-white rounded-[4px] p-6 space-y-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#CBD5E1]">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#5D4F8A]">
                    {activeUnit.pillarLabel}
                  </p>
                  <h3 className="mt-1 font-serif text-xl sm:text-2xl font-semibold text-[#242F41]">
                    {activeUnit.title}
                  </h3>
                </div>
                <SampleTag />
              </div>

              <MediaPlaceholder label={activeUnit.videoLabel} aspect="16/9" variant="video" />

              <div className="bg-[#F5F6F7] border border-[#CBD5E1] rounded-[4px] p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#3F6B80]">
                  Core Study Excerpt
                </p>
                <p className="mt-2 text-[16px] text-[#242F41]/85 leading-relaxed">
                  {activeUnit.readingExcerpt}
                </p>
              </div>

              {/* Interactive Comprehension Check */}
              <div className="bg-[#F5F6F7] border border-[#CBD5E1] rounded-[4px] p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#5D4F8A]">
                  Interactive Reflection Check
                </p>
                <p className="mt-1.5 font-serif text-[17px] font-semibold text-[#242F41]">
                  {activeUnit.checkQuestion}
                </p>
                <div className="mt-4 space-y-2.5">
                  {activeUnit.checkOptions.map((optionText, optionIndex) => {
                    const isChosen = activeQuizChoice === optionIndex;
                    const isCorrect = optionIndex === activeUnit.correctOptionIndex;
                    const hasAnswered = typeof activeQuizChoice === 'number';
                    return (
                      <button
                        key={optionText}
                        type="button"
                        aria-pressed={isChosen}
                        onClick={() =>
                          setSelectedQuizAnswers((prev) => ({
                            ...prev,
                            [activeUnit.id]: optionIndex,
                          }))
                        }
                        className={`w-full text-left px-4 py-3 rounded-[4px] border text-[15px] transition-colors duration-150 ${
                          isChosen
                            ? isCorrect
                              ? 'border-[#3F6B80] bg-white font-semibold text-[#242F41]'
                              : 'border-[#BE9A87] bg-white font-medium text-[#242F41]'
                            : 'border-[#CBD5E1] bg-white hover:border-[#8E7FBA] text-[#242F41]/90'
                        }`}
                      >
                        <span className="font-semibold mr-2 tabular-nums">
                          {String.fromCharCode(65 + optionIndex)}.
                        </span>
                        <span>{optionText}</span>
                        {hasAnswered && isChosen && (
                          <span className="ml-2 text-xs font-semibold uppercase tracking-wider text-[#3F6B80]">
                            ({isCorrect ? 'Aligned response' : 'Review note below'})
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {typeof activeQuizChoice === 'number' && (
                  <div
                    role="status"
                    className="mt-4 border border-[#3F6B80]/40 bg-white rounded-[4px] p-4 flex items-start gap-2.5 text-sm text-[#242F41]"
                  >
                    <CheckCircle2
                      className="h-4 w-4 text-[#3F6B80] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <p className="leading-relaxed">{activeUnit.checkExplanation}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dedicated Visual Certificate of Competency Preview */}
      <section id="certificate-preview" className="border-b border-[#CBD5E1] bg-white">
        <CertificatePreview
          programmes={PROGRAMMES}
          selectedSlug={selectedCertificateSlug}
          onSelectProgramme={setSelectedCertificateSlug}
        />
      </section>

      {/* Single Navy Band on Learning: Customised ALPB Case Studies */}
      <section className="bg-[#242F41] text-white">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#BE9A87]">
                Customised Organisational Training
              </p>
              <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-white">
                Action Learning Problem-Based (ALPB) Case Studies
              </h2>
              <p className="mt-4 text-[17px] leading-relaxed text-white/85">
                For member organisations commissioning internal development, the institute designs
                customised Action Learning Problem-Based (ALPB) case studies anchored in the
                organisation&apos;s actual governance, Halal assurance, or operational workflows.
              </p>
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-white/15 pt-6">
                {LEARNING_CONTENT.alpbStages.map((stage) => (
                  <div
                    key={stage.step}
                    className="bg-[#1B2432] border border-white/15 rounded-[4px] p-4"
                  >
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#BE9A87]">
                      {stage.step}
                    </p>
                    <h3 className="mt-1 font-serif text-base font-semibold text-white">
                      {stage.title}
                    </h3>
                    <p className="mt-1.5 text-[14.5px] text-white/80 leading-relaxed">
                      {stage.detail}
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-8">
                <Link
                  to="/programmes/customised-alpb-organisational-case-lab"
                  className="inline-flex items-center gap-2 bg-[#BE9A87] hover:bg-[#B18A75] text-[#242F41] font-semibold text-[15px] px-5 py-3 rounded-[4px] transition-colors duration-150"
                >
                  <span>Inspect sample ALPB programme</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-white text-[#242F41] rounded-[4px] p-1">
                <MediaPlaceholder
                  label="Photo placeholder: Action Learning Problem-Based (ALPB) cohort workshop"
                  aspect="4/3"
                  variant="photo"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
