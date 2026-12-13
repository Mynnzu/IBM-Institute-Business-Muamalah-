import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Mail,
  Printer,
  RefreshCw,
  Save,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { auth } from '../lib/firebase';
import { useContentStore } from '../lib/contentStore';
import {
  RFP_IMPLEMENTATION_TIMELINE,
  RFP_INDICATIVE_BUDGET,
  calculateHandoverBudgetTotal,
  evaluateCommercialHandoverReadiness,
  formatMyr,
  type HandoverConfig,
  type MoodleHostingMode,
  type PlatformHandoverStatus,
  type SslStatus,
} from '../lib/phase2Utils';

interface OwnerHandoverTabProps {
  onNotice: (msg: string) => void;
}

interface EmailStatusResponse {
  ok: boolean;
  resendConfigured: boolean;
  recipientConfigured: boolean;
  fromConfigured: boolean;
  mode: 'resend' | 'inbox_only';
}

const OWNERSHIP_DECLARATIONS: Array<{ key: keyof HandoverConfig; label: string }> = [
  { key: 'confirmDomainOwnership', label: 'InQ owns the registered domain name outright.' },
  { key: 'confirmContentOwnership', label: 'InQ owns the website, design assets, and all content.' },
  { key: 'confirmAdminAccessHandover', label: 'InQ receives full administrator access upon handover.' },
  { key: 'confirmRenewalFeesDisclosed', label: 'Annual domain and hosting renewal fees are disclosed upfront.' },
  {
    key: 'confirmSelfEditableProgrammes',
    label: 'InQ can update programmes, events, and publications independently without developer fees.',
  },
  {
    key: 'confirmNoCompulsoryMaintenance',
    label: 'There are no compulsory monthly maintenance or lock-in charges.',
  },
  {
    key: 'confirmBackupAndSecurity',
    label: 'Website backup schedule and baseline SSL/security arrangements are documented.',
  },
];

