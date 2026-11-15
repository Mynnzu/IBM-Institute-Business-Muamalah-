import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { searchSiteContent, type SearchCategory } from '../lib/filters';
import { Link, useRouter } from '../lib/router';
import { SampleTag } from './SampleTag';

const SEARCH_GROUPS: SearchCategory[] = [
  'All',
  'Institute & Tools',
  'Advisory',
  'Learning & Reading',
  'Research & Events',
  'Glossary',
];

interface HeaderSearchBarProps {
  idPrefix: string;
  className?: string;
}

export function HeaderSearchBar({ idPrefix, className = '' }: HeaderSearchBarProps) {
  const { navigate, pathname, search } = useRouter();
  const [query, setQuery] = useState('');
  const [activeGroup, setActiveGroup] = useState<SearchCategory>('All');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);
  const listboxId = useId();
  const inputId = `${idPrefix}-site-search`;

  const results = useMemo(() => searchSiteContent(query, activeGroup), [query, activeGroup]);

  useEffect(() => {
    setIsOpen(false);
    setActiveIndex(-1);
  }, [pathname, search]);

  useEffect(() => {
    setActiveIndex(-1);
  }, [query, activeGroup]);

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
        inputRef.current?.focus();
        inputRef.current?.select();
        setIsOpen(true);
      }
    };
    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, []);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!isOpen) {
      setIsOpen(true);
      return;
    }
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
      if (!isOpen) {
        setIsOpen(true);
      }
      if (results.length > 0) {
        setActiveIndex((prev) => (prev + 1 < results.length ? prev + 1 : 0));
      }
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
      }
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

  const handleClear = () => {
    setQuery('');
    setActiveIndex(-1);
    setIsOpen(true);
    inputRef.current?.focus();
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <form
        role="search"
        aria-label="Search Institute of Business Mu'amalah"
        onSubmit={handleSubmit}
        className="flex items-center h-[40px] lg:h-[38px] w-full bg-white border border-[#242F41]/30 focus-within:border-[#3F6B80] focus-within:ring-2 focus-within:ring-[#3F6B80]/20 rounded-[4px] overflow-hidden"
      >
        <Search className="h-4 w-4 text-[#3F6B80] ml-3 shrink-0" aria-hidden="true" />
        <label htmlFor={inputId} className="sr-only">
          Search programmes, advisory services, reading lists, publications, and glossary terms
        </label>
        <input
          ref={inputRef}
          id={inputId}
          type="search"
          role="combobox"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-activedescendant={
            isOpen && activeIndex >= 0 && results[activeIndex]
              ? `${idPrefix}-search-opt-${results[activeIndex].id}`
              : undefined
          }
          autoComplete="off"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onKeyDown={handleInputKeyDown}
          placeholder="Search programmes, advisory..."
          className="min-w-0 flex-1 bg-transparent px-2.5 py-2 text-[14px] text-[#242F41] placeholder:text-[#242F41]/55 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {query.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search query"
            className="inline-flex items-center justify-center h-7 w-7 mr-1 rounded-[4px] text-[#242F41]/60 hover:text-[#242F41] hover:bg-[#F5F6F7] transition-colors duration-150 shrink-0"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
        <button
          type="submit"
          className="h-full px-3.5 bg-[#BE9A87] hover:bg-[#B18A75] text-[#242F41] text-[13px] font-semibold border-l border-[#242F41]/15 transition-colors duration-150 shrink-0 whitespace-nowrap"
        >
          Search
        </button>
      </form>

      {isOpen && (
        <div
          id={listboxId}
          aria-label="Site search results"
          className="absolute left-0 right-0 lg:right-auto lg:w-[min(92vw,580px)] xl:left-auto xl:right-0 top-full mt-1.5 z-50 bg-white text-[#242F41] border border-[#242F41]/25 rounded-[4px] shadow-lg overflow-hidden"
        >
          {/* Category tabs & match count */}
          <div className="px-3.5 py-2.5 border-b border-[#E2E6E8] bg-[#F5F6F7] flex flex-wrap items-center justify-between gap-2">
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
                    className={`px-2 py-1 text-[11px] font-medium rounded-[4px] border transition-colors duration-150 whitespace-nowrap ${
                      active
                        ? 'bg-[#242F41] text-white border-[#242F41]'
                        : 'bg-white text-[#242F41] border-[#E2E6E8] hover:border-[#8E7FBA]'
                    }`}
                  >
                    {group}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-2 ml-auto">
              <span className="text-[11px] font-medium text-[#242F41]/75 tabular-nums whitespace-nowrap">
                {results.length} {results.length === 1 ? 'result' : 'results'}
              </span>
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  setActiveIndex(-1);
                }}
                aria-label="Close search results"
                className="inline-flex items-center justify-center h-6 w-6 rounded-[4px] border border-[#E2E6E8] bg-white hover:bg-[#E2E6E8] text-[#242F41] transition-colors duration-150"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Scrollable results list */}
          <div
            role="listbox"
            aria-label="Matching site records"
            className="max-h-[56vh] overflow-y-auto divide-y divide-[#E2E6E8] bg-white"
          >
            {results.length === 0 ? (
              <div className="p-6 text-center">
                <p className="font-serif text-base font-semibold text-[#242F41]">
                  No matching records found
                </p>
                <p className="mt-1 text-xs text-[#242F41]/75">
                  Try keywords such as Mu&apos;amalah, Halal governance, ERM, Certificate, or
                  Gharar.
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
                      className={`block px-4 py-3 transition-colors duration-150 ${
                        isSelected ? 'bg-[#F5F6F7]' : 'hover:bg-[#F5F6F7]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5D4F8A]">
                              {item.categoryLabel}
                            </span>
                            {item.isSample && <SampleTag />}
                          </div>
                          <p className="mt-0.5 font-serif text-[16px] font-semibold text-[#242F41] leading-snug">
                            {item.title}
                          </p>
                          <p className="mt-0.5 text-xs text-[#242F41]/80 line-clamp-2">
                            {item.subtitle}
                          </p>
                        </div>
                        <ArrowRight
                          className="h-4 w-4 text-[#3F6B80] shrink-0 mt-1"
                          aria-hidden="true"
                        />
                      </div>
                    </Link>
                  </div>
                );
              })
            )}
          </div>

          <div className="px-3.5 py-2 border-t border-[#E2E6E8] bg-[#F5F6F7] flex items-center justify-between text-[11px] text-[#242F41]/70">
            <span>Use arrow keys and Enter to open a record</span>
            <span className="hidden sm:inline">Shortcut: Ctrl/Cmd + K</span>
          </div>
        </div>
      )}
    </div>
  );
}
