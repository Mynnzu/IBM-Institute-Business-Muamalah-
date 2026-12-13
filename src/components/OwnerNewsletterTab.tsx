import { useMemo, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Download,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { useContentStore } from '../lib/contentStore';
import {
  NEWSLETTER_EDITIONS,
  buildSpotlightSlides,
  buildStaticEmailHtml,
  formatSubscribersAsCsv,
} from '../lib/newsletterUtils';

interface OwnerNewsletterTabProps {
  onNotice: (message: string) => void;
}

export function OwnerNewsletterTab({ onNotice }: OwnerNewsletterTabProps) {
  const {
    siteIdentity,
    programmes,
    knowledgeItems,
    newsletterSubscribers,
    newsletterFeedback,
    newsletterLoading,
    refreshNewsletterRecords,
    updateNewsletterSubscriberStatus,
    deleteNewsletterSubscriber,
    deleteNewsletterFeedback,
  } = useContentStore();

  const [selectedEditionId, setSelectedEditionId] = useState(NEWSLETTER_EDITIONS[0].id);
  const [copiedHtml, setCopiedHtml] = useState(false);

  const selectedEdition =
    NEWSLETTER_EDITIONS.find((e) => e.id === selectedEditionId) ?? NEWSLETTER_EDITIONS[0];

  const activeSubCount = useMemo(
    () => newsletterSubscribers.filter((s) => s.status === 'subscribed').length,
    [newsletterSubscribers]
  );

  const pollBreakdown = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const fb of newsletterFeedback) {
      if (fb.selectedOptionId) {
        counts[fb.selectedOptionId] = (counts[fb.selectedOptionId] ?? 0) + 1;
      }
    }
    return counts;
  }, [newsletterFeedback]);

  const handleExportCsv = () => {
    const csv = formatSubscribersAsCsv(newsletterSubscribers);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `inq-newsletter-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    onNotice(`Exported ${newsletterSubscribers.length} newsletter subscribers to CSV.`);
  };

  const handleCopyEmailHtml = async () => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://inq-kpd.org.my';
    const slides = buildSpotlightSlides(programmes, knowledgeItems);
    const html = buildStaticEmailHtml(
      selectedEdition,
      siteIdentity,
      slides,
      `${origin}/knowledge-hub#newsletter`
    );
    try {
      await navigator.clipboard.writeText(html);
      setCopiedHtml(true);
      onNotice(`Copied Mailjet/MailerLite-ready static HTML for ${selectedEdition.issueNumber}.`);
      window.setTimeout(() => setCopiedHtml(false), 2500);
    } catch {
      onNotice('Unable to copy to clipboard.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#242F41]/80 max-w-2xl">
          Manage interactive newsletter subscribers, inspect reader poll responses and topic
          suggestions, and export email-safe HTML fallbacks for Mailjet, MailerLite, HubSpot, or
          Mailmodo.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void refreshNewsletterRecords()}
            disabled={newsletterLoading}
            className="inline-flex items-center gap-1.5 border border-[#CBD5E1] hover:border-[#242F41] bg-white text-xs font-semibold text-[#242F41] px-3 py-2 rounded-[4px]"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${newsletterLoading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={newsletterSubscribers.length === 0}
            className="inline-flex items-center gap-1.5 bg-[#0B2545] hover:bg-[#182230] disabled:opacity-50 text-white text-xs font-semibold px-3 py-2 rounded-[4px]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export Subscribers CSV</span>
          </button>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="border border-[#CBD5E1] bg-[#F8FAFC] rounded-[4px] p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#8A6D1D]">
            Active Subscribers
          </p>
          <p className="mt-1 font-serif text-2xl font-semibold text-[#0B2545] tabular-nums">
            {activeSubCount}
          </p>
        </div>
        <div className="border border-[#CBD5E1] bg-[#F8FAFC] rounded-[4px] p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#8A6D1D]">
            Poll Votes &amp; Notes
          </p>
          <p className="mt-1 font-serif text-2xl font-semibold text-[#0B2545] tabular-nums">
            {newsletterFeedback.length}
          </p>
        </div>
        <div className="border border-[#CBD5E1] bg-[#F8FAFC] rounded-[4px] p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#8A6D1D]">
            Published Editions
          </p>
          <p className="mt-1 font-serif text-2xl font-semibold text-[#0B2545] tabular-nums">
            {NEWSLETTER_EDITIONS.length}
          </p>
        </div>
      </div>

      {/* Static Email HTML Export Block */}
      <div className="border border-[#CBD5E1] bg-white rounded-[4px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#8A6D1D]">
            <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
            Email Platform Export (Mailjet · MailerLite · HubSpot · Mailmodo)
          </p>
          <p className="mt-1 text-xs text-[#242F41]/80">
            Generate table-safe static HTML with direct fallback links to the live interactive web
            edition.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            aria-label="Select edition for email HTML export"
            value={selectedEditionId}
            onChange={(e) => setSelectedEditionId(e.target.value)}
            className="border border-[#CBD5E1] bg-[#F8FAFC] rounded-[4px] px-3 py-2 text-xs font-medium text-[#242F41]"
          >
            {NEWSLETTER_EDITIONS.map((ed) => (
              <option key={ed.id} value={ed.id}>
                {ed.issueNumber} — {ed.dateLabel}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => void handleCopyEmailHtml()}
            className="inline-flex items-center gap-1.5 bg-[#8A6D1D] hover:bg-[#725916] text-white text-xs font-semibold px-3.5 py-2 rounded-[4px] whitespace-nowrap"
          >
            {copiedHtml ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy Email HTML</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Subscriber List */}
      <div className="space-y-3">
        <h3 className="font-serif text-lg font-semibold text-[#0B2545]">
          Subscribers ({newsletterSubscribers.length})
        </h3>
        {newsletterSubscribers.length === 0 ? (
          <div className="border border-[#CBD5E1] bg-[#F8FAFC] rounded-[4px] p-5 text-sm text-[#242F41]/75">
            No subscribers recorded yet. Submissions from the Home Page and Knowledge Hub newsletter
            forms will appear here automatically.
          </div>
        ) : (
          <div className="divide-y divide-[#E2E8F0] border border-[#CBD5E1] rounded-[4px] bg-white">
            {newsletterSubscribers.map((sub) => (
              <div
                key={sub.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0B2545]">
                    {sub.name}{' '}
                    <span className="font-normal text-[#242F41]/75">· {sub.email}</span>
                  </p>
                  <p className="mt-0.5 text-xs text-[#242F41]/75">
                    {sub.sector}
                    {sub.organisation ? ` · ${sub.organisation}` : ''}
                    {sub.preferredTopics.length > 0
                      ? ` · Topics: ${sub.preferredTopics.join(', ')}`
                      : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={async () => {
                      const next = sub.status === 'subscribed' ? 'unsubscribed' : 'subscribed';
                      await updateNewsletterSubscriberStatus(sub.id, next);
                      onNotice(`Marked ${sub.email} as ${next}.`);
                    }}
                    className={`px-2.5 py-1.5 rounded-[4px] border text-xs font-semibold ${
                      sub.status === 'subscribed'
                        ? 'border-[#166534] bg-[#F0FDF4] text-[#14532D]'
                        : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#475569]'
                    }`}
                  >
                    {sub.status === 'subscribed' ? 'Subscribed' : 'Unsubscribed'}
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete subscriber ${sub.email}`}
                    onClick={async () => {
                      await deleteNewsletterSubscriber(sub.id);
                      onNotice(`Deleted subscriber ${sub.email}.`);
                    }}
                    className="p-1.5 rounded-[4px] border border-[#CBD5E1] hover:border-[#991B1B] text-[#991B1B]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Poll Responses & Reader Notes */}
      <div className="space-y-3">
        <h3 className="font-serif text-lg font-semibold text-[#0B2545]">
          Poll Votes &amp; Reader Topic Suggestions ({newsletterFeedback.length})
        </h3>
        {Object.keys(pollBreakdown).length > 0 && (
          <div className="border border-[#CBD5E1] bg-[#F8FAFC] rounded-[4px] p-4 flex flex-wrap gap-4 text-xs text-[#242F41]">
            {Object.entries(pollBreakdown).map(([optId, count]) => (
              <span key={optId} className="font-medium tabular-nums">
                {optId}: <strong className="text-[#0B2545]">{count}</strong>
              </span>
            ))}
          </div>
        )}
        {newsletterFeedback.length === 0 ? (
          <div className="border border-[#CBD5E1] bg-[#F8FAFC] rounded-[4px] p-5 text-sm text-[#242F41]/75">
            No live poll votes or topic suggestions submitted yet.
          </div>
        ) : (
          <div className="divide-y divide-[#E2E8F0] border border-[#CBD5E1] rounded-[4px] bg-white">
            {newsletterFeedback.map((fb) => (
              <div
                key={fb.id}
                className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[#8A6D1D]">
                    {fb.issueId} · Option: {fb.selectedOptionId}
                    {fb.sector ? ` · ${fb.sector}` : ''}
                    {fb.quizTotal > 0 ? ` · Quiz ${fb.quizScore}/${fb.quizTotal}` : ''}
                  </p>
                  {fb.feedbackNote && (
                    <p className="text-sm text-[#0B2545] leading-relaxed">“{fb.feedbackNote}”</p>
                  )}
                </div>
                <button
                  type="button"
                  aria-label="Delete reader response"
                  onClick={async () => {
                    await deleteNewsletterFeedback(fb.id);
                    onNotice('Removed newsletter response.');
                  }}
                  className="p-1.5 rounded-[4px] border border-[#CBD5E1] hover:border-[#991B1B] text-[#991B1B] shrink-0"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
