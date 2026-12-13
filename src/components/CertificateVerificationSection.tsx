import React, { useState } from 'react';
import { AlertCircle, Award, CheckCircle2, Search, XCircle } from 'lucide-react';
import { useContentStore } from '../lib/contentStore';
import {
  isValidCertificateCode,
  normalizeCertificateCode,
  type CertificateRecord,
} from '../lib/phase2Utils';

export function CertificateVerificationSection() {
  const { verifyCertificateByCode, siteIdentity } = useContentStore();

  const [codeInput, setCodeInput] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchedCode, setSearchedCode] = useState<string | null>(null);
  const [formatError, setFormatError] = useState<string | null>(null);
  const [result, setResult] = useState<CertificateRecord | null>(null);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = normalizeCertificateCode(codeInput);
    setFormatError(null);
    setResult(null);

    if (!isValidCertificateCode(normalized)) {
      setSearchedCode(null);
      setFormatError(
        'Please enter a valid Certificate ID in the format INQ-CERT-YYYY-XXXXXX (for example, INQ-CERT-2026-AB12CD).'
      );
      return;
    }

    setSearching(true);
    try {
      const record = await verifyCertificateByCode(normalized);
      setResult(record);
      setSearchedCode(normalized);
    } finally {
      setSearching(false);
    }
  };

  return (
    <section
      id="certificate-verification"
      className="scroll-mt-20 border-t border-[#DCE1E7] bg-white"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8A6D1D]">
              05 · Credential Verification Registry
            </p>
            <h2 className="mt-2.5 font-serif text-2xl sm:text-3xl font-semibold text-[#0F1D30]">
              Verify an {siteIdentity.parentMark} Certificate
            </h2>
            <p className="mt-3 text-[15.5px] text-[#0F1D30]/75 leading-relaxed">
              Employers, universities, and institutional partners may verify official completion or
              approved programme certificates by entering the exact verification ID printed on the
              document.
            </p>
            <p className="mt-2.5 text-xs text-[#0F1D30]/65">
              For learner privacy, certificates can only be checked using an exact issued ID—public
              directory browsing is disabled.
            </p>
          </div>

          <div className="lg:col-span-7 border border-[#DCE1E7] bg-[#F6F7F8] rounded-[4px] p-6 sm:p-7 space-y-5">
            <form onSubmit={handleVerify} className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <label htmlFor="cert-verify-input" className="sr-only">
                  Certificate Verification ID
                </label>
                <input
                  id="cert-verify-input"
                  type="text"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder="Enter ID (e.g. INQ-CERT-2026-AB12CD)"
                  className="w-full bg-white border border-[#DCE1E7] rounded-[4px] px-3.5 py-2.5 min-h-[44px] text-sm font-mono uppercase text-[#0F1D30]"
                />
              </div>
              <button
                type="submit"
                disabled={searching}
                className="inline-flex items-center justify-center gap-2 bg-[#0F1D30] hover:bg-[#1B2B44] disabled:opacity-60 text-white text-sm font-semibold px-5 py-2.5 min-h-[44px] rounded-[4px] whitespace-nowrap"
              >
                <Search className="h-4 w-4 text-[#DEC084]" aria-hidden="true" />
                <span>{searching ? 'Checking...' : 'Verify Certificate'}</span>
              </button>
            </form>

            {formatError && (
              <div
                role="alert"
                className="border border-[#8A6D1D]/50 bg-white text-[#713F12] rounded-[4px] p-4 flex items-start gap-2.5 text-sm"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#8A6D1D]" aria-hidden="true" />
                <span>{formatError}</span>
              </div>
            )}

            {searchedCode && !result && (
              <div
                role="status"
                className="border border-[#CBD5E1] bg-white rounded-[4px] p-5 flex items-start gap-3"
              >
                <XCircle className="h-5 w-5 text-[#991B1B] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-[#0B2545]">
                    No Matching Record for <span className="font-mono">{searchedCode}</span>
                  </p>
                  <p className="mt-1 text-xs text-[#242F41]/80 leading-relaxed">
                    Please verify the spelling of the Certificate ID or contact{' '}
                    <a
                      href={`mailto:${siteIdentity.email}`}
                      className="text-[#1E3A5F] font-semibold underline"
                    >
                      {siteIdentity.email}
                    </a>{' '}
                    for secretariat confirmation.
                  </p>
                </div>
              </div>
            )}

            {result && (
              <div
                role="status"
                className={`border rounded-[4px] p-5 bg-white space-y-3 ${
                  result.status === 'valid' ? 'border-[#166534]/50' : 'border-[#991B1B]/50'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider">
                    {result.status === 'valid' ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-[#166534]" aria-hidden="true" />
                        <span className="text-[#166534]">Verified Official Record</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4 text-[#991B1B]" aria-hidden="true" />
                        <span className="text-[#991B1B]">Certificate Revoked</span>
                      </>
                    )}
                  </span>
                  <span className="font-mono text-xs font-semibold text-[#0B2545]">
                    {result.certificateId}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-[#242F41]/65">Recipient</p>
                    <p className="font-serif text-base font-semibold text-[#0B2545]">
                      {result.recipientName}
                    </p>
                    {result.organisation && (
                      <p className="text-xs text-[#242F41]/80">{result.organisation}</p>
                    )}
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-[#242F41]/65">
                      Programme Completed
                    </p>
                    <p className="font-semibold text-[#0B2545]">{result.programmeTitle}</p>
                    <p className="text-xs text-[#242F41]/80">
                      {result.categoryLabel} · {result.completionDate}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs text-[#242F41]/80">
                  <span className="inline-flex items-center gap-1.5">
                    <Award className="h-3.5 w-3.5 text-[#8A6D1D]" aria-hidden="true" />
                    <span>{result.accreditationNote}</span>
                  </span>
                  <span>
                    Signatory: <strong>{result.signatoryName}</strong> ({result.signatoryRole})
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
