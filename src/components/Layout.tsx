import React, { useEffect, useState } from 'react';
import { ChevronDown, ExternalLink, Menu, X } from 'lucide-react';
import { SITE_META, UPPER_MENU_GROUPS } from '../data/instituteData';
import { Link, useRouter } from '../lib/router';
import { BrandLogo } from './BrandLogo';
import { Breadcrumbs } from './Breadcrumbs';
import { HeaderSearchBar } from './HeaderSearchBar';
import { SocialIcon } from './SocialIcon';

export function Layout({ children }: { children: React.ReactNode }) {
  const { route, pathname, search } = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);

  useEffect(() => {
    setMobileMenuOpen(false);
    setOpenDropdownId(null);
  }, [pathname, search]);

  useEffect(() => {
    const onGlobalKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && (mobileMenuOpen || openDropdownId)) {
        setMobileMenuOpen(false);
        setOpenDropdownId(null);
      }
    };
    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, [mobileMenuOpen, openDropdownId]);

  return (
    <div className="relative min-h-screen flex flex-col bg-white text-[#242F41]">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center overflow-hidden select-none"
      >
        <img
          src="/assets/aistudio/image_1266a270.png"
          alt=""
          className="w-[300px] sm:w-[380px] lg:w-[440px] max-w-[78vw] h-auto object-contain opacity-[0.065] mix-blend-multiply"
        />
      </div>

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:bg-[#242F41] focus:px-3 focus:py-2 focus:text-sm focus:text-white rounded-[4px]"
      >
        Skip to main content
      </a>

      <header className="relative z-30 border-b border-[#E2E6E8] bg-white">
        {/* Utility bar */}
        <div className="border-b border-[#E2E6E8] bg-[#F5F6F7]">
          <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-2 flex items-center justify-between gap-2 sm:gap-4 text-xs text-[#242F41]/85">
            <span className="truncate">{SITE_META.shortLocation}</span>
            <div className="flex items-center gap-2 sm:gap-4 shrink-0">
              {SITE_META.socialLinks.map((social) => (
                <a
                  key={social.id}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${social.label} (${social.placeholderNote})`}
                  title={social.placeholderNote}
                  className="inline-flex items-center gap-1.5 min-h-[28px] min-w-[24px] md:min-w-0 justify-center text-[#3F6B80] hover:text-[#242F41] underline decoration-transparent hover:decoration-current underline-offset-4 rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F6B80] transition-colors duration-150 whitespace-nowrap"
                >
                  <SocialIcon platform={social.id} className="h-4 w-4 shrink-0" />
                  <span className="hidden md:inline">{social.label}</span>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Main navigation bar */}
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-3.5 sm:py-4 flex items-center justify-between gap-3 sm:gap-6">
          <Link
            to="/"
            className="group inline-flex items-center gap-2.5 sm:gap-3 font-serif text-[16px] sm:text-xl font-semibold tracking-tight text-[#242F41] hover:text-[#3F6B80] transition-colors duration-150 whitespace-nowrap shrink-0 rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3F6B80]"
          >
            <BrandLogo className="h-8 w-8 sm:h-10 sm:w-10 shrink-0 transition-transform duration-150 group-hover:scale-[1.03]" />
            <span>{SITE_META.wordmark}</span>
          </Link>

          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-5">
            {SITE_META.navigation.map((item) => {
              const isActive = route.activeNavPath === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  aria-current={isActive ? 'page' : undefined}
                  className={`text-[15px] py-1 border-b-2 transition-colors duration-150 whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-[#BE9A87] font-semibold text-[#242F41]'
                      : 'border-transparent text-[#242F41]/85 hover:text-[#242F41] hover:border-[#8E7FBA]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <button
            type="button"
            className="lg:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-2.5 border border-[#E2E6E8] rounded-[4px] text-[#242F41] hover:bg-[#F5F6F7] transition-colors duration-150"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Upper quick-access bar with hover dropdown menus and desktop site search bar */}
        <div className="hidden lg:block bg-[#242F41] text-white border-t border-[#242F41]">
          <div className="mx-auto max-w-[1200px] px-5 sm:px-8 flex flex-wrap xl:flex-nowrap items-center justify-between gap-x-4">
            <nav
              aria-label="Quick programme and division menu"
              className="flex items-center justify-start divide-x divide-white/15"
            >
              {UPPER_MENU_GROUPS.map((group) => {
                const isOpen = openDropdownId === group.id;
                return (
                  <div
                    key={group.id}
                    className="relative"
                    onMouseEnter={() => setOpenDropdownId(group.id)}
                    onMouseLeave={() =>
                      setOpenDropdownId((prev) => (prev === group.id ? null : prev))
                    }
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`upper-dropdown-${group.id}`}
                      onClick={() =>
                        setOpenDropdownId((prev) => (prev === group.id ? null : group.id))
                      }
                      className={`inline-flex items-center gap-1.5 px-3.5 py-3 text-[14px] font-medium transition-colors duration-150 whitespace-nowrap ${
                        isOpen
                          ? 'bg-[#1B2432] text-[#BE9A87]'
                          : 'text-white/95 hover:bg-[#1B2432] hover:text-[#BE9A87]'
                      }`}
                    >
                      <span>{group.label}</span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform duration-150 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    {isOpen && (
                      <div
                        id={`upper-dropdown-${group.id}`}
                        className="absolute left-0 top-full z-40 min-w-[300px] bg-white text-[#242F41] border border-[#E2E6E8] rounded-b-[4px] shadow-md py-1.5"
                      >
                        <ul className="divide-y divide-[#E2E6E8]/70">
                          {group.items.map((subItem) => (
                            <li key={subItem.path + subItem.label}>
                              <Link
                                to={subItem.path}
                                onClick={() => setOpenDropdownId(null)}
                                className="block px-4 py-2.5 text-[14px] text-[#242F41] hover:bg-[#F5F6F7] hover:text-[#3F6B80] transition-colors duration-150"
                              >
                                {subItem.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>

            <HeaderSearchBar
              idPrefix="desktop"
              className="w-full max-w-[440px] xl:w-[350px] xl:max-w-none shrink-0 pb-2.5 xl:py-1.5"
            />
          </div>
        </div>

        {/* Dedicated full-width mobile / tablet site search bar */}
        <div className="lg:hidden border-t border-[#E2E6E8] bg-[#F5F6F7] px-5 sm:px-8 py-2.5">
          <HeaderSearchBar idPrefix="mobile" className="w-full" />
        </div>

        {/* Mobile / tablet collapsed menu */}
        {mobileMenuOpen && (
          <nav
            id="mobile-nav"
            aria-label="Mobile navigation"
            className="lg:hidden border-t border-[#E2E6E8] bg-white px-5 sm:px-8 py-4"
          >
            <ul className="divide-y divide-[#E2E6E8]">
              {SITE_META.navigation.map((item) => {
                const isActive = route.activeNavPath === item.path;
                return (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      aria-current={isActive ? 'page' : undefined}
                      className={`block py-3 text-base transition-colors duration-150 ${
                        isActive
                          ? 'font-semibold text-[#242F41] underline decoration-[#BE9A87] decoration-2 underline-offset-4'
                          : 'text-[#242F41]/85 hover:text-[#242F41]'
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}
      </header>

      <main id="main-content" className="relative z-10 flex-1">
        <Breadcrumbs />
        {children}
      </main>

      <footer className="relative z-10 border-t border-[#242F41]/15 bg-[#E2E6E8] text-[#242F41]">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-10 border-b border-[#242F41]/15">
            <div className="lg:col-span-5">
              <p className="font-serif text-xl font-semibold text-[#242F41]">
                {SITE_META.wordmark}
              </p>
              <p className="mt-3 text-[16px] text-[#242F41]/85 max-w-md leading-relaxed">
                Research, training and advisory integrating quality standards with Mu&apos;amalah
                commercial principles through Intuitive Quotient (IQ).
              </p>
            </div>

            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#242F41]/75 mb-3">
                Navigation
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-[15px]">
                {SITE_META.navigation.map((item) => (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      className="text-[#242F41] hover:text-[#3F6B80] underline decoration-transparent hover:decoration-current underline-offset-4 transition-colors duration-150"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#242F41]/75 mb-3">
                Channels
              </p>
              <ul className="space-y-2.5 text-[15px]">
                {SITE_META.socialLinks.map((social) => (
                  <li key={social.id}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${social.label} (${social.placeholderNote})`}
                      title={social.placeholderNote}
                      className="inline-flex items-center gap-2 text-[#3F6B80] hover:text-[#242F41] underline underline-offset-4 rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F6B80] transition-colors duration-150"
                    >
                      <SocialIcon platform={social.id} className="h-4 w-4 shrink-0" />
                      <span>{social.label}</span>
                      <ExternalLink className="h-3 w-3 shrink-0 opacity-75" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[15px]">
            <p className="font-serif italic text-[#242F41]">{SITE_META.footerClosing}</p>
            <p className="text-xs text-[#242F41]/75">{SITE_META.copyright}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
