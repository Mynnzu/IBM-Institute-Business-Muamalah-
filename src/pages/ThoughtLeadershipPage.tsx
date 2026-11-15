import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  INNOVATION_MANDATE,
  SAMPLE_ARTICLE,
  THOUGHT_LEADERSHIP_ITEMS,
  type ThoughtLeadershipType,
} from '../data/instituteData';
import { filterThoughtLeadership, getAvailableTopics, parseThoughtTab } from '../lib/filters';
import { Link, useRouter } from '../lib/router';
import { MediaPlaceholder, SampleTag } from '../components/SampleTag';

const TABS: { label: string; type: ThoughtLeadershipType }[] = [
  { label: 'Articles', type: 'Article' },
  { label: 'Publications', type: 'Publication' },
  { label: 'Videos', type: 'Video' },
];

export function ThoughtLeadershipPage() {
  const { search } = useRouter();
  const [activeTab, setActiveTab] = useState<ThoughtLeadershipType>(() =>
    parseThoughtTab(search)
  );
  const [selectedTopic, setSelectedTopic] = useState<string>('All topics');

  useEffect(() => {
    setActiveTab(parseThoughtTab(search));
  }, [search]);

  const topics = getAvailableTopics(THOUGHT_LEADERSHIP_ITEMS);
  const filteredItems = filterThoughtLeadership(THOUGHT_LEADERSHIP_ITEMS, activeTab, selectedTopic);

  return (
    <div>
      {/* Header */}
      <section className="border-b border-[#CBD5E1] bg-white">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-12 lg:py-14">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5D4F8A]">
            Research &amp; Thought Leadership
          </p>
          <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold text-[#242F41] max-w-3xl leading-tight">
            Environmental scanning, Maqasid al-Shariah policy research, and proposals for best practice.
          </h1>
          <p className="mt-4 text-[18px] text-[#242F41]/85 max-w-[64ch] leading-relaxed">
            Our research division conducts environmental scanning and industry policy analysis
            guided by Maqasid al-Shariah, developing practical proposals for governance standards
            and institutional benchmarks.
          </p>
        </div>
      </section>

      {/* Single Navy Band: Featured Sample Article Highlight */}
      <section className="bg-[#242F41] text-white border-b border-[#CBD5E1]">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#BE9A87]">
                  Featured Sample Essay · {SAMPLE_ARTICLE.topic}
                </span>
                <SampleTag dark />
              </div>
              <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-white">
                {SAMPLE_ARTICLE.title}
              </h2>
              <p className="mt-3 text-[16.5px] text-white/85 leading-relaxed max-w-2xl">
                {SAMPLE_ARTICLE.dek}
              </p>
            </div>
            <div className="lg:col-span-4 lg:text-right">
              <Link
                to={`/thought-leadership/${SAMPLE_ARTICLE.slug}`}
                className="inline-flex items-center gap-2 bg-[#BE9A87] hover:bg-[#B18A75] text-[#242F41] font-semibold text-[15px] px-5 py-3 rounded-[4px] transition-colors duration-150 whitespace-nowrap"
              >
                <span>Read sample article</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Ta'lim & Ta'dib Innovation Mandate (Slide 06) */}
      <section id="innovation-mandate" className="border-b border-[#CBD5E1] bg-[#F5F6F7]">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-14">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5D4F8A]">
              {INNOVATION_MANDATE.eyebrow}
            </p>
            <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#242F41] leading-snug">
              {INNOVATION_MANDATE.heading}
            </h2>
            <p className="mt-3 text-[17px] text-[#242F41]/85 leading-relaxed">
              {INNOVATION_MANDATE.summary}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            {INNOVATION_MANDATE.pillars.map((pillar) => (
              <div
                key={pillar.code}
                className="border border-[#CBD5E1] bg-white rounded-[4px] p-6"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-[#BE9A87]">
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

      {/* Tabs + Topic Filter + Archive Listing */}
      <section className="bg-white">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-14">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#CBD5E1] pb-4">
            {/* Tabs */}
            <div role="tablist" aria-label="Thought leadership formats" className="flex flex-wrap gap-2">
              {TABS.map((tab) => {
                const isActive = activeTab === tab.type;
                return (
                  <button
                    key={tab.type}
                    role="tab"
                    type="button"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.type)}
                    className={`px-4 py-2 text-sm font-semibold rounded-[4px] border transition-colors duration-150 ${
                      isActive
                        ? 'bg-[#242F41] text-white border-[#242F41]'
                        : 'bg-white text-[#242F41] border-[#CBD5E1] hover:border-[#8E7FBA]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Topic filter */}
            <div className="flex items-center gap-3">
              <label htmlFor="topic-filter" className="text-sm font-medium text-[#242F41]/80 whitespace-nowrap">
                Topic:
              </label>
              <select
                id="topic-filter"
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value)}
                className="border border-[#242F41]/30 rounded-[4px] px-3 py-2 text-sm text-[#242F41] bg-white"
              >
                {topics.map((topic) => (
                  <option key={topic} value={topic}>
                    {topic}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Content List */}
          {filteredItems.length === 0 ? (
            <div className="mt-6 p-8 border border-[#CBD5E1] rounded-[4px] bg-[#F5F6F7]">
              <p className="text-[17px] text-[#242F41]/80">
                No sample {activeTab.toLowerCase()}s match the topic &ldquo;{selectedTopic}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => setSelectedTopic('All topics')}
                className="mt-3 text-sm font-medium text-[#3F6B80] hover:text-[#242F41] underline underline-offset-4"
              >
                Reset topic filter
              </button>
            </div>
          ) : activeTab === 'Video' ? (
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
              {filteredItems.map((item) => (
                <article
                  key={item.id}
                  className="border border-[#CBD5E1] rounded-[4px] p-5 bg-[#F5F6F7]/50 flex flex-col justify-between gap-4"
                >
                  <div>
                    <MediaPlaceholder
                      label={item.videoLabel ?? 'YouTube placeholder'}
                      aspect="16/9"
                      variant="video"
                    />
                    <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#242F41]/75">
                      <span className="font-semibold text-[#5D4F8A]">{item.type}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.topic}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.date}</span>
                      {item.isSample && <SampleTag />}
                    </div>
                    <p className="mt-2 font-serif text-lg font-semibold text-[#242F41]">
                      {item.summary}
                    </p>
                  </div>
                  <p className="text-sm text-[#242F41]/75">{item.author}</p>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {filteredItems.map((item) => (
                <article
                  key={item.id}
                  className="border border-[#CBD5E1] bg-[#F5F6F7]/45 rounded-[4px] p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-4 items-baseline"
                >
                  <div className="lg:col-span-3 flex flex-wrap items-center gap-2 text-xs text-[#242F41]/75">
                    <span className="font-semibold text-[#5D4F8A]">{item.type}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.date}</span>
                    {item.isSample && <SampleTag />}
                  </div>

                  <div className="lg:col-span-7">
                    <p className="text-xs font-medium uppercase tracking-wider text-[#242F41]/65">
                      {item.topic}
                      {item.readingTime ? ` · ${item.readingTime}` : ''}
                    </p>
                    <p className="mt-1.5 font-serif text-xl font-medium text-[#242F41]">
                      {item.summary}
                    </p>
                    <p className="mt-1.5 text-sm text-[#242F41]/75">{item.author}</p>
                  </div>

                  <div className="lg:col-span-2 lg:text-right">
                    {item.slug ? (
                      <Link
                        to={`/thought-leadership/${item.slug}`}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#3F6B80] hover:text-[#242F41] underline underline-offset-4 whitespace-nowrap"
                      >
                        <span>Read essay</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    ) : (
                      <span className="text-xs text-[#242F41]/60">Summary listing</span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
