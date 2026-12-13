import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, CreditCard, ShieldCheck, X } from 'lucide-react';
import type { ProgrammeItem } from '../data/instituteData';
import { useContentStore } from '../lib/contentStore';
import {
  PAYMENT_METHOD_LABELS,
  calculateEnrolmentTotalMyr,
  formatMyr,
  type EnrolmentPaymentMethod,
} from '../lib/phase2Utils';

interface CourseCheckoutModalProps {
  programme: ProgrammeItem | null;
  onClose: () => void;
}

export function CourseCheckoutModal({ programme, onClose }: CourseCheckoutModalProps) {
  const { submitCourseEnrolment, phase2Settings } = useContentStore();

  const [participantName, setParticipantName] = useState('');
  const [organisation, setOrganisation] = useState('');
  const [email, setEmail] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [participants, setParticipants] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<EnrolmentPaymentMethod>('corporate_invoice');
  const [billingNotes, setBillingNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<{
    referenceCode: string;
    totalAmountMyr: number;
    participants: number;
  } | null>(null);

  useEffect(() => {
    if (!programme) return;
    setError(null);
    setConfirmed(null);
    setParticipants(1);
  }, [programme?.id]);

  useEffect(() => {
    if (!programme) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [programme, onClose]);

  const unitFee = programme?.feeMyr ?? 0;
  const totalAmount = useMemo(
    () => calculateEnrolmentTotalMyr(unitFee, participants),
    [unitFee, participants]
  );

  if (!programme) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (
      participantName.trim().length < 2 ||
      organisation.trim().length < 2 ||
      !email.includes('@') ||
      contactNumber.trim().length < 5
    ) {
      setError('Please complete participant/coordinator name, organisation, email, and phone.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitCourseEnrolment({
        programmeId: programme.id,
        programmeTitle: programme.title,
        participantName,
        organisation,
        email,
        contactNumber,
        participants,
        unitFeeMyr: unitFee,
        paymentMethod,
        billingNotes,
      });
      setConfirmed({ ...result, participants });
    } catch {
      setError('Could not submit enrolment right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="course-checkout-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#182230]/65 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white border border-[#CBD5E1] rounded-[4px] w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-xl">
        <div className="px-6 py-4 bg-[#0B2545] text-white flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#DEC084]">
              Programme Enrolment &amp; Pro-Forma Checkout
            </p>
            <h2 id="course-checkout-title" className="mt-1 font-serif text-xl font-semibold text-white">
              {programme.title}
            </h2>
            <p className="mt-1 text-xs text-white/80">
              Category {programme.categoryCode} · {programme.deliveryFormat} · {programme.platformRoute}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close enrolment checkout"
            className="p-2 rounded-[4px] border border-white/25 text-white hover:bg-white/10 shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          {confirmed ? (
            <div className="border border-[#166534]/35 bg-[#F0FDF4] rounded-[4px] p-6 space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-6 w-6 text-[#166534] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#166534]">
                    Enrolment Order Recorded
                  </p>
                  <h3 className="mt-1 font-serif text-xl font-semibold text-[#0B2545]">
                    Order Reference: <span className="font-mono">{confirmed.referenceCode}</span>
                  </h3>
                  <p className="mt-2 text-sm text-[#242F41]/90">
                    <strong>{confirmed.participants}</strong>{' '}
                    {confirmed.participants === 1 ? 'participant' : 'participants'} · Estimated
                    Total: <strong>{formatMyr(confirmed.totalAmountMyr)}</strong> (
                    {PAYMENT_METHOD_LABELS[paymentMethod]})
                  </p>
                  <div className="mt-3 p-3.5 bg-white border border-[#CBD5E1] rounded-[4px] text-xs text-[#242F41]/85 leading-relaxed">
                    <p className="font-semibold text-[#0B2545]">Next Step — Billing &amp; LMS Onboarding:</p>
                    <p className="mt-1">{phase2Settings.bankTransferInstructions}</p>
                  </div>
                </div>
              </div>
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="bg-[#0B2545] hover:bg-[#182230] text-white text-sm font-semibold px-4 py-2.5 rounded-[4px]"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Fee Breakdown Banner */}
              <div className="border border-[#8A6D1D]/50 bg-[#F8FAFC] rounded-[4px] p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#8A6D1D]">
                    Indicative Programme Fee
                  </p>
                  <p className="mt-0.5 text-sm text-[#242F41]">
                    <strong className="tabular-nums">{formatMyr(unitFee)}</strong> per participant ×{' '}
                    <strong className="tabular-nums">{participants}</strong>
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs uppercase tracking-wider text-[#242F41]/70">Estimated Total</p>
                  <p className="font-serif text-2xl font-semibold text-[#0B2545] tabular-nums">
                    {formatMyr(totalAmount)}
                  </p>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="border border-[#991B1B]/40 bg-[#FEF2F2] text-[#991B1B] rounded-[4px] px-3.5 py-2.5 text-sm"
                >
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="enr-name"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80"
                  >
                    Participant / Training Coordinator *
                  </label>
                  <input
                    id="enr-name"
                    type="text"
                    required
                    value={participantName}
                    onChange={(e) => setParticipantName(e.target.value)}
                    placeholder="Full name & title"
                    className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="enr-org"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80"
                  >
                    Organisation / Sponsor *
                  </label>
                  <input
                    id="enr-org"
                    type="text"
                    required
                    value={organisation}
                    onChange={(e) => setOrganisation(e.target.value)}
                    placeholder="Company, agency, university, or NGO"
                    className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="enr-email"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80"
                  >
                    Billing / Official Email *
                  </label>
                  <input
                    id="enr-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="finance@organisation.org.my"
                    className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="enr-phone"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80"
                  >
                    Contact Number *
                  </label>
                  <input
                    id="enr-phone"
                    type="tel"
                    required
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    placeholder="+60 12-345 6789"
                    className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="enr-pax"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80"
                  >
                    Participants (1–100) *
                  </label>
                  <input
                    id="enr-pax"
                    type="number"
                    min={1}
                    max={100}
                    required
                    value={participants}
                    onChange={(e) =>
                      setParticipants(Math.max(1, Math.min(100, Number(e.target.value) || 1)))
                    }
                    className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2.5 text-sm tabular-nums"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="enr-method"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80"
                  >
                    Preferred Settlement Route *
                  </label>
                  <select
                    id="enr-method"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as EnrolmentPaymentMethod)}
                    className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2.5 text-sm"
                  >
                    <option value="corporate_invoice">{PAYMENT_METHOD_LABELS.corporate_invoice}</option>
                    <option value="hrd_corp">{PAYMENT_METHOD_LABELS.hrd_corp}</option>
                    <option value="fpx_card_request">{PAYMENT_METHOD_LABELS.fpx_card_request}</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="enr-notes"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80"
                >
                  Purchase Order / HRD Corp / Cohort Date Preference (Optional)
                </label>
                <textarea
                  id="enr-notes"
                  rows={2}
                  value={billingNotes}
                  onChange={(e) => setBillingNotes(e.target.value)}
                  placeholder="Optional PO number, preferred intake month, or billing entity address..."
                  className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
                />
              </div>

              <div className="flex items-start gap-2 text-xs text-[#242F41]/75 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[4px] p-3">
                <ShieldCheck className="h-4 w-4 text-[#8A6D1D] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  No credit card or banking credentials are collected on this form. Invoices and
                  verified payment links are issued directly by the InQ Secretariat.
                </span>
              </div>

              <div className="pt-1 flex flex-wrap items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="border border-[#CBD5E1] bg-white hover:border-[#242F41] text-[#242F41] text-sm font-medium px-4 py-2.5 rounded-[4px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 bg-[#8A6D1D] hover:bg-[#725916] disabled:opacity-60 text-white text-sm font-semibold px-5 py-2.5 rounded-[4px]"
                >
                  <CreditCard className="h-4 w-4" aria-hidden="true" />
                  <span>{submitting ? 'Generating Order...' : 'Submit Enrolment & Request Invoice'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