export function OwnerHandoverTab({ onNotice }: OwnerHandoverTabProps) {
  const { handoverConfig, handoverLoading, saveHandoverConfig, siteIdentity } = useContentStore();
  const [draft, setDraft] = useState<HandoverConfig>(handoverConfig);
  const [saving, setSaving] = useState(false);

  const [emailStatus, setEmailStatus] = useState<EmailStatusResponse | null>(null);
  const [checkingEmail, setCheckingEmail] = useState(false);
  const [testingEmail, setTestingEmail] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    setDraft(handoverConfig);
  }, [handoverConfig]);

  const checkEmailStatus = async () => {
    setCheckingEmail(true);
    try {
      const resp = await fetch('/api/enquiries/notify/status');
      if (resp.ok) {
        const json = (await resp.json()) as EmailStatusResponse;
        setEmailStatus(json);
      }
    } catch {
      setEmailStatus(null);
    } finally {
      setCheckingEmail(false);
    }
  };

  useEffect(() => {
    void checkEmailStatus();
  }, []);

  const readiness = useMemo(() => evaluateCommercialHandoverReadiness(draft), [draft]);
  const totalBudget = useMemo(() => calculateHandoverBudgetTotal(RFP_INDICATIVE_BUDGET), []);

  const handleSendTestAlert = async () => {
    setTestingEmail(true);
    setTestResult(null);
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        setTestResult({ ok: false, text: 'Please sign in as an administrator first.' });
        return;
      }
      const idToken = await currentUser.getIdToken();
      const resp = await fetch('/api/enquiries/notify/test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ recipientEmail: siteIdentity.email }),
      });
      const data = (await resp.json()) as {
        ok?: boolean;
        emailDispatched?: boolean;
        message?: string;
        error?: string;
      };
      if (!resp.ok) {
        setTestResult({ ok: false, text: data.error || 'Could not dispatch test alert.' });
      } else {
        setTestResult({
          ok: Boolean(data.emailDispatched),
          text: data.message || 'Checked email delivery status.',
        });
      }
    } catch {
      setTestResult({
        ok: false,
        text: 'Network error while reaching the email alert server route.',
      });
    } finally {
      setTestingEmail(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveHandoverConfig(draft);
      onNotice('Commercial handover register saved to Firestore.');
    } catch {
      onNotice('Could not save commercial handover register. Verify administrator permissions.');
    } finally {
      setSaving(false);
    }
  };

  const handlePrintHandover = () => {
    const printContents = `
      <!doctype html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>InQ Commercial Handover & Ownership Pack</title>
          <style>
            body { font-family: Georgia, serif; color: #0B2545; max-width: 820px; margin: 32px auto; padding: 0 20px; line-height: 1.5; }
            h1 { font-size: 24px; margin-bottom: 4px; }
            h2 { font-size: 16px; border-bottom: 2px solid #8A6D1D; padding-bottom: 4px; margin-top: 24px; }
            p, td, th, li { font-family: system-ui, sans-serif; font-size: 13px; color: #242F41; }
            table { width: 100%; border-collapse: collapse; margin-top: 8px; }
            th, td { border: 1px solid #CBD5E1; padding: 6px 8px; text-align: left; }
            th { background: #F8FAFC; }
            .meta { color: #8A6D1D; font-weight: 600; font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; }
          </style>
        </head>
        <body>
          <p class="meta">Written Commercial Handover Pack · RFP Sections 5.2, 5.6, 6, 8 & 10</p>
          <h1>${siteIdentity.fullName.replace(/</g, '&lt;')}</h1>
          <p>Quotation Reference: <strong>${draft.quotationReference.replace(/</g, '&lt;')}</strong> · Supplier: <strong>${draft.supplierName.replace(/</g, '&lt;')}</strong> · Generated: ${new Date().toLocaleDateString('en-MY')}</p>

          <h2>1. Domain, Hosting, SSL & Backup Register</h2>
          <table>
            <tr><th>Domain Name</th><td>${draft.domainName.replace(/</g, '&lt;')}</td><th>Registrar</th><td>${draft.domainRegistrar.replace(/</g, '&lt;')}</td></tr>
            <tr><th>Hosting Provider</th><td>${draft.hostingProvider.replace(/</g, '&lt;')}</td><th>SSL Status</th><td>${draft.sslStatus}</td></tr>
            <tr><th>Renewal Date</th><td>${draft.domainRenewalDate.replace(/</g, '&lt;')}</td><th>Disclosed Annual Renewal</th><td>${formatMyr(draft.annualRenewalFeeMyr)}</td></tr>
            <tr><th>Backup Schedule</th><td colspan="3">${draft.backupSchedule.replace(/</g, '&lt;')}</td></tr>
            <tr><th>Security Arrangements</th><td colspan="3">${draft.securityArrangements.replace(/</g, '&lt;')}</td></tr>
          </table>

          <h2>2. Connected External Accounts Handover (Section 5.2)</h2>
          <table>
            <tr><th>Platform</th><th>Live Link</th><th>Admin Owner</th><th>Hosting / Licensing Note</th><th>Status</th></tr>
            <tr><td>LinkedIn</td><td>${siteIdentity.linkedinUrl.replace(/</g, '&lt;')}</td><td>${draft.linkedinAdminOwner.replace(/</g, '&lt;')}</td><td>${draft.linkedinCostNote.replace(/</g, '&lt;')}</td><td>${draft.linkedinHandoverStatus}</td></tr>
            <tr><td>YouTube</td><td>${siteIdentity.youtubeUrl.replace(/</g, '&lt;')}</td><td>${draft.youtubeAdminOwner.replace(/</g, '&lt;')}</td><td>${draft.youtubeCostNote.replace(/</g, '&lt;')}</td><td>${draft.youtubeHandoverStatus}</td></tr>
            <tr><td>Moodle (${draft.moodleHostingMode === 'external' ? 'External LMS' : 'Same Server'})</td><td>${siteIdentity.moodleUrl.replace(/</g, '&lt;')}</td><td>${draft.moodleAdminOwner.replace(/</g, '&lt;')}</td><td>${draft.moodleCostNote.replace(/</g, '&lt;')}</td><td>${draft.moodleHandoverStatus}</td></tr>
            <tr><td>Google Classroom</td><td>${siteIdentity.googleClassroomUrl.replace(/</g, '&lt;')}</td><td>${draft.classroomAdminOwner.replace(/</g, '&lt;')}</td><td>${draft.classroomCostNote.replace(/</g, '&lt;')}</td><td>${draft.classroomHandoverStatus}</td></tr>
          </table>

          <h2>3. Mandatory RFP Section 10 Ownership Declarations (${readiness.confirmedOwnershipCount}/${readiness.totalOwnershipItems})</h2>
          <ul>
            ${OWNERSHIP_DECLARATIONS.map((item) => `<li>[${draft[item.key] ? 'CONFIRMED' : 'PENDING'}] ${item.label}</li>`).join('')}
          </ul>

          <h2>4. Indicative Budget Ceiling Schedule (Section 8)</h2>
          <table>
            <tr><th>Line Item</th><th>Allocation</th></tr>
            ${RFP_INDICATIVE_BUDGET.map((b) => `<tr><td>${b.item}</td><td>${formatMyr(b.amountMyr)}</td></tr>`).join('')}
            <tr><th>Total (Within RM2,500 Ceiling)</th><th>${formatMyr(totalBudget)}</th></tr>
          </table>

          <h2>5. Handover Notes & Written Sign-Off</h2>
          <p>${draft.handoverNotes.replace(/</g, '&lt;')}</p>
        </body>
      </html>
    `;
    const blob = new Blob([printContents], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inq-commercial-handover-pack-${new Date().toISOString().slice(0, 10)}.html`;
    a.click();
    URL.revokeObjectURL(url);
    onNotice('Downloaded printable Commercial Handover Pack (open in browser to print or save as PDF).');
  };

  if (handoverLoading) {
    return (
      <div className="p-8 text-center text-sm text-[#242F41]/75">
        Loading commercial handover register...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Section 5.6: Email Notification Credentials & Live Diagnostics */}
      <div className="border border-[#CBD5E1] bg-[#F8FAFC] rounded-[4px] p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8A6D1D]">
              Section 5.6 · Automated Enquiry Email Alerts
            </p>
            <h3 className="mt-1 font-serif text-lg font-semibold text-[#0B2545]">
              Email Delivery Credentials &amp; Diagnostics
            </h3>
            <p className="mt-1 text-xs text-[#242F41]/80 max-w-2xl leading-relaxed">
              Enquiries are always recorded safely in the private Cloud Enquiry Inbox. Add server-side
              credentials in <strong>Settings → Secrets</strong> to dispatch instant Resend email
              alerts on top of the inbox. Secret values are never stored or typed in this browser UI.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void checkEmailStatus()}
              disabled={checkingEmail}
              className="inline-flex items-center gap-1.5 border border-[#CBD5E1] bg-white hover:border-[#0B2545] text-xs font-semibold text-[#242F41] px-3 py-2 rounded-[4px]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${checkingEmail ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Re-check Secrets</span>
            </button>
            <button
              type="button"
              onClick={() => void handleSendTestAlert()}
              disabled={testingEmail}
              className="inline-flex items-center gap-1.5 bg-[#0B2545] hover:bg-[#182230] disabled:opacity-60 text-white text-xs font-semibold px-3.5 py-2 rounded-[4px]"
            >
              <Send className="h-3.5 w-3.5 text-[#DEC084]" aria-hidden="true" />
              <span>{testingEmail ? 'Sending Test Alert...' : 'Send Test Email Alert'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            {
              name: 'RESEND_API_KEY',
              ok: Boolean(emailStatus?.resendConfigured),
              detail: emailStatus?.resendConfigured
                ? 'Configured in server environment'
                : 'Not set yet (add in Settings → Secrets)',
            },
            {
              name: 'NOTIFICATION_TO_EMAIL',
              ok: Boolean(emailStatus?.recipientConfigured),
              detail: emailStatus?.recipientConfigured
                ? 'Dedicated recipient configured'
                : `Fallback: ${siteIdentity.email}`,
            },
            {
              name: 'NOTIFICATION_FROM_EMAIL',
              ok: Boolean(emailStatus?.fromConfigured),
              detail: emailStatus?.fromConfigured
                ? 'Verified custom sender set'
                : 'Optional (defaults to onboarding@resend.dev)',
            },
          ].map((item) => (
            <div
              key={item.name}
              className="bg-white border border-[#CBD5E1] rounded-[4px] p-3.5 flex items-start gap-2.5"
            >
              {item.ok ? (
                <CheckCircle2 className="h-4 w-4 text-[#166534] shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <AlertCircle className="h-4 w-4 text-[#8A6D1D] shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#0B2545] break-all">{item.name}</p>
                <p className="text-[11px] text-[#242F41]/75 mt-0.5">{item.detail}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-[4px] p-3.5 text-xs text-[#242F41]/85 flex items-start gap-2.5">
          <Mail className="h-4 w-4 text-[#8A6D1D] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-semibold text-[#0B2545]">Activation Checklist (Settings → Secrets):</p>
            <ol className="mt-1 list-decimal list-inside space-y-0.5">
              <li>Create a free API key at Resend and verify your InQ sending domain (or use Resend onboarding test mode).</li>
              <li>
                In AI Studio, open <strong>Settings → Secrets</strong> and add{' '}
                <code>RESEND_API_KEY</code> and <code>NOTIFICATION_TO_EMAIL</code> (plus optional{' '}
                <code>NOTIFICATION_FROM_EMAIL</code>).
              </li>
              <li>Click <strong>Re-check Secrets</strong> and then <strong>Send Test Email Alert</strong> above.</li>
            </ol>
          </div>
        </div>

        {testResult && (
          <div
            role="status"
            className={`rounded-[4px] border px-4 py-3 text-xs font-medium ${
              testResult.ok
                ? 'border-[#166534]/40 bg-[#F0FDF4] text-[#166534]'
                : 'border-[#8A6D1D]/50 bg-[#FEFCE8] text-[#713F12]'
            }`}
          >
            {testResult.text}
          </div>
        )}
      </div>

      {/* Main Commercial Handover Form */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* Summary Bar + Print Action */}
        <div className="border border-[#0B2545]/25 bg-white rounded-[4px] p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#0B2545]">
              <ShieldCheck className="h-4 w-4 text-[#8A6D1D]" aria-hidden="true" />
              Section 10 Ownership: {readiness.confirmedOwnershipCount}/{readiness.totalOwnershipItems}
            </span>
            <span className="text-[#242F41]/80">
              External Accounts Handed Over: <strong>{readiness.platformsReadyCount}/{readiness.totalPlatforms}</strong>
            </span>
            <span className="text-[#242F41]/80">
              Domain &amp; SSL: <strong>{readiness.domainAndSslReady ? 'Ready' : 'Pending'}</strong>
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePrintHandover}
              className="inline-flex items-center gap-1.5 border border-[#CBD5E1] bg-[#F8FAFC] hover:border-[#0B2545] text-[#242F41] text-xs font-semibold px-3 py-2 rounded-[4px]"
            >
              <Printer className="h-3.5 w-3.5 text-[#8A6D1D]" aria-hidden="true" />
              <span>Export Written Handover Pack</span>
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 bg-[#8A6D1D] hover:bg-[#725916] disabled:opacity-60 text-white text-xs font-semibold px-4 py-2 rounded-[4px]"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{saving ? 'Saving...' : 'Save Handover Register'}</span>
            </button>
          </div>
        </div>

        {/* Domain, Hosting, SSL & Renewal Register (Sections 6 & 10) */}
        <div className="border border-[#CBD5E1] bg-white rounded-[4px] p-5 space-y-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8A6D1D]">
              Sections 6 &amp; 10 · Domain, Hosting, SSL &amp; Backup Register
            </p>
            <h3 className="mt-1 font-serif text-lg font-semibold text-[#0B2545]">
              Infrastructure Ownership &amp; Renewal Disclosure
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                Custom Domain Name
              </label>
              <input
                type="text"
                value={draft.domainName}
                onChange={(e) => setDraft({ ...draft, domainName: e.target.value })}
                placeholder="e.g. inq-kpd.org.my"
                className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                Domain Registrar
              </label>
              <input
                type="text"
                value={draft.domainRegistrar}
                onChange={(e) => setDraft({ ...draft, domainRegistrar: e.target.value })}
                className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                Next Renewal Date
              </label>
              <input
                type="text"
                value={draft.domainRenewalDate}
                onChange={(e) => setDraft({ ...draft, domainRenewalDate: e.target.value })}
                className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                Hosting Provider
              </label>
              <input
                type="text"
                value={draft.hostingProvider}
                onChange={(e) => setDraft({ ...draft, hostingProvider: e.target.value })}
                className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                SSL Certificate Status
              </label>
              <select
                value={draft.sslStatus}
                onChange={(e) => setDraft({ ...draft, sslStatus: e.target.value as SslStatus })}
                className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
              >
                <option value="active">Active (HTTPS enforced)</option>
                <option value="pending_dns">Pending DNS propagation</option>
                <option value="not_configured">Not configured</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                Disclosed Annual Renewal (RM)
              </label>
              <input
                type="number"
                min={0}
                max={100000}
                value={draft.annualRenewalFeeMyr}
                onChange={(e) =>
                  setDraft({ ...draft, annualRenewalFeeMyr: Number(e.target.value) || 0 })
                }
                className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                Quotation Reference
              </label>
              <input
                type="text"
                value={draft.quotationReference}
                onChange={(e) => setDraft({ ...draft, quotationReference: e.target.value })}
                className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                Appointed Supplier / Partner Name
              </label>
              <input
                type="text"
                value={draft.supplierName}
                onChange={(e) => setDraft({ ...draft, supplierName: e.target.value })}
                className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                Website Backup Schedule
              </label>
              <input
                type="text"
                value={draft.backupSchedule}
                onChange={(e) => setDraft({ ...draft, backupSchedule: e.target.value })}
                className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                Security Arrangements
              </label>
              <input
                type="text"
                value={draft.securityArrangements}
                onChange={(e) => setDraft({ ...draft, securityArrangements: e.target.value })}
                className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>

        {/* External Platform Handover Matrix (Section 5.2) */}
        <div className="border border-[#CBD5E1] bg-white rounded-[4px] p-5 space-y-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8A6D1D]">
              Section 5.2 · External Account Governance &amp; Hosting Architecture
            </p>
            <h3 className="mt-1 font-serif text-lg font-semibold text-[#0B2545]">
              LinkedIn, YouTube, Moodle &amp; Google Classroom Handover Matrix
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Moodle */}
            <div className="border border-[#CBD5E1] bg-[#F8FAFC] rounded-[4px] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-serif font-semibold text-[#0B2545]">Moodle Learning Portal</span>
                {siteIdentity.moodleUrl && (
                  <a
                    href={siteIdentity.moodleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A5F] underline"
                  >
                    <span>Test link</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#242F41]/75">
                    Hosting Architecture
                  </label>
                  <select
                    value={draft.moodleHostingMode}
                    onChange={(e) =>
                      setDraft({ ...draft, moodleHostingMode: e.target.value as MoodleHostingMode })
                    }
                    className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-2.5 py-1.5 text-xs"
                  >
                    <option value="external">Hosted Externally (Dedicated LMS)</option>
                    <option value="same_server">Hosted on Same Server</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#242F41]/75">
                    Handover Status
                  </label>
                  <select
                    value={draft.moodleHandoverStatus}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        moodleHandoverStatus: e.target.value as PlatformHandoverStatus,
                      })
                    }
                    className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-2.5 py-1.5 text-xs"
                  >
                    <option value="pending">Pending Setup</option>
                    <option value="configured">Linked &amp; Configured</option>
                    <option value="handed_over">Handed Over to InQ</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#242F41]/75">
                  Post-Handover Administrator
                </label>
                <input
                  type="text"
                  value={draft.moodleAdminOwner}
                  onChange={(e) => setDraft({ ...draft, moodleAdminOwner: e.target.value })}
                  className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#242F41]/75">
                  Licensing / Hosting Cost Note
                </label>
                <input
                  type="text"
                  value={draft.moodleCostNote}
                  onChange={(e) => setDraft({ ...draft, moodleCostNote: e.target.value })}
                  className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>

            {/* Google Classroom */}
            <div className="border border-[#CBD5E1] bg-[#F8FAFC] rounded-[4px] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-serif font-semibold text-[#0B2545]">Google Classroom</span>
                {siteIdentity.googleClassroomUrl && (
                  <a
                    href={siteIdentity.googleClassroomUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A5F] underline"
                  >
                    <span>Test link</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#242F41]/75">
                  Handover Status
                </label>
                <select
                  value={draft.classroomHandoverStatus}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      classroomHandoverStatus: e.target.value as PlatformHandoverStatus,
                    })
                  }
                  className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-2.5 py-1.5 text-xs"
                >
                  <option value="pending">Pending Setup</option>
                  <option value="configured">Linked &amp; Configured</option>
                  <option value="handed_over">Handed Over to InQ</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#242F41]/75">
                  Post-Handover Administrator
                </label>
                <input
                  type="text"
                  value={draft.classroomAdminOwner}
                  onChange={(e) => setDraft({ ...draft, classroomAdminOwner: e.target.value })}
                  className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#242F41]/75">
                  Licensing / Workspace Cost Note
                </label>
                <input
                  type="text"
                  value={draft.classroomCostNote}
                  onChange={(e) => setDraft({ ...draft, classroomCostNote: e.target.value })}
                  className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>

            {/* YouTube */}
            <div className="border border-[#CBD5E1] bg-[#F8FAFC] rounded-[4px] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-serif font-semibold text-[#0B2545]">YouTube Channel &amp; Gallery</span>
                {siteIdentity.youtubeUrl && (
                  <a
                    href={siteIdentity.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A5F] underline"
                  >
                    <span>Test link</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#242F41]/75">
                  Handover Status
                </label>
                <select
                  value={draft.youtubeHandoverStatus}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      youtubeHandoverStatus: e.target.value as PlatformHandoverStatus,
                    })
                  }
                  className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-2.5 py-1.5 text-xs"
                >
                  <option value="pending">Pending Setup</option>
                  <option value="configured">Linked &amp; Configured</option>
                  <option value="handed_over">Handed Over to InQ</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#242F41]/75">
                  Post-Handover Administrator
                </label>
                <input
                  type="text"
                  value={draft.youtubeAdminOwner}
                  onChange={(e) => setDraft({ ...draft, youtubeAdminOwner: e.target.value })}
                  className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#242F41]/75">
                  Licensing / Cost Note
                </label>
                <input
                  type="text"
                  value={draft.youtubeCostNote}
                  onChange={(e) => setDraft({ ...draft, youtubeCostNote: e.target.value })}
                  className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>

            {/* LinkedIn */}
            <div className="border border-[#CBD5E1] bg-[#F8FAFC] rounded-[4px] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-serif font-semibold text-[#0B2545]">LinkedIn Institutional Profile</span>
                {siteIdentity.linkedinUrl && (
                  <a
                    href={siteIdentity.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A5F] underline"
                  >
                    <span>Test link</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#242F41]/75">
                  Handover Status
                </label>
                <select
                  value={draft.linkedinHandoverStatus}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      linkedinHandoverStatus: e.target.value as PlatformHandoverStatus,
                    })
                  }
                  className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-2.5 py-1.5 text-xs"
                >
                  <option value="pending">Pending Setup</option>
                  <option value="configured">Linked &amp; Configured</option>
                  <option value="handed_over">Handed Over to InQ</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#242F41]/75">
                  Post-Handover Administrator
                </label>
                <input
                  type="text"
                  value={draft.linkedinAdminOwner}
                  onChange={(e) => setDraft({ ...draft, linkedinAdminOwner: e.target.value })}
                  className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#242F41]/75">
                  Licensing / Cost Note
                </label>
                <input
                  type="text"
                  value={draft.linkedinCostNote}
                  onChange={(e) => setDraft({ ...draft, linkedinCostNote: e.target.value })}
                  className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 10 Mandatory Ownership & Commercial Declarations */}
        <div className="border border-[#CBD5E1] bg-white rounded-[4px] p-5 space-y-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8A6D1D]">
              Section 10 · Proposal &amp; Ownership Confirmations
            </p>
            <h3 className="mt-1 font-serif text-lg font-semibold text-[#0B2545]">
              Seven Mandatory Commercial Guarantees
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {OWNERSHIP_DECLARATIONS.map((item) => (
              <label
                key={item.key}
                className="flex items-start gap-2.5 p-3 border border-[#E2E8F0] bg-[#F8FAFC] rounded-[4px] cursor-pointer text-xs text-[#242F41]"
              >
                <input
                  type="checkbox"
                  checked={Boolean(draft[item.key])}
                  onChange={(e) => setDraft({ ...draft, [item.key]: e.target.checked })}
                  className="mt-0.5 h-4 w-4 accent-[#0B2545] shrink-0"
                />
                <span className="leading-snug">{item.label}</span>
              </label>
            ))}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
              Written Handover &amp; Sign-Off Notes
            </label>
            <textarea
              rows={2}
              value={draft.handoverNotes}
              onChange={(e) => setDraft({ ...draft, handoverNotes: e.target.value })}
              className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
            />
          </div>
        </div>

        {/* Sections 8 & 9: Indicative RM2,500 Budget & Implementation Timeline */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 border border-[#CBD5E1] bg-white rounded-[4px] p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8A6D1D]">
              Section 8 · Indicative Quotation Schedule
            </p>
            <h3 className="mt-1 font-serif text-lg font-semibold text-[#0B2545]">
              RM2,500 Ceiling Allocation
            </h3>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#CBD5E1] text-[#242F41]/75">
                    <th className="py-2 pr-3 font-semibold">Deliverable Item</th>
                    <th className="py-2 text-right font-semibold whitespace-nowrap">Indicative RM</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {RFP_INDICATIVE_BUDGET.map((row) => (
                    <tr key={row.id}>
                      <td className="py-2 pr-3">
                        <p className="font-medium text-[#0B2545]">{row.item}</p>
                        <p className="text-[11px] text-[#242F41]/70">{row.notes}</p>
                      </td>
                      <td className="py-2 text-right font-semibold tabular-nums text-[#242F41] whitespace-nowrap">
                        {formatMyr(row.amountMyr)}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-[#F8FAFC] font-semibold">
                    <td className="py-2.5 pr-3 text-[#0B2545]">Total Indicative Investment</td>
                    <td className="py-2.5 text-right text-[#8A6D1D] tabular-nums">
                      {formatMyr(totalBudget)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-5 border border-[#CBD5E1] bg-white rounded-[4px] p-5 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8A6D1D]">
                Section 9 · Implementation Timeline
              </p>
              <h3 className="mt-1 font-serif text-lg font-semibold text-[#0B2545]">
                2–3 Week Delivery Plan
              </h3>
              <ol className="mt-3 divide-y divide-[#E2E8F0] text-xs">
                {RFP_IMPLEMENTATION_TIMELINE.map((step, i) => (
                  <li key={step.stage} className="py-2.5 flex items-center justify-between gap-3">
                    <span className="text-[#242F41]">
                      <span className="font-semibold text-[#8A6D1D] mr-1.5">0{i + 1}.</span>
                      {step.stage}
                    </span>
                    <span className="font-semibold text-[#0B2545] tabular-nums whitespace-nowrap">
                      {step.duration}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
            <p className="mt-4 pt-3 border-t border-[#E2E8F0] text-[11px] text-[#242F41]/75 leading-relaxed">
              Linking external Moodle and Google Classroom accounts fits inside the 2–3 week launch
              window; deep LMS customisation can remain phased under Section 13.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
