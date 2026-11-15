import { ArrowRight } from 'lucide-react';
import { ADVISORY_SERVICES, RBCS_FRAMEWORK } from '../data/instituteData';
import { Link } from '../lib/router';
import { PrintButton } from '../components/PrintButton';
import { SampleTag } from '../components/SampleTag';

export function AdvisoryPage() {
  const sampleService =
    ADVISORY_SERVICES.find((service) => service.isSamplePage) ?? ADVISORY_SERVICES[1];

  return (
    <div>
      {/* Header */}
      <section className="border-b border-[#CBD5E1] bg-white">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-12 lg:py-14">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5D4F8A]">
            Advisory Practice
          </p>
          <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold text-[#242F41] max-w-3xl leading-tight">
            Six consultancy services aligning commercial execution with Mu&apos;amalah and quality standards.
          </h1>
          <p className="mt-4 text-[18px] text-[#242F41]/85 max-w-[64ch] leading-relaxed">
            Our advisory engagements support corporations, institutions, and member organisations
            across governance, risk, and audit—integrating operational quality benchmarks with
            Mu&apos;amalah principles.
          </p>
        </div>
      </section>

      {/* Six Services Numbered Directory */}
      <section className="border-b border-[#CBD5E1] bg-[#F5F6F7]">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-14">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#CBD5E1]">
            <h2 className="font-serif text-2xl font-semibold text-[#242F41]">
              Overview of Six Advisory Services
            </h2>
            <div className="flex flex-wrap items-center gap-4">
              <span className="text-sm text-[#242F41]/75 tabular-nums">
                6 structured service lines
              </span>
              <PrintButton label="Print advisory overview" />
            </div>
          </div>

          <div className="mt-6 space-y-4">
            {ADVISORY_SERVICES.map((service) => (
              <div
                key={service.slug}
                className="border border-[#CBD5E1] bg-white rounded-[4px] p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-4 items-baseline"
              >
                <div className="lg:col-span-1 text-sm font-semibold tabular-nums text-[#BE9A87]">
                  {service.number}
                </div>
                <div className="lg:col-span-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-serif text-xl font-semibold text-[#242F41]">
                      {service.title}
                    </h3>
                    {service.sampleTag && <SampleTag />}
                  </div>
                  <p className="mt-1 text-xs font-medium uppercase tracking-wider text-[#5D4F8A]">
                    {service.focusArea}
                  </p>
                </div>
                <div className="lg:col-span-5">
                  <p className="text-[16.5px] text-[#242F41]/85 leading-relaxed">
                    {service.summary}
                  </p>
                </div>
                <div className="lg:col-span-2 lg:text-right">
                  <Link
                    to={`/advisory/${service.slug}`}
                    className="inline-flex items-center gap-1.5 text-[15px] font-medium text-[#3F6B80] hover:text-[#242F41] underline underline-offset-4 whitespace-nowrap"
                  >
                    <span>{service.isSamplePage ? 'View sample page' : 'Service brief'}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Research Based Consulting and Solutioning (RBCS) */}
      <section id="rbcs" className="border-b border-[#CBD5E1] bg-white">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-14">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5D4F8A]">
              {RBCS_FRAMEWORK.eyebrow}
            </p>
            <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#242F41]">
              {RBCS_FRAMEWORK.heading}
            </h2>
            <p className="mt-3 text-[17px] text-[#242F41]/85 leading-relaxed">
              {RBCS_FRAMEWORK.intro}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            {RBCS_FRAMEWORK.pillars.map((pillar) => (
              <div
                key={pillar.code}
                className="border border-[#CBD5E1] bg-[#F5F6F7] rounded-[4px] p-6"
              >
                <p className="text-xs font-semibold tabular-nums tracking-wider text-[#BE9A87]">
                  {pillar.code}
                </p>
                <h3 className="mt-2 font-serif text-xl font-semibold text-[#242F41] leading-snug">
                  {pillar.title}
                </h3>
                <p className="mt-2.5 text-[15.5px] text-[#242F41]/85 leading-relaxed">
                  {pillar.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Single Navy Band on Advisory: Featured Sample Service Callout */}
      <section className="bg-[#242F41] text-white">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8">
              <div className="flex items-center gap-3">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#BE9A87]">
                  Featured Sample Service Specification
                </p>
                <SampleTag dark />
              </div>
              <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-white">
                {sampleService.title}
              </h2>
              <p className="mt-3 text-[17px] text-white/85 leading-relaxed max-w-2xl">
                Review the full sample engagement structure—including assessment objectives,
                three-phase methodology, audit deliverables, and typical duration.
              </p>
            </div>
            <div className="lg:col-span-4 lg:text-right">
              <Link
                to={`/advisory/${sampleService.slug}`}
                className="inline-flex items-center gap-2 bg-[#BE9A87] hover:bg-[#B18A75] text-[#242F41] font-semibold text-[15px] px-5 py-3 rounded-[4px] transition-colors duration-150 whitespace-nowrap"
              >
                <span>Open sample service page</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
