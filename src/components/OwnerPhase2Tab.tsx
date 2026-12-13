import React, { useEffect, useState } from 'react';
import {
  Award,
  CalendarCheck,
  CheckCircle2,
  CreditCard,
  Download,
  Printer,
  RefreshCw,
  Save,
  Trash2,
} from 'lucide-react';
import { useContentStore } from '../lib/contentStore';
import {
  PAYMENT_METHOD_LABELS,
  formatBookingsAsCsv,
  formatEnrolmentsAsCsv,
  formatMyr,
  type BookingStatus,
  type CertificateRecord,
  type EnrolmentStatus,
  type PaymentStatus,
  type Phase2Settings,
} from '../lib/phase2Utils';

interface OwnerPhase2TabProps {
  onNotice: (msg: string) => void;
}

type Phase2SubView = 'settings' | 'bookings' | 'enrolments' | 'certificates';

const ACCREDITATION_PRESETS = [
  'Certificate of Completion — Non-Accredited Executive Programme',
  'Workshop Attendance Certificate — Professional Development',
  'Formally Approved Accredited Programme (Approved Authority Reference)',
];

export function OwnerPhase2Tab({ onNotice }: OwnerPhase2TabProps) {
  const {
    siteIdentity,
    programmes,
    phase2Settings,
    savePhase2Settings,
    bookings,
    enrolments,
    certificates,
    phase2Loading,
    refreshPhase2Records,
    updateBookingRecord,
    deleteBookingRecord,
    updateEnrolmentRecord,
    deleteEnrolmentRecord,
    issueCertificate,
    updateCertificateStatus,
    deleteCertificateRecord,
  } = useContentStore();

  const [subView, setSubView] = useState<Phase2SubView>('settings');
  const [settingsDraft, setSettingsDraft] = useState<Phase2Settings>(phase2Settings);
  const [savingSettings, setSavingSettings] = useState(false);

  // Certificate issuer form
  const [certRecipient, setCertRecipient] = useState('');
  const [certOrg, setCertOrg] = useState('');
  const [certProgramme, setCertProgramme] = useState(programmes[0]?.title ?? '');
  const [certCategory, setCertCategory] = useState(programmes[0]?.categoryLabel ?? 'Leadership & Professional Development');
  const [certCompletionDate, setCertCompletionDate] = useState(
    new Date().toLocaleDateString('en-MY', { day: 'numeric', month: 'long', year: 'numeric' })
  );
  const [certAccreditation, setCertAccreditation] = useState(ACCREDITATION_PRESETS[0]);
  const [certSignatoryName, setCertSignatoryName] = useState(
    siteIdentity.contactPerson || 'Dr. Sharifah Khadijah'
  );
  const [certSignatoryRole, setCertSignatoryRole] = useState(
    siteIdentity.contactRole || 'InQ Partner / Fellow'
  );
  const [issuingCert, setIssuingCert] = useState(false);

  useEffect(() => {
    setSettingsDraft(phase2Settings);
  }, [phase2Settings]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await savePhase2Settings(settingsDraft);
      onNotice('Phase 2 module switches and billing instructions saved live.');
    } catch {
      onNotice('Could not save Phase 2 module settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  const downloadCsv = (filename: string, csvText: string) => {
    const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPrintableCertificate = (cert: CertificateRecord) => {
    const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>Certificate ${esc(cert.certificateId)}</title>
<style>
  body { font-family: Georgia, serif; background: #F8FAFC; color: #0B2545; padding: 36px; }
  .frame { max-width: 820px; margin: 0 auto; background: #fff; border: 6px double #8A6D1D; padding: 48px; text-align: center; }
  .eyebrow { font-family: system-ui, sans-serif; font-size: 12px; letter-spacing: 0.16em; text-transform: uppercase; color: #8A6D1D; font-weight: 700; }
  h1 { font-size: 32px; margin: 12px 0 8px; }
  .recipient { font-size: 28px; color: #0B2545; margin: 18px 0 4px; border-bottom: 1px solid #CBD5E1; display: inline-block; padding: 0 28px 6px; }
  .org { font-family: system-ui, sans-serif; font-size: 14px; color: #475569; margin-bottom: 20px; }
  .prog { font-size: 20px; font-weight: 600; color: #1E3A5F; margin: 12px 0; }
  .note { font-family: system-ui, sans-serif; font-size: 12px; color: #475569; margin-top: 16px; }
  .footer { margin-top: 36px; display: flex; justify-content: space-between; align-items: flex-end; border-top: 1px solid #E2E8F0; padding-top: 16px; font-family: system-ui, sans-serif; font-size: 12px; text-align: left; }
  .code { font-family: monospace; font-weight: 700; color: #0B2545; }
</style>
</head>
<body>
  <div class="frame">
    <p class="eyebrow">${esc(siteIdentity.fullName)}</p>
    <h1>Certificate of Completion</h1>
    <p style="font-family: system-ui, sans-serif; font-size: 13px;">This certifies that</p>
    <div class="recipient">${esc(cert.recipientName)}</div>
    <p class="org">${esc(cert.organisation || 'Independent Participant')}</p>
    <p style="font-family: system-ui, sans-serif; font-size: 13px;">has successfully completed the programme</p>
    <div class="prog">${esc(cert.programmeTitle)}</div>
    <p style="font-family: system-ui, sans-serif; font-size: 13px;">${esc(cert.categoryLabel)} · Completed on ${esc(cert.completionDate)}</p>
    <p class="note">${esc(cert.accreditationNote)}</p>
    <div class="footer">
      <div>
        <strong>${esc(cert.signatoryName)}</strong><br/>
        <span>${esc(cert.signatoryRole)}</span>
      </div>
      <div style="text-align: right;">
        Verification ID: <span class="code">${esc(cert.certificateId)}</span><br/>
        Issued: ${esc(cert.issuedDate)} · Status: ${cert.status.toUpperCase()}
      </div>
    </div>
  </div>
</body>
</html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${cert.certificateId}.html`;
    a.click();
    URL.revokeObjectURL(url);
    onNotice(`Downloaded printable certificate ${cert.certificateId}.`);
  };

  const handleIssueCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certRecipient.trim() || !certProgramme.trim()) return;
    setIssuingCert(true);
    try {
      const issued = await issueCertificate({
        recipientName: certRecipient,
        organisation: certOrg,
        programmeTitle: certProgramme,
        categoryLabel: certCategory,
        completionDate: certCompletionDate,
        accreditationNote: certAccreditation,
        signatoryName: certSignatoryName,
        signatoryRole: certSignatoryRole,
      });
      setCertRecipient('');
      setCertOrg('');
      onNotice(
        `Issued verifiable certificate ${issued.certificateId} (immediately verifiable on Training & Education).`
      );
    } catch {
      onNotice('Could not issue certificate. Verify all fields and admin session.');
    } finally {
      setIssuingCert(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#CBD5E1]">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'settings', label: 'Module Controls' },
              { id: 'bookings', label: `Event Bookings (${bookings.length})` },
              { id: 'enrolments', label: `Paid Enrolments (${enrolments.length})` },
              { id: 'certificates', label: `Certificates (${certificates.length})` },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSubView(item.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-[4px] border transition-colors ${
                subView === item.id
                  ? 'bg-[#8A6D1D] text-white border-[#8A6D1D]'
                  : 'bg-white text-[#242F41] border-[#CBD5E1] hover:border-[#0B2545]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => void refreshPhase2Records()}
          disabled={phase2Loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-[#CBD5E1] bg-white hover:border-[#0B2545] rounded-[4px] text-[#242F41]"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${phase2Loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Refresh Records</span>
        </button>
      </div>

      {/* SUBVIEW 1: PHASE 2 MODULE CONTROLS */}
      {subView === 'settings' && (
        <form onSubmit={handleSaveSettings} className="space-y-4">
          <div className="border border-[#CBD5E1] bg-[#F8FAFC] rounded-[4px] p-5 space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8A6D1D]">
                Section 13 · Phased Expansion Controls
              </p>
              <h3 className="mt-1 font-serif text-lg font-semibold text-[#0B2545]">
                Toggle Phase 2 Modules On or Off Anytime
              </h3>
              <p className="mt-1 text-xs text-[#242F41]/80 leading-relaxed">
                RFP Section 13 recommends launching cleanly first and introducing online booking, paid
                enrolments, and formal certification as demand grows. Toggle any module below to show
                or hide it immediately on the live website.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <label className="border border-[#CBD5E1] bg-white rounded-[4px] p-4 flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settingsDraft.enableEventBooking}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, enableEventBooking: e.target.checked })
                  }
                  className="mt-1 h-4 w-4 accent-[#0B2545]"
                />
                <div>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B2545]">
                    <CalendarCheck className="h-4 w-4 text-[#8A6D1D]" aria-hidden="true" />
                    Event Seat Booking
                  </span>
                  <p className="mt-1 text-xs text-[#242F41]/75">
                    Adds a direct "Book Seat" reservation modal on Knowledge Hub event cards.
                  </p>
                </div>
              </label>

              <label className="border border-[#CBD5E1] bg-white rounded-[4px] p-4 flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settingsDraft.enablePaidEnrolment}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, enablePaidEnrolment: e.target.checked })
                  }
                  className="mt-1 h-4 w-4 accent-[#0B2545]"
                />
                <div>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B2545]">
                    <CreditCard className="h-4 w-4 text-[#8A6D1D]" aria-hidden="true" />
                    Paid Course Checkout
                  </span>
                  <p className="mt-1 text-xs text-[#242F41]/75">
                    Displays RM fees and an Enrol / Invoice / HRD Corp checkout drawer on Training.
                  </p>
                </div>
              </label>

              <label className="border border-[#CBD5E1] bg-white rounded-[4px] p-4 flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settingsDraft.enableCertificateVerification}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      enableCertificateVerification: e.target.checked,
                    })
                  }
                  className="mt-1 h-4 w-4 accent-[#0B2545]"
                />
                <div>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B2545]">
                    <Award className="h-4 w-4 text-[#8A6D1D]" aria-hidden="true" />
                    Certificate Verification
                  </span>
                  <p className="mt-1 text-xs text-[#242F41]/75">
                    Shows the public Certificate ID lookup portal on Training &amp; Education.
                  </p>
                </div>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                  Billing Currency
                </label>
                <input
                  type="text"
                  value={settingsDraft.billingCurrency}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, billingCurrency: e.target.value })
                  }
                  className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                  Invoice Reference Prefix
                </label>
                <input
                  type="text"
                  value={settingsDraft.invoicePrefix}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, invoicePrefix: e.target.value })
                  }
                  className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                  Bank Transfer / HRD Corp Billing Instructions (Shown after Checkout)
                </label>
                <textarea
                  rows={2}
                  value={settingsDraft.bankTransferInstructions}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      bankTransferInstructions: e.target.value,
                    })
                  }
                  className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingSettings}
                className="inline-flex items-center gap-1.5 bg-[#0B2545] hover:bg-[#182230] disabled:opacity-60 text-white text-xs font-semibold px-4 py-2.5 rounded-[4px]"
              >
                <Save className="h-3.5 w-3.5 text-[#DEC084]" aria-hidden="true" />
                <span>{savingSettings ? 'Saving...' : 'Save Module Settings'}</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* SUBVIEW 2: EVENT SEAT BOOKINGS */}
      {subView === 'bookings' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#242F41]/80">
              Private seat reservations submitted from Knowledge Hub event cards.
            </p>
            {bookings.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  downloadCsv(
                    `inq-event-bookings-${new Date().toISOString().slice(0, 10)}.csv`,
                    formatBookingsAsCsv(bookings)
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-[#CBD5E1] bg-white hover:border-[#0B2545] rounded-[4px]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Export Bookings CSV</span>
              </button>
            )}
          </div>

          {bookings.length === 0 ? (
            <div className="border border-[#CBD5E1] bg-[#F8FAFC] rounded-[4px] p-8 text-center text-sm text-[#242F41]/75">
              No event seat bookings recorded yet.
            </div>
          ) : (
            <div className="border border-[#CBD5E1] rounded-[4px] divide-y divide-[#CBD5E1] bg-white">
              {bookings.map((b) => (
                <div key={b.id} className="p-4 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-[#8A6D1D] tabular-nums">
                        {b.referenceCode} · {b.seats} {b.seats === 1 ? 'seat' : 'seats'} · {b.eventDateTime}
                      </p>
                      <p className="font-serif text-base font-semibold text-[#0B2545] mt-0.5">
                        {b.attendeeName} — {b.organisation}
                      </p>
                      <p className="text-xs text-[#242F41]/80 mt-0.5">
                        {b.eventTitle} · {b.email} · {b.contactNumber}
                      </p>
                      {b.dietaryOrNotes && (
                        <p className="text-xs text-[#242F41]/75 mt-1 italic">Note: {b.dietaryOrNotes}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        aria-label={`Status for ${b.referenceCode}`}
                        value={b.status}
                        onChange={async (e) => {
                          await updateBookingRecord(
                            b.id,
                            e.target.value as BookingStatus,
                            b.internalNotes
                          );
                          onNotice(`Updated booking ${b.referenceCode} to ${e.target.value}.`);
                        }}
                        className="border border-[#CBD5E1] rounded-[4px] px-2.5 py-1.5 text-xs font-semibold bg-[#F8FAFC]"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="waitlisted">Waitlisted</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                      <button
                        type="button"
                        aria-label={`Delete booking ${b.referenceCode}`}
                        onClick={async () => {
                          await deleteBookingRecord(b.id);
                          onNotice(`Deleted booking ${b.referenceCode}.`);
                        }}
                        className="p-1.5 text-[#991B1B] border border-[#CBD5E1] hover:border-[#991B1B] rounded-[4px]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUBVIEW 3: PAID COURSE ENROLMENTS */}
      {subView === 'enrolments' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#242F41]/80">
              Course enrolment orders, corporate invoice requests, and HRD Corp registrations.
            </p>
            {enrolments.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  downloadCsv(
                    `inq-course-enrolments-${new Date().toISOString().slice(0, 10)}.csv`,
                    formatEnrolmentsAsCsv(enrolments)
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-[#CBD5E1] bg-white hover:border-[#0B2545] rounded-[4px]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Export Enrolments CSV</span>
              </button>
            )}
          </div>

          {enrolments.length === 0 ? (
            <div className="border border-[#CBD5E1] bg-[#F8FAFC] rounded-[4px] p-8 text-center text-sm text-[#242F41]/75">
              No course enrolments submitted yet.
            </div>
          ) : (
            <div className="border border-[#CBD5E1] rounded-[4px] divide-y divide-[#CBD5E1] bg-white">
              {enrolments.map((enr) => (
                <div key={enr.id} className="p-4 space-y-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-[#8A6D1D] tabular-nums">
                        {enr.referenceCode} · {enr.participants} pax · {formatMyr(enr.totalAmountMyr)} ·{' '}
                        {PAYMENT_METHOD_LABELS[enr.paymentMethod]}
                      </p>
                      <p className="font-serif text-base font-semibold text-[#0B2545] mt-0.5">
                        {enr.participantName} — {enr.organisation}
                      </p>
                      <p className="text-xs text-[#242F41]/80 mt-0.5">
                        {enr.programmeTitle} · {enr.email} · {enr.contactNumber}
                      </p>
                      {enr.billingNotes && (
                        <p className="text-xs text-[#242F41]/75 mt-1 italic">
                          Billing note: {enr.billingNotes}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label={`Payment status for ${enr.referenceCode}`}
                        value={enr.paymentStatus}
                        onChange={async (e) => {
                          await updateEnrolmentRecord(
                            enr.id,
                            enr.status,
                            e.target.value as PaymentStatus,
                            enr.internalNotes
                          );
                          onNotice(`Updated payment status for ${enr.referenceCode}.`);
                        }}
                        className="border border-[#CBD5E1] rounded-[4px] px-2 py-1.5 text-xs font-semibold bg-[#F8FAFC]"
                      >
                        <option value="unpaid">Unpaid</option>
                        <option value="invoiced">Invoiced</option>
                        <option value="paid">Paid</option>
                        <option value="refunded">Refunded</option>
                      </select>
                      <select
                        aria-label={`Enrolment status for ${enr.referenceCode}`}
                        value={enr.status}
                        onChange={async (e) => {
                          await updateEnrolmentRecord(
                            enr.id,
                            e.target.value as EnrolmentStatus,
                            enr.paymentStatus,
                            enr.internalNotes
                          );
                          onNotice(`Updated enrolment status for ${enr.referenceCode}.`);
                        }}
                        className="border border-[#CBD5E1] rounded-[4px] px-2 py-1.5 text-xs font-semibold bg-white"
                      >
                        <option value="pending_payment">Pending Payment</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                      <button
                        type="button"
                        aria-label={`Delete enrolment ${enr.referenceCode}`}
                        onClick={async () => {
                          await deleteEnrolmentRecord(enr.id);
                          onNotice(`Deleted enrolment ${enr.referenceCode}.`);
                        }}
                        className="p-1.5 text-[#991B1B] border border-[#CBD5E1] hover:border-[#991B1B] rounded-[4px]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUBVIEW 4: CERTIFICATE ISSUER & REGISTRY */}
      {subView === 'certificates' && (
        <div className="space-y-5">
          <form
            onSubmit={handleIssueCertificate}
            className="border border-[#CBD5E1] bg-[#F8FAFC] rounded-[4px] p-5 space-y-4"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8A6D1D]">
                Section 13 &amp; Section 5.3 · Verifiable Certificate Issuer
              </p>
              <h3 className="mt-1 font-serif text-lg font-semibold text-[#0B2545]">
                Issue a New Official Certificate
              </h3>
              <p className="mt-1 text-xs text-[#242F41]/80">
                Every issued certificate receives a unique verification code (e.g.{' '}
                <code>INQ-CERT-2026-XXXXXX</code>) that employers or institutions can look up on
                Training &amp; Education. Accreditation claims must only be selected where formally
                approved.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                  Recipient Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={certRecipient}
                  onChange={(e) => setCertRecipient(e.target.value)}
                  placeholder="e.g. Puan Nurul Huda binti Ahmad"
                  className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                  Organisation
                </label>
                <input
                  type="text"
                  value={certOrg}
                  onChange={(e) => setCertOrg(e.target.value)}
                  placeholder="e.g. Yayasan Kebajikan Selangor"
                  className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                  Programme Title *
                </label>
                <select
                  value={certProgramme}
                  onChange={(e) => {
                    const selected = programmes.find((p) => p.title === e.target.value);
                    setCertProgramme(e.target.value);
                    if (selected) setCertCategory(selected.categoryLabel);
                  }}
                  className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
                >
                  {programmes.map((p) => (
                    <option key={p.id} value={p.title}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                  Completion Date *
                </label>
                <input
                  type="text"
                  required
                  value={certCompletionDate}
                  onChange={(e) => setCertCompletionDate(e.target.value)}
                  className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                  Accreditation &amp; Standing Disclosure (RFP Section 5.3) *
                </label>
                <select
                  value={certAccreditation}
                  onChange={(e) => setCertAccreditation(e.target.value)}
                  className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
                >
                  {ACCREDITATION_PRESETS.map((preset) => (
                    <option key={preset} value={preset}>
                      {preset}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                  Authorised Signatory Name *
                </label>
                <input
                  type="text"
                  required
                  value={certSignatoryName}
                  onChange={(e) => setCertSignatoryName(e.target.value)}
                  className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                  Signatory Role *
                </label>
                <input
                  type="text"
                  required
                  value={certSignatoryRole}
                  onChange={(e) => setCertSignatoryRole(e.target.value)}
                  className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={issuingCert}
                className="inline-flex items-center gap-1.5 bg-[#8A6D1D] hover:bg-[#725916] disabled:opacity-60 text-white text-xs font-semibold px-4 py-2.5 rounded-[4px]"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>{issuingCert ? 'Issuing Certificate...' : 'Issue Verifiable Certificate'}</span>
              </button>
            </div>
          </form>

          {certificates.length === 0 ? (
            <div className="border border-[#CBD5E1] bg-white rounded-[4px] p-6 text-center text-sm text-[#242F41]/75">
              No certificates issued yet.
            </div>
          ) : (
            <div className="border border-[#CBD5E1] rounded-[4px] divide-y divide-[#CBD5E1] bg-white">
              {certificates.map((cert) => (
                <div
                  key={cert.certificateId}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-semibold text-[#8A6D1D] font-mono">
                      {cert.certificateId} ·{' '}
                      <span
                        className={cert.status === 'valid' ? 'text-[#166534]' : 'text-[#991B1B]'}
                      >
                        {cert.status.toUpperCase()}
                      </span>
                    </p>
                    <p className="font-serif text-base font-semibold text-[#0B2545] mt-0.5">
                      {cert.recipientName}
                      {cert.organisation ? ` — ${cert.organisation}` : ''}
                    </p>
                    <p className="text-xs text-[#242F41]/80">
                      {cert.programmeTitle} · Completed {cert.completionDate}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleDownloadPrintableCertificate(cert)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold border border-[#CBD5E1] hover:border-[#0B2545] rounded-[4px]"
                    >
                      <Printer className="h-3.5 w-3.5 text-[#8A6D1D]" aria-hidden="true" />
                      <span>Print</span>
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const nextStatus = cert.status === 'valid' ? 'revoked' : 'valid';
                        await updateCertificateStatus(
                          cert.certificateId,
                          nextStatus,
                          cert.accreditationNote
                        );
                        onNotice(`Certificate ${cert.certificateId} marked as ${nextStatus}.`);
                      }}
                      className="px-2.5 py-1.5 text-xs font-semibold border border-[#CBD5E1] hover:border-[#8A6D1D] rounded-[4px]"
                    >
                      {cert.status === 'valid' ? 'Revoke' : 'Reinstate'}
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete certificate ${cert.certificateId}`}
                      onClick={async () => {
                        await deleteCertificateRecord(cert.certificateId);
                        onNotice(`Deleted certificate ${cert.certificateId}.`);
                      }}
                      className="p-1.5 text-[#991B1B] border border-[#CBD5E1] hover:border-[#991B1B] rounded-[4px]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
