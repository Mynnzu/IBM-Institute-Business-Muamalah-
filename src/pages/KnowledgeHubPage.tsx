import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Edit3,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  Play,
  Search,
  X,
} from 'lucide-react';
import type { EnquiryServiceInterest, EventItem, KnowledgeItem } from '../data/instituteData';
import { useAuth } from '../lib/authContext';
import { useContentStore } from '../lib/contentStore';
import { useEnquiryDrawer } from '../lib/enquiryDrawer';
import {
  filterKnowledgeItems,
  getAvailableTopics,
  parseKnowledgeTab,
  type KnowledgeFilter,
} from '../lib/filters';
import {
  buildKnowledgePermalink,
  buildLinkedInShareUrl,
  buildYouTubeEmbedUrl,
} from '../lib/mediaLinks';
import { formatMyr } from '../lib/phase2Utils';
import { useRouter } from '../lib/router';
import { ENQUIRY_SERVICE_OPTIONS, EnquiryFormContent } from '../components/EnquiryFormContent';
import { EventBookingModal } from '../components/EventBookingModal';
import { InteractiveNewsletterSection } from '../components/InteractiveNewsletterSection';
import { SocialIcon } from '../components/SocialIcon';
import { YouTubeEmbedPlayer } from '../components/YouTubeEmbedPlayer';

const KNOWLEDGE_TABS: KnowledgeFilter[] = ['All', 'Publication', 'Policy Brief', 'Report', 'Video'];

