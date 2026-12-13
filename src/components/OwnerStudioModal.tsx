import React, { useEffect, useMemo, useState } from 'react';
import {
  CloudUpload,
  Download,
  Lock,
  LogOut,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { evaluateSection12Readiness } from '../lib/siteIdentityUtils';
import {
  DELIVERY_FORMATS,
  TRAINING_CATEGORIES,
  type AudienceRepresentationOption,
  type CoreServicePlateId,
  type DeliveryFormat,
  type EnquiryServiceInterest,
  type EventItem,
  type KnowledgeItem,
  type KnowledgeItemType,
  type ProgrammeItem,
  type TrainingCategoryCode,
} from '../data/instituteData';
import { useAuth } from '../lib/authContext';
import { useContentStore } from '../lib/contentStore';
import { OwnerEnquiriesTab } from './OwnerEnquiriesTab';
import { OwnerHandoverTab } from './OwnerHandoverTab';
import { OwnerNewsletterTab } from './OwnerNewsletterTab';
import { OwnerPhase2Tab } from './OwnerPhase2Tab';
import { OwnerSiteIdentityTab } from './OwnerSiteIdentityTab';

const EMPTY_PROGRAMME = (): ProgrammeItem => ({
  id: `prog-${Date.now()}`,
  title: '',
  categoryCode: 'A',
  categoryLabel: TRAINING_CATEGORIES[0].name,
  deliveryFormat: DELIVERY_FORMATS[0],
  duration: '2 days',
  targetAudience: '',
  summary: '',
  indicativeTopics: [''],
  platformRoute: 'Moodle',
  statusNote: 'Proposed service area · Scoping upon request',
  feeMyr: 1200,
  accreditationStatus: 'Proposed — Certificate of Completion',
});

const EMPTY_EVENT = (): EventItem => ({
  id: `evt-${Date.now()}`,
  programmeTitle: '',
  dateTime: '',
  venue: 'Shah Alam, Selangor / Online',
  targetAudience: '',
  programmeDetails: '',
  registrationLabel: 'Enquire or Register Interest',
  seatCapacity: 40,
  feeMyr: 0,
});

const EMPTY_KNOWLEDGE = (): KnowledgeItem => ({
  id: `kh-${Date.now()}`,
  type: 'Publication',
  title: '',
  topic: 'Governance & Social Finance',
  date: 'December 2026',
  author: 'InQ Research & Advisory Desk',
  readTimeOrDuration: '6 min read',
  summary: '',
  youtubeUrl: '',
  contentParagraphs: [''],
  linkedinShareText: '',
});

export function OwnerStudioModal() {
  const {
    user,
    authReady,
    isAdmin,
    adminChecked,
    authBusy,
    authError,
    signInWithGoogle,
    signOutUser,
  } = useAuth();
  const {
    siteIdentity,
    cloudSynced,
    isStudioOpen,
    closeStudio,
    studioTab,
    setStudioTab,
    programmes,
    events,
    knowledgeItems,
    audienceOptions,
    enquiries,
    newsletterSubscribers,
    saveProgramme,
    deleteProgramme,
    saveEvent,
    deleteEvent,
    saveKnowledgeItem,
    deleteKnowledgeItem,
    saveAudienceOption,
    publishDefaultsToCloud,
    exportJsonBackup,
    importJsonBackup,
    resetToDefaults,
    updatedAt,
  } = useContentStore();

  const [editingProgramme, setEditingProgramme] = useState<ProgrammeItem | null>(null);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [editingKnowledge, setEditingKnowledge] = useState<KnowledgeItem | null>(null);
  const [editingAudience, setEditingAudience] = useState<AudienceRepresentationOption | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState(false);

  const section12Readiness = useMemo(
    () => evaluateSection12Readiness(siteIdentity),
    [siteIdentity]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isStudioOpen) {
        closeStudio();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isStudioOpen, closeStudio]);

  if (!isStudioOpen) return null;

  const handleDownloadBackup = () => {
    const json = exportJsonBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inq-kpd-content-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice('Content backup exported as JSON.');
  };

  const handleUploadBackup = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      setBusyAction(true);
      try {
        const res = await importJsonBackup(String(reader.result ?? ''));
        setNotice(
          res.ok
            ? 'Backup imported and published live to cloud database.'
            : res.error ?? 'Import failed.'
        );
      } finally {
        setBusyAction(false);
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-studio-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#182230]/65 p-4"
    >
      <div className="bg-white border border-[#CBD5E1] rounded-[4px] w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden shadow-xl">
        {/* Header */}
        <div className="px-6 py-4 bg-[#0B2545] text-white flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#DEC084]">
              InQ Admin Portal
            </p>
            <h2 id="owner-studio-title" className="font-serif text-xl font-semibold text-white">
              Manage Content, Site Identity &amp; Enquiries
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {user && (
              <button
                type="button"
                onClick={() => void signOutUser()}
                disabled={authBusy}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-[4px] border border-white/25 text-white hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                <LogOut className="h-3.5 w-3.5 text-[#DEC084]" aria-hidden="true" />
                <span>Sign out</span>
              </button>
            )}
            <button
              type="button"
              onClick={closeStudio}
              aria-label="Close Admin Portal"
              className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-[4px] border border-white/25 text-white hover:bg-white/10 transition-colors"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Admin Auth Gate */}
        {!authReady || !adminChecked ? (
          <div className="p-10 text-center text-sm text-[#242F41]/75">
            Verifying administrator session...
          </div>
        ) : !user || !isAdmin ? (
          <div className="p-8 sm:p-10 flex-1 overflow-y-auto">
            <div className="max-w-lg mx-auto border border-[#CBD5E1] bg-[#F8FAFC] rounded-[4px] p-6 sm:p-8 space-y-5">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-[4px] bg-[#0B2545] text-[#DEC084]">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8A6D1D]">
                  Authorised Administrator Access
                </p>
                <h3 className="mt-1 font-serif text-2xl font-semibold text-[#0B2545]">
                  {user ? 'Administrator Permission Required' : 'Sign in to InQ Admin Portal'}
                </h3>
                <p className="mt-2.5 text-[15px] text-[#242F41]/85 leading-relaxed">
                  {user
                    ? `You are signed in as ${user.email}, which is not listed as an authorised InQ website administrator. Please sign out and sign in with the primary owner account.`
                    : 'Sign in with an authorised Google administrator account to publish programmes, events, publications, site identity settings, and review institutional enquiries.'}
                </p>
              </div>

              {authError && (
                <div
                  role="alert"
                  className="border border-[#991B1B]/40 bg-[#FEF2F2] text-[#991B1B] rounded-[4px] px-4 py-3 text-sm"
                >
                  {authError}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                {!user ? (
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={() => void signInWithGoogle()}
                    className="inline-flex items-center gap-2 bg-[#8A6D1D] hover:bg-[#725916] disabled:opacity-60 text-white text-sm font-semibold px-5 py-2.5 min-h-[44px] rounded-[4px] transition-colors"
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>{authBusy ? 'Opening Google Sign-In...' : 'Sign in with Google'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={() => void signOutUser()}
                    className="inline-flex items-center gap-2 bg-[#0B2545] hover:bg-[#182230] text-white text-sm font-semibold px-5 py-2.5 min-h-[44px] rounded-[4px] transition-colors"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Sign out and switch account</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={closeStudio}
                  className="border border-[#CBD5E1] bg-white hover:border-[#242F41] text-[#242F41] text-sm font-medium px-4 py-2.5 min-h-[44px] rounded-[4px]"
                >
                  Return to website
                </button>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Sub-toolbar: Tabs + Cloud Sync / Export / Import / Reset */}
            <div className="px-6 py-3 border-b border-[#CBD5E1] bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-3">
              <div
                className="flex flex-wrap items-center gap-2"
                role="tablist"
                aria-label="Content sections"
              >
                {(
                  [
                    {
                      id: 'identity',
                      label: section12Readiness.allConfirmed
                        ? 'Site Identity ✓'
                        : `Site Identity (${section12Readiness.confirmedCount}/${section12Readiness.totalCount})`,
                    },
                    { id: 'enquiries', label: `Enquiry Inbox (${enquiries.length})` },
                    { id: 'newsletter', label: `Newsletter (${newsletterSubscribers.length})` },
                    { id: 'handover', label: 'Handover & Email' },
                    { id: 'phase2', label: 'Phase 2 Commerce' },
                    { id: 'programmes', label: `Programmes (${programmes.length})` },
                    { id: 'events', label: `Events (${events.length})` },
                    { id: 'publications', label: `Hub & Videos (${knowledgeItems.length})` },
                    { id: 'audiences', label: `Audiences (${audienceOptions.length})` },
                  ] as const
                ).map((tab) => {
                  const active = studioTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setStudioTab(tab.id);
                        setEditingProgramme(null);
                        setEditingEvent(null);
                        setEditingKnowledge(null);
                        setEditingAudience(null);
                        setNotice(null);
                      }}
                      className={`px-3 py-2 text-xs sm:text-sm font-semibold rounded-[4px] border transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#0B2545] text-white border-[#0B2545]'
                          : 'bg-white text-[#242F41] border-[#CBD5E1] hover:border-[#8A6D1D]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {!cloudSynced && (
                  <button
                    type="button"
                    disabled={busyAction}
                    onClick={async () => {
                      setBusyAction(true);
                      try {
                        await publishDefaultsToCloud();
                        setNotice('Published initial InQ catalogue and identity to Firestore.');
                      } finally {
                        setBusyAction(false);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#8A6D1D] hover:bg-[#725916] text-white rounded-[4px] whitespace-nowrap"
                  >
                    <CloudUpload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Publish Defaults</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleDownloadBackup}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-[#CBD5E1] hover:border-[#242F41] rounded-[4px] text-[#242F41] whitespace-nowrap"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Export JSON</span>
                </button>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-[#CBD5E1] hover:border-[#242F41] rounded-[4px] text-[#242F41] cursor-pointer whitespace-nowrap">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Import JSON</span>
                  <input
                    type="file"
                    accept="application/json"
                    onChange={handleUploadBackup}
                    className="sr-only"
                  />
                </label>
                <button
                  type="button"
                  disabled={busyAction}
                  onClick={async () => {
                    setBusyAction(true);
                    try {
                      await resetToDefaults();
                      setEditingProgramme(null);
                      setEditingEvent(null);
                      setEditingKnowledge(null);
                      setEditingAudience(null);
                      setNotice('Restored default InQ dataset to Firestore.');
                    } finally {
                      setBusyAction(false);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-[#CBD5E1] hover:border-[#991B1B] rounded-[4px] text-[#242F41] whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset Defaults</span>
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto flex-1 space-y-5">
              {notice && (
                <div
                  role="status"
                  className="border border-[#1E3A5F] bg-[#F8FAFC] rounded-[4px] px-4 py-2.5 text-sm text-[#242F41] flex items-center justify-between gap-2"
                >
                  <span>{notice}</span>
                  <button
                    type="button"
                    onClick={() => setNotice(null)}
                    className="text-xs font-semibold text-[#1E3A5F] underline"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {/* ENQUIRY INBOX TAB */}
              {studioTab === 'enquiries' && <OwnerEnquiriesTab onNotice={setNotice} />}

              {/* INTERACTIVE NEWSLETTER TAB */}
              {studioTab === 'newsletter' && <OwnerNewsletterTab onNotice={setNotice} />}

              {/* SITE IDENTITY TAB */}
              {studioTab === 'identity' && <OwnerSiteIdentityTab onNotice={setNotice} />}

              {/* COMMERCIAL HANDOVER & EMAIL TAB */}
              {studioTab === 'handover' && <OwnerHandoverTab onNotice={setNotice} />}

              {/* PHASE 2 COMMERCE & CERTIFICATES TAB */}
              {studioTab === 'phase2' && <OwnerPhase2Tab onNotice={setNotice} />}

          {/* PROGRAMMES TAB */}
          {studioTab === 'programmes' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-[#242F41]/80">
                  Update proposed programmes across Categories A–E without editing code. Changes publish immediately to Training &amp; Education.
                </p>
                {!editingProgramme && (
                  <button
                    type="button"
                    onClick={() => setEditingProgramme(EMPTY_PROGRAMME())}
                    className="inline-flex items-center gap-1.5 bg-[#8A6D1D] hover:bg-[#725916] text-white font-semibold text-sm px-4 py-2 rounded-[4px] whitespace-nowrap"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Add Programme</span>
                  </button>
                )}
              </div>

              {editingProgramme ? (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!editingProgramme.title.trim()) return;
                    const catInfo = TRAINING_CATEGORIES.find(
                      (c) => c.code === editingProgramme.categoryCode
                    );
                    await saveProgramme({
                      ...editingProgramme,
                      categoryLabel: catInfo?.name ?? editingProgramme.categoryLabel,
                      indicativeTopics: editingProgramme.indicativeTopics
                        .map((t) => t.trim())
                        .filter(Boolean),
                    });
                    setEditingProgramme(null);
                    setNotice('Programme saved to Firestore and published live.');
                  }}
                  className="border border-[#CBD5E1] bg-[#F8FAFC] rounded-[4px] p-5 space-y-4"
                >
                  <h3 className="font-serif text-lg font-semibold text-[#242F41]">
                    {editingProgramme.title ? 'Edit Programme' : 'New Training Programme'}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                        Programme Title *
                      </label>
                      <input
                        type="text"
                        required
                        value={editingProgramme.title}
                        onChange={(e) =>
                          setEditingProgramme({ ...editingProgramme, title: e.target.value })
                        }
                        className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                        Category (A–E)
                      </label>
                      <select
                        value={editingProgramme.categoryCode}
                        onChange={(e) =>
                          setEditingProgramme({
                            ...editingProgramme,
                            categoryCode: e.target.value as TrainingCategoryCode,
                          })
                        }
                        className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
                      >
                        {TRAINING_CATEGORIES.map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.fullTitle}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                        Delivery Format
                      </label>
                      <select
                        value={editingProgramme.deliveryFormat}
                        onChange={(e) =>
                          setEditingProgramme({
                            ...editingProgramme,
                            deliveryFormat: e.target.value as DeliveryFormat,
                          })
                        }
                        className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
                      >
                        {DELIVERY_FORMATS.map((fmt) => (
                          <option key={fmt} value={fmt}>
                            {fmt}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                        Learning Portal Route
                      </label>
                      <select
                        value={editingProgramme.platformRoute}
                        onChange={(e) =>
                          setEditingProgramme({
                            ...editingProgramme,
                            platformRoute: e.target.value as ProgrammeItem['platformRoute'],
                          })
                        }
                        className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
                      >
                        <option value="Moodle">Moodle</option>
                        <option value="Google Classroom">Google Classroom</option>
                        <option value="Blended / In-person">Blended / In-person</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                        Duration
                      </label>
                      <input
                        type="text"
                        value={editingProgramme.duration}
                        onChange={(e) =>
                          setEditingProgramme({ ...editingProgramme, duration: e.target.value })
                        }
                        className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                        Target Audience
                      </label>
                      <input
                        type="text"
                        value={editingProgramme.targetAudience}
                        onChange={(e) =>
                          setEditingProgramme({ ...editingProgramme, targetAudience: e.target.value })
                        }
                        className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                        Indicative Fee (MYR, 0 = TBD)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={100000}
                        value={editingProgramme.feeMyr ?? 0}
                        onChange={(e) =>
                          setEditingProgramme({
                            ...editingProgramme,
                            feeMyr: Number(e.target.value) || 0,
                          })
                        }
                        className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                        Accreditation Disclosure (Section 5.3)
                      </label>
                      <input
                        type="text"
                        value={editingProgramme.accreditationStatus ?? ''}
                        onChange={(e) =>
                          setEditingProgramme({
                            ...editingProgramme,
                            accreditationStatus: e.target.value,
                          })
                        }
                        placeholder="e.g. Proposed — Certificate of Completion"
                        className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                      Summary
                    </label>
                    <textarea
                      rows={2}
                      value={editingProgramme.summary}
                      onChange={(e) =>
                        setEditingProgramme({ ...editingProgramme, summary: e.target.value })
                      }
                      className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                      Indicative Topics (one per line)
                    </label>
                    <textarea
                      rows={3}
                      value={editingProgramme.indicativeTopics.join('\n')}
                      onChange={(e) =>
                        setEditingProgramme({
                          ...editingProgramme,
                          indicativeTopics: e.target.value.split('\n'),
                        })
                      }
                      className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="submit"
                      className="bg-[#242F41] text-white text-sm font-semibold px-4 py-2 rounded-[4px]"
                    >
                      Save Programme
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingProgramme(null)}
                      className="border border-[#CBD5E1] bg-white text-[#242F41] text-sm font-medium px-4 py-2 rounded-[4px]"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="border border-[#CBD5E1] rounded-[4px] divide-y divide-[#CBD5E1]">
                  {programmes.map((prog) => (
                    <div
                      key={prog.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white"
                    >
                      <div>
                        <p className="text-xs font-semibold text-[#8A6D1D]">
                          Category {prog.categoryCode} · {prog.deliveryFormat} · {prog.platformRoute}
                        </p>
                        <p className="font-serif text-base font-semibold text-[#242F41] mt-0.5">
                          {prog.title}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setEditingProgramme(prog)}
                          className="px-3 py-1.5 text-xs font-semibold border border-[#CBD5E1] hover:border-[#242F41] rounded-[4px]"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteProgramme(prog.id);
                            setNotice(`Deleted "${prog.title}".`);
                          }}
                          aria-label={`Delete ${prog.title}`}
                          className="p-1.5 text-[#991B1B] border border-[#CBD5E1] hover:border-[#991B1B] rounded-[4px]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* EVENTS TAB */}
          {studioTab === 'events' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-[#242F41]/80">
                  Manage upcoming seminar and workshop cards displayed on the Knowledge Hub &amp; Contact page.
                </p>
                {!editingEvent && (
                  <button
                    type="button"
                    onClick={() => setEditingEvent(EMPTY_EVENT())}
                    className="inline-flex items-center gap-1.5 bg-[#8A6D1D] hover:bg-[#725916] text-white font-semibold text-sm px-4 py-2 rounded-[4px] whitespace-nowrap"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Add Event Card</span>
                  </button>
                )}
              </div>

              {editingEvent ? (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!editingEvent.programmeTitle.trim()) return;
                    await saveEvent(editingEvent);
                    setEditingEvent(null);
                    setNotice('Event card saved to Firestore and published live.');
                  }}
                  className="border border-[#CBD5E1] bg-[#F8FAFC] rounded-[4px] p-5 space-y-4"
                >
                  <h3 className="font-serif text-lg font-semibold text-[#242F41]">
                    {editingEvent.programmeTitle ? 'Edit Event Card' : 'New Event Information Card'}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                        Programme Title *
                      </label>
                      <input
                        type="text"
                        required
                        value={editingEvent.programmeTitle}
                        onChange={(e) =>
                          setEditingEvent({ ...editingEvent, programmeTitle: e.target.value })
                        }
                        className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                        Date and Time *
                      </label>
                      <input
                        type="text"
                        required
                        value={editingEvent.dateTime}
                        onChange={(e) =>
                          setEditingEvent({ ...editingEvent, dateTime: e.target.value })
                        }
                        placeholder="e.g. 22 January 2027 · 9:00 AM – 4:30 PM"
                        className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                        Venue *
                      </label>
                      <input
                        type="text"
                        required
                        value={editingEvent.venue}
                        onChange={(e) =>
                          setEditingEvent({ ...editingEvent, venue: e.target.value })
                        }
                        className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                        Target Audience *
                      </label>
                      <input
                        type="text"
                        required
                        value={editingEvent.targetAudience}
                        onChange={(e) =>
                          setEditingEvent({ ...editingEvent, targetAudience: e.target.value })
                        }
                        className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                        Seat Capacity (Phase 2 Booking)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={5000}
                        value={editingEvent.seatCapacity ?? 40}
                        onChange={(e) =>
                          setEditingEvent({
                            ...editingEvent,
                            seatCapacity: Math.max(1, Number(e.target.value) || 40),
                          })
                        }
                        className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                        Registration Fee (MYR, 0 = Complimentary)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={50000}
                        value={editingEvent.feeMyr ?? 0}
                        onChange={(e) =>
                          setEditingEvent({
                            ...editingEvent,
                            feeMyr: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm tabular-nums"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                      Programme Details (Topics &amp; Outcomes) *
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={editingEvent.programmeDetails}
                      onChange={(e) =>
                        setEditingEvent({ ...editingEvent, programmeDetails: e.target.value })
                      }
                      className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="submit"
                      className="bg-[#242F41] text-white text-sm font-semibold px-4 py-2 rounded-[4px]"
                    >
                      Save Event Card
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingEvent(null)}
                      className="border border-[#CBD5E1] bg-white text-[#242F41] text-sm font-medium px-4 py-2 rounded-[4px]"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="border border-[#CBD5E1] rounded-[4px] divide-y divide-[#CBD5E1]">
                  {events.map((evt) => (
                    <div
                      key={evt.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white"
                    >
                      <div>
                        <p className="text-xs font-semibold text-[#8A6D1D]">
                          {evt.dateTime} · {evt.venue}
                        </p>
                        <p className="font-serif text-base font-semibold text-[#242F41] mt-0.5">
                          {evt.programmeTitle}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setEditingEvent(evt)}
                          className="px-3 py-1.5 text-xs font-semibold border border-[#CBD5E1] hover:border-[#242F41] rounded-[4px]"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteEvent(evt.id);
                            setNotice(`Deleted event "${evt.programmeTitle}".`);
                          }}
                          aria-label={`Delete ${evt.programmeTitle}`}
                          className="p-1.5 text-[#991B1B] border border-[#CBD5E1] hover:border-[#991B1B] rounded-[4px]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* PUBLICATIONS & VIDEOS TAB */}
          {studioTab === 'publications' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-[#242F41]/80">
                  Publish policy briefs, research reports, or YouTube seminar recordings to the Knowledge Hub.
                </p>
                {!editingKnowledge && (
                  <button
                    type="button"
                    onClick={() => setEditingKnowledge(EMPTY_KNOWLEDGE())}
                    className="inline-flex items-center gap-1.5 bg-[#8A6D1D] hover:bg-[#725916] text-white font-semibold text-sm px-4 py-2 rounded-[4px] whitespace-nowrap"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Add Knowledge Item</span>
                  </button>
                )}
              </div>

              {editingKnowledge ? (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!editingKnowledge.title.trim()) return;
                    await saveKnowledgeItem({
                      ...editingKnowledge,
                      youtubeUrl:
                        editingKnowledge.type === 'Video'
                          ? editingKnowledge.youtubeUrl?.trim() || siteIdentity.youtubeUrl
                          : undefined,
                      linkedinShareText:
                        editingKnowledge.linkedinShareText.trim() || editingKnowledge.title,
                      contentParagraphs: (editingKnowledge.contentParagraphs ?? [])
                        .map((p) => p.trim())
                        .filter(Boolean),
                    });
                    setEditingKnowledge(null);
                    setNotice('Knowledge Hub item saved to Firestore and published live.');
                  }}
                  className="border border-[#CBD5E1] bg-[#F8FAFC] rounded-[4px] p-5 space-y-4"
                >
                  <h3 className="font-serif text-lg font-semibold text-[#242F41]">
                    {editingKnowledge.title ? 'Edit Publication / Video' : 'New Knowledge Hub Entry'}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                        Title *
                      </label>
                      <input
                        type="text"
                        required
                        value={editingKnowledge.title}
                        onChange={(e) =>
                          setEditingKnowledge({ ...editingKnowledge, title: e.target.value })
                        }
                        className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                        Format Type
                      </label>
                      <select
                        value={editingKnowledge.type}
                        onChange={(e) =>
                          setEditingKnowledge({
                            ...editingKnowledge,
                            type: e.target.value as KnowledgeItemType,
                          })
                        }
                        className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
                      >
                        <option value="Publication">Publication</option>
                        <option value="Policy Brief">Policy Brief</option>
                        <option value="Report">Report</option>
                        <option value="Video">Video</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                        Topic
                      </label>
                      <input
                        type="text"
                        value={editingKnowledge.topic}
                        onChange={(e) =>
                          setEditingKnowledge({ ...editingKnowledge, topic: e.target.value })
                        }
                        className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                        Date
                      </label>
                      <input
                        type="text"
                        value={editingKnowledge.date}
                        onChange={(e) =>
                          setEditingKnowledge({ ...editingKnowledge, date: e.target.value })
                        }
                        className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                        Author / Source
                      </label>
                      <input
                        type="text"
                        value={editingKnowledge.author}
                        onChange={(e) =>
                          setEditingKnowledge({ ...editingKnowledge, author: e.target.value })
                        }
                        className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                        Read Time / Video Duration
                      </label>
                      <input
                        type="text"
                        value={editingKnowledge.readTimeOrDuration}
                        onChange={(e) =>
                          setEditingKnowledge({
                            ...editingKnowledge,
                            readTimeOrDuration: e.target.value,
                          })
                        }
                        className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                  {editingKnowledge.type === 'Video' && (
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                        YouTube Video URL (embeds automatically on Knowledge Hub)
                      </label>
                      <input
                        type="url"
                        placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                        value={editingKnowledge.youtubeUrl ?? siteIdentity.youtubeUrl}
                        onChange={(e) =>
                          setEditingKnowledge({ ...editingKnowledge, youtubeUrl: e.target.value })
                        }
                        className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                      Abstract / Summary *
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={editingKnowledge.summary}
                      onChange={(e) =>
                        setEditingKnowledge({ ...editingKnowledge, summary: e.target.value })
                      }
                      className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="submit"
                      className="bg-[#242F41] text-white text-sm font-semibold px-4 py-2 rounded-[4px]"
                    >
                      Save Entry
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingKnowledge(null)}
                      className="border border-[#CBD5E1] bg-white text-[#242F41] text-sm font-medium px-4 py-2 rounded-[4px]"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="border border-[#CBD5E1] rounded-[4px] divide-y divide-[#CBD5E1]">
                  {knowledgeItems.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white"
                    >
                      <div>
                        <p className="text-xs font-semibold text-[#8A6D1D]">
                          {item.type} · {item.topic} · {item.date}
                        </p>
                        <p className="font-serif text-base font-semibold text-[#242F41] mt-0.5">
                          {item.title}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setEditingKnowledge(item)}
                          className="px-3 py-1.5 text-xs font-semibold border border-[#CBD5E1] hover:border-[#242F41] rounded-[4px]"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteKnowledgeItem(item.id);
                            setNotice(`Deleted "${item.title}".`);
                          }}
                          aria-label={`Delete ${item.title}`}
                          className="p-1.5 text-[#991B1B] border border-[#CBD5E1] hover:border-[#991B1B] rounded-[4px]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* AUDIENCES TAB */}
          {studioTab === 'audiences' && (
            <div className="space-y-5">
              <p className="text-sm text-[#242F41]/80">
                Edit the &ldquo;I represent:&rdquo; selector labels, default enquiry service, and suggested service plates (Advisory, Research, Training &amp; Education).
              </p>
              {editingAudience ? (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!editingAudience.label.trim()) return;
                    await saveAudienceOption(editingAudience);
                    setEditingAudience(null);
                    setNotice('Audience mapping saved to Firestore and updated live.');
                  }}
                  className="border border-[#CBD5E1] bg-[#F8FAFC] rounded-[4px] p-5 space-y-4"
                >
                  <h3 className="font-serif text-lg font-semibold text-[#242F41]">
                    Edit Audience Option
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                        Button Label *
                      </label>
                      <input
                        type="text"
                        required
                        value={editingAudience.label}
                        onChange={(e) =>
                          setEditingAudience({ ...editingAudience, label: e.target.value })
                        }
                        className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80">
                        Default Enquiry Service
                      </label>
                      <select
                        value={editingAudience.defaultServiceInterest}
                        onChange={(e) =>
                          setEditingAudience({
                            ...editingAudience,
                            defaultServiceInterest: e.target.value as EnquiryServiceInterest,
                          })
                        }
                        className="mt-1 w-full bg-white border border-[#CBD5E1] rounded-[4px] px-3 py-2 text-sm"
                      >
                        <option value="Training Programme">Training Programme</option>
                        <option value="Research Collaboration">Research Collaboration</option>
                        <option value="Institutional Advisory">Institutional Advisory</option>
                        <option value="Event Registration / Enquiry">
                          Event Registration / Enquiry
                        </option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <p className="block text-xs font-semibold uppercase tracking-wider text-[#242F41]/80 mb-2">
                      Suggested Core Service Plates
                    </p>
                    <div className="flex flex-wrap gap-3">
                      {(
                        [
                          { id: 0, label: '01 Advisory' },
                          { id: 1, label: '02 Research' },
                          { id: 2, label: '03 Training & Education' },
                        ] as Array<{ id: CoreServicePlateId; label: string }>
                      ).map((plate) => {
                        const checked = editingAudience.suggestedPlateIndices.includes(plate.id);
                        return (
                          <label
                            key={plate.id}
                            className="inline-flex items-center gap-2 border border-[#CBD5E1] bg-white px-3 py-2 rounded-[4px] text-sm cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) => {
                                const next = e.target.checked
                                  ? Array.from(
                                      new Set([...editingAudience.suggestedPlateIndices, plate.id])
                                    ).sort()
                                  : editingAudience.suggestedPlateIndices.filter(
                                      (p) => p !== plate.id
                                    );
                                setEditingAudience({
                                  ...editingAudience,
                                  suggestedPlateIndices: next as CoreServicePlateId[],
                                });
                              }}
                            />
                            <span>{plate.label}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="submit"
                      className="bg-[#242F41] text-white text-sm font-semibold px-4 py-2 rounded-[4px]"
                    >
                      Save Audience Option
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingAudience(null)}
                      className="border border-[#CBD5E1] bg-white text-[#242F41] text-sm font-medium px-4 py-2 rounded-[4px]"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="border border-[#CBD5E1] rounded-[4px] divide-y divide-[#CBD5E1]">
                  {audienceOptions.map((opt) => (
                    <div
                      key={opt.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white"
                    >
                      <div>
                        <p className="font-serif text-base font-semibold text-[#242F41]">
                          {opt.label}
                        </p>
                        <p className="text-xs font-medium text-[#8A6D1D] mt-0.5">
                          Suggested:{' '}
                          {opt.suggestedPlateIndices
                            .map((i) =>
                              i === 0 ? 'Advisory' : i === 1 ? 'Research' : 'Training & Education'
                            )
                            .join(' + ') || 'None'}{' '}
                          · Enquiry: {opt.defaultServiceInterest}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setEditingAudience(opt)}
                        className="px-3 py-1.5 text-xs font-semibold border border-[#CBD5E1] hover:border-[#242F41] rounded-[4px] self-start sm:self-center"
                      >
                        Edit
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
            </div>

            {/* Footer */}
            <div className="px-6 py-3 border-t border-[#CBD5E1] bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-2 text-xs text-[#242F41]/75">
              <span>
                Signed in as <strong className="text-[#0B2545]">{user.email}</strong>
                {updatedAt ? ` · Cloud synced ${new Date(updatedAt).toLocaleString()}` : ''}
              </span>
              <button
                type="button"
                onClick={closeStudio}
                className="font-semibold text-[#0B2545] hover:underline"
              >
                Done editing
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
