import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ArrowRight, Edit3, Search, X } from 'lucide-react';
import { useContentStore } from '../lib/contentStore';
import { searchSiteContent, type SearchCategory } from '../lib/filters';
import { Link, useRouter } from '../lib/router';

const SEARCH_GROUPS: SearchCategory[] = [
  'All',
  'About & Governance',
  'Training & Portals',
  'Research & Consultancy',
  'Knowledge Hub & Events',
  'Glossary',
  'FAQ',
];

interface HeaderSearchBarProps {
  idPrefix: string;
  className?: string;
}

export function HeaderSearchBar({ idPrefix, className = '' }: HeaderSearchBarProps) {
  const { navigate, pathname, search } = useRouter();
  const { siteIdentity, programmes, events, knowledgeItems, openStudio } = useContentStore();
  const [query, setQuery] = useState('');
  const [activeGroup, setActiveGroup] = useState<SearchCategory>('All');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);
  const listboxId = useId();
  const inputId = `${idPrefix}-site-search`;

  const results = useMemo(
    () => searchSiteContent(query, activeGroup, programmes, events, knowledgeItems),
    [query, activeGroup, programmes, events, knowledgeItems]
  );

  useEffect(() => {
    setIsOpen(false);
    setActiveIndex(-1);
  }, [pathname, search]);

  useEffect(() => {
    setActiveIndex(-1);
  }, [query, activeGroup]);

  useEffect(() => {
    if (isOpen) {
      window.setTimeout(() => {
        inputRef.current?.focus();
      }, 20);
    }
  }, [isOpen]);

  useEffect(() => {
    if (activeIndex >= 0 && itemRefs.current[activeIndex]) {
      itemRefs.current[activeIndex]?.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex]);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, []);

  useEffect(() => {
    const onGlobalKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        const isVisible = containerRef.current !== null && containerRef.current.offsetParent !== null;
        if (!isVisible) return;
        event.preventDefault();
        setIsOpen(true);
      }
    };
    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, []);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (activeIndex >= 0 && results[activeIndex]) {
      const targetPath = results[activeIndex].path;
      setIsOpen(false);
      setActiveIndex(-1);
      navigate(targetPath);
      return;
    }
    if (results.length > 0 && query.trim().length > 0) {
      setActiveIndex(0);
    }
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (results.length > 0) {
        setActiveIndex((prev) => (prev + 1 < results.length ? prev + 1 : 0));
      }
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (results.length > 0) {
        setActiveIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1));
      }
      return;
    }
    if (event.key === 'Enter' && activeIndex >= 0 && results[activeIndex]) {
      event.preventDefault();
      const targetPath = results[activeIndex].path;
      setIsOpen(false);
      setActiveIndex(-1);
      navigate(targetPath);
    }
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-label="Search site content"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`inline-flex items-center gap-2 min-h-[40px] px-3 py-1.5 rounded-[4px] border text-[13.5px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
          isOpen
            ? 'bg-[#242F41] text-white border-[#242F41]'
            : 'bg-[#F8FAFC] text-[#242F41] border-[#CBD5E1] hover:border-[#8A6D1D]'
        }`}
      >
        <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Search</span>
      </button>

      {isOpen && (
        <div
          id={listboxId}
          aria-label="Site search popover"
          className="fixed inset-x-4 top-[72px] sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[min(calc(100vw-2rem),540px)] z-50 bg-white text-[#242F41] border border-[#CBD5E1] rounded-[4px] shadow-xl overflow-hidden"
        >
          {/* Search Input Row */}
          <form
            role="search"
            aria-label={`Search ${siteIdentity.fullName}`}
            onSubmit={handleSubmit}
            className="flex items-center gap-2 px-3.5 py-2.5 border-b border-[#E2E8F0] bg-white"
          >
            <Search className="h-4 w-4 text-[#8A6D1D] shrink-0" aria-hidden="true" />
            <label htmlFor={inputId} className="sr-only">
              Search training categories, Moodle/Google Classroom portals, research, events, and glossary
            </label>
            <input
              ref={inputRef}
              id={inputId}
              type="search"
              role="combobox"
              aria-expanded={isOpen}
              aria-controls={`${listboxId}-list`}
              aria-activedescendant={
                activeIndex >= 0 && results[activeIndex]
                  ? `${idPrefix}-search-opt-${results[activeIndex].id}`
                  : undefined
              }
              autoComplete="off"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder="Search programmes, portals, research, events..."
              className="min-w-0 flex-1 bg-transparent py-1 text-[14.5px] text-[#242F41] placeholder:text-[#242F41]/55 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {query.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setActiveIndex(-1);
                  inputRef.current?.focus();
                }}
                aria-label="Clear search query"
                className="inline-flex items-center justify-center h-7 w-7 rounded-[4px] text-[#242F41]/60 hover:text-[#242F41] hover:bg-[#F8FAFC] transition-colors shrink-0"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                setActiveIndex(-1);
              }}
              aria-label="Close search popover"
              className="inline-flex items-center justify-center h-7 w-7 rounded-[4px] border border-[#CBD5E1] bg-[#F8FAFC] hover:bg-[#E2E8F0] text-[#242F41] transition-colors shrink-0"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </form>

          {/* Category Filters */}
          <div className="px-3.5 py-2.5 border-b border-[#E2E8F0] bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-2">
            <div
              role="group"
              aria-label="Filter search results by section"
              className="flex flex-wrap items-center gap-1.5"
            >
              {SEARCH_GROUPS.map((group) => {
                const active = activeGroup === group;
                return (
                  <button
                    key={group}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setActiveGroup(group);
                      inputRef.current?.focus();
                    }}
                    className={`px-2 py-1 text-[11px] font-medium rounded-[4px] border transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#242F41] text-white border-[#242F41]'
                        : 'bg-white text-[#242F41] border-[#CBD5E1] hover:border-[#8A6D1D]'
                    }`}
                  >
                    {group}
                  </button>
                );
              })}
            </div>
            <span className="text-[11px] font-medium text-[#242F41]/70 tabular-nums whitespace-nowrap ml-auto">
              {results.length} {results.length === 1 ? 'result' : 'results'}
            </span>
          </div>

          {/* Results List */}
          <div
            id={`${listboxId}-list`}
            role="listbox"
            aria-label="Matching site records"
            className="max-h-[48vh] overflow-y-auto divide-y divide-[#E2E8F0] bg-white"
          >
            {results.length === 0 ? (
              <div className="p-6 text-center">
                <p className="font-serif text-base font-semibold text-[#242F41]">
                  No matching records found
                </p>
                <p className="mt-1 text-xs text-[#242F41]/75">
                  Try keywords such as Moodle, Google Classroom, Governance, Halal, or Charitable Funds.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setActiveGroup('All');
                    inputRef.current?.focus();
                  }}
                  className="mt-3 inline-flex items-center border border-[#242F41]/30 hover:border-[#242F41] px-3 py-1.5 rounded-[4px] text-xs font-medium text-[#242F41]"
                >
                  Reset search filters
                </button>
              </div>
            ) : (
              results.map((item, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <div
                    key={item.id}
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                  >
                    <Link
                      id={`${idPrefix}-search-opt-${item.id}`}
                      role="option"
                      aria-selected={isSelected}
                      to={item.path}
                      onClick={() => {
                        setIsOpen(false);
                        setActiveIndex(-1);
                      }}
                      className={`block px-4 py-3 transition-colors ${
                        isSelected ? 'bg-[#F8FAFC]' : 'hover:bg-[#F8FAFC]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8A6D1D]">
                            {item.categoryLabel}
                          </span>
                          <p className="mt-0.5 font-serif text-[15.5px] font-semibold text-[#242F41] leading-snug">
                            {item.title}
                          </p>
                          <p className="mt-0.5 text-xs text-[#242F41]/80 line-clamp-2">
                            {item.subtitle}
                          </p>
                        </div>
                        <ArrowRight
                          className="h-4 w-4 text-[#1E3A5F] shrink-0 mt-1"
                          aria-hidden="true"
                        />
                      </div>
                    </Link>
                  </div>
                );
              })
            )}
          </div>

          {/* Popover Utility Footer with 1-Click Owner Editor */}
          <div className="px-4 py-2.5 border-t border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between gap-3 text-xs">
            <span className="text-[#242F41]/70">Site Administration</span>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                openStudio('programmes');
              }}
              className="inline-flex items-center gap-1.5 font-semibold text-[#1E3A5F] hover:text-[#242F41] underline underline-offset-4"
            >
              <Edit3 className="h-3.5 w-3.5 text-[#8A6D1D]" aria-hidden="true" />
              <span>Admin Portal</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
