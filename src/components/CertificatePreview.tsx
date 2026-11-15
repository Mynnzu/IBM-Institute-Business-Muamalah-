import { useState } from 'react';
import { ArrowRight, Award } from 'lucide-react';
import { INSTITUTE_IDENTITY, SITE_META, type ProgrammeItem } from '../data/instituteData';
import { Link } from '../lib/router';
import { SampleTag } from './SampleTag';

interface CertificatePreviewProps {
  programmes: ProgrammeItem[];
  selectedSlug: string;
  onSelectProgramme: (slug: string) => void;
}

export function CertificatePreview({
  programmes,
  selectedSlug,
  onSelectProgramme,
}: CertificatePreviewProps) {
  const [recipientName, setRecipientName] = useState('');
  const [credentialTier, setCredentialTier] = useState<'competency' | 'participation'>(
    'competency'
  );

  const selectedIndex = Math.max(
    0,
    programmes.findIndex((p) => p.slug === selectedSlug)
  );
  const programme = programmes[selectedIndex] ?? programmes[0];
  const specimenCode = `IBM-${credentialTier === 'competency' ? 'COC' : 'COP'}-${String(
    selectedIndex + 1
  ).padStart(2, '0')}`;
  const displayRecipient =
    recipientName.trim() || '[Participant Full Name — Sample Specimen]';

  return (
    <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-14">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#CBD5E1]">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2.5">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5D4F8A]">
              Credential Mockup · Sample Specimen
            </p>
            <SampleTag />
          </div>
          <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#242F41]">
            Certificate of Competency Preview
          </h2>
          <p className="mt-2 text-[16px] text-[#242F41]/80 leading-relaxed">
            Select a learning programme to preview its bespoke Certificate of Competency layout,
            credit hours, assessment basis, and verification ledger.
          </p>
        </div>

        {/* Credential Tier Switcher */}
        <div
          role="group"
          aria-label="Select specimen credential tier"
          className="flex flex-wrap items-center gap-2 shrink-0"
        >
          <button
            type="button"
            aria-pressed={credentialTier === 'competency'}
            onClick={() => setCredentialTier('competency')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-[4px] border transition-colors duration-150 whitespace-nowrap ${
              credentialTier === 'competency'
                ? 'bg-[#242F41] text-white border-[#242F41]'
                : 'bg-white text-[#242F41] border-[#CBD5E1] hover:border-[#8E7FBA]'
            }`}
          >
            <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Certificate of Competency</span>
          </button>
          <button
            type="button"
            aria-pressed={credentialTier === 'participation'}
            onClick={() => setCredentialTier('participation')}
            className={`px-4 py-2.5 text-sm font-medium rounded-[4px] border transition-colors duration-150 whitespace-nowrap ${
              credentialTier === 'participation'
                ? 'bg-[#242F41] text-white border-[#242F41]'
                : 'bg-white text-[#242F41] border-[#E2E6E8] hover:border-[#8E7FBA]'
            }`}
          >
            <span>Certificate of Participation</span>
          </button>
        </div>
      </div>

      {/* Responsive Split: Programme Selector + High-Fidelity Certificate Frame */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Programme Selector & Controls */}
        <div className="lg:col-span-4 space-y-5">
          {/* Mobile / Tablet Compact Select */}
          <div className="lg:hidden">
            <label
              htmlFor="certificate-programme-select"
              className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/75"
            >
              Select Learning Programme
            </label>
            <select
              id="certificate-programme-select"
              value={programme.slug}
              onChange={(event) => onSelectProgramme(event.target.value)}
              className="mt-2 w-full border border-[#242F41]/30 rounded-[4px] px-3.5 py-2.5 text-[15px] text-[#242F41] bg-white"
            >
              {programmes.map((item, index) => (
                <option key={item.slug} value={item.slug}>
                  {String(index + 1).padStart(2, '0')}. {item.title}
                </option>
              ))}
            </select>
          </div>

          {/* Desktop Scrollable Programme List */}
          <div className="hidden lg:block">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#242F41]/75 mb-3">
              Select Learning Programme ({programmes.length})
            </p>
            <div
              role="listbox"
              aria-label="Select learning programme for certificate preview"
              className="border border-[#CBD5E1] rounded-[4px] divide-y divide-[#CBD5E1] max-h-[420px] overflow-y-auto bg-white"
            >
              {programmes.map((item, index) => {
                const isSelected = item.slug === programme.slug;
                return (
                  <button
                    key={item.slug}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => onSelectProgramme(item.slug)}
                    className={`w-full text-left p-3.5 transition-colors duration-150 ${
                      isSelected
                        ? 'bg-[#242F41] text-white'
                        : 'bg-white text-[#242F41] hover:bg-[#F5F6F7]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-wider">
                      <span className={isSelected ? 'text-[#BE9A87] font-semibold' : 'text-[#5D4F8A] font-semibold'}>
                        {String(index + 1).padStart(2, '0')} · {item.category}
                      </span>
                      <span className={`tabular-nums ${isSelected ? 'text-white/75' : 'text-[#242F41]/65'}`}>
                        {item.duration}
                      </span>
                    </div>
                    <p className="mt-1 font-serif text-[15px] font-semibold leading-snug">
                      {item.title}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Specimen Recipient Customiser */}
          <div className="border border-[#CBD5E1] bg-[#F5F6F7] rounded-[4px] p-4 space-y-3">
            <div>
              <label
                htmlFor="certificate-recipient-input"
                className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80"
              >
                Sample Recipient Name (Optional)
              </label>
              <input
                id="certificate-recipient-input"
                type="text"
                value={recipientName}
                onChange={(event) => setRecipientName(event.target.value)}
                placeholder="e.g. Nurul Iman binti Ahmad"
                maxLength={64}
                className="mt-1.5 w-full border border-[#242F41]/25 rounded-[4px] px-3 py-2 text-sm text-[#242F41] bg-white"
              />
            </div>

            <div className="pt-2 border-t border-[#CBD5E1] flex items-center justify-between gap-2">
              <span className="text-xs text-[#242F41]/75">
                Inspect full syllabus &amp; fee details
              </span>
              <Link
                to={`/programmes/${programme.slug}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#3F6B80] hover:text-[#242F41] underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                <span>Open brief</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        {/* High-Fidelity Visual Certificate Mockup */}
        <div
          aria-live="polite"
          className="lg:col-span-8 border border-[#CBD5E1] bg-[#F5F6F7] rounded-[4px] p-3 sm:p-5"
        >
          <div className="bg-white border-2 border-[#242F41] p-2 sm:p-3">
            <div className="relative border border-[#BE9A87] bg-white p-5 sm:p-8 lg:p-10">
              {/* Architectural Corner Registration Rules */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-2.5 left-2.5 w-4 h-4 border-t-2 border-l-2 border-[#242F41]/35"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-2.5 right-2.5 w-4 h-4 border-t-2 border-r-2 border-[#242F41]/35"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-2.5 left-2.5 w-4 h-4 border-b-2 border-l-2 border-[#242F41]/35"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-2.5 right-2.5 w-4 h-4 border-b-2 border-r-2 border-[#242F41]/35"
              />

              {/* Subtle 8-Point Geometric Star Motif Watermark */}
              <svg
                aria-hidden="true"
                viewBox="0 0 120 120"
                className="pointer-events-none absolute right-6 top-6 w-24 h-24 text-[#242F41]/[0.045]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.25"
              >
                <rect x="24" y="24" width="72" height="72" />
                <rect x="24" y="24" width="72" height="72" transform="rotate(45 60 60)" />
                <circle cx="60" cy="60" r="24" />
              </svg>

              {/* Document Top Header Bar */}
              <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-[#E2E6E8]">
                <div>
                  <p className="font-serif text-base sm:text-lg font-semibold text-[#242F41]">
                    {SITE_META.wordmark}
                  </p>
                  <p className="text-xs uppercase tracking-[0.12em] text-[#5D4F8A]">
                    Kuala Lumpur, Malaysia
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-xs font-medium tabular-nums tracking-wider text-[#242F41]/75">
                    Ref: {specimenCode}
                  </span>
                  <SampleTag />
                </div>
              </div>

              {/* Certificate Title & Recipient Citation */}
              <div className="relative pt-6 sm:pt-8 text-center">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#3F6B80]">
                  {credentialTier === 'competency'
                    ? 'Assessed Competency Credential'
                    : 'Structured Coursework Credential'}
                </p>
                <h3 className="mt-2 font-serif text-2xl sm:text-3xl lg:text-[34px] font-semibold text-[#242F41] leading-tight">
                  {credentialTier === 'competency'
                    ? 'Certificate of Competency'
                    : 'Certificate of Participation'}
                </h3>
                <div className="mx-auto my-4 h-[2px] w-16 bg-[#BE9A87]" aria-hidden="true" />

                <p className="text-sm text-[#242F41]/75">This is to certify that</p>
                <p className="mt-2 font-serif text-xl sm:text-2xl italic font-semibold text-[#242F41] break-words">
                  {displayRecipient}
                </p>

                <p className="mt-3 text-[15px] text-[#242F41]/80 max-w-xl mx-auto leading-relaxed">
                  {credentialTier === 'competency'
                    ? 'has fulfilled all required instructional hours and successfully passed the formal applied competency evaluation for the programme:'
                    : 'has satisfactorily completed all scheduled instructional modules, guided readings, and cohort discussions for the programme:'}
                </p>

                <h4 className="mt-3 font-serif text-xl sm:text-2xl font-semibold text-[#242F41] max-w-2xl mx-auto leading-snug">
                  {programme.title}
                </h4>
              </div>

              {/* Responsive Metadata Strip */}
              <dl className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-b border-[#E2E6E8] py-4 bg-[#F5F6F7]/70 px-4">
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#242F41]/65">
                    Pathway Category
                  </dt>
                  <dd className="mt-0.5 text-sm font-semibold text-[#242F41]">
                    {programme.category}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#242F41]/65">
                    Delivery Format
                  </dt>
                  <dd className="mt-0.5 text-sm font-semibold text-[#242F41]">
                    {programme.deliveryMode}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#242F41]/65">
                    Credit Duration
                  </dt>
                  <dd className="mt-0.5 text-sm font-semibold text-[#242F41] tabular-nums">
                    {programme.duration}
                  </dd>
                </div>
              </dl>

              {/* Assessment Basis & Verified Competencies */}
              <div className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-start text-left">
                <div className="md:col-span-7">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5D4F8A]">
                    Demonstrated Competency Scope
                  </p>
                  <ul className="mt-2 space-y-1.5 list-disc pl-4 text-xs sm:text-[13.5px] text-[#242F41]/85 leading-relaxed">
                    {programme.learningOutcomes.slice(0, 2).map((outcome) => (
                      <li key={outcome}>{outcome}</li>
                    ))}
                  </ul>
                </div>
                <div className="md:col-span-5 border border-[#E2E6E8] bg-[#F5F6F7] rounded-[4px] p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#3F6B80]">
                    Verification Standard
                  </p>
                  <p className="mt-1.5 text-xs sm:text-[13px] text-[#242F41]/85 leading-relaxed">
                    {programme.assessment}
                  </p>
                </div>
              </div>

              {/* Signatory & Issue Date Footer */}
              <div className="mt-8 pt-6 border-t border-[#E2E6E8] grid grid-cols-1 sm:grid-cols-3 gap-6 items-end">
                <div>
                  <div className="h-7 border-b border-[#242F41]/30" aria-hidden="true" />
                  <p className="mt-2 text-xs font-semibold text-[#242F41]">
                    {INSTITUTE_IDENTITY.founderFullName}
                  </p>
                  <p className="text-[11px] text-[#242F41]/70">
                    {INSTITUTE_IDENTITY.founderRole} · {INSTITUTE_IDENTITY.acronym}
                  </p>
                </div>
                <div>
                  <div className="h-7 border-b border-[#242F41]/30" aria-hidden="true" />
                  <p className="mt-2 text-xs font-semibold text-[#242F41]">
                    Academic &amp; Assessment Board
                  </p>
                  <p className="text-[11px] text-[#242F41]/70">
                    Business Mu&apos;amalah Learning Platform (BMLP)
                  </p>
                </div>
                <div className="sm:text-right">
                  <p className="text-[11px] uppercase tracking-wider text-[#242F41]/65">
                    Specimen Issue Date
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#242F41] tabular-nums">
                    November 2026
                  </p>
                  <p className="text-[11px] text-[#5D4F8A] tabular-nums">{specimenCode}</p>
                </div>
              </div>

              {/* Explicit Non-Accreditation Notice */}
              <p className="mt-6 pt-4 border-t border-[#E2E6E8] text-center text-[11.5px] text-[#242F41]/75 leading-relaxed">
                Sample Specimen — Issued internally by the Institute of Business Mu&apos;amalah
                to demonstrate credential layout. No external regulatory or body accreditation is
                claimed.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
