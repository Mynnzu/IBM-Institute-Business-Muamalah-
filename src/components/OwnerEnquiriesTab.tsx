import { useMemo, useState } from 'react';
import { Download, Mail, RefreshCw, Save, Trash2 } from 'lucide-react';
import { useContentStore } from '../lib/contentStore';
import {
  formatEnquiriesAsCsv,
  type EnquiryStatus,
  type StoredEnquiryRecord,
} from '../lib/mediaLinks';

interface OwnerEnquiriesTabProps {
  onNotice: (message: string) => void;
}

const STATUS_LABELS: Record<EnquiryStatus, string> = {
  new: 'New',
  in_review: 'In Review',
  responded: 'Responded',
  archived: 'Archived',
};

export function OwnerEnquiriesTab({ onNotice }: OwnerEnquiriesTabProps) {
  const {
    siteIdentity,
    enquiries,
    enquiriesLoading,
    refreshEnquiries,
    updateEnquiryRecord,
    deleteEnquiryRecord,
  } = useContentStore();

  const [statusFilter, setStatusFilter] = useState<'all' | EnquiryStatus>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draftStatus, setDraftStatus] = useState<EnquiryStatus>('new');
  const [draftNotes, setDraftNotes] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);

  const visibleEnquiries = useMemo(
    () =>
      statusFilter === 'all'
        ? enquiries
        : enquiries.filter((rec) => rec.status === statusFilter),
    [enquiries, statusFilter]
  );

  const openTriage = (record: StoredEnquiryRecord) => {
    if (selectedId === record.id) {
      setSelectedId(null);
      return;
    }
    setSelectedId(record.id);
    setDraftStatus(record.status);
    setDraftNotes(record.internalNotes);
  };

  const handleSaveTriage = async (id: string) => {
    setSavingId(id);
    try {
      await updateEnquiryRecord(id, draftStatus, draftNotes);
      onNotice('Enquiry status and internal notes saved.');
    } finally {
      setSavingId(null);
    }
  };

  const handleExportCsv = () => {
    const csv = formatEnquiriesAsCsv(visibleEnquiries);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `inq-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    onNotice(`Exported ${visibleEnquiries.length} enquiries to CSV.`);
  };

  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat('en-MY', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#242F41]/80 max-w-xl">
          Private institutional enquiry inbox stored securely in Firestore. Only verified InQ
          administrators can read, triage, or export submissions.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void refreshEnquiries()}
            disabled={enquiriesLoading}
            className="inline-flex items-center gap-1.5 border border-[#CBD5E1] hover:border-[#242F41] bg-white text-xs font-semibold text-[#242F41] px-3 py-2 rounded-[4px]"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${enquiriesLoading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={visibleEnquiries.length === 0}
            className="inline-flex items-center gap-1.5 bg-[#0B2545] hover:bg-[#182230] disabled:opacity-50 text-white text-xs font-semibold px-3 py-2 rounded-[4px]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Status Filter Bar */}
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter enquiries by status">
        {(['all', 'new', 'in_review', 'responded', 'archived'] as const).map((status) => {
          const active = statusFilter === status;
          const count =
            status === 'all'
              ? enquiries.length
              : enquiries.filter((e) => e.status === status).length;
          return (
            <button
              key={status}
              type="button"
              aria-pressed={active}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-[4px] border transition-colors ${
                active
                  ? 'bg-[#0B2545] text-white border-[#0B2545]'
                  : 'bg-white text-[#242F41] border-[#CBD5E1] hover:border-[#8A6D1D]'
              }`}
            >
              {status === 'all' ? 'All' : STATUS_LABELS[status]} ({count})
            </button>
          );
        })}
      </div>

      {enquiriesLoading ? (
        <div className="border border-[#CBD5E1] bg-[#F8FAFC] rounded-[4px] p-8 text-center text-sm text-[#242F41]/75">
          Loading institutional enquiries...
        </div>
      ) : visibleEnquiries.length === 0 ? (
        <div className="border border-[#CBD5E1] bg-[#F8FAFC] rounded-[4px] p-8 text-center">
          <p className="font-serif text-lg font-semibold text-[#0B2545]">
            No enquiries in this view yet
          </p>
          <p className="mt-1.5 text-sm text-[#242F41]/75">
            New submissions from the website enquiry form or drawer will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="border border-[#CBD5E1] rounded-[4px] divide-y divide-[#CBD5E1] bg-white">
          {visibleEnquiries.map((rec) => {
            const expanded = selectedId === rec.id;
            const replyMailto = `mailto:${rec.email}?subject=${encodeURIComponent(
              `Re: [${rec.referenceCode}] ${rec.serviceInterest} — ${siteIdentity.fullName}`
            )}`;
            return (
              <div key={rec.id} className="p-4 sm:p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-semibold tabular-nums text-[#8A6D1D]">
                        {rec.referenceCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#0B2545]">
                        {STATUS_LABELS[rec.status]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#242F41]/70">{rec.serviceInterest}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#242F41]/65">{formatDate(rec.createdAtIso)}</span>
                    </div>
                    <p className="mt-1 font-serif text-base font-semibold text-[#0B2545]">
                      {rec.nameAndDesignation} — {rec.organisation}
                    </p>
                    <p className="mt-0.5 text-xs text-[#242F41]/75">
                      {rec.email} · {rec.contactNumber}
                      {rec.expectedParticipants ? ` · Est. ${rec.expectedParticipants} participants` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={replyMailto}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-[#CBD5E1] hover:border-[#8A6D1D] text-[#0B2545] rounded-[4px]"
                    >
                      <Mail className="h-3.5 w-3.5 text-[#8A6D1D]" aria-hidden="true" />
                      <span>Reply</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => openTriage(rec)}
                      className="px-3 py-1.5 text-xs font-semibold border border-[#CBD5E1] hover:border-[#0B2545] bg-[#F8FAFC] text-[#242F41] rounded-[4px]"
                    >
                      {expanded ? 'Close' : 'Review & Notes'}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteEnquiryRecord(rec.id);
                        if (selectedId === rec.id) setSelectedId(null);
                        onNotice(`Deleted enquiry ${rec.referenceCode}.`);
                      }}
                      aria-label={`Delete enquiry ${rec.referenceCode}`}
                      className="p-1.5 text-[#991B1B] border border-[#CBD5E1] hover:border-[#991B1B] rounded-[4px]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {expanded && (
                  <div className="pt-3 border-t border-[#E2E8F0] bg-[#F8FAFC] -mx-4 sm:-mx-5 px-4 sm:px-5 pb-2 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#8A6D1D]">
                          Enquiry Message
                        </p>
                        <p className="mt-1 text-[#242F41] whitespace-pre-wrap leading-relaxed">
                          {rec.message}
                        </p>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <label
                            htmlFor={`status-${rec.id}`}
                            className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80"
                          >
                            Triage Status
                          </label>
                          <select
                            id={`status-${rec.id}`}
                            value={draftStatus}
                            onChange={(e) => setDraftStatus(e.target.value as EnquiryStatus)}
                            className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
                          >
                            <option value="new">New</option>
                            <option value="in_review">In Review</option>
                            <option value="responded">Responded</option>
                            <option value="archived">Archived</option>
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor={`notes-${rec.id}`}
                            className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80"
                          >
                            Internal Secretariat Notes
                          </label>
                          <textarea
                            id={`notes-${rec.id}`}
                            rows={2}
                            maxLength={1500}
                            value={draftNotes}
                            onChange={(e) => setDraftNotes(e.target.value)}
                            placeholder="Add scoping notes or follow-up date..."
                            className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
                          />
                        </div>
                        <button
                          type="button"
                          disabled={savingId === rec.id}
                          onClick={() => void handleSaveTriage(rec.id)}
                          className="inline-flex items-center gap-1.5 bg-[#0B2545] hover:bg-[#182230] disabled:opacity-60 text-white text-xs font-semibold px-3.5 py-2 rounded-[4px]"
                        >
                          <Save className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{savingId === rec.id ? 'Saving...' : 'Save Triage'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
