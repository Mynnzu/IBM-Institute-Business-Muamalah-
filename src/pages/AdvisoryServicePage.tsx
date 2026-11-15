import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ADVISORY_SERVICES } from '../data/instituteData';
import { Link } from '../lib/router';
import { PrintButton } from '../components/PrintButton';
import { SampleTag } from '../components/SampleTag';

export function AdvisoryServicePage({ slug }: { slug?: string }) {
  const service =
    ADVISORY_SERVICES.find((item) => item.slug === slug) ?? ADVISORY_SERVICES[1];

  return (
    <div>
      {/* Header */}
      <section className="border-b border-[#CBD5E1] bg-white">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-12">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              to="/advisory"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#3F6B80] hover:text-[#242F41] underline underline-offset-4"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to all six advisory services</span>
            </Link>
            <PrintButton label="Print service brief" />
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5D4F8A]">
              Advisory Service {service.number} · {service.focusArea}
            </span>
            <SampleTag />
          </div>

          <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold text-[#242F41] max-w-4xl leading-tight">
            {service.title}
          </h1>
          <p className="mt-4 text-[18px] text-[#242F41]/85 max-w-[65ch] leading-relaxed">
            {service.overview}
          </p>
        </div>
      </section>

      {/* Service Details Split */}
      <section className="bg-[#F5F6F7]">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-6">
              <div className="border border-[#CBD5E1] bg-white rounded-[4px] p-6 sm:p-7">
                <h2 className="font-serif text-2xl font-semibold text-[#242F41] pb-3 border-b border-[#CBD5E1]">
                  Engagement Objectives
                </h2>
                <ul className="mt-4 space-y-3 list-disc pl-5 text-[17px] text-[#242F41]/85 leading-relaxed">
                  {service.objectives.map((obj) => (
                    <li key={obj}>{obj}</li>
                  ))}
                </ul>
              </div>

              <div className="border border-[#CBD5E1] bg-white rounded-[4px] p-6 sm:p-7">
                <h2 className="font-serif text-2xl font-semibold text-[#242F41] pb-3 border-b border-[#CBD5E1]">
                  Phased Methodology
                </h2>
                <div className="mt-2 divide-y divide-[#CBD5E1]">
                  {service.methodology.map((step) => (
                    <div key={step.phase} className="py-4 last:pb-0">
                      <h3 className="font-serif text-lg font-semibold text-[#242F41]">
                        {step.phase}
                      </h3>
                      <p className="mt-1 text-[16.5px] text-[#242F41]/85 leading-relaxed">
                        {step.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Specification Box */}
            <aside className="lg:col-span-5 space-y-6">
              <div className="border border-[#CBD5E1] bg-white rounded-[4px] p-6 sm:p-7">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#5D4F8A]">
                  Engagement Specification (Sample)
                </p>
                <dl className="mt-4 divide-y divide-[#CBD5E1] text-[16px]">
                  <div className="py-3">
                    <dt className="text-xs uppercase tracking-wider text-[#242F41]/70">
                      Typical Duration
                    </dt>
                    <dd className="mt-1 font-medium text-[#242F41] tabular-nums">
                      {service.typicalDuration}
                    </dd>
                  </div>
                  <div className="py-3">
                    <dt className="text-xs uppercase tracking-wider text-[#242F41]/70">
                      Key Deliverables
                    </dt>
                    <dd className="mt-2">
                      <ul className="space-y-1.5 list-disc pl-4 text-[#242F41]/85">
                        {service.deliverables.map((del) => (
                          <li key={del}>{del}</li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                </dl>

                <div className="mt-6 pt-4 border-t border-[#CBD5E1]">
                  <Link
                    to="/contact"
                    className="inline-flex w-full items-center justify-center gap-2 bg-[#BE9A87] hover:bg-[#B18A75] text-[#242F41] font-semibold text-[15px] px-5 py-3 rounded-[4px] transition-colors duration-150"
                  >
                    <span>Request an advisory scoping call</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
