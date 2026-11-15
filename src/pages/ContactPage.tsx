import React, { useState } from 'react';
import { CheckCircle2, Download, ExternalLink, Video } from 'lucide-react';
import { CONTACT_INFO, type EnquiryType } from '../data/instituteData';
import {
  validateContactForm,
  type ContactFormErrors,
  type ContactFormValues,
} from '../lib/filters';

const INITIAL_FORM: ContactFormValues = {
  name: '',
  organisation: '',
  email: '',
  phone: '',
  enquiryType: '',
  message: '',
};

export function ContactPage() {
  const [values, setValues] = useState<ContactFormValues>(INITIAL_FORM);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [submittedValues, setSubmittedValues] = useState<ContactFormValues | null>(null);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateContactForm(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length === 0) {
      setSubmittedValues(values);
    }
  };

  return (
    <div>
      {/* Header */}
      <section className="border-b border-[#CBD5E1] bg-white">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-12 lg:py-14">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5D4F8A]">
            {CONTACT_INFO.eyebrow}
          </p>
          <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold text-[#242F41] max-w-3xl leading-tight">
            {CONTACT_INFO.headline}
          </h1>
          <p className="mt-4 text-[18px] text-[#242F41]/85 max-w-[64ch] leading-relaxed">
            {CONTACT_INFO.intro}
          </p>
        </div>
      </section>

      {/* Form + Institutional Office Info */}
      <section className="bg-[#F5F6F7]">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 border border-[#CBD5E1] bg-white rounded-[4px] p-6 sm:p-8">
              <h2 className="font-serif text-2xl font-semibold text-[#242F41] pb-4 border-b border-[#CBD5E1]">
                Enquiry Form
              </h2>

              {submittedValues ? (
                <div
                  role="status"
                  className="mt-6 border border-[#3F6B80] bg-[#F5F6F7] rounded-[4px] p-6"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="h-5 w-5 text-[#3F6B80] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <h3 className="font-serif text-xl font-semibold text-[#242F41]">
                        Enquiry validated (No data sent)
                      </h3>
                      <p className="mt-2 text-[16px] text-[#242F41]/85 leading-relaxed">
                        Thank you, {submittedValues.name} ({submittedValues.organisation}). Your{' '}
                        <span className="font-semibold">{submittedValues.enquiryType}</span>{' '}
                        enquiry has been checked client-side for this design prototype. Nothing was
                        transmitted to a server.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSubmittedValues(null);
                          setValues(INITIAL_FORM);
                          setErrors({});
                        }}
                        className="mt-5 inline-flex items-center bg-[#242F41] text-white text-sm font-medium px-4 py-2.5 rounded-[4px]"
                      >
                        Clear and start a new enquiry
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-sm font-semibold text-[#242F41]"
                      >
                        Name <span aria-hidden="true">*</span>
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={values.name}
                        onChange={(e) => setValues({ ...values, name: e.target.value })}
                        aria-invalid={Boolean(errors.name)}
                        className="mt-1.5 w-full border border-[#242F41]/30 rounded-[4px] px-3.5 py-2.5 text-[16px] text-[#242F41]"
                      />
                      {errors.name && (
                        <p className="mt-1 text-sm text-[#991B1B]" role="alert">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-org"
                        className="block text-sm font-semibold text-[#242F41]"
                      >
                        Organisation <span aria-hidden="true">*</span>
                      </label>
                      <input
                        id="contact-org"
                        type="text"
                        value={values.organisation}
                        onChange={(e) => setValues({ ...values, organisation: e.target.value })}
                        aria-invalid={Boolean(errors.organisation)}
                        className="mt-1.5 w-full border border-[#242F41]/30 rounded-[4px] px-3.5 py-2.5 text-[16px] text-[#242F41]"
                      />
                      {errors.organisation && (
                        <p className="mt-1 text-sm text-[#991B1B]" role="alert">
                          {errors.organisation}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-sm font-semibold text-[#242F41]"
                      >
                        Email <span aria-hidden="true">*</span>
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={values.email}
                        onChange={(e) => setValues({ ...values, email: e.target.value })}
                        aria-invalid={Boolean(errors.email)}
                        className="mt-1.5 w-full border border-[#242F41]/30 rounded-[4px] px-3.5 py-2.5 text-[16px] text-[#242F41]"
                      />
                      {errors.email && (
                        <p className="mt-1 text-sm text-[#991B1B]" role="alert">
                          {errors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="block text-sm font-semibold text-[#242F41]"
                      >
                        Phone
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        value={values.phone}
                        onChange={(e) => setValues({ ...values, phone: e.target.value })}
                        aria-invalid={Boolean(errors.phone)}
                        className="mt-1.5 w-full border border-[#242F41]/30 rounded-[4px] px-3.5 py-2.5 text-[16px] text-[#242F41]"
                      />
                      {errors.phone && (
                        <p className="mt-1 text-sm text-[#991B1B]" role="alert">
                          {errors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-type"
                      className="block text-sm font-semibold text-[#242F41]"
                    >
                      Enquiry type <span aria-hidden="true">*</span>
                    </label>
                    <select
                      id="contact-type"
                      value={values.enquiryType}
                      onChange={(e) =>
                        setValues({ ...values, enquiryType: e.target.value as EnquiryType | '' })
                      }
                      aria-invalid={Boolean(errors.enquiryType)}
                      className="mt-1.5 w-full border border-[#242F41]/30 rounded-[4px] px-3.5 py-2.5 text-[16px] text-[#242F41] bg-white"
                    >
                      <option value="">Select enquiry type</option>
                      {CONTACT_INFO.enquiryTypes.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                    {errors.enquiryType && (
                      <p className="mt-1 text-sm text-[#991B1B]" role="alert">
                        {errors.enquiryType}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-sm font-semibold text-[#242F41]"
                    >
                      Message <span aria-hidden="true">*</span>
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      value={values.message}
                      onChange={(e) => setValues({ ...values, message: e.target.value })}
                      aria-invalid={Boolean(errors.message)}
                      className="mt-1.5 w-full border border-[#242F41]/30 rounded-[4px] px-3.5 py-2.5 text-[16px] text-[#242F41]"
                    />
                    {errors.message && (
                      <p className="mt-1 text-sm text-[#991B1B]" role="alert">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center bg-[#BE9A87] hover:bg-[#B18A75] text-[#242F41] font-semibold text-[15px] px-6 py-3 rounded-[4px] transition-colors duration-150"
                  >
                    Send enquiry
                  </button>
                </form>
              )}
            </div>

            {/* Institutional Details Sidebar */}
            <aside className="lg:col-span-5 space-y-6">
              <div className="border border-[#CBD5E1] bg-white rounded-[4px] p-6 space-y-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#5D4F8A]">
                    {CONTACT_INFO.officeLabel}
                  </p>
                  <p className="mt-2 font-serif text-xl font-semibold text-[#242F41]">
                    {CONTACT_INFO.contactName}
                  </p>
                  <p className="text-sm font-medium text-[#5D4F8A]">
                    {CONTACT_INFO.contactRole}
                  </p>
                  <address className="mt-3 not-italic text-[16px] text-[#242F41]/85 leading-relaxed">
                    {CONTACT_INFO.officeAddress.map((line) => (
                      <div key={line}>{line}</div>
                    ))}
                  </address>
                </div>

                <div className="pt-5 border-t border-[#CBD5E1] space-y-3.5 text-[16px]">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-[#242F41]/70">
                      Direct Email
                    </p>
                    <a
                      href={`mailto:${CONTACT_INFO.email}`}
                      className="font-medium text-[#3F6B80] hover:text-[#242F41] underline underline-offset-4 break-all"
                    >
                      {CONTACT_INFO.email}
                    </a>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wider text-[#242F41]/70">Telephone</p>
                    <a
                      href={`tel:${CONTACT_INFO.phone}`}
                      className="font-medium text-[#242F41] hover:text-[#3F6B80] tabular-nums"
                    >
                      {CONTACT_INFO.phone}
                    </a>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wider text-[#242F41]/70">
                      Online Consultation Room
                    </p>
                    <a
                      href={CONTACT_INFO.skypeInvite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-medium text-[#3F6B80] hover:text-[#242F41] underline underline-offset-4"
                    >
                      <Video className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Join Skype Consultation Invite</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wider text-[#242F41]/70">
                      Office Hours
                    </p>
                    <p className="text-[#242F41]/85">{CONTACT_INFO.officeHours}</p>
                  </div>
                </div>
              </div>

              <div className="border border-[#CBD5E1] bg-white rounded-[4px] p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#5D4F8A]">
                  Institutional Document
                </p>
                <h3 className="mt-1.5 font-serif text-lg font-semibold text-[#242F41]">
                  IBM Intuitive Quotient Prospectus (Jan 2020)
                </h3>
                <p className="mt-2 text-sm text-[#242F41]/80 leading-relaxed">
                  Review the full briefing deck detailing our Five Deliverables, RBCS consulting,
                  RBLD learning strategies, and founding charter.
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <a
                    href={CONTACT_INFO.prospectusUrl}
                    download="IBM-Intuitive-Quotient-Prospectus.pdf"
                    className="inline-flex items-center gap-2 bg-[#242F41] hover:bg-[#1B2432] text-white font-semibold text-sm px-4 py-2.5 rounded-[4px] transition-colors duration-150 sm:whitespace-nowrap"
                  >
                    <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{CONTACT_INFO.prospectusLabel}</span>
                  </a>
                  <a
                    href={CONTACT_INFO.prospectusUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 border border-[#242F41]/30 hover:border-[#242F41] text-[#242F41] font-medium text-sm px-3.5 py-2.5 rounded-[4px] transition-colors duration-150 whitespace-nowrap"
                  >
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Open PDF</span>
                  </a>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
