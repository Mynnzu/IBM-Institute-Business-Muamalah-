import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, BarChart3, CheckCircle2, Clock, Mail } from 'lucide-react';
import { useContentStore } from '../lib/contentStore';
import {
  NEWSLETTER_EDITIONS,
  calculatePollTallies,
  computeCountdownParts,
  isValidNewsletterEmail,
} from '../lib/newsletterUtils';
import { Link } from '../lib/router';

const VOTES_STORAGE_KEY = 'inq_newsletter_votes_v1';

function readStoredVote(pollId: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(VOTES_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, string>;
    return typeof parsed[pollId] === 'string' ? parsed[pollId] : null;
  } catch {
    return null;
  }
}

export function HomeNewsletterTeaser() {
  const { subscribeToNewsletter, submitNewsletterFeedback } = useContentStore();
  const edition = NEWSLETTER_EDITIONS[0];

  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const countdown = useMemo(
    () => computeCountdownParts(edition.countdownTargetIso, nowMs),
    [edition.countdownTargetIso, nowMs]
  );

  const [votedOption, setVotedOption] = useState<string | null>(() =>
    readStoredVote(edition.pollId)
  );
  const [voting, setVoting] = useState(false);

  const pollTally = useMemo(
    () => calculatePollTallies(edition.pollOptions, votedOption),
    [edition.pollOptions, votedOption]
  );

  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleQuickVote = async (optionId: string) => {
    setVotedOption(optionId);
    try {
      const existingRaw = window.localStorage.getItem(VOTES_STORAGE_KEY);
      const existing = existingRaw ? (JSON.parse(existingRaw) as Record<string, string>) : {};
      window.localStorage.setItem(
        VOTES_STORAGE_KEY,
        JSON.stringify({ ...existing, [edition.pollId]: optionId })
      );
    } catch {
      // Ignore storage error
    }
    setVoting(true);
    try {
      await submitNewsletterFeedback({
        issueId: edition.id,
        pollId: edition.pollId,
        selectedOptionId: optionId,
        sector: 'Homepage Reader',
        quizScore: 0,
        quizTotal: 0,
        feedbackNote: '',
      });
    } catch {
      // Vote already displayed locally
    } finally {
      setVoting(false);
    }
  };

  const handleQuickSubscribe = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMsg(null);
    if (name.trim().length < 2 || !isValidNewsletterEmail(email)) {
      setErrorMsg('Please enter your name and a valid email address.');
      return;
    }
    setSubmitting(true);
    try {
      await subscribeToNewsletter({
        name: name.trim(),
        email: email.trim(),
        organisation: '',
        sector: 'Corporate & Islamic Finance',
        preferredTopics: ['Executive Training', 'Upcoming Seminars'],
        sourceIssueId: edition.id,
      });
      setSubscribed(true);
      setName('');
      setEmail('');
    } catch {
      setErrorMsg('Unable to complete subscription right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const pad2 = (n: number) => String(n).padStart(2, '0');

  return (
    <section
      aria-labelledby="home-newsletter-heading"
      className="border-t border-b border-[#DCE1E7] bg-[#F6F7F8]"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#DCE1E7] bg-white">
          {/* Left: Edition Summary + Live Countdown + Quick Subscribe (Deep Ink Monograph Pane) */}
          <div className="lg:col-span-6 bg-[#0F1D30] text-white p-8 sm:p-10 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-white/65">
                <span className="font-medium uppercase tracking-[0.14em] text-[#DEC084]">
                  Interactive Newsletter
                </span>
                <span aria-hidden="true">·</span>
                <span>{edition.issueNumber}</span>
                <span aria-hidden="true">·</span>
                <span>{edition.dateLabel}</span>
              </div>
              <h2
                id="home-newsletter-heading"
                className="mt-3 font-serif text-2xl sm:text-3xl font-semibold text-white leading-tight [text-wrap:balance]"
              >
                {edition.title}
              </h2>
              <p className="mt-3.5 text-[15.5px] text-white/80 leading-relaxed max-w-[48ch]">
                {edition.subtitle}
              </p>

              {/* Compact Countdown Strip */}
              <div className="mt-7 pt-6 border-t border-white/12">
                <p className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.12em] text-[#DEC084]">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{edition.countdownLabel}</span>
                </p>
                <p className="mt-1.5 text-sm font-semibold text-white">
                  {edition.countdownEventTitle}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-3 text-sm font-mono font-medium text-[#DEC084] tabular-nums">
                  <span>{pad2(countdown.days)}d</span>
                  <span aria-hidden="true" className="text-white/30">
                    /
                  </span>
                  <span>{pad2(countdown.hours)}h</span>
                  <span aria-hidden="true" className="text-white/30">
                    /
                  </span>
                  <span>{pad2(countdown.minutes)}m</span>
                  <span aria-hidden="true" className="text-white/30">
                    /
                  </span>
                  <span>{pad2(countdown.seconds)}s remaining</span>
                </div>
              </div>
            </div>

            {/* Inline Quick Subscribe + Full Edition CTA */}
            <div className="mt-8 pt-6 border-t border-white/12 space-y-4">
              {subscribed ? (
                <div
                  role="status"
                  className="flex items-center gap-2 text-sm font-semibold text-[#DEC084]"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Subscribed — you’re on the InQ Quarterly Briefing list.</span>
                </div>
              ) : (
                <form onSubmit={handleQuickSubscribe} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label htmlFor="home-nl-name" className="sr-only">
                        Your name
                      </label>
                      <input
                        id="home-nl-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className="w-full border border-white/20 bg-white/[0.06] rounded-[3px] px-3 py-2.5 min-h-[42px] text-sm text-white placeholder:text-white/50 focus:border-[#DEC084] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="home-nl-email" className="sr-only">
                        Your email address
                      </label>
                      <input
                        id="home-nl-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Institutional email"
                        className="w-full border border-white/20 bg-white/[0.06] rounded-[3px] px-3 py-2.5 min-h-[42px] text-sm text-white placeholder:text-white/50 focus:border-[#DEC084] focus:outline-none"
                      />
                    </div>
                  </div>
                  {errorMsg && (
                    <p role="alert" className="text-xs font-medium text-[#FCA5A5]">
                      {errorMsg}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center justify-center gap-2 bg-[#8A6D1D] hover:bg-[#725916] disabled:opacity-60 text-white text-sm font-semibold px-4 py-2.5 min-h-[44px] rounded-[3px] transition-colors whitespace-nowrap"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      <span>{submitting ? 'Subscribing...' : 'Subscribe Quarterly'}</span>
                    </button>
                    <Link
                      to="/knowledge-hub#newsletter"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#DEC084] hover:text-white underline underline-offset-4 whitespace-nowrap"
                    >
                      <span>Open Full Interactive Edition</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Right: Instant 1-Click Reader Poll inside Homepage (Gallery White Pane) */}
          <div className="lg:col-span-6 bg-white p-8 sm:p-10 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#DCE1E7]">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#8A6D1D]">
                  <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
                  Live Edition Poll
                </span>
                <span className="text-xs font-mono text-[#64748B] tabular-nums">
                  {pollTally.totalVotes} reader votes
                </span>
              </div>
              <h3 className="mt-5 font-serif text-xl sm:text-2xl font-semibold text-[#0F1D30] leading-snug">
                {edition.pollQuestion}
              </h3>
              <p className="mt-2 text-sm text-[#242F41]/75">{edition.pollPrompt}</p>

              <div className="mt-6 space-y-2.5">
                {pollTally.items.map((opt) => {
                  const isPicked = votedOption === opt.id;
                  const showBars = Boolean(votedOption);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={voting}
                      aria-pressed={isPicked}
                      onClick={() => void handleQuickVote(opt.id)}
                      className={`relative w-full text-left rounded-[3px] border overflow-hidden min-h-[48px] px-4 py-3 transition-colors ${
                        isPicked
                          ? 'border-[#0F1D30] bg-[#F6F7F8]'
                          : 'border-[#DCE1E7] bg-white hover:border-[#0F1D30]/50'
                      }`}
                    >
                      {showBars && (
                        <span
                          aria-hidden="true"
                          style={{ width: `${opt.percentage}%` }}
                          className={`absolute inset-y-0 left-0 transition-all duration-300 ${
                            isPicked ? 'bg-[#0F1D30]/10' : 'bg-[#DCE1E7]/45'
                          }`}
                        />
                      )}
                      <span className="relative z-10 flex items-center justify-between gap-3 text-sm">
                        <span
                          className={
                            isPicked ? 'font-semibold text-[#0B2545]' : 'font-medium text-[#242F41]'
                          }
                        >
                          {opt.label}
                        </span>
                        {showBars && (
                          <span className="text-xs font-semibold tabular-nums text-[#0B2545] shrink-0">
                            {opt.percentage}%
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 text-xs text-[#242F41]/75">
              <span>Includes Readiness Scorecard, governance quiz &amp; email HTML export.</span>
              <Link
                to="/knowledge-hub#newsletter"
                className="font-semibold text-[#0B2545] hover:text-[#8A6D1D] underline underline-offset-4 whitespace-nowrap"
              >
                Open Readiness Scorecard &rarr;
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
