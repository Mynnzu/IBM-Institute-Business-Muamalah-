import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Eye,
  Globe,
  Save,
  Sparkles,
  UserCheck,
  UserX,
} from 'lucide-react';
import { useContentStore } from '../lib/contentStore';
import {
  RFP_LEADERSHIP_TITLE_OPTIONS,
  RFP_TAGLINE_OPTIONS,
  extractYouTubePlaylistId,
  isSafeHttpUrl,
  type SiteIdentityConfig,
} from '../lib/mediaLinks';
import {
  buildWhatsAppUrlFromNumber,
  evaluateSection12Readiness,
  formatFooterAttribution,
  type ReadinessStatus,
} from '../lib/siteIdentityUtils';

interface OwnerSiteIdentityTabProps {
  onNotice: (message: string) => void;
}

function StatusBadge({ status, label }: { status: ReadinessStatus; label?: string }) {
  if (status === 'confirmed') {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-[4px] bg-[#065F46]/10 text-[#065F46] border border-[#065F46]/25 whitespace-nowrap">
        <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span>{label ?? 'Confirmed'}</span>
      </span>
    );
  }
  if (status === 'optional') {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-[4px] bg-[#242F41]/5 text-[#242F41]/75 border border-[#CBD5E1] whitespace-nowrap">
        <span>{label ?? 'Optional'}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-[4px] bg-[#8A6D1D]/12 text-[#725916] border border-[#8A6D1D]/35 whitespace-nowrap">
      <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{label ?? 'Placeholder'}</span>
    </span>
  );
}

export function OwnerSiteIdentityTab({ onNotice }: OwnerSiteIdentityTabProps) {
  const { siteIdentity, saveSiteIdentity } = useContentStore();
  const [draft, setDraft] = useState<SiteIdentityConfig>(siteIdentity);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [waHelperNotice, setWaHelperNotice] = useState<string | null>(null);

  useEffect(() => {
    setDraft(siteIdentity);
  }, [siteIdentity]);

  const readiness = useMemo(() => evaluateSection12Readiness(draft), [draft]);
  const parsedPlaylistId = useMemo(
    () => extractYouTubePlaylistId(draft.youtubePlaylistId),
    [draft.youtubePlaylistId]
  );

  const platformStatusMap = useMemo(() => {
    const map = new Map(readiness.platforms.map((p) => [p.key, p]));
    return map;
  }, [readiness.platforms]);

  const isWorkingNameActive = draft.workingIdentityNotice.trim().length > 0;

  const handleToggleRegisteredName = (confirmedRegistered: boolean) => {
    if (confirmedRegistered) {
      setDraft({ ...draft, workingIdentityNotice: '' });
    } else {
      setDraft({
        ...draft,
        workingIdentityNotice:
          'Working identity pending final registered organisation name confirmation by InQ.',
      });
    }
  };

  const handleGenerateWhatsAppUrl = () => {
    setWaHelperNotice(null);
    const sourcePhone = draft.whatsappNumber.trim() || draft.phone.trim();
    const generated = buildWhatsAppUrlFromNumber(sourcePhone, draft.fullName || draft.parentMark);
    if (!generated) {
      setWaHelperNotice('Enter a valid phone number (e.g. +60 12-345 6789) first.');
      return;
    }
    setDraft({ ...draft, whatsappUrl: generated });
    setWaHelperNotice('WhatsApp desk URL updated from phone number.');
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!draft.fullName.trim() || !draft.email.trim()) {
      setErrorMsg('Organisation full name and official email are required.');
      return;
    }

    const parsedPlaylist = draft.youtubePlaylistId.trim()
      ? extractYouTubePlaylistId(draft.youtubePlaylistId)
      : '';
    if (draft.youtubePlaylistId.trim() && !parsedPlaylist) {
      setErrorMsg(
        'Please enter a valid YouTube playlist URL (containing list=...) or playlist ID.'
      );
      return;
    }

    const urlsToVerify: Array<{ label: string; value: string }> = [
      { label: 'Google Maps URL', value: draft.googleMapsUrl },
      { label: 'WhatsApp Desk URL', value: draft.whatsappUrl },
      { label: 'LinkedIn Profile URL', value: draft.linkedinUrl },
      { label: 'YouTube Channel URL', value: draft.youtubeUrl },
      { label: 'Moodle Learner Portal URL', value: draft.moodleUrl },
      { label: 'Google Classroom URL', value: draft.googleClassroomUrl },
    ];
    for (const field of urlsToVerify) {
      if (field.value.trim() && !isSafeHttpUrl(field.value)) {
        setErrorMsg(`${field.label} must start with https:// or http://.`);
        return;
      }
    }

    setSaving(true);
    try {
      await saveSiteIdentity({
        ...draft,
        youtubePlaylistId: parsedPlaylist ?? '',
      });
      onNotice('Section 12 site identity, contact details, and platform links published live.');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to save site identity settings.'
      );
    } finally {
      setSaving(false);
    }
  };

  const footerPreviewLine = formatFooterAttribution(draft);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8A6D1D]">
            RFP Section 12 · Pre-Launch Confirmation Desk
          </p>
          <p className="mt-1 text-sm text-[#242F41]/80">
            Confirm the final registered organisation name, preferred tagline, leadership title or
            anonymity, location, official contacts, and live platform links. Saved changes apply
            immediately across all five pages and browser titles.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-[#8A6D1D] hover:bg-[#725916] disabled:opacity-60 text-white font-semibold text-sm px-4 py-2.5 min-h-[44px] rounded-[4px] whitespace-nowrap"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          <span>{saving ? 'Publishing...' : 'Publish Identity Settings'}</span>
        </button>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="border border-[#991B1B]/40 bg-[#FEF2F2] text-[#991B1B] rounded-[4px] px-4 py-3 text-sm"
        >
          {errorMsg}
        </div>
      )}

      {/* Section 12 Readiness Checklist & Live Preview Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Checklist */}
        <div className="lg:col-span-7 border border-[#CBD5E1] bg-white rounded-[4px] p-5 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
              <h3 className="font-serif text-base font-semibold text-[#0B2545]">
                Pre-Launch Confirmation Progress
              </h3>
              <span className="text-xs font-semibold tabular-nums text-[#8A6D1D]">
                {readiness.confirmedCount} of {readiness.totalCount} confirmed
              </span>
            </div>
            <ul className="mt-3 divide-y divide-[#E2E8F0]">
              {readiness.items.map((item) => (
                <li
                  key={item.id}
                  className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <a
                      href={`#${item.sectionAnchor}`}
                      className="text-sm font-semibold text-[#0B2545] hover:text-[#8A6D1D] underline decoration-transparent hover:decoration-[#8A6D1D] underline-offset-4"
                    >
                      {item.label}
                    </a>
                    <p className="text-xs text-[#242F41]/75 truncate">{item.detail}</p>
                  </div>
                  <StatusBadge status={item.status} />
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Live Preview */}
        <div className="lg:col-span-5 border border-[#182230] bg-[#0B2545] text-white rounded-[4px] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/15">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#DEC084]">
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Live Brand Preview</span>
              </span>
              <span className="text-[11px] font-medium text-white/70">
                Wordmark: {draft.parentMark || 'InQ'}
              </span>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#DEC084]">
                  {draft.fullName || 'Organisation Full Name'}
                </p>
                <p className="mt-1 font-serif text-lg font-semibold leading-snug text-white">
                  {draft.tagline || 'Tagline'}
                </p>
                {draft.workingIdentityNotice.trim() && (
                  <p className="mt-1.5 text-[11px] italic text-white/70">
                    {draft.workingIdentityNotice}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-white/15">
                <p className="text-[11px] uppercase tracking-wider text-white/60">
                  Leadership Attribution
                </p>
                {draft.showIndividualLeader && draft.contactPerson.trim() ? (
                  <p className="mt-1 text-sm font-medium text-white">
                    {draft.contactPerson}{' '}
                    <span className="text-[#DEC084]">· {draft.contactRole}</span>
                  </p>
                ) : (
                  <p className="mt-1 text-sm font-medium text-white/85">
                    Institutional Secretariat{' '}
                    <span className="text-white/60">(no individual name displayed)</span>
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-white/15 text-xs text-white/80 space-y-1">
                <p>{draft.email || 'Official email not set'}</p>
                {footerPreviewLine && <p className="text-white/65">{footerPreviewLine}</p>}
              </div>
            </div>
          </div>

          <p className="mt-4 pt-3 border-t border-white/15 text-[11px] text-white/65">
            Click <strong className="text-white">Publish Identity Settings</strong> to save changes
            live across all 5 pages.
          </p>
        </div>
      </div>

      {/* 1. Organisation Name & Tagline */}
      <div
        id="sec12-name"
        className="border border-[#CBD5E1] bg-[#F8FAFC] rounded-[4px] p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif text-lg font-semibold text-[#0B2545]">
            1. Organisation Name &amp; Tagline
          </h3>
          <StatusBadge
            status={
              readiness.items.find((i) => i.id === 'organisationName')?.status ?? 'placeholder'
            }
            label={isWorkingNameActive ? 'Working Name Active' : 'Registered Name'}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="id-parent-mark"
              className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80"
            >
              Header Wordmark *
            </label>
            <input
              id="id-parent-mark"
              type="text"
              required
              maxLength={40}
              value={draft.parentMark}
              onChange={(e) => setDraft({ ...draft, parentMark: e.target.value })}
              className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label
              htmlFor="id-working-name"
              className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80"
            >
              Short / Subtitle Name *
            </label>
            <input
              id="id-working-name"
              type="text"
              required
              maxLength={120}
              value={draft.workingName}
              onChange={(e) => setDraft({ ...draft, workingName: e.target.value })}
              className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label
              htmlFor="id-full-name"
              className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80"
            >
              Full Official Name *
            </label>
            <input
              id="id-full-name"
              type="text"
              required
              maxLength={160}
              value={draft.fullName}
              onChange={(e) => setDraft({ ...draft, fullName: e.target.value })}
              className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
            />
          </div>
        </div>

        {/* Registered vs Working Identity Toggle */}
        <div className="border border-[#CBD5E1] bg-white rounded-[4px] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
              Registration Status (RFP Section 2.3 &amp; 12)
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleToggleRegisteredName(false)}
                aria-pressed={isWorkingNameActive}
                className={`text-xs font-semibold px-3 py-1.5 rounded-[4px] border transition-colors ${
                  isWorkingNameActive
                    ? 'bg-[#0B2545] text-white border-[#0B2545]'
                    : 'bg-white text-[#242F41] border-[#CBD5E1] hover:border-[#8A6D1D]'
                }`}
              >
                Working name (show notice)
              </button>
              <button
                type="button"
                onClick={() => handleToggleRegisteredName(true)}
                aria-pressed={!isWorkingNameActive}
                className={`text-xs font-semibold px-3 py-1.5 rounded-[4px] border transition-colors ${
                  !isWorkingNameActive
                    ? 'bg-[#065F46] text-white border-[#065F46]'
                    : 'bg-white text-[#242F41] border-[#CBD5E1] hover:border-[#065F46]'
                }`}
              >
                Registered name confirmed (hide notice)
              </button>
            </div>
          </div>
          {isWorkingNameActive && (
            <div>
              <label
                htmlFor="id-working-notice"
                className="block text-xs font-medium text-[#242F41]/75"
              >
                Working-identity notice shown on About Us page
              </label>
              <input
                id="id-working-notice"
                type="text"
                maxLength={240}
                value={draft.workingIdentityNotice}
                onChange={(e) => setDraft({ ...draft, workingIdentityNotice: e.target.value })}
                className="mt-1 w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
              />
            </div>
          )}
        </div>

        <div id="sec12-tagline">
          <label
            htmlFor="id-tagline"
            className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80"
          >
            Preferred Tagline *
          </label>
          <input
            id="id-tagline"
            type="text"
            required
            maxLength={180}
            value={draft.tagline}
            onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
            className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
          />
          <div className="mt-2 flex flex-wrap gap-2">
            {RFP_TAGLINE_OPTIONS.map((option) => {
              const selected = draft.tagline === option;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setDraft({ ...draft, tagline: option })}
                  className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-[4px] border transition-colors ${
                    selected
                      ? 'bg-[#0B2545] text-white border-[#0B2545]'
                      : 'bg-white text-[#242F41] border-[#CBD5E1] hover:border-[#8A6D1D]'
                  }`}
                >
                  {selected && (
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#DEC084]" aria-hidden="true" />
                  )}
                  <span>{option}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="id-descriptor"
              className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80"
            >
              Four-Pillar Descriptor
            </label>
            <input
              id="id-descriptor"
              type="text"
              maxLength={200}
              value={draft.descriptor}
              onChange={(e) => setDraft({ ...draft, descriptor: e.target.value })}
              className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label
              htmlFor="id-separation"
              className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80"
            >
              Footer Independence Statement
            </label>
            <input
              id="id-separation"
              type="text"
              maxLength={280}
              value={draft.separationStatement}
              onChange={(e) => setDraft({ ...draft, separationStatement: e.target.value })}
              className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      {/* 2. Leadership Title & Visibility (RFP Section 12) */}
      <div
        id="sec12-leadership"
        className="border border-[#CBD5E1] bg-[#F8FAFC] rounded-[4px] p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif text-lg font-semibold text-[#0B2545]">
            2. Leadership Title &amp; Visibility
          </h3>
          <StatusBadge
            status={readiness.items.find((i) => i.id === 'leadership')?.status ?? 'confirmed'}
            label={draft.showIndividualLeader ? 'Leader Shown' : 'No Individual Name'}
          />
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#242F41]/80 mb-2">
            RFP Section 12 Options
          </p>
          <div className="flex flex-wrap gap-2">
            {RFP_LEADERSHIP_TITLE_OPTIONS.map((title) => {
              const selected = draft.showIndividualLeader && draft.contactRole === title;
              return (
                <button
                  key={title}
                  type="button"
                  aria-pressed={selected}
                  onClick={() =>
                    setDraft({ ...draft, showIndividualLeader: true, contactRole: title })
                  }
                  className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-[4px] border transition-colors ${
                    selected
                      ? 'bg-[#0B2545] text-white border-[#0B2545]'
                      : 'bg-white text-[#242F41] border-[#CBD5E1] hover:border-[#8A6D1D]'
                  }`}
                >
                  <UserCheck
                    className={`h-3.5 w-3.5 ${selected ? 'text-[#DEC084]' : 'text-[#8A6D1D]'}`}
                    aria-hidden="true"
                  />
                  <span>{title}</span>
                </button>
              );
            })}
            <button
              type="button"
              aria-pressed={!draft.showIndividualLeader}
              onClick={() => setDraft({ ...draft, showIndividualLeader: false })}
              className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-[4px] border transition-colors ${
                !draft.showIndividualLeader
                  ? 'bg-[#0B2545] text-white border-[#0B2545]'
                  : 'bg-white text-[#242F41] border-[#CBD5E1] hover:border-[#8A6D1D]'
              }`}
            >
              <UserX
                className={`h-3.5 w-3.5 ${
                  !draft.showIndividualLeader ? 'text-[#DEC084]' : 'text-[#242F41]/60'
                }`}
                aria-hidden="true"
              />
              <span>No individual name initially</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="id-contact-person"
              className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80"
            >
              Contact Person / Principal Name
            </label>
            <input
              id="id-contact-person"
              type="text"
              maxLength={120}
              disabled={!draft.showIndividualLeader}
              value={draft.contactPerson}
              onChange={(e) => setDraft({ ...draft, contactPerson: e.target.value })}
              className="mt-1 w-full bg-white disabled:bg-[#E2E8F0]/60 disabled:text-[#242F41]/55 border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
            />
            {!draft.showIndividualLeader && (
              <p className="mt-1 text-xs text-[#242F41]/70">
                Hidden publicly across About Us, Knowledge Hub, Training, and Footer.
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="id-contact-role"
              className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80"
            >
              Custom Leadership Title
            </label>
            <input
              id="id-contact-role"
              type="text"
              maxLength={120}
              disabled={!draft.showIndividualLeader}
              value={draft.contactRole}
              onChange={(e) => setDraft({ ...draft, contactRole: e.target.value })}
              className="mt-1 w-full bg-white disabled:bg-[#E2E8F0]/60 disabled:text-[#242F41]/55 border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      {/* 3. Location & Official Contact Details */}
      <div
        id="sec12-contact"
        className="border border-[#CBD5E1] bg-[#F8FAFC] rounded-[4px] p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif text-lg font-semibold text-[#0B2545]">
            3. Location &amp; Official Contact Desk
          </h3>
          <StatusBadge
            status={
              readiness.items.find((i) => i.id === 'contactDetails')?.status ?? 'placeholder'
            }
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="id-email"
              className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80"
            >
              Official Email *
            </label>
            <input
              id="id-email"
              type="email"
              required
              maxLength={160}
              value={draft.email}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label
              htmlFor="id-phone"
              className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80"
            >
              Telephone
            </label>
            <input
              id="id-phone"
              type="tel"
              maxLength={60}
              placeholder="+60 3-..."
              value={draft.phone}
              onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
              className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="id-location"
                className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80"
              >
                Organisation Location (if applicable)
              </label>
              {draft.location.trim() ? (
                <button
                  type="button"
                  onClick={() => setDraft({ ...draft, location: '', googleMapsUrl: '' })}
                  className="text-[11px] font-semibold text-[#1E3A5F] hover:text-[#8A6D1D] underline underline-offset-2"
                >
                  Omit location
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      location: 'Shah Alam, Selangor, Malaysia',
                      googleMapsUrl: 'https://maps.google.com/?q=Shah+Alam,+Selangor,+Malaysia',
                    })
                  }
                  className="text-[11px] font-semibold text-[#1E3A5F] hover:text-[#8A6D1D] underline underline-offset-2"
                >
                  Use Shah Alam
                </button>
              )}
            </div>
            <input
              id="id-location"
              type="text"
              maxLength={160}
              placeholder="Leave blank if not applicable"
              value={draft.location}
              onChange={(e) => setDraft({ ...draft, location: e.target.value })}
              className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="id-maps"
                className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80"
              >
                Google Maps URL (Optional)
              </label>
              {isSafeHttpUrl(draft.googleMapsUrl) && (
                <a
                  href={draft.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1E3A5F] hover:text-[#8A6D1D]"
                >
                  <span>Test</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              )}
            </div>
            <input
              id="id-maps"
              type="url"
              maxLength={500}
              placeholder="https://maps.google.com/?q=..."
              value={draft.googleMapsUrl}
              onChange={(e) => setDraft({ ...draft, googleMapsUrl: e.target.value })}
              className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
            />
          </div>

          {/* WhatsApp Phone + Auto-Builder */}
          <div>
            <label
              htmlFor="id-wa-number"
              className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80"
            >
              WhatsApp Number (Helper)
            </label>
            <div className="mt-1 flex gap-2">
              <input
                id="id-wa-number"
                type="tel"
                maxLength={60}
                placeholder="+60 12-345 6789"
                value={draft.whatsappNumber}
                onChange={(e) => setDraft({ ...draft, whatsappNumber: e.target.value })}
                className="w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={handleGenerateWhatsAppUrl}
                className="inline-flex items-center gap-1.5 border border-[#CBD5E1] bg-white hover:border-[#8A6D1D] text-xs font-semibold text-[#0B2545] px-3 py-2 rounded-[4px] whitespace-nowrap shrink-0"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#8A6D1D]" aria-hidden="true" />
                <span>Build Link</span>
              </button>
            </div>
            {waHelperNotice && (
              <p className="mt-1 text-xs text-[#065F46] font-medium">{waHelperNotice}</p>
            )}
          </div>
          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="id-whatsapp"
                className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80"
              >
                WhatsApp Desk URL
              </label>
              <div className="flex items-center gap-2">
                <StatusBadge
                  status={platformStatusMap.get('whatsapp')?.status ?? 'placeholder'}
                />
                {isSafeHttpUrl(draft.whatsappUrl) && (
                  <a
                    href={draft.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1E3A5F] hover:text-[#8A6D1D]"
                  >
                    <span>Test</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
            <input
              id="id-whatsapp"
              type="url"
              maxLength={500}
              value={draft.whatsappUrl}
              onChange={(e) => setDraft({ ...draft, whatsappUrl: e.target.value })}
              className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      {/* 4. Connected Platforms */}
      <div
        id="sec12-platforms"
        className="border border-[#CBD5E1] bg-[#F8FAFC] rounded-[4px] p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-[#8A6D1D]" aria-hidden="true" />
            <h3 className="font-serif text-lg font-semibold text-[#0B2545]">
              4. Connected Platforms (LinkedIn, YouTube, Moodle &amp; Google Classroom)
            </h3>
          </div>
          <StatusBadge
            status={readiness.items.find((i) => i.id === 'platforms')?.status ?? 'placeholder'}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* LinkedIn */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="id-linkedin"
                className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80"
              >
                LinkedIn Profile URL
              </label>
              <div className="flex items-center gap-2">
                <StatusBadge
                  status={platformStatusMap.get('linkedin')?.status ?? 'placeholder'}
                />
                {isSafeHttpUrl(draft.linkedinUrl) && (
                  <a
                    href={draft.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1E3A5F] hover:text-[#8A6D1D]"
                  >
                    <span>Test</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
            <input
              id="id-linkedin"
              type="url"
              maxLength={500}
              placeholder="https://www.linkedin.com/company/..."
              value={draft.linkedinUrl}
              onChange={(e) => setDraft({ ...draft, linkedinUrl: e.target.value })}
              className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
            />
          </div>

          {/* YouTube Channel */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="id-youtube"
                className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80"
              >
                YouTube Channel URL
              </label>
              <div className="flex items-center gap-2">
                <StatusBadge
                  status={platformStatusMap.get('youtube')?.status ?? 'placeholder'}
                />
                {isSafeHttpUrl(draft.youtubeUrl) && (
                  <a
                    href={draft.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1E3A5F] hover:text-[#8A6D1D]"
                  >
                    <span>Test</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
            <input
              id="id-youtube"
              type="url"
              maxLength={500}
              placeholder="https://www.youtube.com/@..."
              value={draft.youtubeUrl}
              onChange={(e) => setDraft({ ...draft, youtubeUrl: e.target.value })}
              className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
            />
          </div>

          {/* YouTube Playlist */}
          <div className="sm:col-span-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="id-youtube-playlist"
                className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80"
              >
                Embedded YouTube Playlist URL or ID
              </label>
              <StatusBadge
                status={parsedPlaylistId ? 'confirmed' : 'optional'}
                label={parsedPlaylistId ? 'Playlist Ready' : 'Optional'}
              />
            </div>
            <input
              id="id-youtube-playlist"
              type="text"
              maxLength={200}
              placeholder="Paste full YouTube playlist URL (https://www.youtube.com/playlist?list=PL...) or Playlist ID"
              value={draft.youtubePlaylistId}
              onChange={(e) => setDraft({ ...draft, youtubePlaylistId: e.target.value })}
              className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
            />
            {parsedPlaylistId && (
              <p className="mt-1 text-xs text-[#065F46] font-medium">
                Parsed Playlist ID: <span className="font-mono">{parsedPlaylistId}</span> — embeds
                live inside the Knowledge Hub video gallery.
              </p>
            )}
          </div>

          {/* Moodle */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="id-moodle"
                className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80"
              >
                Moodle Learner Portal URL
              </label>
              <div className="flex items-center gap-2">
                <StatusBadge
                  status={platformStatusMap.get('moodle')?.status ?? 'placeholder'}
                />
                {isSafeHttpUrl(draft.moodleUrl) && (
                  <a
                    href={draft.moodleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1E3A5F] hover:text-[#8A6D1D]"
                  >
                    <span>Test</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
            <input
              id="id-moodle"
              type="url"
              maxLength={500}
              placeholder="https://learn.yourdomain.org.my"
              value={draft.moodleUrl}
              onChange={(e) => setDraft({ ...draft, moodleUrl: e.target.value })}
              className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
            />
          </div>

          {/* Google Classroom */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="id-classroom"
                className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80"
              >
                Google Classroom URL
              </label>
              <div className="flex items-center gap-2">
                <StatusBadge
                  status={platformStatusMap.get('googleClassroom')?.status ?? 'placeholder'}
                />
                {isSafeHttpUrl(draft.googleClassroomUrl) && (
                  <a
                    href={draft.googleClassroomUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1E3A5F] hover:text-[#8A6D1D]"
                  >
                    <span>Test</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
            <input
              id="id-classroom"
              type="url"
              maxLength={500}
              placeholder="https://classroom.google.com/c/..."
              value={draft.googleClassroomUrl}
              onChange={(e) => setDraft({ ...draft, googleClassroomUrl: e.target.value })}
              className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Bottom Sticky Save Action */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#CBD5E1]">
        <p className="text-xs text-[#242F41]/75">
          {readiness.allConfirmed
            ? 'All Section 12 pre-launch items are confirmed and ready.'
            : `${readiness.totalCount - readiness.confirmedCount} Section 12 item(s) still using working defaults — you can publish partial updates anytime.`}
        </p>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-[#8A6D1D] hover:bg-[#725916] disabled:opacity-60 text-white font-semibold text-sm px-5 py-2.5 min-h-[44px] rounded-[4px] whitespace-nowrap"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          <span>{saving ? 'Publishing...' : 'Publish Identity Settings'}</span>
        </button>
      </div>
    </form>
  );
}
