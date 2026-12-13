import React, { useEffect, useState } from 'react';
import { Edit3, ExternalLink, GraduationCap, Menu, X } from 'lucide-react';
import { SITE_META, type SocialLinkItem } from '../data/instituteData';
import { useContentStore } from '../lib/contentStore';
import { useEnquiryDrawer } from '../lib/enquiryDrawer';
import { Link, useRouter } from '../lib/router';
import {
  evaluateSection12Readiness,
  formatFooterAttribution,
  formatFooterLegalLine,
} from '../lib/siteIdentityUtils';
import { BrandLogo } from './BrandLogo';
import { Breadcrumbs } from './Breadcrumbs';
import { HeaderSearchBar } from './HeaderSearchBar';
import { OwnerStudioModal } from './OwnerStudioModal';
import { QuickEnquiryDrawer } from './QuickEnquiryDrawer';
import { ScrollProgressBar } from './ScrollProgressBar';
import { SocialIcon } from './SocialIcon';

export function Layout({ children }: { children: React.ReactNode }) {
  const { route, pathname, search } = useRouter();
  const { siteIdentity, openStudio, selectedAudience } = useContentStore();
  const { openEnquiry } = useEnquiryDrawer();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const defaultOwnerTab = evaluateSection12Readiness(siteIdentity).allConfirmed
    ? 'enquiries'
    : 'identity';

  const dynamicSocialLinks: SocialLinkItem[] = [
    ...(siteIdentity.linkedinUrl
      ? [
          {
            id: 'linkedin' as const,
            label: 'LinkedIn',
            href: siteIdentity.linkedinUrl,
            note: 'InQ Professional LinkedIn Profile',
          },
        ]
      : []),
    ...(siteIdentity.youtubeUrl
      ? [
          {
            id: 'youtube' as const,
            label: 'YouTube',
            href: siteIdentity.youtubeUrl,
            note: 'InQ Webinar & Seminar Channel',
          },
        ]
      : []),
    ...(siteIdentity.whatsappUrl
      ? [
          {
            id: 'whatsapp' as const,
            label: 'WhatsApp',
            href: siteIdentity.whatsappUrl,
            note: 'Direct WhatsApp Advisory Desk',
          },
        ]
      : []),
  ];

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname, search]);

  useEffect(() => {
    const onGlobalKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, [mobileMenuOpen]);

  return (
    <div className="relative min-h-screen flex flex-col bg-white text-[#242F41]">
      <ScrollProgressBar />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:bg-[#242F41] focus:px-3 focus:py-2 focus:text-sm focus:text-white rounded-[4px]"
      >
        Skip to main content
      </a>

      {/* Streamlined Single-Row Main Header (3-Zone Top Bar Contract) */}
      <header className="sticky top-0 z-30 border-b border-[#CBD5E1] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-3 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <Link
            to="/"
            className="group inline-flex items-center gap-2.5 font-serif text-lg font-semibold tracking-tight text-[#242F41] hover:text-[#1E3A5F] transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <BrandLogo className="h-9 w-9 shrink-0 transition-transform duration-150 group-hover:scale-[1.03]" />
            <span>{siteIdentity.parentMark}</span>
          </Link>

          {/* Zone 2: 5 Concise Single-Line RFP Navigation Links */}
          <nav
            aria-label="Main navigation"
            className="hidden lg:flex items-center gap-5 xl:gap-7 min-w-0"
          >
            {SITE_META.navigation.map((item) => {
              const isActive = route.activeNavPath === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  aria-current={isActive ? 'page' : undefined}
                  className={`text-[14.5px] py-1.5 border-b-2 transition-colors duration-150 whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-[#8A6D1D] font-semibold text-[#242F41]'
                      : 'border-transparent text-[#242F41]/80 hover:text-[#242F41] hover:border-[#8A6D1D]/60'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Compact Search Popover + Primary Action */}
          <div className="flex items-center gap-2.5 shrink-0">
            <HeaderSearchBar idPrefix="header" />
            <button
              type="button"
              onClick={() =>
                openEnquiry({
                  serviceInterest:
                    selectedAudience?.defaultServiceInterest ?? 'Training Programme',
                  audience: selectedAudience?.label ?? '',
                })
              }
              className="hidden sm:inline-flex items-center bg-[#8A6D1D] hover:bg-[#725916] text-white text-[13.5px] font-semibold px-4 py-2 min-h-[40px] rounded-[4px] transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              Discuss a Programme
            </button>
            <button
              type="button"
              className="lg:hidden inline-flex items-center justify-center min-h-[40px] min-w-[40px] px-2 border border-[#CBD5E1] rounded-[4px] text-[#242F41] hover:bg-[#F8FAFC] transition-colors duration-150"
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
        </div>

        {/* Mobile Collapsed Navigation */}
        {mobileMenuOpen && (
          <nav
            id="mobile-nav"
            aria-label="Mobile navigation"
            className="lg:hidden border-t border-[#E2E8F0] bg-white px-5 sm:px-8 py-4 space-y-4"
          >
            <ul className="divide-y divide-[#E2E8F0]">
              {SITE_META.navigation.map((item) => {
                const isActive = route.activeNavPath === item.path;
                return (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      aria-current={isActive ? 'page' : undefined}
                      className={`block py-3 text-base transition-colors duration-150 ${
                        isActive
                          ? 'font-semibold text-[#242F41] underline decoration-[#8A6D1D] decoration-2 underline-offset-4'
                          : 'text-[#242F41]/85 hover:text-[#242F41]'
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openEnquiry({
                    serviceInterest:
                      selectedAudience?.defaultServiceInterest ?? 'Training Programme',
                    audience: selectedAudience?.label ?? '',
                  });
                }}
                className="flex-1 inline-flex items-center justify-center bg-[#8A6D1D] hover:bg-[#725916] text-white text-sm font-semibold px-4 py-2.5 min-h-[44px] rounded-[4px]"
              >
                Discuss a Programme
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openStudio(defaultOwnerTab);
                }}
                className="inline-flex items-center gap-1.5 border border-[#CBD5E1] bg-[#F8FAFC] text-[#242F41] text-sm font-medium px-3.5 py-2.5 min-h-[44px] rounded-[4px]"
              >
                <Edit3 className="h-4 w-4 text-[#8A6D1D]" aria-hidden="true" />
                <span>Admin Portal</span>
              </button>
            </div>
          </nav>
        )}
      </header>

      <main id="main-content" className="relative z-10 flex-1">
        <Breadcrumbs />
        {children}
      </main>

      <OwnerStudioModal />
      <QuickEnquiryDrawer />

      <footer className="relative z-10 border-t border-[#CBD5E1] bg-[#F8FAFC] text-[#242F41]">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-12 border-b border-[#CBD5E1]">
            <div className="lg:col-span-5">
              <p className="font-serif text-xl font-semibold text-[#242F41]">
                {siteIdentity.fullName}
              </p>
              <p className="mt-3 text-[15px] text-[#242F41]/80 max-w-md leading-relaxed">
                {siteIdentity.separationStatement}
              </p>
              {formatFooterAttribution(siteIdentity) && (
                <p className="mt-3 text-xs font-medium text-[#242F41]/70">
                  {formatFooterAttribution(siteIdentity)}
                </p>
              )}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {dynamicSocialLinks.map((social) => (
                  <a
                    key={`badge-${social.id}`}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    title={social.label}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-[4px] border border-[#CBD5E1] bg-white text-[#0B2545] hover:border-[#8A6D1D] hover:text-[#8A6D1D] transition-colors"
                  >
                    <SocialIcon platform={social.id} className="h-4 w-4" />
                  </a>
                ))}
                <button
                  type="button"
                  onClick={() => openStudio(defaultOwnerTab)}
                  className="inline-flex items-center gap-1.5 px-3 h-9 rounded-[4px] border border-[#CBD5E1] bg-white hover:border-[#8A6D1D] text-xs font-semibold text-[#242F41] transition-colors"
                >
                  <Edit3 className="h-3.5 w-3.5 text-[#8A6D1D]" aria-hidden="true" />
                  <span>Admin Portal</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8A6D1D] mb-4">
                Pages
              </p>
              <ul className="space-y-2.5 text-[15px]">
                {SITE_META.navigation.map((item) => (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      className="text-[#242F41] hover:text-[#1E3A5F] underline decoration-transparent hover:decoration-[#8A6D1D] underline-offset-4 transition-colors duration-150"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    to="/knowledge-hub#newsletter"
                    className="text-[#242F41] hover:text-[#1E3A5F] underline decoration-transparent hover:decoration-[#8A6D1D] underline-offset-4 transition-colors duration-150"
                  >
                    Interactive Newsletter
                  </Link>
                </li>
                <li>
                  <Link
                    to="/#faq"
                    className="text-[#242F41] hover:text-[#1E3A5F] underline decoration-transparent hover:decoration-[#8A6D1D] underline-offset-4 transition-colors duration-150"
                  >
                    Frequently Asked Questions
                  </Link>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8A6D1D] mb-4">
                Connect
              </p>
              <ul className="space-y-3 text-[15px]">
                {dynamicSocialLinks.map((social) => (
                  <li key={social.id}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center gap-2.5 text-[#0B2545] hover:text-[#8A6D1D] transition-colors duration-150"
                    >
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-[4px] border border-[#CBD5E1] bg-white text-[#0B2545] group-hover:border-[#8A6D1D] group-hover:text-[#8A6D1D] transition-colors shrink-0">
                        <SocialIcon platform={social.id} className="h-3.5 w-3.5" />
                      </span>
                      <span className="underline decoration-transparent group-hover:decoration-[#8A6D1D] underline-offset-4">
                        {social.label}
                      </span>
                      <ExternalLink className="h-3 w-3 shrink-0 opacity-60" aria-hidden="true" />
                    </a>
                  </li>
                ))}
                <li>
                  <Link
                    to="/training#learning-portals"
                    className="group inline-flex items-center gap-2.5 text-[#0B2545] hover:text-[#8A6D1D] transition-colors duration-150"
                  >
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-[4px] border border-[#CBD5E1] bg-white text-[#0B2545] group-hover:border-[#8A6D1D] group-hover:text-[#8A6D1D] transition-colors shrink-0">
                      <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span className="underline decoration-transparent group-hover:decoration-[#8A6D1D] underline-offset-4">
                      Moodle &amp; Classroom
                    </span>
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[15px]">
            <p className="font-serif italic text-[#242F41]">{siteIdentity.tagline}</p>
            <p className="text-xs text-[#242F41]/75">{formatFooterLegalLine(siteIdentity)}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