export function KnowledgeHubPage() {
  const { search } = useRouter();
  const { isAdmin } = useAuth();
  const { siteIdentity, knowledgeItems, events, phase2Settings, openStudio, selectedAudience } =
    useContentStore();
  const { openEnquiry } = useEnquiryDrawer();

  const [activeType, setActiveType] = useState<KnowledgeFilter>(() => parseKnowledgeTab(search));
  const [selectedTopic, setSelectedTopic] = useState<string>('All topics');
  const [keywordQuery, setKeywordQuery] = useState<string>('');
  const [activeReaderItem, setActiveReaderItem] = useState<KnowledgeItem | null>(null);
  const [bookingEvent, setBookingEvent] = useState<EventItem | null>(null);

  const initialQueryPrefill = useMemo(() => {
    const params = new URLSearchParams(search);
    const serviceParam = params.get('service') as EnquiryServiceInterest | null;
    const subjectParam = params.get('subject') ?? '';
    const audienceParam = params.get('audience') ?? selectedAudience?.label ?? '';
    const validService: EnquiryServiceInterest | '' =
      serviceParam && ENQUIRY_SERVICE_OPTIONS.includes(serviceParam)
        ? serviceParam
        : selectedAudience?.defaultServiceInterest ?? '';
    return { service: validService, subject: subjectParam, audience: audienceParam };
  }, [search, selectedAudience]);

  useEffect(() => {
    setActiveType(parseKnowledgeTab(search));
    const params = new URLSearchParams(search);
    const itemParam = params.get('item');
    if (itemParam) {
      const matched = knowledgeItems.find((k) => k.id === itemParam);
      if (matched) setActiveReaderItem(matched);
    }
  }, [search, knowledgeItems]);

  useEffect(() => {
    if (!activeReaderItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveReaderItem(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeReaderItem]);

  const topics = useMemo(() => getAvailableTopics(knowledgeItems), [knowledgeItems]);
  const filteredKnowledge = useMemo(
    () => filterKnowledgeItems(knowledgeItems, activeType, selectedTopic, keywordQuery),
    [knowledgeItems, activeType, selectedTopic, keywordQuery]
  );

  const leadResource = filteredKnowledge[0] ?? null;
  const secondaryResources = filteredKnowledge.slice(1);

  const videoItems = useMemo(
    () => knowledgeItems.filter((item) => item.type === 'Video'),
    [knowledgeItems]
  );

  const getLinkedInShareHref = (section: 'publications' | 'events', itemId: string) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://inq-kpd.org.my';
    return buildLinkedInShareUrl(buildKnowledgePermalink(origin, section, itemId));
  };

  return (
    <div>
      {/* Header + Chapter Navigation Bar */}
      <section className="border-b border-[#DCE1E7] bg-white">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-16 lg:py-20">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8A6D1D]">
                Knowledge Hub &amp; Contact
              </p>
              <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold text-[#0F1D30] leading-tight">
                Publications, seminar videos, events &amp; enquiries.
              </h1>
              <p className="mt-4 text-[17px] text-[#0F1D30]/75 leading-relaxed">
                Research briefs, YouTube recordings, upcoming workshops, and direct partner contact.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => openStudio('publications')}
                className="inline-flex items-center gap-1.5 border border-[#DCE1E7] hover:border-[#0F1D30] bg-[#F6F7F8] text-[#0F1D30] text-sm font-medium px-4 py-2.5 min-h-[44px] rounded-[4px] transition-colors whitespace-nowrap"
              >
                <Edit3 className="h-4 w-4 text-[#8A6D1D]" aria-hidden="true" />
                <span>Manage Hub &amp; Events</span>
              </button>
              <a
                href="#enquiry-form"
                className="inline-flex items-center gap-2 bg-[#8A6D1D] hover:bg-[#725916] text-white text-sm font-semibold px-4 py-2.5 min-h-[44px] rounded-[4px] transition-colors whitespace-nowrap"
              >
                <span>Enquiry Form</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Section Index Jump Strip */}
          <nav
            aria-label="Knowledge Hub page sections"
            className="mt-8 pt-5 border-t border-[#DCE1E7] flex flex-wrap items-center gap-x-8 gap-y-3 text-sm"
          >
            <a
              href="#publications"
              className="inline-flex items-center gap-2 font-medium text-[#0F1D30] hover:text-[#8A6D1D] underline decoration-[#8A6D1D]/50 underline-offset-4 whitespace-nowrap"
            >
              <span className="text-xs font-semibold tabular-nums text-[#8A6D1D]">01</span>
              <span>Publications &amp; Briefs ({knowledgeItems.length})</span>
            </a>
            <a
              href="#video-gallery"
              className="inline-flex items-center gap-2 font-medium text-[#0F1D30] hover:text-[#8A6D1D] underline decoration-[#8A6D1D]/50 underline-offset-4 whitespace-nowrap"
            >
              <span className="text-xs font-semibold tabular-nums text-[#8A6D1D]">02</span>
              <span>YouTube Video Gallery ({videoItems.length})</span>
            </a>
            <a
              href="#events"
              className="inline-flex items-center gap-2 font-medium text-[#0F1D30] hover:text-[#8A6D1D] underline decoration-[#8A6D1D]/50 underline-offset-4 whitespace-nowrap"
            >
              <span className="text-xs font-semibold tabular-nums text-[#8A6D1D]">03</span>
              <span>Upcoming Seminars ({events.length})</span>
            </a>
            <a
              href="#newsletter"
              className="inline-flex items-center gap-2 font-medium text-[#0F1D30] hover:text-[#8A6D1D] underline decoration-[#8A6D1D]/50 underline-offset-4 whitespace-nowrap"
            >
              <span className="text-xs font-semibold tabular-nums text-[#8A6D1D]">04</span>
              <span>Interactive Newsletter</span>
            </a>
            <a
              href="#enquiry-form"
              className="inline-flex items-center gap-2 font-medium text-[#0F1D30] hover:text-[#8A6D1D] underline decoration-[#8A6D1D]/50 underline-offset-4 whitespace-nowrap"
            >
              <span className="text-xs font-semibold tabular-nums text-[#8A6D1D]">05</span>
              <span>Enquiry Form &amp; Contacts</span>
            </a>
          </nav>
        </div>
      </section>

      {/* Section 01: Publications, Reports & Knowledge Materials */}
      <section id="publications" className="border-b border-[#DCE1E7] bg-[#F6F7F8]">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-16 lg:py-20">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#DCE1E7]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8A6D1D]">
                01 · Central Knowledge Repository
              </p>
              <h2 className="mt-1.5 font-serif text-2xl sm:text-3xl font-semibold text-[#0F1D30]">
                Publications, Reports &amp; Recorded Briefings
              </h2>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="relative">
                <Search
                  className="h-4 w-4 text-[#242F41]/55 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <label htmlFor="hub-keyword-search" className="sr-only">
                  Search publications, policy briefs, and videos
                </label>
                <input
                  id="hub-keyword-search"
                  type="search"
                  value={keywordQuery}
                  onChange={(e) => setKeywordQuery(e.target.value)}
                  placeholder="Filter by keyword..."
                  className="w-full sm:w-52 border border-[#CBD5E1] bg-white rounded-[4px] pl-9 pr-3 py-2 text-sm text-[#242F41]"
                />
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="topic-select"
                  className="text-xs font-semibold uppercase tracking-wider text-[#242F41]/70 whitespace-nowrap"
                >
                  Topic:
                </label>
                <select
                  id="topic-select"
                  value={selectedTopic}
                  onChange={(e) => setSelectedTopic(e.target.value)}
                  className="border border-[#CBD5E1] bg-white rounded-[4px] px-3 py-2 text-sm text-[#242F41]"
                >
                  {topics.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Filter Knowledge Hub resources"
              className="flex flex-wrap items-center gap-2"
            >
              {KNOWLEDGE_TABS.map((tab) => {
                const active = activeType === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveType(tab)}
                    className={`px-3.5 py-2 min-h-[40px] text-sm font-medium rounded-[4px] border transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#242F41] text-white border-[#242F41]'
                        : 'bg-white text-[#242F41] border-[#CBD5E1] hover:border-[#8A6D1D]'
                    }`}
                  >
                    {tab === 'All' ? 'All Resources' : `${tab}s`}
                  </button>
                );
              })}
            </div>
            <span className="text-xs font-medium text-[#242F41]/70 tabular-nums">
              Showing {filteredKnowledge.length} of {knowledgeItems.length} records
            </span>
          </div>

          {filteredKnowledge.length === 0 ? (
            <div className="mt-6 border border-[#CBD5E1] bg-white rounded-[4px] p-8 text-center">
              <p className="font-serif text-lg font-semibold text-[#242F41]">
                No resources match the current type, topic, and keyword filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveType('All');
                  setSelectedTopic('All topics');
                  setKeywordQuery('');
                }}
                className="mt-3 text-sm font-semibold text-[#1E3A5F] underline underline-offset-4"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="mt-6 space-y-6">
              {/* Tier 1: Featured Lead Publication / Briefing */}
              {leadResource && (
                <article className="border border-[#DCE1E7] bg-white rounded-[4px] p-6 sm:p-8 lg:p-9 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                  <div className="lg:col-span-8">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#0F1D30]/65">
                      <span className="font-semibold uppercase tracking-wider text-[#8A6D1D]">
                        Featured {leadResource.type}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{leadResource.topic}</span>
                      <span aria-hidden="true">·</span>
                      <span>{leadResource.date}</span>
                      <span aria-hidden="true">·</span>
                      <span>{leadResource.readTimeOrDuration}</span>
                    </div>
                    <h3 className="mt-2.5 font-serif text-2xl sm:text-[1.75rem] font-semibold text-[#0F1D30] leading-snug">
                      {leadResource.title}
                    </h3>
                    <p className="mt-3 text-[16px] text-[#0F1D30]/80 leading-relaxed">
                      {leadResource.summary}
                    </p>
                  </div>

                  <div className="lg:col-span-4 lg:border-l lg:border-[#DCE1E7] lg:pl-7 flex flex-col justify-between gap-4">
                    <div className="text-sm text-[#0F1D30]/75">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#8A6D1D]">
                        Attribution
                      </p>
                      <p className="mt-1 font-medium text-[#0F1D30]">{leadResource.author}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setActiveReaderItem(leadResource)}
                        className="inline-flex items-center gap-2 bg-[#0F1D30] hover:bg-[#1B2B44] text-white text-sm font-semibold px-4 py-2.5 min-h-[44px] rounded-[4px] transition-colors whitespace-nowrap"
                      >
                        {leadResource.type === 'Video' ? (
                          <>
                            <Play className="h-3.5 w-3.5 text-[#DEC084]" aria-hidden="true" />
                            <span>Watch briefing</span>
                          </>
                        ) : (
                          <>
                            <span>Read summary &amp; brief</span>
                            <ArrowRight className="h-3.5 w-3.5 text-[#DEC084]" aria-hidden="true" />
                          </>
                        )}
                      </button>
                      <a
                        href={getLinkedInShareHref('publications', leadResource.id)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Share ${leadResource.title} on LinkedIn`}
                        className="inline-flex items-center gap-1.5 border border-[#DCE1E7] hover:border-[#0F1D30] bg-[#F6F7F8] text-xs font-semibold text-[#0F1D30] px-3 py-2.5 min-h-[44px] rounded-[4px] transition-colors"
                      >
                        <SocialIcon platform="linkedin" className="h-3.5 w-3.5 text-[#0F1D30]" />
                        <span>Share on LinkedIn</span>
                      </a>
                    </div>
                  </div>
                </article>
              )}

              {/* Tier 2: Structured 2-Column Archive Grid */}
              {secondaryResources.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {secondaryResources.map((item) => (
                    <article
                      key={item.id}
                      className="border border-[#DCE1E7] hover:border-[#0F1D30]/40 bg-white rounded-[4px] p-6 sm:p-7 flex flex-col justify-between transition-colors"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#0F1D30]/65">
                          <span className="font-semibold uppercase tracking-wider text-[#8A6D1D]">
                            {item.type}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{item.date}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.readTimeOrDuration}</span>
                        </div>
                        <h3 className="mt-3 font-serif text-xl font-semibold text-[#0F1D30] leading-snug">
                          {item.title}
                        </h3>
                        <p className="mt-2.5 text-[15px] text-[#0F1D30]/75 leading-relaxed">
                          {item.summary}
                        </p>
                      </div>

                      <div className="mt-6 pt-4 border-t border-[#DCE1E7] flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setActiveReaderItem(item)}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F1D30] hover:text-[#8A6D1D] underline decoration-[#8A6D1D]/70 underline-offset-4"
                        >
                          {item.type === 'Video' ? (
                            <>
                              <Play className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Watch briefing</span>
                            </>
                          ) : (
                            <>
                              <span>Read summary &amp; brief</span>
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </>
                          )}
                        </button>

                        <a
                          href={getLinkedInShareHref('publications', item.id)}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Share ${item.title} on LinkedIn`}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F1D30]/70 hover:text-[#0F1D30] underline decoration-transparent hover:decoration-[#8A6D1D] underline-offset-4"
                        >
                          <SocialIcon platform="linkedin" className="h-3.5 w-3.5" />
                          <span>Share</span>
                        </a>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Section 02: Embedded YouTube Channel & Seminar Video Gallery */}
      <section id="video-gallery" className="scroll-mt-20 bg-[#0F1D30] text-white border-b border-[#DCE1E7]">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-white/15">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#DEC084]">
                02 · YouTube Integration · Embedded Video Gallery &amp; Playlist
              </p>
              <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-white">
                InQ Video Gallery &amp; Seminar Recordings
              </h2>
            </div>
            <a
              href={siteIdentity.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#8A6D1D] hover:bg-[#725916] text-white text-sm font-semibold px-4 py-2.5 min-h-[44px] rounded-[4px] transition-colors whitespace-nowrap shrink-0"
            >
              <SocialIcon platform="youtube" className="h-4 w-4" />
              <span>Visit InQ YouTube Channel</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <YouTubeEmbedPlayer
            videos={videoItems}
            channelUrl={siteIdentity.youtubeUrl}
            playlistId={siteIdentity.youtubePlaylistId}
            onOpenBriefing={(item) => setActiveReaderItem(item)}
            onConfigureVideo={isAdmin ? () => openStudio('publications') : undefined}
          />
        </div>
      </section>

      {/* Section 03: Upcoming Events as Open Broadsheet Schedule Ledger */}
      <section id="events" className="scroll-mt-20 border-b border-[#DCE1E7] bg-white">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#0F1D30]/20">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8A6D1D]">
                03 · Events &amp; Educational Activities
              </p>
              <h2 className="mt-1.5 font-serif text-2xl sm:text-3xl font-semibold text-[#0F1D30]">
                Upcoming Seminars &amp; Workshops
              </h2>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-[#0F1D30]/70 tabular-nums">
                {events.length} scheduled sessions
              </span>
              <button
                type="button"
                onClick={() => openStudio('events')}
                className="text-sm font-medium text-[#0F1D30] hover:text-[#8A6D1D] underline decoration-[#8A6D1D]/70 underline-offset-4"
              >
                Edit events
              </button>
            </div>
          </div>

          <div className="divide-y divide-[#DCE1E7]">
            {events.map((evt) => (
              <article
                key={evt.id}
                className="py-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
              >
                {/* Calm Stone Schedule & Venue Column */}
                <div className="lg:col-span-4 bg-[#F6F7F8] border border-[#DCE1E7] rounded-[4px] p-5 flex flex-col justify-between gap-2.5">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8A6D1D] tabular-nums">
                      <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{evt.dateTime}</span>
                    </div>
                    <p className="mt-2 text-sm font-semibold text-[#0F1D30]">{evt.venue}</p>
                  </div>
                  <p className="text-xs text-[#0F1D30]/70 pt-2.5 border-t border-[#DCE1E7]">
                    <span className="font-semibold text-[#0F1D30]">Audience:</span>{' '}
                    {evt.targetAudience}
                  </p>
                </div>

                {/* Title, Outcomes & Registration */}
                <div className="lg:col-span-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
                  <div className="max-w-xl">
                    <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#0F1D30] leading-snug">
                      {evt.programmeTitle}
                    </h3>
                    <p className="mt-2 text-[15px] text-[#0F1D30]/80 leading-relaxed">
                      {evt.programmeDetails}
                    </p>
                    {phase2Settings.enableEventBooking && (
                      <p className="mt-2.5 text-xs font-medium text-[#0F1D30]/70 tabular-nums">
                        Capacity: {evt.seatCapacity ?? 40} seats · Fee: {formatMyr(evt.feeMyr ?? 0)}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row md:flex-col items-stretch sm:items-center md:items-end gap-2.5 shrink-0">
                    {phase2Settings.enableEventBooking && (
                      <button
                        type="button"
                        onClick={() => setBookingEvent(evt)}
                        className="inline-flex items-center justify-center gap-2 bg-[#8A6D1D] hover:bg-[#725916] text-white text-sm font-semibold px-4 py-2.5 min-h-[44px] rounded-[4px] transition-colors whitespace-nowrap"
                      >
                        <span>Book Seat</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        openEnquiry({
                          serviceInterest: 'Event Registration / Enquiry',
                          subject: evt.programmeTitle,
                        })
                      }
                      className={
                        phase2Settings.enableEventBooking
                          ? 'inline-flex items-center justify-center gap-1.5 border border-[#DCE1E7] hover:border-[#0F1D30] bg-[#F6F7F8] text-[#0F1D30] text-xs font-semibold px-3.5 py-2 min-h-[38px] rounded-[4px] transition-colors whitespace-nowrap'
                          : 'inline-flex items-center justify-center gap-2 bg-[#8A6D1D] hover:bg-[#725916] text-white text-sm font-semibold px-4 py-2.5 min-h-[44px] rounded-[4px] transition-colors whitespace-nowrap'
                      }
                    >
                      <span>{evt.registrationLabel}</span>
                      {!phase2Settings.enableEventBooking && (
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                    <a
                      href={getLinkedInShareHref('events', evt.id)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#0F1D30]/75 hover:text-[#0F1D30] underline decoration-[#8A6D1D]/50 underline-offset-4"
                    >
                      <SocialIcon platform="linkedin" className="h-3.5 w-3.5" />
                      <span>Share on LinkedIn</span>
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Section 04: Interactive Digital Newsletter (Polls, Quiz, Carousel, Countdown, Email Fallback) */}
      <InteractiveNewsletterSection />

      {/* Section 05: Flat Editorial Enquiry Form vs Deep Ink Institutional Contact Desk */}
      <section id="enquiry-form" className="bg-white">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 border border-[#DCE1E7] bg-white rounded-[4px] p-6 sm:p-8">
              <div className="pb-5 mb-6 border-b border-[#DCE1E7]">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8A6D1D]">
                  05 · Direct Institutional Enquiries
                </p>
                <h2 className="mt-1.5 font-serif text-2xl font-semibold text-[#0F1D30]">
                  Discuss a Programme, Research Study or Advisory Mandate
                </h2>
              </div>

              <EnquiryFormContent
                idPrefix="enq"
                initialService={initialQueryPrefill.service}
                initialSubject={initialQueryPrefill.subject}
                initialAudience={initialQueryPrefill.audience}
              />
            </div>

            {/* Grounded Deep Ink Institutional Contact Desk Sidebar */}
            <aside className="lg:col-span-5 lg:sticky lg:top-20 space-y-6">
              <div className="bg-[#0F1D30] text-white rounded-[4px] p-6 sm:p-8 space-y-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#DEC084]">
                    Official Institutional Desk
                  </p>
                  <h3 className="mt-2 font-serif text-xl font-semibold text-white">
                    {siteIdentity.fullName}
                  </h3>
                  {siteIdentity.showIndividualLeader && siteIdentity.contactPerson && (
                    <>
                      <p className="mt-2 text-base font-semibold text-white">
                        {siteIdentity.contactPerson}
                      </p>
                      <p className="text-sm font-medium text-[#DEC084]">
                        {siteIdentity.contactRole}
                      </p>
                    </>
                  )}
                </div>

                <div className="pt-4 border-t border-white/15 space-y-4 text-[15.5px]">
                  {siteIdentity.location && (
                    <div>
                      <p className="text-xs uppercase tracking-wider text-white/65">Location</p>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-white/95">
                          <MapPin className="h-4 w-4 text-[#DEC084] shrink-0" aria-hidden="true" />
                          <span>{siteIdentity.location}</span>
                        </span>
                        {siteIdentity.googleMapsUrl && (
                          <a
                            href={siteIdentity.googleMapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-medium text-[#DEC084] hover:text-white underline underline-offset-4 whitespace-nowrap"
                          >
                            Google Maps
                          </a>
                        )}
                      </div>
                    </div>
                  )}

                  <div>
                    <p className="text-xs uppercase tracking-wider text-white/65">
                      Official Email
                    </p>
                    <a
                      href={`mailto:${siteIdentity.email}`}
                      className="mt-1 inline-flex items-center gap-1.5 font-medium text-[#DEC084] hover:text-white underline underline-offset-4 break-all"
                    >
                      <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{siteIdentity.email}</span>
                    </a>
                  </div>

                  {siteIdentity.phone && (
                    <div>
                      <p className="text-xs uppercase tracking-wider text-white/65">
                        Telephone
                      </p>
                      <a
                        href={`tel:${siteIdentity.phone}`}
                        className="mt-1 inline-flex items-center gap-1.5 font-medium text-white hover:text-[#DEC084] tabular-nums"
                      >
                        <Phone className="h-4 w-4 shrink-0 text-[#DEC084]" aria-hidden="true" />
                        <span>{siteIdentity.phone}</span>
                      </a>
                    </div>
                  )}

                  <div className="pt-2 flex flex-wrap gap-2.5">
                    {siteIdentity.whatsappUrl && (
                      <a
                        href={siteIdentity.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 bg-[#8A6D1D] hover:bg-[#725916] text-white text-sm font-semibold px-3.5 py-2.5 min-h-[44px] rounded-[4px] transition-colors whitespace-nowrap"
                      >
                        <SocialIcon platform="whatsapp" className="h-4 w-4 text-white" />
                        <span>WhatsApp</span>
                      </a>
                    )}

                    {siteIdentity.linkedinUrl && (
                      <a
                        href={siteIdentity.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 border border-white/25 hover:border-[#DEC084] bg-[#182230] text-white text-sm font-semibold px-3.5 py-2.5 min-h-[44px] rounded-[4px] transition-colors whitespace-nowrap"
                      >
                        <SocialIcon platform="linkedin" className="h-4 w-4 text-[#DEC084]" />
                        <span>LinkedIn</span>
                      </a>
                    )}

                    {siteIdentity.youtubeUrl && (
                      <a
                        href={siteIdentity.youtubeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 border border-white/25 hover:border-[#DEC084] bg-[#182230] text-white text-sm font-semibold px-3.5 py-2.5 min-h-[44px] rounded-[4px] transition-colors whitespace-nowrap"
                      >
                        <SocialIcon platform="youtube" className="h-4 w-4 text-[#DEC084]" />
                        <span>YouTube</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Inline Reader / Video Briefing Modal */}
      {activeReaderItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reader-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#182230]/65 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveReaderItem(null);
          }}
        >
          <div className="bg-white border border-[#DCE1E7] rounded-[4px] w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden shadow-xl">
            <div className="px-6 py-4 bg-[#0F1D30] text-white flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#DEC084]">
                  {activeReaderItem.type} · {activeReaderItem.topic} · {activeReaderItem.date}
                </p>
                <h3 id="reader-modal-title" className="mt-1 font-serif text-xl font-semibold text-white">
                  {activeReaderItem.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveReaderItem(null)}
                aria-label="Close reader modal"
                className="p-2 rounded-[4px] border border-white/25 text-white hover:bg-white/10"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4 text-[16px] text-[#242F41]/90 leading-relaxed">
              <p className="text-sm text-[#8A6D1D] font-medium">
                {activeReaderItem.author} · {activeReaderItem.readTimeOrDuration}
              </p>
              <p>{activeReaderItem.summary}</p>
              {activeReaderItem.contentParagraphs?.map((para) => (
                <p key={para}>{para}</p>
              ))}
              {activeReaderItem.type === 'Video' && (
                <div className="border border-[#CBD5E1] bg-[#F8FAFC] rounded-[4px] p-5 space-y-3">
                  {buildYouTubeEmbedUrl(activeReaderItem.youtubeUrl) ? (
                    <div className="relative aspect-video w-full rounded-[4px] overflow-hidden bg-[#0B2545]">
                      <iframe
                        src={buildYouTubeEmbedUrl(activeReaderItem.youtubeUrl) ?? ''}
                        title={activeReaderItem.title}
                        className="absolute inset-0 h-full w-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        loading="lazy"
                      />
                    </div>
                  ) : (
                    <>
                      <p className="text-sm font-semibold text-[#242F41]">
                        Recorded Webinar &amp; Seminar Playback
                      </p>
                      <p className="text-sm text-[#242F41]/80">
                        Access full video playback and related seminar playlists directly on InQ’s
                        YouTube channel.
                      </p>
                    </>
                  )}
                  <a
                    href={activeReaderItem.youtubeUrl || siteIdentity.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-[#8A6D1D] hover:bg-[#725916] text-white text-sm font-semibold px-4 py-2.5 rounded-[4px]"
                  >
                    <SocialIcon platform="youtube" className="h-4 w-4" />
                    <span>Watch on YouTube</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              )}

              <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
                <a
                  href={getLinkedInShareHref('publications', activeReaderItem.id)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B2545] hover:text-[#8A6D1D] underline underline-offset-4"
                >
                  <SocialIcon platform="linkedin" className="h-4 w-4" />
                  <span>Share this resource on LinkedIn</span>
                </a>
                <button
                  type="button"
                  onClick={() => setActiveReaderItem(null)}
                  className="text-sm font-medium text-[#242F41]/75 hover:text-[#0B2545]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Phase 2 Online Event Seat Booking Modal */}
      <EventBookingModal event={bookingEvent} onClose={() => setBookingEvent(null)} />
    </div>
  );
}
