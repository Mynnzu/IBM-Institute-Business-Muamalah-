import { ArrowRight, Loader2, LogOut, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface AdminPortalLoginViewProps {
  authReady: boolean;
  adminChecked: boolean;
  userEmail: string | null;
  authBusy: boolean;
  authError: string | null;
  siteLocation: string;
  onSignIn: () => void;
  onSignOut: () => void;
  onClearError: () => void;
  onClose: () => void;
}

const GOVERNANCE_SCOPE = [
  { index: '01', label: 'Programmes & Training Catalogue' },
  { index: '02', label: 'Events, Briefings & Newsletter' },
  { index: '03', label: 'Institutional Enquiries & Identity' },
] as const;

function GoogleMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4 shrink-0"
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

export function AdminPortalLoginView({
  authReady,
  adminChecked,
  userEmail,
  authBusy,
  authError,
  siteLocation,
  onSignIn,
  onSignOut,
  onClearError,
  onClose,
}: AdminPortalLoginViewProps) {
  const isVerifying = !authReady || !adminChecked;
  const isUnauthorized = Boolean(userEmail);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-studio-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#091321]/75 backdrop-blur-[2px] p-4 sm:p-6"
    >
      <div className="relative w-full max-w-[880px] max-h-[92vh] overflow-y-auto bg-white border border-[#DCE1E7] rounded-[3px] shadow-[0_28px_72px_rgba(8,18,32,0.42)] grid grid-cols-1 lg:grid-cols-12">
        {/* Left Institutional Monograph Panel */}
        <aside className="relative lg:col-span-5 bg-[#0F1D30] text-white p-6 sm:p-8 lg:p-10 flex flex-col justify-between overflow-hidden">
          {/* Whisper-subtle geometric watermark echoing InQ eight-point star */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full text-[#DEC084] opacity-[0.06]"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <pattern
                id="inq-admin-star-grid"
                width="104"
                height="104"
                patternUnits="userSpaceOnUse"
              >
                <rect
                  x="22"
                  y="22"
                  width="60"
                  height="60"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.9"
                />
                <rect
                  x="22"
                  y="22"
                  width="60"
                  height="60"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.9"
                  transform="rotate(45 52 52)"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#inq-admin-star-grid)" />
          </svg>

          <div className="relative z-10">
            {/* Institutional Lockup */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <BrandLogo className="h-10 w-10 shrink-0" />
                <div>
                  <p className="font-serif text-[19px] font-semibold leading-none tracking-[-0.01em] text-white">
                    InQ
                  </p>
                  <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#DEC084]">
                    Secretariat Portal
                  </p>
                </div>
              </div>

              {/* Mobile close button aligned cleanly in dark top header */}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Admin Portal"
                className="lg:hidden inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-[3px] border border-white/20 text-white/85 hover:bg-white/10 hover:text-white transition-colors"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-6 lg:mt-10">
              <div className="h-px w-10 bg-[#DEC084]/65" aria-hidden="true" />
              <h3 className="mt-4 font-serif text-[22px] lg:text-[26px] font-semibold leading-[1.22] tracking-[-0.01em] text-white">
                Institutional Publishing &amp; Governance Desk
              </h3>
              <p className="mt-3 text-[13.5px] leading-[1.65] text-white/72">
                Centralised workspace for updating academic programmes, knowledge publications, and
                reviewing incoming enquiries.
              </p>
            </div>

            {/* Clean architectural scope index (desktop monograph detail) */}
            <ol className="hidden lg:block mt-9 border-t border-white/12 divide-y divide-white/12">
              {GOVERNANCE_SCOPE.map((item) => (
                <li
                  key={item.index}
                  className="flex items-baseline gap-3.5 py-3 text-[13px]"
                >
                  <span className="font-mono text-[11px] text-[#DEC084]/85 tracking-wider">
                    {item.index}
                  </span>
                  <span className="text-white/85">{item.label}</span>
                </li>
              ))}
            </ol>
          </div>

          <p className="hidden lg:block relative z-10 mt-8 pt-4 border-t border-white/12 text-[11.5px] text-white/55 tracking-[0.02em]">
            {siteLocation} · Role-verified access
          </p>
        </aside>

        {/* Right Sign-In Workspace */}
        <section className="lg:col-span-7 bg-white p-6 sm:p-9 lg:p-11 flex flex-col justify-between">
          {/* Top Utility Row */}
          <div className="flex items-center justify-between gap-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8A6D1D]">
              Authorised Administrator Access
            </p>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Admin Portal"
              className="hidden lg:inline-flex items-center justify-center min-h-[40px] min-w-[40px] -mr-2 rounded-[3px] text-[#64748B] hover:text-[#0F1D30] hover:bg-[#F1F5F9] transition-colors"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Core Authentication Body */}
          <div className="my-7 sm:my-9">
            {isVerifying ? (
              <div className="py-6 space-y-4">
                <div className="inline-flex items-center gap-2.5 text-[#8A6D1D]">
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                  <span className="text-xs font-semibold uppercase tracking-[0.12em]">
                    Checking Session
                  </span>
                </div>
                <h2
                  id="owner-studio-title"
                  className="font-serif text-[28px] sm:text-[32px] font-semibold leading-[1.15] tracking-[-0.015em] text-[#0F1D30]"
                >
                  Verifying administrator session
                </h2>
                <p className="text-[15px] leading-[1.6] text-[#475569] max-w-[42ch]">
                  Confirming your Google sign-in credentials against the InQ administrator
                  directory.
                </p>
              </div>
            ) : !isUnauthorized ? (
              <div>
                <h2
                  id="owner-studio-title"
                  className="font-serif text-[28px] sm:text-[32px] font-semibold leading-[1.15] tracking-[-0.015em] text-[#0F1D30]"
                >
                  Sign in to InQ Admin Portal
                </h2>
                <p className="mt-3 text-[15px] leading-[1.65] text-[#475569] max-w-[45ch]">
                  Use your authorised Google administrator account to publish content updates,
                  manage site identity, and respond to institutional enquiries.
                </p>

                {authError && (
                  <div
                    role="alert"
                    className="mt-5 border border-[#991B1B]/30 bg-[#FEF2F2] text-[#991B1B] rounded-[3px] px-4 py-3 text-[13.5px] flex items-start justify-between gap-3"
                  >
                    <span className="leading-relaxed">{authError}</span>
                    <button
                      type="button"
                      onClick={onClearError}
                      aria-label="Dismiss sign-in error"
                      className="shrink-0 p-1 text-[#991B1B]/70 hover:text-[#991B1B] transition-colors"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                )}

                <div className="mt-7 space-y-3">
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={onSignIn}
                    className="group w-full min-h-[52px] px-4 sm:px-5 py-3 rounded-[3px] bg-[#0F1D30] hover:bg-[#192C46] active:bg-[#0B1726] disabled:opacity-60 text-white text-[14.5px] font-medium flex items-center justify-between gap-3 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6D1D]"
                  >
                    <span className="flex items-center gap-3.5">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] bg-white shrink-0">
                        <GoogleMark />
                      </span>
                      <span>
                        {authBusy ? 'Opening Google Sign-In...' : 'Continue with Google'}
                      </span>
                    </span>
                    {authBusy ? (
                      <Loader2
                        className="h-4 w-4 animate-spin text-[#DEC084] shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <ArrowRight
                        className="h-4 w-4 text-[#DEC084] shrink-0 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    )}
                  </button>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={onClose}
                      className="inline-flex items-center min-h-[40px] text-[13.5px] font-medium text-[#475569] hover:text-[#0F1D30] underline underline-offset-4 decoration-[#CBD5E1] hover:decoration-[#0F1D30] transition-colors"
                    >
                      Return to public website
                    </button>
                    <span className="hidden sm:inline text-[12px] text-[#94A3B8]">
                      Google SSO · Role-verified
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <h2
                  id="owner-studio-title"
                  className="font-serif text-[26px] sm:text-[30px] font-semibold leading-[1.18] tracking-[-0.015em] text-[#0F1D30]"
                >
                  Administrator Permission Required
                </h2>
                <p className="mt-3 text-[15px] leading-[1.65] text-[#475569] max-w-[45ch]">
                  This account is signed in, but is not currently listed as an authorised InQ
                  website administrator. Sign out to switch to an approved secretariat account.
                </p>

                <div className="mt-5 border border-[#DCE1E7] bg-[#F8FAFC] rounded-[3px] px-4 py-3.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#64748B]">
                      Signed-in account
                    </p>
                    <p className="mt-0.5 text-[14px] font-medium text-[#0F1D30] break-all">
                      {userEmail}
                    </p>
                  </div>
                  <span className="text-[12px] font-semibold text-[#991B1B]">
                    Not in admin directory
                  </span>
                </div>

                {authError && (
                  <div
                    role="alert"
                    className="mt-4 border border-[#991B1B]/30 bg-[#FEF2F2] text-[#991B1B] rounded-[3px] px-4 py-3 text-[13.5px] flex items-start justify-between gap-3"
                  >
                    <span className="leading-relaxed">{authError}</span>
                    <button
                      type="button"
                      onClick={onClearError}
                      aria-label="Dismiss sign-in error"
                      className="shrink-0 p-1 text-[#991B1B]/70 hover:text-[#991B1B] transition-colors"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                )}

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={onSignOut}
                    className="inline-flex items-center justify-center gap-2 bg-[#0F1D30] hover:bg-[#192C46] disabled:opacity-60 text-white text-[14px] font-medium px-5 py-2.5 min-h-[46px] rounded-[3px] transition-colors"
                  >
                    <LogOut className="h-4 w-4 text-[#DEC084]" aria-hidden="true" />
                    <span>{authBusy ? 'Signing out...' : 'Sign out and switch account'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="border border-[#DCE1E7] bg-white hover:border-[#0F1D30] text-[#242F41] text-[14px] font-medium px-4 py-2.5 min-h-[46px] rounded-[3px] transition-colors"
                  >
                    Return to website
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Quiet Governance Footer */}
          <div className="border-t border-[#E6EAF0] pt-4 flex items-center justify-between gap-4 text-[12px] text-[#64748B]">
            <p className="leading-snug">
              Restricted to verified InQ administrators · Pop-ups required for Google sign-in.
            </p>
            <span className="hidden sm:inline shrink-0 font-mono text-[11px] text-[#94A3B8]">
              ESC to close
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}
