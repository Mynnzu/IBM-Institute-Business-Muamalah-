import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Download } from 'lucide-react';
import { PROGRAMMES } from '../data/instituteData';
import { validateQuickEnquiry, type QuickEnquiryErrors, type QuickEnquiryValues } from '../lib/filters';
import { Link } from '../lib/router';
import { PrintButton } from '../components/PrintButton';
import { SampleTag } from '../components/SampleTag';

export function ProgrammePage({ slug }: { slug?: string }) {
  const programme = PROGRAMMES.find((item) => item.slug === slug) ?? PROGRAMMES[0];

  const [brochureNotice, setBrochureNotice] = useState(false);
  const [formValues, setFormValues] = useState<QuickEnquiryValues>({
    name: '',
    organisation: '',
    email: '',
    notes: '',
  });
  const [errors, setErrors] = useState<QuickEnquiryErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const scrollToEnquiry = () => {
    const target = document.getElementById('programme-enquiry');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
      const nameInput = document.getElementById('prog-name');
      if (nameInput instanceof HTMLInputElement) {
        nameInput.focus({ preventScroll: true });
      }
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateQuickEnquiry(formValues);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length === 0) {
      setSubmitted(true);
    }
  };

  return (
    <div>
      {/* Header */}
      <section className="border-b border-[#CBD5E1] bg-white">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-12">
          <Link
            to="/learning"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#3F6B80] hover:text-[#242F41] underline underline-offset-4"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to learning catalogue</span>
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5D4F8A]">
              {programme.category} · {programme.deliveryMode}
            </span>
            {programme.isSample && <SampleTag />}
          </div>

          <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold text-[#242F41] max-w-4xl leading-tight">
            {programme.title}
          </h1>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={scrollToEnquiry}
              className="inline-flex items-center bg-[#BE9A87] hover:bg-[#B18A75] text-[#242F41] font-semibold text-[15px] px-5 py-3 rounded-[4px] transition-colors duration-150"
            >
              Enquire about this programme
            </button>

            <button
              type="button"
              onClick={() => setBrochureNotice(true)}
              className="inline-flex items-center gap-2 border border-[#242F41]/30 hover:border-[#242F41] text-[#242F41] font-medium text-[15px] px-5 py-3 rounded-[4px] transition-colors duration-150"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download brochure</span>
            </button>

            <PrintButton label="Print specification" className="py-3 text-[15px]" />
          </div>

          {brochureNotice && (
            <div
              role="status"
              className="mt-4 max-w-xl border border-[#3F6B80] bg-[#F5F6F7] rounded-[4px] px-4 py-3 text-sm text-[#242F41]"
            >
              Prototype notice: brochure file{' '}
              <span className="font-semibold">{programme.brochureReference}</span> is a placeholder
              asset for design review; no file download is triggered.
            </div>
          )}
        </div>
      </section>

      {/* Main Content & Specification Grid */}
      <section className="border-b border-[#CBD5E1] bg-[#F5F6F7]">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-6">
              {/* Overview */}
              <div className="border border-[#CBD5E1] bg-white rounded-[4px] p-6 sm:p-7">
                <h2 className="font-serif text-2xl font-semibold text-[#242F41] pb-3 border-b border-[#CBD5E1]">
                  Overview
                </h2>
                <p className="mt-4 text-[17.5px] text-[#242F41]/85 leading-relaxed">
                  {programme.overview}
                </p>
              </div>

              {/* Learning outcomes (3 bullets) */}
              <div className="border border-[#CBD5E1] bg-white rounded-[4px] p-6 sm:p-7">
                <h2 className="font-serif text-2xl font-semibold text-[#242F41] pb-3 border-b border-[#CBD5E1]">
                  Learning Outcomes
                </h2>
                <p className="mt-3 text-sm text-[#242F41]/75">
                  Upon completion of this programme, participants will be able to:
                </p>
                <ul className="mt-4 space-y-3 list-disc pl-5 text-[17px] text-[#242F41]/85 leading-relaxed">
                  {programme.learningOutcomes.map((outcome) => (
                    <li key={outcome}>{outcome}</li>
                  ))}
                </ul>
              </div>

              {/* Delivery table */}
              <div className="border border-[#CBD5E1] bg-white rounded-[4px] p-6 sm:p-7">
                <h2 className="font-serif text-2xl font-semibold text-[#242F41] pb-3 border-b border-[#CBD5E1]">
                  Delivery Structure
                </h2>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#CBD5E1] bg-[#F5F6F7] text-xs uppercase tracking-wider text-[#242F41]/75">
                        <th className="py-3 px-3 font-semibold">Module / Component</th>
                        <th className="py-3 px-3 font-semibold">Online Hours</th>
                        <th className="py-3 px-3 font-semibold">Face-to-Face Days</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#CBD5E1] text-[16px]">
                      {programme.deliveryBreakdown.map((row) => (
                        <tr key={row.component}>
                          <td className="py-3.5 px-3 font-medium text-[#242F41]">
                            {row.component}
                          </td>
                          <td className="py-3.5 px-3 tabular-nums text-[#242F41]/85">
                            {row.onlineHours}
                          </td>
                          <td className="py-3.5 px-3 tabular-nums text-[#242F41]/85">
                            {row.faceToFaceDays}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Sidebar metadata: Entry, Assessment, Fee */}
            <aside className="lg:col-span-5">
              <div className="border border-[#CBD5E1] bg-white rounded-[4px] p-6 sm:p-7 divide-y divide-[#CBD5E1]">
                <div className="pb-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#5D4F8A]">
                    Programme Specification
                  </p>
                  <p className="mt-1 text-sm text-[#242F41]/75 tabular-nums">
                    Total duration: {programme.duration}
                  </p>
                </div>

                <div className="py-4">
                  <h3 className="font-serif text-lg font-semibold text-[#242F41]">
                    Designed For
                  </h3>
                  <p className="mt-1.5 text-[16px] text-[#242F41]/85 leading-relaxed">
                    {programme.targetAudience}
                  </p>
                </div>

                <div className="py-4">
                  <h3 className="font-serif text-lg font-semibold text-[#242F41]">
                    Entry Requirement
                  </h3>
                  <p className="mt-1.5 text-[16px] text-[#242F41]/85 leading-relaxed">
                    {programme.entryRequirement}
                  </p>
                </div>

                <div className="py-4">
                  <h3 className="font-serif text-lg font-semibold text-[#242F41]">Assessment</h3>
                  <p className="mt-1.5 text-[16px] text-[#242F41]/85 leading-relaxed">
                    {programme.assessment}
                  </p>
                </div>

                <div className="pt-4">
                  <h3 className="font-serif text-lg font-semibold text-[#242F41]">Fee</h3>
                  <p className="mt-1.5 text-[17px] font-semibold text-[#242F41] tabular-nums">
                    {programme.feeSample}
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Inline Programme Enquiry Form */}
      <section id="programme-enquiry" className="bg-white">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-14">
          <div className="max-w-2xl border border-[#CBD5E1] bg-[#F5F6F7] rounded-[4px] p-6 sm:p-8">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#242F41]">
              Enquire about this programme
            </h2>
            <p className="mt-2 text-[16.5px] text-[#242F41]/80">
              Register interest for upcoming cohorts or request an in-house delivery briefing for{' '}
              <span className="font-medium text-[#242F41]">{programme.title}</span>.
            </p>

            {submitted ? (
              <div
                role="status"
                className="mt-6 border border-[#3F6B80] bg-[#F5F6F7] rounded-[4px] p-6"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-[#3F6B80] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <h3 className="font-serif text-lg font-semibold text-[#242F41]">
                      Programme enquiry recorded (Prototype)
                    </h3>
                    <p className="mt-1 text-[16px] text-[#242F41]/85">
                      Thank you, {formValues.name}. Your enquiry regarding {programme.title} has
                      been validated locally. Nothing was transmitted over a network.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setFormValues({ name: '', organisation: '', email: '', notes: '' });
                      }}
                      className="mt-4 text-sm font-medium text-[#3F6B80] hover:text-[#242F41] underline underline-offset-4"
                    >
                      Submit another enquiry
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="prog-name" className="block text-sm font-semibold text-[#242F41]">
                      Full name <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="prog-name"
                      type="text"
                      value={formValues.name}
                      onChange={(e) => setFormValues({ ...formValues, name: e.target.value })}
                      aria-invalid={Boolean(errors.name)}
                      className="mt-1.5 w-full border border-[#242F41]/30 rounded-[4px] px-3.5 py-2.5 text-[16px] text-[#242F41] bg-white"
                    />
                    {errors.name && (
                      <p className="mt-1 text-sm text-[#991B1B]" role="alert">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="prog-org" className="block text-sm font-semibold text-[#242F41]">
                      Organisation <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="prog-org"
                      type="text"
                      value={formValues.organisation}
                      onChange={(e) =>
                        setFormValues({ ...formValues, organisation: e.target.value })
                      }
                      aria-invalid={Boolean(errors.organisation)}
                      className="mt-1.5 w-full border border-[#242F41]/30 rounded-[4px] px-3.5 py-2.5 text-[16px] text-[#242F41] bg-white"
                    />
                    {errors.organisation && (
                      <p className="mt-1 text-sm text-[#991B1B]" role="alert">
                        {errors.organisation}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="prog-email" className="block text-sm font-semibold text-[#242F41]">
                    Email address <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="prog-email"
                    type="email"
                    value={formValues.email}
                    onChange={(e) => setFormValues({ ...formValues, email: e.target.value })}
                    aria-invalid={Boolean(errors.email)}
                    className="mt-1.5 w-full border border-[#242F41]/30 rounded-[4px] px-3.5 py-2.5 text-[16px] text-[#242F41] bg-white"
                  />
                  {errors.email && (
                    <p className="mt-1 text-sm text-[#991B1B]" role="alert">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="prog-notes" className="block text-sm font-semibold text-[#242F41]">
                    Cohort preference or questions (optional)
                  </label>
                  <textarea
                    id="prog-notes"
                    rows={3}
                    value={formValues.notes}
                    onChange={(e) => setFormValues({ ...formValues, notes: e.target.value })}
                    className="mt-1.5 w-full border border-[#242F41]/30 rounded-[4px] px-3.5 py-2.5 text-[16px] text-[#242F41] bg-white"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center bg-[#BE9A87] hover:bg-[#B18A75] text-[#242F41] font-semibold text-[15px] px-6 py-3 rounded-[4px] transition-colors duration-150"
                >
                  Submit programme enquiry
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
