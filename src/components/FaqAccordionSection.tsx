import { useEffect, useId, useMemo, useState } from 'react';
import { ArrowRight, ChevronDown, Search, X } from 'lucide-react';
import {
  FAQ_CATEGORIES,
  FAQ_SECTION_CONTENT,
  INSTITUTE_FAQ_ITEMS,
  type FaqCategoryFilter,
} from '../data/faqData';
import { useContentStore } from '../lib/contentStore';
import { useEnquiryDrawer } from '../lib/enquiryDrawer';
import {
  countFaqsByCategory,
  filterFaqItems,
  parseFaqQueryParam,
  toggleFaqId,
} from '../lib/faq';
import { Link, useRouter } from '../lib/router';

const CATEGORY_TABS: readonly FaqCategoryFilter[] = ['All', ...FAQ_CATEGORIES];

export function FaqAccordionSection() {
  const { search } = useRouter();
  const { siteIdentity, selectedAudience } = useContentStore();
  const { openEnquiry } = useEnquiryDrawer();
  const sectionIdPrefix = useId();

  const [activeCategory, setActiveCategory] = useState<FaqCategoryFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [openIds, setOpenIds] = useState<string[]>(() => {
    const deepLinked = parseFaqQueryParam(search, INSTITUTE_FAQ_ITEMS);
    return deepLinked ? [deepLinked] : [INSTITUTE_FAQ_ITEMS[0].id];
  });

  // Automatically open deep-linked FAQ item when navigated from Site Search (`/?faq=<id>#faq`)
  useEffect(() => {
    const deepLinked = parseFaqQueryParam(search, INSTITUTE_FAQ_ITEMS);
    if (!deepLinked) return;
    setActiveCategory('All');
    setSearchQuery('');
    setOpenIds((prev) => (prev.includes(deepLinked) ? prev : [...prev, deepLinked]));
  }, [search]);

  const counts = useMemo(() => countFaqsByCategory(INSTITUTE_FAQ_ITEMS), []);
  const visibleItems = useMemo(
    () => filterFaqItems(INSTITUTE_FAQ_ITEMS, activeCategory, searchQuery),
    [activeCategory, searchQuery]
  );

  const visibleIds = useMemo(() => visibleItems.map((item) => item.id), [visibleItems]);
  const allVisibleOpen =
    visibleIds.length > 0 && visibleIds.every((id) => openIds.includes(id));

  const handleToggleItem = (id: string) => {
    setOpenIds((prev) => toggleFaqId(prev, id, true));
  };

  const handleToggleAllVisible = () => {
    if (allVisibleOpen) {
      setOpenIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setOpenIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const handleSelectCategory = (category: FaqCategoryFilter) => {
    setActiveCategory(category);
    const nextVisible = filterFaqItems(INSTITUTE_FAQ_ITEMS, category, searchQuery);
    if (nextVisible.length > 0) {
      const hasAnyOpenInNext = nextVisible.some((item) => openIds.includes(item.id));
      if (!hasAnyOpenInNext) {
        setOpenIds((prev) => [...prev, nextVisible[0].id]);
      }
    }
  };

  const handleResetFilters = () => {
    setActiveCategory('All');
    setSearchQuery('');
    setOpenIds([INSTITUTE_FAQ_ITEMS[0].id]);
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-section-heading"
      className="bg-white border-t border-[#CBD5E1]"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Sticky Editorial Intro & Direct Secretariat Prompt */}
          <div className="lg:col-span-4 lg:sticky lg:top-24">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#64748B]">
              {FAQ_SECTION_CONTENT.eyebrow}
            </p>
            <h2
              id="faq-section-heading"
              className="mt-2.5 font-serif text-2xl sm:text-3xl font-semibold text-[#0F1D30] leading-tight [text-wrap:balance]"
            >
              {FAQ_SECTION_CONTENT.heading}
            </h2>
            <p className="mt-4 text-[15.5px] text-[#242F41]/80 leading-relaxed">
              {FAQ_SECTION_CONTENT.intro}
            </p>

            {/* Quiet Secretariat Enquiry Block */}
            <div className="mt-8 border-t border-[#0F1D30]/20 bg-[#F6F7F8] p-6">
              <h3 className="font-serif text-lg font-semibold text-[#0F1D30] leading-snug">
                {FAQ_SECTION_CONTENT.enquiryPromptTitle}
              </h3>
              <p className="mt-2 text-sm text-[#242F41]/80 leading-relaxed">
                {siteIdentity.location
                  ? `Share your cohort goals, compliance review scope, or collaboration brief with our ${siteIdentity.location} secretariat.`
                  : 'Share your cohort goals, compliance review scope, or collaboration brief with our institutional secretariat.'}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    openEnquiry({
                      serviceInterest:
                        selectedAudience?.defaultServiceInterest ?? 'Training Programme',
                      audience: selectedAudience?.label ?? '',
                      subject: "Institute of Business Mu'amalah — Programme & Standards Enquiry",
                    })
                  }
                  className="inline-flex items-center gap-2 bg-[#8A6D1D] hover:bg-[#725916] text-white text-sm font-semibold px-4 py-2.5 min-h-[44px] rounded-[4px] transition-colors duration-150 whitespace-nowrap"
                >
                  <span>{FAQ_SECTION_CONTENT.enquiryCtaLabel}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Category Tabs, Search & Editorial Accordion */}
          <div className="lg:col-span-8">
            {/* Filter Controls */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div
                  role="tablist"
                  aria-label="Filter frequently asked questions by topic"
                  className="flex flex-wrap items-center gap-2"
                >
                  {CATEGORY_TABS.map((category) => {
                    const isActive = activeCategory === category;
                    const count = counts[category];
                    return (
                      <button
                        key={category}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => handleSelectCategory(category)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-sm font-medium rounded-[4px] border transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#0B2545] focus-visible:outline-offset-2 ${
                          isActive
                            ? 'bg-[#0B2545] text-white border-[#0B2545]'
                            : 'bg-white text-[#242F41] border-[#CBD5E1] hover:border-[#8A6D1D]'
                        }`}
                      >
                        <span>{category === 'All' ? 'All Topics' : category}</span>
                        <span
                          className={`text-xs tabular-nums ${
                            isActive ? 'text-white/80' : 'text-[#8A6D1D]'
                          }`}
                        >
                          ({count})
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <div className="relative flex-1 max-w-md">
                  <Search
                    className="h-4 w-4 text-[#242F41]/55 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <label htmlFor={`${sectionIdPrefix}-faq-search`} className="sr-only">
                    Search frequently asked questions
                  </label>
                  <input
                    id={`${sectionIdPrefix}-faq-search`}
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Search courses, advisory, riba, Halal, Moodle..."
                    className="w-full border border-[#CBD5E1] bg-white rounded-[4px] pl-10 pr-9 py-2.5 min-h-[44px] text-sm text-[#242F41] placeholder:text-[#242F41]/55 focus:border-[#0B2545] focus:outline-none [&::-webkit-search-cancel-button]:hidden"
                  />
                  {searchQuery.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear FAQ search"
                      className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center justify-center h-7 w-7 rounded-[4px] text-[#242F41]/65 hover:text-[#0B2545] hover:bg-[#F5F6F7] transition-colors"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 text-xs text-[#242F41]/75">
                  <span className="tabular-nums font-medium" role="status" aria-live="polite">
                    Showing {visibleItems.length} of {INSTITUTE_FAQ_ITEMS.length} questions
                  </span>
                  {visibleItems.length > 0 && (
                    <button
                      type="button"
                      onClick={handleToggleAllVisible}
                      className="font-semibold text-[#0B2545] hover:text-[#8A6D1D] underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 py-1"
                    >
                      {allVisibleOpen ? 'Collapse all' : 'Expand all'}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Accordion List or Empty State */}
            {visibleItems.length === 0 ? (
              <div className="mt-6 border border-[#CBD5E1] bg-white rounded-[4px] p-8 text-center">
                <p className="font-serif text-lg font-semibold text-[#0B2545]">
                  No questions match your current filter.
                </p>
                <p className="mt-1.5 text-sm text-[#242F41]/75">
                  Try broader terms such as courses, Moodle, advisory, governance, or Mu&apos;amalah.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-4 inline-flex items-center border border-[#0B2545]/30 hover:border-[#0B2545] bg-white text-[#0B2545] text-sm font-semibold px-4 py-2 min-h-[40px] rounded-[4px] transition-colors"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="mt-8 border-t border-[#0F1D30]/20 divide-y divide-[#DCE1E7]">
                {visibleItems.map((item, idx) => {
                  const isOpen = openIds.includes(item.id);
                  const buttonId = `${sectionIdPrefix}-btn-${item.id}`;
                  const panelId = `${sectionIdPrefix}-panel-${item.id}`;
                  const displayIndex = String(idx + 1).padStart(2, '0');

                  return (
                    <div key={item.id}>
                      <h3>
                        <button
                          id={buttonId}
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          onClick={() => handleToggleItem(item.id)}
                          className="w-full text-left py-5 min-h-[56px] flex items-start justify-between gap-4 hover:text-[#8A6D1D] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#0F1D30] focus-visible:outline-offset-[-2px]"
                        >
                          <span className="flex items-start gap-3.5 min-w-0">
                            <span className="text-xs font-semibold tabular-nums text-[#8A6D1D] pt-1 shrink-0">
                              {displayIndex}
                            </span>
                            <span className="min-w-0">
                              {activeCategory === 'All' && (
                                <span className="block text-xs font-medium text-[#242F41]/70 mb-1">
                                  {item.category}
                                </span>
                              )}
                              <span className="block font-serif text-[17.5px] sm:text-[18.5px] font-semibold text-[#0B2545] leading-snug">
                                {item.question}
                              </span>
                            </span>
                          </span>
                          <ChevronDown
                            className={`h-5 w-5 text-[#8A6D1D] shrink-0 mt-0.5 transition-transform duration-200 motion-reduce:transition-none ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      </h3>

                      {isOpen && (
                        <div
                          id={panelId}
                          role="region"
                          aria-labelledby={buttonId}
                          className="pb-6 pt-1 pl-8 sm:pl-9"
                        >
                          <p className="text-[15.5px] text-[#242F41]/90 leading-[1.7] max-w-[65ch]">
                            {item.answer}
                          </p>

                          {item.keyPoints && item.keyPoints.length > 0 && (
                            <ul className="mt-4 space-y-2 max-w-[65ch] border-t border-[#E2E8F0] pt-4">
                              {item.keyPoints.map((point) => (
                                <li
                                  key={point}
                                  className="flex items-start gap-2.5 text-[14.5px] text-[#242F41]/85 leading-relaxed"
                                >
                                  <span
                                    aria-hidden="true"
                                    className="mt-2 h-[2px] w-2.5 bg-[#8A6D1D] shrink-0"
                                  />
                                  <span>{point}</span>
                                </li>
                              ))}
                            </ul>
                          )}

                          {item.relatedAction && (
                            <div className="mt-5">
                              <Link
                                to={item.relatedAction.path}
                                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B2545] hover:text-[#8A6D1D] underline underline-offset-4 transition-colors duration-150"
                              >
                                <span>{item.relatedAction.label}</span>
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </Link>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
