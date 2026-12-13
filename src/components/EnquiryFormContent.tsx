import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Mail, ShieldCheck } from 'lucide-react';
import type { EnquiryServiceInterest } from '../data/instituteData';
import { useContentStore, type SubmitEnquiryResult } from '../lib/contentStore';
import {
  validateEnquiryForm,
  type EnquiryFormErrors,
  type EnquiryFormValues,
} from '../lib/filters';
import { SocialIcon } from './SocialIcon';

export const ENQUIRY_SERVICE_OPTIONS: EnquiryServiceInterest[] = [
  'Training Programme',
  'Research Collaboration',
  'Institutional Advisory',
  'Event Registration / Enquiry',
  'Other',
];

interface EnquiryFormContentProps {
  idPrefix: string;
  initialService?: EnquiryServiceInterest | '';
  initialSubject?: string;
  initialAudience?: string;
  initialMessage?: string;
  compact?: boolean;
}

export function EnquiryFormContent({
  idPrefix,
  initialService = '',
  initialSubject = '',
  initialAudience = '',
  initialMessage = '',
  compact = false,
}: EnquiryFormContentProps) {
  const { audienceOptions, siteIdentity, submitEnquiry } = useContentStore();
  const [challengeSeed, setChallengeSeed] = useState<{ a: number; b: number }>({ a: 4, b: 3 });

  const resolvedInitialMessage =
    initialMessage || (initialSubject ? `Enquiry regarding: ${initialSubject}` : '');

  const [values, setValues] = useState<EnquiryFormValues>({
    nameAndDesignation: '',
    organisation: '',
    audienceType: initialAudience,
    email: '',
    contactNumber: '',
    serviceInterest: initialService,
    expectedParticipants: '',
    message: resolvedInitialMessage,
    spamAnswer: '',
    honeypot: '',
  });
  const [errors, setErrors] = useState<EnquiryFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedState, setSubmittedState] = useState<{
    values: EnquiryFormValues;
    result: SubmitEnquiryResult;
  } | null>(null);

  useEffect(() => {
    if (initialService || initialSubject || initialAudience || initialMessage) {
      setSubmittedState(null);
      setErrors({});
      setSubmitError(null);
      setValues((prev) => ({
        ...prev,
        audienceType: initialAudience || prev.audienceType || '',
        serviceInterest: initialService || prev.serviceInterest,
        message:
          initialMessage ||
          (initialSubject ? `Enquiry regarding: ${initialSubject}` : prev.message),
      }));
    }
  }, [initialService, initialSubject, initialAudience, initialMessage]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);
    const expectedAnswer = String(challengeSeed.a + challengeSeed.b);
    const validationErrors = validateEnquiryForm(values, expectedAnswer);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitEnquiry({
        nameAndDesignation: values.nameAndDesignation,
        organisation: values.organisation,
        audienceType: values.audienceType ?? '',
        email: values.email,
        contactNumber: values.contactNumber,
        serviceInterest: values.serviceInterest,
        expectedParticipants: values.expectedParticipants,
        message: values.message,
        honeypot: values.honeypot,
      });
      setSubmittedState({ values, result });
    } catch {
      setSubmitError(
        'We could not record your enquiry right now. Please try again or contact InQ directly via email or WhatsApp.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const buildMailtoHref = (data: EnquiryFormValues, referenceCode: string) => {
    const subject = `[InQ Enquiry ${referenceCode}] ${data.serviceInterest || 'General'} — ${data.organisation}`;
    const body = [
      `Reference Code: ${referenceCode}`,
      `Name & Designation: ${data.nameAndDesignation}`,
      `Organisation: ${data.organisation}`,
      `Representing: ${data.audienceType || 'Not specified'}`,
      `Email: ${data.email}`,
      `Contact Number: ${data.contactNumber}`,
      `Service of Interest: ${data.serviceInterest}`,
      `Expected Participants: ${data.expectedParticipants || 'Not specified'}`,
      ``,
      `Message / Special Requirements:`,
      data.message,
    ].join('\n');
    return `mailto:${siteIdentity.email}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;
  };

  if (submittedState) {
    const { values: submittedValues, result } = submittedState;
    return (
      <div
        role="status"
        className="border border-[#8A6D1D] bg-[#F8FAFC] rounded-[4px] p-6"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2
            className="h-5 w-5 text-[#8A6D1D] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8A6D1D] tabular-nums">
              Reference {result.referenceCode}
            </p>
            <h3 className="mt-1 font-serif text-xl font-semibold text-[#0B2545]">
              Enquiry Recorded in InQ Desk Inbox
            </h3>
            <p className="mt-2 text-[15px] text-[#242F41]/85 leading-relaxed">
              Thank you, <span className="font-semibold">{submittedValues.nameAndDesignation}</span>{' '}
              ({submittedValues.organisation}). Your enquiry regarding{' '}
              <span className="font-semibold">{submittedValues.serviceInterest}</span> has been
              saved to InQ’s institutional inbox
              {result.emailDispatched
                ? ' and an automated email notification has been sent to our desk.'
                : ' for coordinator review.'}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href={buildMailtoHref(submittedValues, result.referenceCode)}
                className="inline-flex items-center gap-2 bg-[#8A6D1D] hover:bg-[#725916] text-white text-sm font-semibold px-4 py-2.5 min-h-[44px] rounded-[4px] transition-colors whitespace-nowrap"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>Send Copy via Email App</span>
              </a>
              {siteIdentity.whatsappUrl && (
                <a
                  href={siteIdentity.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#0B2545] hover:bg-[#182230] text-white text-sm font-medium px-4 py-2.5 min-h-[44px] rounded-[4px] transition-colors whitespace-nowrap"
                >
                  <SocialIcon platform="whatsapp" className="h-4 w-4 text-[#DEC084]" />
                  <span>WhatsApp Desk</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => {
                  setSubmittedState(null);
                  setValues({
                    nameAndDesignation: '',
                    organisation: '',
                    audienceType: '',
                    email: '',
                    contactNumber: '',
                    serviceInterest: '',
                    expectedParticipants: '',
                    message: '',
                    spamAnswer: '',
                    honeypot: '',
                  });
                  setChallengeSeed({ a: 5, b: 4 });
                }}
                className="border border-[#CBD5E1] bg-white hover:border-[#242F41] text-[#242F41] text-sm font-medium px-4 py-2.5 min-h-[44px] rounded-[4px] transition-colors whitespace-nowrap"
              >
                Submit another
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={compact ? 'space-y-4' : 'space-y-5'}>
      {submitError && (
        <div
          role="alert"
          className="border border-[#991B1B]/40 bg-[#FEF2F2] text-[#991B1B] rounded-[4px] px-4 py-3 text-sm"
        >
          {submitError}
        </div>
      )}

      {/* Honeypot */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor={`${idPrefix}-website`}>Leave empty</label>
        <input
          id={`${idPrefix}-website`}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.honeypot}
          onChange={(e) => setValues({ ...values, honeypot: e.target.value })}
        />
      </div>

      <div className={`grid grid-cols-1 ${compact ? 'gap-4' : 'sm:grid-cols-2 gap-5'}`}>
        <div>
          <label htmlFor={`${idPrefix}-name`} className="block text-sm font-semibold text-[#242F41]">
            1. Name and designation <span aria-hidden="true">*</span>
          </label>
          <input
            id={`${idPrefix}-name`}
            type="text"
            maxLength={160}
            placeholder="e.g. Ahmad Razak, Head of L&D"
            value={values.nameAndDesignation}
            onChange={(e) => setValues({ ...values, nameAndDesignation: e.target.value })}
            aria-invalid={Boolean(errors.nameAndDesignation)}
            className="mt-1.5 w-full border border-[#CBD5E1] focus:border-[#8A6D1D] rounded-[4px] px-3.5 py-2.5 text-[15px] text-[#242F41] bg-white"
          />
          {errors.nameAndDesignation && (
            <p className="mt-1 text-xs text-[#991B1B]" role="alert">
              {errors.nameAndDesignation}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={`${idPrefix}-org`} className="block text-sm font-semibold text-[#242F41]">
            2. Organisation <span aria-hidden="true">*</span>
          </label>
          <input
            id={`${idPrefix}-org`}
            type="text"
            maxLength={180}
            value={values.organisation}
            onChange={(e) => setValues({ ...values, organisation: e.target.value })}
            aria-invalid={Boolean(errors.organisation)}
            className="mt-1.5 w-full border border-[#CBD5E1] focus:border-[#8A6D1D] rounded-[4px] px-3.5 py-2.5 text-[15px] text-[#242F41] bg-white"
          />
          {errors.organisation && (
            <p className="mt-1 text-xs text-[#991B1B]" role="alert">
              {errors.organisation}
            </p>
          )}
        </div>
      </div>

      <div className={`grid grid-cols-1 ${compact ? 'sm:grid-cols-2 gap-4' : 'sm:grid-cols-2 gap-5'}`}>
        <div>
          <label htmlFor={`${idPrefix}-email`} className="block text-sm font-semibold text-[#242F41]">
            3. Email address <span aria-hidden="true">*</span>
          </label>
          <input
            id={`${idPrefix}-email`}
            type="email"
            maxLength={160}
            value={values.email}
            onChange={(e) => setValues({ ...values, email: e.target.value })}
            aria-invalid={Boolean(errors.email)}
            className="mt-1.5 w-full border border-[#CBD5E1] focus:border-[#8A6D1D] rounded-[4px] px-3.5 py-2.5 text-[15px] text-[#242F41] bg-white"
          />
          {errors.email && (
            <p className="mt-1 text-xs text-[#991B1B]" role="alert">
              {errors.email}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={`${idPrefix}-phone`} className="block text-sm font-semibold text-[#242F41]">
            4. Contact number <span aria-hidden="true">*</span>
          </label>
          <input
            id={`${idPrefix}-phone`}
            type="tel"
            maxLength={60}
            placeholder="+60 12-..."
            value={values.contactNumber}
            onChange={(e) => setValues({ ...values, contactNumber: e.target.value })}
            aria-invalid={Boolean(errors.contactNumber)}
            className="mt-1.5 w-full border border-[#CBD5E1] focus:border-[#8A6D1D] rounded-[4px] px-3.5 py-2.5 text-[15px] text-[#242F41] bg-white"
          />
          {errors.contactNumber && (
            <p className="mt-1 text-xs text-[#991B1B]" role="alert">
              {errors.contactNumber}
            </p>
          )}
        </div>
      </div>

      <div className={`grid grid-cols-1 ${compact ? 'sm:grid-cols-2 gap-4' : 'sm:grid-cols-2 gap-5'}`}>
        <div>
          <label htmlFor={`${idPrefix}-service`} className="block text-sm font-semibold text-[#242F41]">
            5. Service of interest <span aria-hidden="true">*</span>
          </label>
          <select
            id={`${idPrefix}-service`}
            value={values.serviceInterest}
            onChange={(e) =>
              setValues({
                ...values,
                serviceInterest: e.target.value as EnquiryServiceInterest | '',
              })
            }
            aria-invalid={Boolean(errors.serviceInterest)}
            className="mt-1.5 w-full border border-[#CBD5E1] focus:border-[#8A6D1D] bg-white rounded-[4px] px-3.5 py-2.5 text-[15px] text-[#242F41]"
          >
            <option value="">Select training, research or advisory</option>
            {ENQUIRY_SERVICE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
          {errors.serviceInterest && (
            <p className="mt-1 text-xs text-[#991B1B]" role="alert">
              {errors.serviceInterest}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-participants`}
            className="block text-sm font-semibold text-[#242F41]"
          >
            6. Expected participants
          </label>
          <input
            id={`${idPrefix}-participants`}
            type="number"
            min={1}
            placeholder="e.g. 25"
            value={values.expectedParticipants}
            onChange={(e) => setValues({ ...values, expectedParticipants: e.target.value })}
            aria-invalid={Boolean(errors.expectedParticipants)}
            className="mt-1.5 w-full border border-[#CBD5E1] focus:border-[#8A6D1D] rounded-[4px] px-3.5 py-2.5 text-[15px] text-[#242F41] bg-white tabular-nums"
          />
          {errors.expectedParticipants && (
            <p className="mt-1 text-xs text-[#991B1B]" role="alert">
              {errors.expectedParticipants}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor={`${idPrefix}-audience`} className="block text-sm font-semibold text-[#242F41]">
          Representing / Audience type
        </label>
        <select
          id={`${idPrefix}-audience`}
          value={values.audienceType ?? ''}
          onChange={(e) => setValues({ ...values, audienceType: e.target.value })}
          className="mt-1.5 w-full border border-[#CBD5E1] focus:border-[#8A6D1D] bg-white rounded-[4px] px-3.5 py-2.5 text-[15px] text-[#242F41]"
        >
          <option value="">Select organisation category (optional)</option>
          {audienceOptions.map((opt) => (
            <option key={opt.id} value={opt.label}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor={`${idPrefix}-message`} className="block text-sm font-semibold text-[#242F41]">
          7. Message or special requirements <span aria-hidden="true">*</span>
        </label>
        <textarea
          id={`${idPrefix}-message`}
          rows={compact ? 3 : 4}
          maxLength={2500}
          value={values.message}
          onChange={(e) => setValues({ ...values, message: e.target.value })}
          aria-invalid={Boolean(errors.message)}
          className="mt-1.5 w-full border border-[#CBD5E1] focus:border-[#8A6D1D] rounded-[4px] px-3.5 py-2.5 text-[15px] text-[#242F41] bg-white"
        />
        {errors.message && (
          <p className="mt-1 text-xs text-[#991B1B]" role="alert">
            {errors.message}
          </p>
        )}
      </div>

      <div className="pt-3 border-t border-[#E2E8F0] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <label
            htmlFor={`${idPrefix}-spam`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#242F41]"
          >
            <ShieldCheck className="h-4 w-4 text-[#8A6D1D]" aria-hidden="true" />
            <span>
              Spam verification: What is {challengeSeed.a} + {challengeSeed.b}?{' '}
              <span aria-hidden="true">*</span>
            </span>
          </label>
          <input
            id={`${idPrefix}-spam`}
            type="text"
            inputMode="numeric"
            value={values.spamAnswer}
            onChange={(e) => setValues({ ...values, spamAnswer: e.target.value })}
            aria-invalid={Boolean(errors.spamAnswer)}
            className="mt-1.5 w-36 block border border-[#CBD5E1] focus:border-[#8A6D1D] rounded-[4px] px-3.5 py-2 text-[15px] text-[#242F41] bg-white tabular-nums"
          />
          {errors.spamAnswer && (
            <p className="mt-1 text-xs text-[#991B1B]" role="alert">
              {errors.spamAnswer}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 bg-[#8A6D1D] hover:bg-[#725916] disabled:opacity-60 text-white font-semibold text-[15px] px-5 py-3 min-h-[44px] rounded-[4px] transition-colors whitespace-nowrap shrink-0"
        >
          <span>{submitting ? 'Submitting Enquiry...' : 'Submit Institutional Enquiry'}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
