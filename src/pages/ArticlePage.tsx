import { ArrowLeft } from 'lucide-react';
import { SAMPLE_ARTICLE } from '../data/instituteData';
import { Link } from '../lib/router';
import { SampleTag } from '../components/SampleTag';

export function ArticlePage() {
  return (
    <article>
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-12 lg:py-16">
        <Link
          to="/thought-leadership"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#3F6B80] hover:text-[#242F41] underline underline-offset-4"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Thought Leadership</span>
        </Link>

        <header className="mt-8 pb-8 border-b border-[#CBD5E1] max-w-3xl">
          <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#242F41]/75">
            <span className="font-semibold uppercase tracking-wider text-[#5D4F8A]">
              {SAMPLE_ARTICLE.type} · {SAMPLE_ARTICLE.topic}
            </span>
            <span aria-hidden="true">·</span>
            <span>{SAMPLE_ARTICLE.date}</span>
            <span aria-hidden="true">·</span>
            <span>{SAMPLE_ARTICLE.readingTime}</span>
            {SAMPLE_ARTICLE.isSample && <SampleTag />}
          </div>
          <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold text-[#242F41] leading-tight">
            {SAMPLE_ARTICLE.title}
          </h1>
          <p className="mt-4 text-[18px] text-[#242F41]/85 leading-relaxed">
            {SAMPLE_ARTICLE.dek}
          </p>
          <p className="mt-4 text-sm font-medium text-[#242F41]/80">
            By {SAMPLE_ARTICLE.author}
          </p>
        </header>

        <div className="mt-4 divide-y divide-[#CBD5E1]">
          {SAMPLE_ARTICLE.sections.map((section) => (
            <section
              key={section.heading}
              className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              <div className="lg:col-span-8 max-w-[68ch] space-y-4">
                <h2 className="font-serif text-2xl font-semibold text-[#242F41]">
                  {section.heading}
                </h2>
                {section.paragraphs.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="text-[17.5px] leading-[1.65] text-[#242F41]/90"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
              {section.marginNote && (
                <aside className="lg:col-span-4 border border-[#CBD5E1] bg-[#F5F6F7] rounded-[4px] p-4 lg:mt-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#5D4F8A]">
                    Editorial Note
                  </p>
                  <p className="mt-1.5 text-sm text-[#242F41]/80 leading-relaxed">
                    {section.marginNote}
                  </p>
                </aside>
              )}
            </section>
          ))}
        </div>

        <footer className="mt-6 border border-[#CBD5E1] bg-[#F5F6F7] rounded-[4px] p-6 max-w-3xl">
          <h2 className="font-serif text-lg font-semibold text-[#242F41] pb-2 border-b border-[#CBD5E1]">
            Working Paper References
          </h2>
          <ul className="mt-3 space-y-2 list-disc pl-5 text-[15.5px] text-[#242F41]/80">
            {SAMPLE_ARTICLE.references.map((ref) => (
              <li key={ref}>{ref}</li>
            ))}
          </ul>
        </footer>
      </div>
    </article>
  );
}
