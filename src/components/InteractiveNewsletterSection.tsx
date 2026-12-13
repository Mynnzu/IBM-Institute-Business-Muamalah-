import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code2,
  Copy,
  Download,
  HelpCircle,
  Mail,
  Monitor,
  Play,
  RotateCcw,
  Send,
  Smartphone,
  XCircle,
} from 'lucide-react';
import { useContentStore } from '../lib/contentStore';
import { useEnquiryDrawer } from '../lib/enquiryDrawer';
import { buildYouTubeEmbedUrl } from '../lib/mediaLinks';
import {
  NEWSLETTER_EDITIONS,
  NEWSLETTER_SECTORS,
  NEWSLETTER_TOPIC_OPTIONS,
  buildSpotlightSlides,
  buildStaticEmailHtml,
  calculatePollTallies,
  clampCarouselIndex,
  computeCountdownParts,
  evaluateQuizAnswers,
  isValidNewsletterEmail,
  type NewsletterSector,
} from '../lib/newsletterUtils';
import { Link } from '../lib/router';
import { NewsletterReadinessScorecard } from './NewsletterReadinessScorecard';

const VOTES_STORAGE_KEY = 'inq_newsletter_votes_v1';

function readStoredVotes(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(VOTES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

function writeStoredVotes(votes: Record<string, string>) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(VOTES_STORAGE_KEY, JSON.stringify(votes));
  } catch {
    // Ignore storage quota restrictions
  }
}

export function InteractiveNewsletterSection() {
  const {
    siteIdentity,
    programmes,
    knowledgeItems,
    selectedAudience,
    subscribeToNewsletter,
    submitNewsletterFeedback,
  } = useContentStore();
  const { openEnquiry } = useEnquiryDrawer();

  const [editionIndex, setEditionIndex] = useState(0);
  const [viewMode, setViewMode] = useState<'interactive' | 'email_fallback'>('interactive');
  const [emailPreviewDevice, setEmailPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [copiedHtml, setCopiedHtml] = useState(false);

  const edition = NEWSLETTER_EDITIONS[editionIndex] ?? NEWSLETTER_EDITIONS[0];

  // Live countdown timer synced to current time
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const countdown = useMemo(
    () => computeCountdownParts(edition.countdownTargetIso, nowMs),
    [edition.countdownTargetIso, nowMs]
  );

  // Dynamic role recommendation state (pre-matched from selectedAudience if present)
  const [activeSector, setActiveSector] = useState<NewsletterSector>(() => {
    const label = selectedAudience?.label.toLowerCase() ?? '';
    if (label.includes('university')) return 'University & Academic';
    if (label.includes('government')) return 'Government & Regulator';
    if (label.includes('ngo')) return 'NGO & Waqf Institution';
    return 'Corporate & Islamic Finance';
  });

  const activeRecommendation = useMemo(
    () =>
      edition.recommendations.find((r) => r.sector === activeSector) ?? edition.recommendations[0],
    [edition, activeSector]
  );

  // Spotlight Carousel state
  const spotlightSlides = useMemo(
    () => buildSpotlightSlides(programmes, knowledgeItems),
    [programmes, knowledgeItems]
  );
  const [carouselIndex, setCarouselIndex] = useState(0);
  const safeCarouselIndex = clampCarouselIndex(carouselIndex, spotlightSlides.length);
  const activeSlide = spotlightSlides[safeCarouselIndex] ?? null;

  // Live Poll state
  const [storedVotes, setStoredVotes] = useState<Record<string, string>>(readStoredVotes);
  const selectedPollOption = storedVotes[edition.pollId] ?? null;
  const [pollNote, setPollNote] = useState('');
  const [pollSubmitting, setPollSubmitting] = useState(false);
  const [pollSavedNotice, setPollSavedNotice] = useState<string | null>(null);

  const pollTally = useMemo(
    () => calculatePollTallies(edition.pollOptions, selectedPollOption),
    [edition.pollOptions, selectedPollOption]
  );

  // Mini-Quiz state (per edition)
  const [quizAnswersByIssue, setQuizAnswersByIssue] = useState<
    Record<string, Record<string, number>>
  >({});
  const currentQuizAnswers = quizAnswersByIssue[edition.id] ?? {};
  const quizEval = useMemo(
    () => evaluateQuizAnswers(edition.quizQuestions, currentQuizAnswers),
    [edition.quizQuestions, currentQuizAnswers]
  );

  // Expandable Briefing Accordions
  const [openAccordionId, setOpenAccordionId] = useState<string | null>(
    edition.briefingAccordions[0]?.id ?? null
  );
  useEffect(() => {
    setOpenAccordionId(edition.briefingAccordions[0]?.id ?? null);
    setPollSavedNotice(null);
    setPollNote('');
  }, [edition]);

  // Featured video spotlight
  const featuredVideo = useMemo(
    () =>
      knowledgeItems.find((k) => k.id === edition.featuredVideoId) ??
      knowledgeItems.find((k) => k.type === 'Video') ??
      null,
    [knowledgeItems, edition.featuredVideoId]
  );
  const [showVideoEmbed, setShowVideoEmbed] = useState(false);

  // Inline Subscribe form state
  const [subName, setSubName] = useState('');
  const [subEmail, setSubEmail] = useState('');
  const [subOrg, setSubOrg] = useState('');
  const [subSector, setSubSector] = useState<NewsletterSector>(activeSector);
  const [subTopics, setSubTopics] = useState<string[]>([
    'Executive Training',
    'Governance & Waqf',
  ]);
  const [subHoneypot, setSubHoneypot] = useState('');
  const [subSubmitting, setSubSubmitting] = useState(false);
  const [subError, setSubError] = useState<string | null>(null);
  const [subSuccess, setSubSuccess] = useState(false);

  useEffect(() => {
    setSubSector(activeSector);
  }, [activeSector]);

  const webEditionUrl = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://inq-kpd.org.my';
    return `${origin}/knowledge-hub#newsletter`;
  }, []);

  const staticEmailHtml = useMemo(
    () => buildStaticEmailHtml(edition, siteIdentity, spotlightSlides, webEditionUrl),
    [edition, siteIdentity, spotlightSlides, webEditionUrl]
  );

  const handleCastVote = async (optionId: string) => {
    const nextVotes = { ...storedVotes, [edition.pollId]: optionId };
    setStoredVotes(nextVotes);
    writeStoredVotes(nextVotes);
    setPollSubmitting(true);
    setPollSavedNotice(null);
    try {
      await submitNewsletterFeedback({
        issueId: edition.id,
        pollId: edition.pollId,
        selectedOptionId: optionId,
        sector: activeSector,
        quizScore: quizEval.correctCount,
        quizTotal: quizEval.totalCount,
        feedbackNote: '',
      });
      setPollSavedNotice('Your vote has been recorded.');
    } catch {
      setPollSavedNotice('Your vote is saved locally in this session.');
    } finally {
      setPollSubmitting(false);
    }
  };

  const handleSendTopicNote = async (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = pollNote.trim();
    if (!trimmed) return;
    setPollSubmitting(true);
    try {
      await submitNewsletterFeedback({
        issueId: edition.id,
        pollId: edition.pollId,
        selectedOptionId: selectedPollOption ?? edition.pollOptions[0].id,
        sector: activeSector,
        quizScore: quizEval.correctCount,
        quizTotal: quizEval.totalCount,
        feedbackNote: trimmed,
      });
      setPollNote('');
      setPollSavedNotice('Thank you — your topic suggestion has been sent to the InQ editorial desk.');
    } catch {
      setPollSavedNotice('Unable to send note right now. Please try again shortly.');
    } finally {
      setPollSubmitting(false);
    }
  };

  const handlePickQuizAnswer = (questionId: string, optionIdx: number) => {
    setQuizAnswersByIssue((prev) => ({
      ...prev,
      [edition.id]: {
        ...(prev[edition.id] ?? {}),
        [questionId]: optionIdx,
      },
    }));
  };

  const handleResetQuiz = () => {
    setQuizAnswersByIssue((prev) => {
      const next = { ...prev };
      delete next[edition.id];
      return next;
    });
  };

  const toggleTopic = (topic: string) => {
    setSubTopics((prev) =>
      prev.includes(topic) ? prev.filter((item) => item !== topic) : [...prev, topic]
    );
  };

  const handleSubscribeSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubError(null);
    if (subName.trim().length < 2) {
      setSubError('Please enter your name.');
      return;
    }
    if (!isValidNewsletterEmail(subEmail)) {
      setSubError('Please enter a valid institutional or personal email address.');
      return;
    }

    setSubSubmitting(true);
    try {
      await subscribeToNewsletter({
        name: subName.trim(),
        email: subEmail.trim(),
        organisation: subOrg.trim(),
        sector: subSector,
        preferredTopics: subTopics,
        sourceIssueId: edition.id,
        honeypot: subHoneypot,
      });
      setSubSuccess(true);
      setSubName('');
      setSubEmail('');
      setSubOrg('');
    } catch (err) {
      setSubError(
        err instanceof Error ? err.message : 'Unable to save subscription right now. Please try again.'
      );
    } finally {
      setSubSubmitting(false);
    }
  };

  const handleCopyHtml = async () => {
    try {
      await navigator.clipboard.writeText(staticEmailHtml);
      setCopiedHtml(true);
      window.setTimeout(() => setCopiedHtml(false), 2500);
    } catch {
      setCopiedHtml(false);
    }
  };

  const handleDownloadHtml = () => {
    const blob = new Blob([staticEmailHtml], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `inq-newsletter-${edition.id}-email-fallback.html`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const pad2 = (n: number) => String(n).padStart(2, '0');

  return (
    <section
      id="newsletter"
      aria-labelledby="interactive-newsletter-heading"
      className="scroll-mt-20 border-b border-[#DCE1E7] bg-[#F6F7F8]"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-20 lg:py-24">
        {/* Section Header + 2-Tab View Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#0F1D30]/20">
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#64748B]">
              04 · Interactive Digital Newsletter
            </p>
            <h2
              id="interactive-newsletter-heading"
              className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#0F1D30] leading-tight [text-wrap:balance]"
            >
              InQ Quarterly Briefing — Interactive Edition
            </h2>
            <p className="mt-2.5 text-[15.5px] text-[#242F41]/80 leading-relaxed">
              Benchmark your organisation with the Readiness Scorecard &amp; Programme Matcher, vote
              in the reader poll, test your knowledge, or export an email-safe static HTML fallback.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Newsletter viewing format"
            className="inline-flex items-center gap-1 p-1 rounded-[4px] border border-[#CBD5E1] bg-white self-start lg:self-auto shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'interactive'}
              onClick={() => setViewMode('interactive')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-semibold rounded-[3px] transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'interactive'
                  ? 'bg-[#0B2545] text-white'
                  : 'text-[#242F41] hover:text-[#0B2545]'
              }`}
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Interactive Edition</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'email_fallback'}
              onClick={() => setViewMode('email_fallback')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-semibold rounded-[3px] transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'email_fallback'
                  ? 'bg-[#0B2545] text-white'
                  : 'text-[#242F41] hover:text-[#0B2545]'
              }`}
            >
              <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Email Fallback Preview</span>
            </button>
          </div>
        </div>

        {/* Edition / Digital Issue Switcher Bar */}
        <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Select newsletter issue">
            {NEWSLETTER_EDITIONS.map((item, idx) => {
              const active = idx === editionIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setEditionIndex(idx);
                    setShowVideoEmbed(false);
                  }}
                  className={`px-3.5 py-2 min-h-[40px] rounded-[4px] border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#8A6D1D] bg-[#8A6D1D] text-white'
                      : 'border-[#CBD5E1] bg-white text-[#242F41] hover:border-[#8A6D1D]'
                  }`}
                >
                  {item.issueNumber} · {item.dateLabel}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-[#242F41]/70 tabular-nums">
              Edition {editionIndex + 1} of {NEWSLETTER_EDITIONS.length}
            </span>
            <button
              type="button"
              aria-label="Previous newsletter edition"
              onClick={() =>
                setEditionIndex((prev) => clampCarouselIndex(prev - 1, NEWSLETTER_EDITIONS.length))
              }
              className="inline-flex h-9 w-9 items-center justify-center rounded-[4px] border border-[#CBD5E1] bg-white text-[#0B2545] hover:border-[#8A6D1D] transition-colors"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Next newsletter edition"
              onClick={() =>
                setEditionIndex((prev) => clampCarouselIndex(prev + 1, NEWSLETTER_EDITIONS.length))
              }
              className="inline-flex h-9 w-9 items-center justify-center rounded-[4px] border border-[#CBD5E1] bg-white text-[#0B2545] hover:border-[#8A6D1D] transition-colors"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {viewMode === 'email_fallback' ? (
          /* Static Email Client Fallback & Export View */
          <div className="mt-6 border border-[#CBD5E1] bg-white rounded-[4px] overflow-hidden">
            <div className="px-5 sm:px-7 py-4 bg-[#242F41] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#DEC084]">
                  Email Client Compatibility &amp; Static Fallback
                </p>
                <p className="mt-1 text-sm text-white/85">
                  Table-safe HTML ready for Mailjet, MailerLite, HubSpot, or Mailmodo—every poll and
                  timer includes a direct link back to the live web edition.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <div className="inline-flex items-center rounded-[4px] border border-white/20 bg-[#182230] p-0.5">
                  <button
                    type="button"
                    aria-pressed={emailPreviewDevice === 'desktop'}
                    onClick={() => setEmailPreviewDevice('desktop')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-[3px] whitespace-nowrap ${
                      emailPreviewDevice === 'desktop'
                        ? 'bg-[#8A6D1D] text-white'
                        : 'text-white/75 hover:text-white'
                    }`}
                  >
                    <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Desktop</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={emailPreviewDevice === 'mobile'}
                    onClick={() => setEmailPreviewDevice('mobile')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-[3px] whitespace-nowrap ${
                      emailPreviewDevice === 'mobile'
                        ? 'bg-[#8A6D1D] text-white'
                        : 'text-white/75 hover:text-white'
                    }`}
                  >
                    <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Mobile</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => void handleCopyHtml()}
                  className="inline-flex items-center gap-1.5 bg-[#8A6D1D] hover:bg-[#725916] text-white text-xs font-semibold px-3.5 py-2 min-h-[38px] rounded-[4px] transition-colors whitespace-nowrap"
                >
                  {copiedHtml ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>HTML Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy Email HTML</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadHtml}
                  className="inline-flex items-center gap-1.5 border border-white/25 hover:border-[#DEC084] text-white text-xs font-semibold px-3 py-2 min-h-[38px] rounded-[4px] transition-colors whitespace-nowrap"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download .html</span>
                </button>
              </div>
            </div>

            <div className="p-5 sm:p-8 bg-[#F1F5F9] flex justify-center">
              <div
                className={`w-full transition-all duration-200 border border-[#CBD5E1] bg-white rounded-[4px] overflow-hidden shadow-sm ${
                  emailPreviewDevice === 'mobile' ? 'max-w-[375px]' : 'max-w-[660px]'
                }`}
              >
                <iframe
                  title={`Static email preview — ${edition.title}`}
                  srcDoc={staticEmailHtml}
                  sandbox=""
                  className="w-full h-[640px] border-0 bg-white"
                />
              </div>
            </div>
          </div>
        ) : (
          /* Interactive Web Edition — Architectural Broadsheet Sheets */
          <div className="mt-8 space-y-8">
            {/* 01 · Masthead & Live Countdown Sheet (Deep Ink Navy) */}
            <div className="bg-[#0F1D30] text-white px-6 sm:px-10 py-9 sm:py-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-7">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-white/65">
                    <span className="font-medium uppercase tracking-[0.14em] text-[#DEC084]">
                      01 · {edition.issueNumber}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{edition.dateLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{edition.readTime}</span>
                  </div>
                  <h3 className="mt-3 font-serif text-2xl sm:text-[2rem] font-semibold text-white leading-[1.2] [text-wrap:balance]">
                    {edition.title}
                  </h3>
                  <p className="mt-3.5 text-[15.5px] text-white/80 leading-relaxed max-w-2xl">
                    {edition.editorNote}
                  </p>
                </div>

                {/* Live Seminar Countdown Column — Hairline Left Divider on Desktop */}
                <div className="lg:col-span-5 lg:border-l lg:border-white/15 lg:pl-8 pt-6 lg:pt-0 border-t lg:border-t-0 border-white/15">
                  <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-[#DEC084]">
                    <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{edition.countdownLabel}</span>
                  </div>
                  <p className="mt-2 font-serif text-lg font-semibold text-white leading-snug">
                    {edition.countdownEventTitle}
                  </p>
                  <p className="mt-1 text-xs text-white/65">{edition.countdownVenue}</p>

                  <div
                    aria-label="Countdown to registration cutoff"
                    className="mt-5 grid grid-cols-4 border-y border-white/15 divide-x divide-white/12 text-center py-3"
                  >
                    {[
                      { label: 'Days', value: pad2(countdown.days) },
                      { label: 'Hours', value: pad2(countdown.hours) },
                      { label: 'Mins', value: pad2(countdown.minutes) },
                      { label: 'Secs', value: pad2(countdown.seconds) },
                    ].map((unit) => (
                      <div key={unit.label} className="px-1">
                        <div className="font-serif text-xl sm:text-2xl font-semibold text-white tabular-nums">
                          {unit.value}
                        </div>
                        <div className="mt-0.5 text-[10px] uppercase tracking-[0.12em] text-[#DEC084]/85">
                          {unit.label}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5">
                    <button
                      type="button"
                      onClick={() =>
                        openEnquiry({
                          serviceInterest: 'Event Registration / Enquiry',
                          subject: edition.countdownEventTitle,
                        })
                      }
                      className="w-full inline-flex items-center justify-center gap-2 bg-[#8A6D1D] hover:bg-[#725916] text-white text-sm font-semibold px-4 py-2.5 min-h-[42px] rounded-[3px] transition-colors whitespace-nowrap"
                    >
                      <span>Reserve Interest for This Session</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* 02 · Personalised Sector Briefing Sheet (Crisp White Editorial Sheet) */}
            <div className="border border-[#DCE1E7] bg-white px-6 sm:px-10 py-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#64748B]">
                    02 · Personalised Sector Briefing
                  </p>
                  <h4 className="mt-1.5 font-serif text-xl font-semibold text-[#0F1D30]">
                    Tailor this briefing to your organisation
                  </h4>
                </div>
                <div
                  role="group"
                  aria-label="Personalise newsletter by sector"
                  className="flex flex-wrap items-center gap-2"
                >
                  {NEWSLETTER_SECTORS.map((sector) => {
                    const active = activeSector === sector;
                    return (
                      <button
                        key={sector}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setActiveSector(sector)}
                        className={`px-3 py-1.5 min-h-[36px] rounded-[4px] border text-xs font-semibold transition-colors whitespace-nowrap ${
                          active
                            ? 'border-[#0B2545] bg-[#0B2545] text-white'
                            : 'border-[#CBD5E1] bg-white text-[#242F41] hover:border-[#8A6D1D]'
                        }`}
                      >
                        {sector}
                      </button>
                    );
                  })}
                </div>
              </div>

              {activeRecommendation && (
                <div className="mt-6 pt-6 border-t border-[#DCE1E7] flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  <div className="max-w-3xl">
                    <p className="text-xs font-medium text-[#8A6D1D]">
                      {activeRecommendation.programmeHint}
                    </p>
                    <h5 className="mt-1 font-serif text-xl font-semibold text-[#0F1D30]">
                      {activeRecommendation.headline}
                    </h5>
                    <p className="mt-1.5 text-[15px] text-[#242F41]/80 leading-relaxed">
                      {activeRecommendation.rationale}
                    </p>
                  </div>
                  <Link
                    to={activeRecommendation.actionPath}
                    className="inline-flex items-center justify-center gap-2 border border-[#0F1D30] bg-white hover:bg-[#0F1D30] text-[#0F1D30] hover:text-white text-sm font-semibold px-4 py-2.5 min-h-[42px] rounded-[3px] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{activeRecommendation.actionLabel}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              )}
            </div>

            {/* 03 · Interactive Readiness Scorecard & Programme Matcher */}
            <NewsletterReadinessScorecard
              activeSector={activeSector}
              issueNumber={edition.issueNumber}
            />

            {/* Main Two-Column Editorial Sheets */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column (7 cols): 04 Spotlight Carousel + 06 Knowledge Check Quiz */}
              <div className="lg:col-span-7 space-y-8">
                {/* 04 · Spotlight Carousel Sheet (Flat White, Zero Nested Box) */}
                {activeSlide && (
                  <div className="border border-[#DCE1E7] bg-white p-7 sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#DCE1E7]">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#64748B]">
                          04 · Spotlight
                        </p>
                        <h4 className="mt-1 font-serif text-xl font-semibold text-[#0F1D30]">
                          Featured Programmes &amp; Knowledge Briefs
                        </h4>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono tabular-nums text-[#64748B]">
                          {pad2(safeCarouselIndex + 1)} / {pad2(spotlightSlides.length)}
                        </span>
                        <button
                          type="button"
                          aria-label="Previous spotlight slide"
                          onClick={() => setCarouselIndex((i) => i - 1)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-[3px] border border-[#DCE1E7] bg-white hover:border-[#0F1D30] text-[#0F1D30]"
                        >
                          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label="Next spotlight slide"
                          onClick={() => setCarouselIndex((i) => i + 1)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-[3px] border border-[#DCE1E7] bg-white hover:border-[#0F1D30] text-[#0F1D30]"
                        >
                          <ChevronRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <article className="pt-6">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                        <span className="font-semibold text-[#8A6D1D]">{activeSlide.kind}</span>
                        <span aria-hidden="true">·</span>
                        <span>{activeSlide.kicker}</span>
                      </div>
                      <h5 className="mt-2.5 font-serif text-2xl font-semibold text-[#0F1D30] leading-snug">
                        {activeSlide.title}
                      </h5>
                      <p className="mt-3 text-[15.5px] text-[#242F41]/80 leading-relaxed max-w-[58ch]">
                        {activeSlide.summary}
                      </p>
                      <div className="mt-6 pt-4 border-t border-[#DCE1E7] flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs font-medium text-[#64748B]">
                          {activeSlide.meta}
                        </span>
                        <Link
                          to={activeSlide.ctaPath}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F1D30] hover:text-[#8A6D1D] underline underline-offset-4 whitespace-nowrap"
                        >
                          <span>{activeSlide.ctaLabel}</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </article>

                    <div
                      className="mt-5 flex items-center justify-center gap-2"
                      role="tablist"
                      aria-label="Spotlight carousel slides"
                    >
                      {spotlightSlides.map((slide, idx) => {
                        const isCurrent = idx === safeCarouselIndex;
                        return (
                          <button
                            key={slide.id}
                            type="button"
                            role="tab"
                            aria-selected={isCurrent}
                            aria-label={`Slide ${idx + 1}: ${slide.title}`}
                            onClick={() => setCarouselIndex(idx)}
                            className={`h-1.5 rounded-full transition-all ${
                              isCurrent ? 'w-7 bg-[#0F1D30]' : 'w-2 bg-[#CBD5E1] hover:bg-[#0F1D30]/50'
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 06 · Knowledge Check Sheet (Flat White, Hairline-Separated Questions) */}
                <div className="border border-[#DCE1E7] bg-white p-7 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#DCE1E7]">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#64748B]">
                        06 · Knowledge Check
                      </p>
                      <h4 className="mt-1 font-serif text-xl font-semibold text-[#0F1D30]">
                        {edition.quizTitle}
                      </h4>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono font-semibold text-[#0F1D30] tabular-nums">
                        Score: {quizEval.correctCount} / {quizEval.totalCount}
                      </span>
                      {quizEval.answeredCount > 0 && (
                        <button
                          type="button"
                          onClick={handleResetQuiz}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F1D30] hover:text-[#8A6D1D] underline underline-offset-4"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Retake</span>
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-[#242F41]/75">{edition.quizIntro}</p>

                  <div className="mt-5 divide-y divide-[#E5E8EC]">
                    {edition.quizQuestions.map((q, qIdx) => {
                      const picked = currentQuizAnswers[q.id];
                      const hasAnswered = typeof picked === 'number';
                      const isCorrect = picked === q.correctIndex;

                      return (
                        <div key={q.id} className="py-6 first:pt-2 last:pb-1">
                          <p className="text-xs font-mono tabular-nums text-[#8A6D1D]">
                            Question 0{qIdx + 1} / 0{edition.quizQuestions.length}
                          </p>
                          <p className="mt-1.5 text-[15.5px] font-semibold text-[#0F1D30] leading-snug">
                            {q.prompt}
                          </p>
                          <div className="mt-3.5 space-y-2">
                            {q.options.map((opt, optIdx) => {
                              const isChosen = picked === optIdx;
                              const isRightOpt = optIdx === q.correctIndex;
                              let stateClasses =
                                'border-[#DCE1E7] bg-white text-[#242F41] hover:border-[#0F1D30]/60';
                              if (hasAnswered) {
                                if (isRightOpt) {
                                  stateClasses =
                                    'border-[#166534] bg-[#F0FDF4] text-[#14532D] font-semibold';
                                } else if (isChosen && !isRightOpt) {
                                  stateClasses =
                                    'border-[#991B1B] bg-[#FEF2F2] text-[#7F1D1D] font-medium';
                                } else {
                                  stateClasses = 'border-[#E2E8F0] bg-white text-[#242F41]/60';
                                }
                              }

                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  disabled={hasAnswered}
                                  onClick={() => handlePickQuizAnswer(q.id, optIdx)}
                                  className={`w-full text-left px-3.5 py-2.5 min-h-[42px] rounded-[4px] border text-sm transition-colors flex items-start gap-2.5 ${stateClasses}`}
                                >
                                  <span className="mt-0.5 shrink-0">
                                    {hasAnswered && isRightOpt ? (
                                      <CheckCircle2
                                        className="h-4 w-4 text-[#166534]"
                                        aria-hidden="true"
                                      />
                                    ) : hasAnswered && isChosen && !isRightOpt ? (
                                      <XCircle
                                        className="h-4 w-4 text-[#991B1B]"
                                        aria-hidden="true"
                                      />
                                    ) : (
                                      <HelpCircle
                                        className="h-4 w-4 text-[#8A6D1D]"
                                        aria-hidden="true"
                                      />
                                    )}
                                  </span>
                                  <span>{opt}</span>
                                </button>
                              );
                            })}
                          </div>

                          {hasAnswered && (
                            <div className="mt-3 pt-3 border-t border-[#E2E8F0] text-xs leading-relaxed text-[#242F41]/85">
                              <span
                                className={`font-semibold ${
                                  isCorrect ? 'text-[#166534]' : 'text-[#991B1B]'
                                }`}
                              >
                                {isCorrect ? 'Correct:' : 'Review note:'}
                              </span>{' '}
                              {q.explanation}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {quizEval.completed && (
                    <div className="mt-5 border-t border-[#0F1D30]/20 bg-[#F6F7F8] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#8A6D1D]">
                          Check Complete · {quizEval.percentage}% ({quizEval.correctCount}/
                          {quizEval.totalCount})
                        </p>
                        <p className="mt-1 text-sm font-medium text-[#0F1D30]">
                          {quizEval.masteryBand === 'distinguished'
                            ? 'Strong governance alignment. Explore our executive advisory and research collaborations.'
                            : quizEval.masteryBand === 'proficient'
                              ? 'Solid foundation. Review InQ’s proposed training modules to deepen team practice.'
                              : 'A helpful baseline. Start with our foundational briefings in the Knowledge Hub.'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          openEnquiry({
                            serviceInterest: 'Training Programme',
                            subject: `${edition.quizTitle} Follow-up`,
                          })
                        }
                        className="inline-flex items-center justify-center gap-1.5 bg-[#0F1D30] hover:bg-[#182230] text-white text-xs font-semibold px-3.5 py-2.5 min-h-[40px] rounded-[3px] whitespace-nowrap shrink-0"
                      >
                        <span>Discuss Team Training</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column (5 cols): 05 Live Reader Poll + 07 Media Spotlight + 08 Subscribe */}
              <div className="lg:col-span-5 space-y-8">
                {/* 05 · Live Reader Poll (Crisp White Editorial Sheet) */}
                <div className="border border-[#DCE1E7] bg-white p-7">
                  <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#DCE1E7]">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#64748B]">
                      <BarChart3 className="h-3.5 w-3.5 text-[#8A6D1D]" aria-hidden="true" />
                      05 · Live Reader Poll
                    </span>
                    <span className="text-xs font-mono text-[#64748B] tabular-nums">
                      {pollTally.totalVotes} responses
                    </span>
                  </div>
                  <h4 className="mt-4 font-serif text-lg font-semibold text-[#0F1D30] leading-snug">
                    {edition.pollQuestion}
                  </h4>
                  <p className="mt-1.5 text-xs text-[#64748B]">{edition.pollPrompt}</p>

                  <div className="mt-4 space-y-2.5">
                    {pollTally.items.map((opt) => {
                      const isPicked = selectedPollOption === opt.id;
                      const showResults = Boolean(selectedPollOption);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={pollSubmitting}
                          aria-pressed={isPicked}
                          onClick={() => void handleCastVote(opt.id)}
                          className={`relative w-full text-left rounded-[4px] border overflow-hidden transition-colors min-h-[46px] px-3.5 py-2.5 ${
                            isPicked
                              ? 'border-[#8A6D1D] bg-white'
                              : 'border-[#CBD5E1] bg-white hover:border-[#0B2545]'
                          }`}
                        >
                          {showResults && (
                            <span
                              aria-hidden="true"
                              style={{ width: `${opt.percentage}%` }}
                              className={`absolute inset-y-0 left-0 transition-all duration-300 ${
                                isPicked ? 'bg-[#8A6D1D]/18' : 'bg-[#CBD5E1]/35'
                              }`}
                            />
                          )}
                          <span className="relative z-10 flex items-center justify-between gap-3 text-sm">
                            <span
                              className={
                                isPicked
                                  ? 'font-semibold text-[#0B2545]'
                                  : 'font-medium text-[#242F41]'
                              }
                            >
                              {opt.label}
                            </span>
                            {showResults && (
                              <span className="text-xs font-semibold tabular-nums text-[#0B2545] shrink-0">
                                {opt.percentage}%
                              </span>
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {pollSavedNotice && (
                    <p
                      role="status"
                      className="mt-3 text-xs font-medium text-[#166534] flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{pollSavedNotice}</span>
                    </p>
                  )}

                  <form onSubmit={handleSendTopicNote} className="mt-4 pt-4 border-t border-[#CBD5E1]">
                    <label
                      htmlFor={`poll-note-${edition.id}`}
                      className="block text-xs font-semibold text-[#0B2545]"
                    >
                      Suggest a topic for the next briefing (optional)
                    </label>
                    <div className="mt-2 flex gap-2">
                      <input
                        id={`poll-note-${edition.id}`}
                        type="text"
                        maxLength={500}
                        value={pollNote}
                        onChange={(e) => setPollNote(e.target.value)}
                        placeholder="e.g., Waqf audit standards for NGOs..."
                        className="flex-1 min-w-0 border border-[#CBD5E1] bg-white rounded-[4px] px-3 py-2 text-xs text-[#242F41]"
                      />
                      <button
                        type="submit"
                        disabled={pollSubmitting || pollNote.trim().length === 0}
                        className="inline-flex items-center gap-1 bg-[#0B2545] hover:bg-[#182230] disabled:opacity-50 text-white text-xs font-semibold px-3 py-2 rounded-[4px] whitespace-nowrap shrink-0"
                      >
                        <Send className="h-3 w-3" aria-hidden="true" />
                        <span>Send</span>
                      </button>
                    </div>
                  </form>
                </div>

                {/* 07 · Embedded Media Spotlight (Deep Ink Editorial Sheet) */}
                {featuredVideo && (
                  <div className="bg-[#0F1D30] text-white p-7">
                    <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#DEC084]">
                      07 · Media Spotlight
                    </p>
                    <h4 className="mt-2 font-serif text-lg font-semibold text-white leading-snug">
                      {featuredVideo.title}
                    </h4>
                    <p className="mt-1.5 text-xs text-white/65">
                      {featuredVideo.author} · {featuredVideo.readTimeOrDuration}
                    </p>

                    {showVideoEmbed && buildYouTubeEmbedUrl(featuredVideo.youtubeUrl) ? (
                      <div className="mt-4 relative aspect-video w-full overflow-hidden bg-black">
                        <iframe
                          src={buildYouTubeEmbedUrl(featuredVideo.youtubeUrl) ?? ''}
                          title={featuredVideo.title}
                          className="absolute inset-0 h-full w-full border-0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                    ) : (
                      <div className="mt-4 pt-4 border-t border-white/15 flex items-center justify-between gap-4">
                        <p className="text-xs text-white/80 leading-relaxed line-clamp-3">
                          {featuredVideo.summary}
                        </p>
                        {buildYouTubeEmbedUrl(featuredVideo.youtubeUrl) ? (
                          <button
                            type="button"
                            onClick={() => setShowVideoEmbed(true)}
                            aria-label={`Play ${featuredVideo.title}`}
                            className="inline-flex h-11 w-11 items-center justify-center rounded-[3px] bg-[#8A6D1D] hover:bg-[#725916] text-white shrink-0 transition-colors"
                          >
                            <Play className="h-5 w-5" aria-hidden="true" />
                          </button>
                        ) : (
                          <a
                            href={featuredVideo.youtubeUrl || siteIdentity.youtubeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Watch ${featuredVideo.title} on YouTube`}
                            className="inline-flex h-11 w-11 items-center justify-center rounded-[3px] bg-[#8A6D1D] hover:bg-[#725916] text-white shrink-0 transition-colors"
                          >
                            <Play className="h-5 w-5" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* 08 · Inline Subscribe Form (Deep Ink Folio) */}
                <div className="bg-[#0F1D30] text-white p-7">
                  <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#DEC084]">
                    08 · Quarterly Distribution List
                  </p>
                  <h4 className="mt-1.5 font-serif text-xl font-semibold text-white">
                    Receive Future Interactive Editions
                  </h4>
                  <p className="mt-1.5 text-xs text-white/80 leading-relaxed">
                    Delivered quarterly with interactive web links and email-safe summaries for
                    institutional partners.
                  </p>

                  {subSuccess ? (
                    <div
                      role="status"
                      className="mt-4 border border-[#DEC084]/50 bg-[#182230] rounded-[4px] p-4 space-y-2"
                    >
                      <div className="flex items-center gap-2 text-sm font-semibold text-[#DEC084]">
                        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Subscribed to InQ Quarterly Briefing</span>
                      </div>
                      <p className="text-xs text-white/80 leading-relaxed">
                        Your preferences have been recorded securely. You will receive future
                        briefings and upcoming seminar invitations from {siteIdentity.fullName}.
                      </p>
                      <button
                        type="button"
                        onClick={() => setSubSuccess(false)}
                        className="text-xs font-semibold text-[#DEC084] underline underline-offset-4"
                      >
                        Add another colleague
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubscribeSubmit} className="mt-4 space-y-3">
                      <div className="sr-only" aria-hidden="true">
                        <label htmlFor="nl-company-site">Leave blank</label>
                        <input
                          id="nl-company-site"
                          tabIndex={-1}
                          autoComplete="off"
                          value={subHoneypot}
                          onChange={(e) => setSubHoneypot(e.target.value)}
                        />
                      </div>

                      <div>
                        <label htmlFor="nl-name" className="block text-xs font-medium text-white/90">
                          Full name *
                        </label>
                        <input
                          id="nl-name"
                          type="text"
                          required
                          maxLength={140}
                          value={subName}
                          onChange={(e) => setSubName(e.target.value)}
                          placeholder="Dr. / Encik / Puan..."
                          className="mt-1 w-full rounded-[4px] border border-white/25 bg-[#182230] px-3 py-2 text-sm text-white placeholder:text-white/45"
                        />
                      </div>

                      <div>
                        <label htmlFor="nl-email" className="block text-xs font-medium text-white/90">
                          Work or institutional email *
                        </label>
                        <input
                          id="nl-email"
                          type="email"
                          required
                          maxLength={160}
                          value={subEmail}
                          onChange={(e) => setSubEmail(e.target.value)}
                          placeholder="name@organisation.org.my"
                          className="mt-1 w-full rounded-[4px] border border-white/25 bg-[#182230] px-3 py-2 text-sm text-white placeholder:text-white/45"
                        />
                      </div>

                      <div className="space-y-3">
                        <div>
                          <label
                            htmlFor="nl-org"
                            className="block text-xs font-medium text-white/90"
                          >
                            Organisation
                          </label>
                          <input
                            id="nl-org"
                            type="text"
                            maxLength={180}
                            value={subOrg}
                            onChange={(e) => setSubOrg(e.target.value)}
                            placeholder="Optional"
                            className="mt-1 w-full rounded-[4px] border border-white/25 bg-[#182230] px-3 py-2 text-sm text-white placeholder:text-white/45"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="nl-sector"
                            className="block text-xs font-medium text-white/90"
                          >
                            Sector
                          </label>
                          <select
                            id="nl-sector"
                            value={subSector}
                            onChange={(e) => setSubSector(e.target.value as NewsletterSector)}
                            className="mt-1 w-full rounded-[4px] border border-white/25 bg-[#182230] px-3 py-2 text-sm text-white"
                          >
                            {NEWSLETTER_SECTORS.map((sec) => (
                              <option key={sec} value={sec}>
                                {sec}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <fieldset>
                        <legend className="text-xs font-medium text-white/90">
                          Topics of interest
                        </legend>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {NEWSLETTER_TOPIC_OPTIONS.map((topic) => {
                            const checked = subTopics.includes(topic);
                            return (
                              <button
                                key={topic}
                                type="button"
                                aria-pressed={checked}
                                onClick={() => toggleTopic(topic)}
                                className={`px-2.5 py-1 min-h-[32px] rounded-[4px] border text-xs font-medium transition-colors whitespace-nowrap ${
                                  checked
                                    ? 'border-[#DEC084] bg-[#8A6D1D] text-white'
                                    : 'border-white/25 bg-[#182230] text-white/80 hover:border-white/60'
                                }`}
                              >
                                {topic}
                              </button>
                            );
                          })}
                        </div>
                      </fieldset>

                      {subError && (
                        <p role="alert" className="text-xs font-medium text-[#FCA5A5]">
                          {subError}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={subSubmitting}
                        className="w-full inline-flex items-center justify-center gap-2 bg-[#8A6D1D] hover:bg-[#725916] disabled:opacity-60 text-white text-sm font-semibold px-4 py-2.5 min-h-[44px] rounded-[4px] transition-colors whitespace-nowrap"
                      >
                        <Mail className="h-4 w-4" aria-hidden="true" />
                        <span>{subSubmitting ? 'Saving subscription...' : 'Subscribe to Briefing'}</span>
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>

            {/* 09 · Full-Width Expandable Editorial Briefings Sheet (Open Hairline Rows) */}
            <div className="border border-[#DCE1E7] bg-white px-6 sm:px-10 py-9">
              <div className="pb-5 border-b border-[#DCE1E7]">
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#64748B]">
                  09 · Expandable Briefings
                </p>
                <h4 className="mt-1.5 font-serif text-xl font-semibold text-[#0F1D30]">
                  Key Notes &amp; Implementation Takeaways
                </h4>
              </div>

              <div className="divide-y divide-[#DCE1E7]">
                {edition.briefingAccordions.map((brief) => {
                  const isOpen = openAccordionId === brief.id;
                  return (
                    <div key={brief.id}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`newsletter-acc-${brief.id}`}
                        onClick={() =>
                          setOpenAccordionId((prev) => (prev === brief.id ? null : brief.id))
                        }
                        className="w-full py-5 text-left flex items-start justify-between gap-4 hover:text-[#8A6D1D] transition-colors"
                      >
                        <div>
                          <span className="text-xs font-medium text-[#8A6D1D]">
                            {brief.kicker}
                          </span>
                          <p className="mt-1 font-serif text-lg font-semibold text-[#0F1D30]">
                            {brief.title}
                          </p>
                        </div>
                        <ChevronDown
                          className={`h-5 w-5 text-[#64748B] shrink-0 mt-1 transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      {isOpen && (
                        <div
                          id={`newsletter-acc-${brief.id}`}
                          className="pb-6 pt-1 text-sm text-[#242F41]/85 leading-relaxed space-y-2.5 max-w-3xl"
                        >
                          <p className="font-medium text-[#0F1D30]">{brief.summary}</p>
                          {brief.details.map((detail) => (
                            <p key={detail}>{detail}</p>
                          ))}
                          {brief.ctaLabel && brief.ctaPath && (
                            <div className="pt-1">
                              <Link
                                to={brief.ctaPath}
                                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F1D30] hover:text-[#8A6D1D] underline underline-offset-4"
                              >
                                <span>{brief.ctaLabel}</span>
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </Link>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
