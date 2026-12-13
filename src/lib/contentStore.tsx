import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  DEFAULT_AUDIENCE_REPRESENTATIONS,
  DEFAULT_EVENTS,
  DEFAULT_KNOWLEDGE_ITEMS,
  DEFAULT_PROGRAMMES,
  INQ_IDENTITY,
  type AudienceRepresentationOption,
  type CoreServicePlateId,
  type EventItem,
  type KnowledgeItem,
  type ProgrammeItem,
} from '../data/instituteData';
import { useAuth } from './authContext';
import { OperationType, db, handleFirestoreError } from './firebase';
import {
  clampString,
  extractYouTubePlaylistId,
  generateEnquiryReferenceCode,
  isValidDocumentId,
  sanitizeOptionalUrl,
  type EnquiryStatus,
  type SiteIdentityConfig,
  type StoredEnquiryRecord,
} from './mediaLinks';
import {
  DEFAULT_HANDOVER_CONFIG,
  DEFAULT_PHASE2_SETTINGS,
  calculateEnrolmentTotalMyr,
  generateBookingReferenceCode,
  generateCertificateCode,
  generateEnrolmentReferenceCode,
  isValidCertificateCode,
  normalizeCertificateCode,
  type BookingStatus,
  type CertificateRecord,
  type CertificateStatus,
  type CourseEnrolmentRecord,
  type EnrolmentPaymentMethod,
  type EnrolmentStatus,
  type EventBookingRecord,
  type HandoverConfig,
  type PaymentStatus,
  type Phase2Settings,
} from './phase2Utils';
import {
  NEWSLETTER_SECTORS,
  isValidNewsletterEmail,
  type NewsletterFeedbackRecord,
  type NewsletterSector,
  type NewsletterSubscriberRecord,
} from './newsletterUtils';

export const DEFAULT_SITE_IDENTITY: SiteIdentityConfig = {
  parentMark: INQ_IDENTITY.parentMark,
  workingName: INQ_IDENTITY.workingName,
  fullName: INQ_IDENTITY.fullName,
  tagline: INQ_IDENTITY.tagline,
  descriptor: INQ_IDENTITY.descriptor,
  workingIdentityNotice: INQ_IDENTITY.workingIdentityNotice,
  separationStatement: INQ_IDENTITY.separationStatement,
  showIndividualLeader: true,
  contactPerson: INQ_IDENTITY.contactPerson,
  contactRole: INQ_IDENTITY.contactRole,
  location: INQ_IDENTITY.location,
  googleMapsUrl: INQ_IDENTITY.googleMapsUrl,
  email: INQ_IDENTITY.email,
  phone: INQ_IDENTITY.phone,
  whatsappNumber: INQ_IDENTITY.whatsappNumber,
  whatsappUrl: INQ_IDENTITY.whatsappUrl,
  linkedinUrl: INQ_IDENTITY.linkedinUrl,
  youtubeUrl: INQ_IDENTITY.youtubeUrl,
  youtubePlaylistId: '',
  moodleUrl: INQ_IDENTITY.moodleUrl,
  googleClassroomUrl: INQ_IDENTITY.googleClassroomUrl,
};

export interface StoredCmsContent {
  siteIdentity: SiteIdentityConfig;
  programmes: ProgrammeItem[];
  events: EventItem[];
  knowledgeItems: KnowledgeItem[];
  audienceOptions: AudienceRepresentationOption[];
  updatedAt: string | null;
}

export interface SubmitEnquiryInput {
  nameAndDesignation: string;
  organisation: string;
  audienceType: string;
  email: string;
  contactNumber: string;
  serviceInterest: string;
  expectedParticipants: string;
  message: string;
  honeypot?: string;
}

export interface SubmitEnquiryResult {
  referenceCode: string;
  savedToInbox: boolean;
  emailDispatched: boolean;
}

export interface SubmitEventBookingInput {
  eventId: string;
  eventTitle: string;
  eventDateTime: string;
  attendeeName: string;
  organisation: string;
  email: string;
  contactNumber: string;
  seats: number;
  dietaryOrNotes: string;
}

export interface SubmitCourseEnrolmentInput {
  programmeId: string;
  programmeTitle: string;
  participantName: string;
  organisation: string;
  email: string;
  contactNumber: string;
  participants: number;
  unitFeeMyr: number;
  paymentMethod: EnrolmentPaymentMethod;
  billingNotes: string;
}

export interface IssueCertificateInput {
  recipientName: string;
  organisation: string;
  programmeTitle: string;
  categoryLabel: string;
  completionDate: string;
  accreditationNote: string;
  signatoryName: string;
  signatoryRole: string;
}

export interface SubscribeNewsletterInput {
  name: string;
  email: string;
  organisation: string;
  sector: NewsletterSector;
  preferredTopics: string[];
  sourceIssueId: string;
  honeypot?: string;
}

export interface SubmitNewsletterFeedbackInput {
  issueId: string;
  pollId: string;
  selectedOptionId: string;
  sector: string;
  quizScore: number;
  quizTotal: number;
  feedbackNote: string;
}

export type OwnerStudioTab =
  | 'identity'
  | 'enquiries'
  | 'newsletter'
  | 'handover'
  | 'phase2'
  | 'programmes'
  | 'events'
  | 'publications'
  | 'audiences';

interface ContentStoreContextValue extends StoredCmsContent {
  cloudSynced: boolean;
  cloudLoading: boolean;
  isStudioOpen: boolean;
  openStudio: (tab?: OwnerStudioTab) => void;
  closeStudio: () => void;
  studioTab: OwnerStudioTab;
  setStudioTab: (tab: OwnerStudioTab) => void;
  selectedAudienceId: string | null;
  selectedAudience: AudienceRepresentationOption | null;
  setSelectedAudienceId: (id: string | null) => void;
  enquiries: StoredEnquiryRecord[];
  enquiriesLoading: boolean;
  refreshEnquiries: () => Promise<void>;
  submitEnquiry: (input: SubmitEnquiryInput) => Promise<SubmitEnquiryResult>;
  updateEnquiryRecord: (
    id: string,
    status: EnquiryStatus,
    internalNotes: string
  ) => Promise<void>;
  deleteEnquiryRecord: (id: string) => Promise<void>;
  handoverConfig: HandoverConfig;
  handoverLoading: boolean;
  saveHandoverConfig: (config: HandoverConfig) => Promise<void>;
  phase2Settings: Phase2Settings;
  savePhase2Settings: (settings: Phase2Settings) => Promise<void>;
  bookings: EventBookingRecord[];
  enrolments: CourseEnrolmentRecord[];
  certificates: CertificateRecord[];
  phase2Loading: boolean;
  refreshPhase2Records: () => Promise<void>;
  submitEventBooking: (input: SubmitEventBookingInput) => Promise<{ referenceCode: string }>;
  updateBookingRecord: (id: string, status: BookingStatus, internalNotes: string) => Promise<void>;
  deleteBookingRecord: (id: string) => Promise<void>;
  submitCourseEnrolment: (
    input: SubmitCourseEnrolmentInput
  ) => Promise<{ referenceCode: string; totalAmountMyr: number }>;
  updateEnrolmentRecord: (
    id: string,
    status: EnrolmentStatus,
    paymentStatus: PaymentStatus,
    internalNotes: string
  ) => Promise<void>;
  deleteEnrolmentRecord: (id: string) => Promise<void>;
  issueCertificate: (input: IssueCertificateInput) => Promise<CertificateRecord>;
  updateCertificateStatus: (
    certificateId: string,
    status: CertificateStatus,
    accreditationNote: string
  ) => Promise<void>;
  deleteCertificateRecord: (certificateId: string) => Promise<void>;
  verifyCertificateByCode: (rawCode: string) => Promise<CertificateRecord | null>;
  saveSiteIdentity: (identity: SiteIdentityConfig) => Promise<void>;
  saveProgramme: (item: ProgrammeItem) => Promise<void>;
  deleteProgramme: (id: string) => Promise<void>;
  saveEvent: (item: EventItem) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  saveKnowledgeItem: (item: KnowledgeItem) => Promise<void>;
  deleteKnowledgeItem: (id: string) => Promise<void>;
  saveAudienceOption: (item: AudienceRepresentationOption) => Promise<void>;
  newsletterSubscribers: NewsletterSubscriberRecord[];
  newsletterFeedback: NewsletterFeedbackRecord[];
  newsletterLoading: boolean;
  refreshNewsletterRecords: () => Promise<void>;
  subscribeToNewsletter: (input: SubscribeNewsletterInput) => Promise<{ ok: boolean }>;
  submitNewsletterFeedback: (input: SubmitNewsletterFeedbackInput) => Promise<void>;
  updateNewsletterSubscriberStatus: (
    id: string,
    status: 'subscribed' | 'unsubscribed'
  ) => Promise<void>;
  deleteNewsletterSubscriber: (id: string) => Promise<void>;
  deleteNewsletterFeedback: (id: string) => Promise<void>;
  publishDefaultsToCloud: () => Promise<void>;
  importJsonBackup: (rawJson: string) => Promise<{ ok: boolean; error?: string }>;
  exportJsonBackup: () => string;
  resetToDefaults: () => Promise<void>;
}

const ContentStoreContext = createContext<ContentStoreContextValue | null>(null);

function sanitizeId(raw: string, prefix: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
  if (isValidDocumentId(cleaned)) return cleaned;
  return `${prefix}-${Date.now()}`;
}

function toIsoTimestamp(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') {
    return value;
  }
  return new Date().toISOString();
}

export function ContentStoreProvider({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, authReady } = useAuth();
  const [content, setContent] = useState<StoredCmsContent>({
    siteIdentity: DEFAULT_SITE_IDENTITY,
    programmes: DEFAULT_PROGRAMMES,
    events: DEFAULT_EVENTS,
    knowledgeItems: DEFAULT_KNOWLEDGE_ITEMS,
    audienceOptions: DEFAULT_AUDIENCE_REPRESENTATIONS,
    updatedAt: null,
  });
  const [cloudLoading, setCloudLoading] = useState(true);
  const [cloudSynced, setCloudSynced] = useState(false);

  const [isStudioOpen, setIsStudioOpen] = useState(false);
  const [studioTab, setStudioTab] = useState<OwnerStudioTab>('identity');
  const [selectedAudienceId, setSelectedAudienceId] = useState<string | null>(null);

  const [enquiries, setEnquiries] = useState<StoredEnquiryRecord[]>([]);
  const [enquiriesLoading, setEnquiriesLoading] = useState(false);

  const [handoverConfig, setHandoverConfig] = useState<HandoverConfig>(DEFAULT_HANDOVER_CONFIG);
  const [handoverLoading, setHandoverLoading] = useState(false);

  const [phase2Settings, setPhase2Settings] = useState<Phase2Settings>(DEFAULT_PHASE2_SETTINGS);
  const [bookings, setBookings] = useState<EventBookingRecord[]>([]);
  const [enrolments, setEnrolments] = useState<CourseEnrolmentRecord[]>([]);
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [phase2Loading, setPhase2Loading] = useState(false);

  const [newsletterSubscribers, setNewsletterSubscribers] = useState<NewsletterSubscriberRecord[]>(
    []
  );
  const [newsletterFeedback, setNewsletterFeedback] = useState<NewsletterFeedbackRecord[]>([]);
  const [newsletterLoading, setNewsletterLoading] = useState(false);

  // One-time bounded public fetch from Firestore on boot
  useEffect(() => {
    let active = true;
    async function loadFromFirestore() {
      try {
        const [identitySnap, phase2Snap, progSnap, eventSnap, knowledgeSnap, audSnap] =
          await Promise.all([
            getDoc(doc(db, 'siteConfig', 'identity')),
            getDoc(doc(db, 'phase2Settings', 'modules')),
            getDocs(query(collection(db, 'programmes'), limit(100))),
            getDocs(query(collection(db, 'events'), limit(50))),
            getDocs(query(collection(db, 'knowledgeItems'), limit(100))),
            getDocs(query(collection(db, 'audienceOptions'), limit(20))),
          ]);

        if (!active) return;

        let anyCloudData = false;
        let nextIdentity = DEFAULT_SITE_IDENTITY;
        if (identitySnap.exists()) {
          anyCloudData = true;
          const d = identitySnap.data();
          nextIdentity = {
            ...DEFAULT_SITE_IDENTITY,
            parentMark:
              typeof d.parentMark === 'string' ? d.parentMark : DEFAULT_SITE_IDENTITY.parentMark,
            workingName:
              typeof d.workingName === 'string' ? d.workingName : DEFAULT_SITE_IDENTITY.workingName,
            fullName: typeof d.fullName === 'string' ? d.fullName : DEFAULT_SITE_IDENTITY.fullName,
            tagline: typeof d.tagline === 'string' ? d.tagline : DEFAULT_SITE_IDENTITY.tagline,
            descriptor:
              typeof d.descriptor === 'string' ? d.descriptor : DEFAULT_SITE_IDENTITY.descriptor,
            workingIdentityNotice:
              typeof d.workingIdentityNotice === 'string'
                ? d.workingIdentityNotice
                : DEFAULT_SITE_IDENTITY.workingIdentityNotice,
            separationStatement:
              typeof d.separationStatement === 'string'
                ? d.separationStatement
                : DEFAULT_SITE_IDENTITY.separationStatement,
            showIndividualLeader:
              typeof d.showIndividualLeader === 'boolean' ? d.showIndividualLeader : true,
            contactPerson:
              typeof d.contactPerson === 'string'
                ? d.contactPerson
                : DEFAULT_SITE_IDENTITY.contactPerson,
            contactRole:
              typeof d.contactRole === 'string' ? d.contactRole : DEFAULT_SITE_IDENTITY.contactRole,
            location: typeof d.location === 'string' ? d.location : DEFAULT_SITE_IDENTITY.location,
            googleMapsUrl:
              typeof d.googleMapsUrl === 'string'
                ? d.googleMapsUrl
                : DEFAULT_SITE_IDENTITY.googleMapsUrl,
            email: typeof d.email === 'string' ? d.email : DEFAULT_SITE_IDENTITY.email,
            phone: typeof d.phone === 'string' ? d.phone : DEFAULT_SITE_IDENTITY.phone,
            whatsappNumber:
              typeof d.whatsappNumber === 'string'
                ? d.whatsappNumber
                : DEFAULT_SITE_IDENTITY.whatsappNumber,
            whatsappUrl:
              typeof d.whatsappUrl === 'string' ? d.whatsappUrl : DEFAULT_SITE_IDENTITY.whatsappUrl,
            linkedinUrl:
              typeof d.linkedinUrl === 'string' ? d.linkedinUrl : DEFAULT_SITE_IDENTITY.linkedinUrl,
            youtubeUrl:
              typeof d.youtubeUrl === 'string' ? d.youtubeUrl : DEFAULT_SITE_IDENTITY.youtubeUrl,
            youtubePlaylistId: typeof d.youtubePlaylistId === 'string' ? d.youtubePlaylistId : '',
            moodleUrl:
              typeof d.moodleUrl === 'string' ? d.moodleUrl : DEFAULT_SITE_IDENTITY.moodleUrl,
            googleClassroomUrl:
              typeof d.googleClassroomUrl === 'string'
                ? d.googleClassroomUrl
                : DEFAULT_SITE_IDENTITY.googleClassroomUrl,
          };
        }

        if (phase2Snap.exists()) {
          const p2 = phase2Snap.data();
          setPhase2Settings({
            enableEventBooking:
              typeof p2.enableEventBooking === 'boolean'
                ? p2.enableEventBooking
                : DEFAULT_PHASE2_SETTINGS.enableEventBooking,
            enablePaidEnrolment:
              typeof p2.enablePaidEnrolment === 'boolean'
                ? p2.enablePaidEnrolment
                : DEFAULT_PHASE2_SETTINGS.enablePaidEnrolment,
            enableCertificateVerification:
              typeof p2.enableCertificateVerification === 'boolean'
                ? p2.enableCertificateVerification
                : DEFAULT_PHASE2_SETTINGS.enableCertificateVerification,
            billingCurrency:
              typeof p2.billingCurrency === 'string'
                ? p2.billingCurrency
                : DEFAULT_PHASE2_SETTINGS.billingCurrency,
            invoicePrefix:
              typeof p2.invoicePrefix === 'string'
                ? p2.invoicePrefix
                : DEFAULT_PHASE2_SETTINGS.invoicePrefix,
            bankTransferInstructions:
              typeof p2.bankTransferInstructions === 'string'
                ? p2.bankTransferInstructions
                : DEFAULT_PHASE2_SETTINGS.bankTransferInstructions,
          });
        }

        const loadedProgrammes: ProgrammeItem[] = progSnap.docs.map((snap) => {
          const d = snap.data();
          const fallbackMatch = DEFAULT_PROGRAMMES.find((p) => p.id === snap.id);
          return {
            id: snap.id,
            title: String(d.title ?? ''),
            categoryCode: (d.categoryCode as ProgrammeItem['categoryCode']) || 'A',
            categoryLabel: String(d.categoryLabel ?? ''),
            deliveryFormat: d.deliveryFormat as ProgrammeItem['deliveryFormat'],
            duration: String(d.duration ?? ''),
            targetAudience: String(d.targetAudience ?? ''),
            summary: String(d.summary ?? ''),
            indicativeTopics: Array.isArray(d.indicativeTopics) ? d.indicativeTopics.map(String) : [],
            platformRoute: d.platformRoute as ProgrammeItem['platformRoute'],
            statusNote: String(d.statusNote ?? ''),
            feeMyr:
              typeof d.feeMyr === 'number' ? d.feeMyr : fallbackMatch?.feeMyr,
            accreditationStatus:
              typeof d.accreditationStatus === 'string'
                ? d.accreditationStatus
                : fallbackMatch?.accreditationStatus,
          };
        });
        if (loadedProgrammes.length > 0) anyCloudData = true;

        const loadedEvents: EventItem[] = eventSnap.docs.map((snap) => {
          const d = snap.data();
          const fallbackMatch = DEFAULT_EVENTS.find((e) => e.id === snap.id);
          return {
            id: snap.id,
            programmeTitle: String(d.programmeTitle ?? ''),
            dateTime: String(d.dateTime ?? ''),
            venue: String(d.venue ?? ''),
            targetAudience: String(d.targetAudience ?? ''),
            programmeDetails: String(d.programmeDetails ?? ''),
            registrationLabel: String(d.registrationLabel ?? 'Register Interest'),
            seatCapacity:
              typeof d.seatCapacity === 'number' ? d.seatCapacity : fallbackMatch?.seatCapacity,
            feeMyr: typeof d.feeMyr === 'number' ? d.feeMyr : fallbackMatch?.feeMyr,
          };
        });
        if (loadedEvents.length > 0) anyCloudData = true;

        const loadedKnowledge: KnowledgeItem[] = knowledgeSnap.docs.map((snap) => {
          const d = snap.data();
          return {
            id: snap.id,
            type: d.type as KnowledgeItem['type'],
            title: String(d.title ?? ''),
            topic: String(d.topic ?? ''),
            date: String(d.date ?? ''),
            author: String(d.author ?? ''),
            summary: String(d.summary ?? ''),
            readTimeOrDuration: String(d.readTimeOrDuration ?? ''),
            youtubeUrl: typeof d.youtubeUrl === 'string' ? d.youtubeUrl : undefined,
            contentParagraphs: Array.isArray(d.contentParagraphs)
              ? d.contentParagraphs.map(String)
              : undefined,
            linkedinShareText: String(d.linkedinShareText ?? ''),
          };
        });
        if (loadedKnowledge.length > 0) anyCloudData = true;

        const loadedAudiences: AudienceRepresentationOption[] = audSnap.docs.map((snap) => {
          const d = snap.data();
          return {
            id: snap.id,
            label: String(d.label ?? ''),
            suggestedPlateIndices: Array.isArray(d.suggestedPlateIndices)
              ? (d.suggestedPlateIndices.filter(
                  (n) => n === 0 || n === 1 || n === 2
                ) as CoreServicePlateId[])
              : [],
            defaultServiceInterest:
              d.defaultServiceInterest as AudienceRepresentationOption['defaultServiceInterest'],
          };
        });
        if (loadedAudiences.length > 0) anyCloudData = true;

        setContent({
          siteIdentity: nextIdentity,
          programmes: loadedProgrammes.length > 0 ? loadedProgrammes : DEFAULT_PROGRAMMES,
          events: loadedEvents.length > 0 ? loadedEvents : DEFAULT_EVENTS,
          knowledgeItems: loadedKnowledge.length > 0 ? loadedKnowledge : DEFAULT_KNOWLEDGE_ITEMS,
          audienceOptions:
            loadedAudiences.length > 0 ? loadedAudiences : DEFAULT_AUDIENCE_REPRESENTATIONS,
          updatedAt: anyCloudData ? new Date().toISOString() : null,
        });
        setCloudSynced(anyCloudData);
      } catch (error) {
        console.warn('Could not load cloud content; using built-in InQ defaults.', error);
      } finally {
        if (active) setCloudLoading(false);
      }
    }

    void loadFromFirestore();
    return () => {
      active = false;
    };
  }, []);

  // Load Admin-only Commercial Handover config when admin opens Handover tab
  const refreshHandoverConfig = useCallback(async () => {
    if (!authReady || !isAdmin) return;
    setHandoverLoading(true);
    try {
      const snap = await getDoc(doc(db, 'handoverConfig', 'commercial'));
      if (snap.exists()) {
        const d = snap.data();
        setHandoverConfig({
          ...DEFAULT_HANDOVER_CONFIG,
          domainName: typeof d.domainName === 'string' ? d.domainName : DEFAULT_HANDOVER_CONFIG.domainName,
          domainRegistrar:
            typeof d.domainRegistrar === 'string'
              ? d.domainRegistrar
              : DEFAULT_HANDOVER_CONFIG.domainRegistrar,
          domainRenewalDate:
            typeof d.domainRenewalDate === 'string'
              ? d.domainRenewalDate
              : DEFAULT_HANDOVER_CONFIG.domainRenewalDate,
          hostingProvider:
            typeof d.hostingProvider === 'string'
              ? d.hostingProvider
              : DEFAULT_HANDOVER_CONFIG.hostingProvider,
          sslStatus:
            d.sslStatus === 'active' || d.sslStatus === 'pending_dns' || d.sslStatus === 'not_configured'
              ? d.sslStatus
              : DEFAULT_HANDOVER_CONFIG.sslStatus,
          annualRenewalFeeMyr:
            typeof d.annualRenewalFeeMyr === 'number'
              ? d.annualRenewalFeeMyr
              : DEFAULT_HANDOVER_CONFIG.annualRenewalFeeMyr,
          backupSchedule:
            typeof d.backupSchedule === 'string'
              ? d.backupSchedule
              : DEFAULT_HANDOVER_CONFIG.backupSchedule,
          securityArrangements:
            typeof d.securityArrangements === 'string'
              ? d.securityArrangements
              : DEFAULT_HANDOVER_CONFIG.securityArrangements,
          moodleHostingMode:
            d.moodleHostingMode === 'same_server' || d.moodleHostingMode === 'external'
              ? d.moodleHostingMode
              : DEFAULT_HANDOVER_CONFIG.moodleHostingMode,
          moodleAdminOwner:
            typeof d.moodleAdminOwner === 'string'
              ? d.moodleAdminOwner
              : DEFAULT_HANDOVER_CONFIG.moodleAdminOwner,
          moodleCostNote:
            typeof d.moodleCostNote === 'string'
              ? d.moodleCostNote
              : DEFAULT_HANDOVER_CONFIG.moodleCostNote,
          moodleHandoverStatus:
            d.moodleHandoverStatus === 'pending' ||
            d.moodleHandoverStatus === 'configured' ||
            d.moodleHandoverStatus === 'handed_over'
              ? d.moodleHandoverStatus
              : DEFAULT_HANDOVER_CONFIG.moodleHandoverStatus,
          classroomAdminOwner:
            typeof d.classroomAdminOwner === 'string'
              ? d.classroomAdminOwner
              : DEFAULT_HANDOVER_CONFIG.classroomAdminOwner,
          classroomCostNote:
            typeof d.classroomCostNote === 'string'
              ? d.classroomCostNote
              : DEFAULT_HANDOVER_CONFIG.classroomCostNote,
          classroomHandoverStatus:
            d.classroomHandoverStatus === 'pending' ||
            d.classroomHandoverStatus === 'configured' ||
            d.classroomHandoverStatus === 'handed_over'
              ? d.classroomHandoverStatus
              : DEFAULT_HANDOVER_CONFIG.classroomHandoverStatus,
          youtubeAdminOwner:
            typeof d.youtubeAdminOwner === 'string'
              ? d.youtubeAdminOwner
              : DEFAULT_HANDOVER_CONFIG.youtubeAdminOwner,
          youtubeCostNote:
            typeof d.youtubeCostNote === 'string'
              ? d.youtubeCostNote
              : DEFAULT_HANDOVER_CONFIG.youtubeCostNote,
          youtubeHandoverStatus:
            d.youtubeHandoverStatus === 'pending' ||
            d.youtubeHandoverStatus === 'configured' ||
            d.youtubeHandoverStatus === 'handed_over'
              ? d.youtubeHandoverStatus
              : DEFAULT_HANDOVER_CONFIG.youtubeHandoverStatus,
          linkedinAdminOwner:
            typeof d.linkedinAdminOwner === 'string'
              ? d.linkedinAdminOwner
              : DEFAULT_HANDOVER_CONFIG.linkedinAdminOwner,
          linkedinCostNote:
            typeof d.linkedinCostNote === 'string'
              ? d.linkedinCostNote
              : DEFAULT_HANDOVER_CONFIG.linkedinCostNote,
          linkedinHandoverStatus:
            d.linkedinHandoverStatus === 'pending' ||
            d.linkedinHandoverStatus === 'configured' ||
            d.linkedinHandoverStatus === 'handed_over'
              ? d.linkedinHandoverStatus
              : DEFAULT_HANDOVER_CONFIG.linkedinHandoverStatus,
          confirmDomainOwnership: Boolean(d.confirmDomainOwnership),
          confirmContentOwnership: Boolean(d.confirmContentOwnership),
          confirmAdminAccessHandover: Boolean(d.confirmAdminAccessHandover),
          confirmRenewalFeesDisclosed: Boolean(d.confirmRenewalFeesDisclosed),
          confirmSelfEditableProgrammes: Boolean(d.confirmSelfEditableProgrammes),
          confirmNoCompulsoryMaintenance: Boolean(d.confirmNoCompulsoryMaintenance),
          confirmBackupAndSecurity: Boolean(d.confirmBackupAndSecurity),
          quotationReference:
            typeof d.quotationReference === 'string'
              ? d.quotationReference
              : DEFAULT_HANDOVER_CONFIG.quotationReference,
          supplierName:
            typeof d.supplierName === 'string' ? d.supplierName : DEFAULT_HANDOVER_CONFIG.supplierName,
          handoverNotes:
            typeof d.handoverNotes === 'string'
              ? d.handoverNotes
              : DEFAULT_HANDOVER_CONFIG.handoverNotes,
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, 'handoverConfig/commercial');
    } finally {
      setHandoverLoading(false);
    }
  }, [authReady, isAdmin]);

  // Refresh Enquiries Inbox (Admin-only, bounded with limit(50))
  const refreshEnquiries = useCallback(async () => {
    if (!authReady || !isAdmin) return;
    setEnquiriesLoading(true);
    try {
      const q = query(collection(db, 'enquiries'), orderBy('createdAt', 'desc'), limit(50));
      const snap = await getDocs(q);
      const records: StoredEnquiryRecord[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          referenceCode: String(d.referenceCode ?? docSnap.id),
          nameAndDesignation: String(d.nameAndDesignation ?? ''),
          organisation: String(d.organisation ?? ''),
          audienceType: String(d.audienceType ?? ''),
          email: String(d.email ?? ''),
          contactNumber: String(d.contactNumber ?? ''),
          serviceInterest: String(d.serviceInterest ?? ''),
          expectedParticipants: String(d.expectedParticipants ?? ''),
          message: String(d.message ?? ''),
          status: (d.status as EnquiryStatus) || 'new',
          internalNotes: String(d.internalNotes ?? ''),
          emailNotificationSent: Boolean(d.emailNotificationSent),
          createdAtIso: toIsoTimestamp(d.createdAt),
          updatedAtIso: toIsoTimestamp(d.updatedAt),
        };
      });
      setEnquiries(records);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'enquiries');
    } finally {
      setEnquiriesLoading(false);
    }
  }, [authReady, isAdmin]);

  // Refresh Phase 2 Commerce & Certificates records (Admin-only, bounded with limit(50))
  const refreshPhase2Records = useCallback(async () => {
    if (!authReady || !isAdmin) return;
    setPhase2Loading(true);
    try {
      const [bookingsSnap, enrolmentsSnap, certsSnap] = await Promise.all([
        getDocs(query(collection(db, 'bookings'), orderBy('createdAt', 'desc'), limit(50))),
        getDocs(query(collection(db, 'enrolments'), orderBy('createdAt', 'desc'), limit(50))),
        getDocs(query(collection(db, 'certificates'), orderBy('createdAt', 'desc'), limit(50))),
      ]);

      setBookings(
        bookingsSnap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            referenceCode: String(d.referenceCode ?? docSnap.id),
            eventId: String(d.eventId ?? ''),
            eventTitle: String(d.eventTitle ?? ''),
            eventDateTime: String(d.eventDateTime ?? ''),
            attendeeName: String(d.attendeeName ?? ''),
            organisation: String(d.organisation ?? ''),
            email: String(d.email ?? ''),
            contactNumber: String(d.contactNumber ?? ''),
            seats: typeof d.seats === 'number' ? d.seats : 1,
            dietaryOrNotes: String(d.dietaryOrNotes ?? ''),
            status: (d.status as BookingStatus) || 'pending',
            internalNotes: String(d.internalNotes ?? ''),
            createdAtIso: toIsoTimestamp(d.createdAt),
            updatedAtIso: toIsoTimestamp(d.updatedAt),
          };
        })
      );

      setEnrolments(
        enrolmentsSnap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            referenceCode: String(d.referenceCode ?? docSnap.id),
            programmeId: String(d.programmeId ?? ''),
            programmeTitle: String(d.programmeTitle ?? ''),
            participantName: String(d.participantName ?? ''),
            organisation: String(d.organisation ?? ''),
            email: String(d.email ?? ''),
            contactNumber: String(d.contactNumber ?? ''),
            participants: typeof d.participants === 'number' ? d.participants : 1,
            unitFeeMyr: typeof d.unitFeeMyr === 'number' ? d.unitFeeMyr : 0,
            totalAmountMyr: typeof d.totalAmountMyr === 'number' ? d.totalAmountMyr : 0,
            paymentMethod: (d.paymentMethod as EnrolmentPaymentMethod) || 'corporate_invoice',
            billingNotes: String(d.billingNotes ?? ''),
            status: (d.status as EnrolmentStatus) || 'pending_payment',
            paymentStatus: (d.paymentStatus as PaymentStatus) || 'unpaid',
            internalNotes: String(d.internalNotes ?? ''),
            createdAtIso: toIsoTimestamp(d.createdAt),
            updatedAtIso: toIsoTimestamp(d.updatedAt),
          };
        })
      );

      setCertificates(
        certsSnap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            certificateId: docSnap.id,
            recipientName: String(d.recipientName ?? ''),
            organisation: String(d.organisation ?? ''),
            programmeTitle: String(d.programmeTitle ?? ''),
            categoryLabel: String(d.categoryLabel ?? ''),
            completionDate: String(d.completionDate ?? ''),
            issuedDate: String(d.issuedDate ?? ''),
            accreditationNote: String(d.accreditationNote ?? ''),
            signatoryName: String(d.signatoryName ?? ''),
            signatoryRole: String(d.signatoryRole ?? ''),
            status: (d.status as CertificateStatus) || 'valid',
            issuedBy: String(d.issuedBy ?? ''),
            createdAtIso: toIsoTimestamp(d.createdAt),
            updatedAtIso: toIsoTimestamp(d.updatedAt),
          };
        })
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'phase2-records');
    } finally {
      setPhase2Loading(false);
    }
  }, [authReady, isAdmin]);

  const refreshNewsletterRecords = useCallback(async () => {
    if (!authReady || !isAdmin) return;
    setNewsletterLoading(true);
    try {
      const [subsSnap, fbSnap] = await Promise.all([
        getDocs(
          query(collection(db, 'newsletterSubscribers'), orderBy('createdAt', 'desc'), limit(100))
        ),
        getDocs(
          query(collection(db, 'newsletterFeedback'), orderBy('createdAt', 'desc'), limit(100))
        ),
      ]);

      setNewsletterSubscribers(
        subsSnap.docs.map((docSnap) => {
          const d = docSnap.data();
          const sectorVal = NEWSLETTER_SECTORS.includes(d.sector as NewsletterSector)
            ? (d.sector as NewsletterSector)
            : 'Corporate & Islamic Finance';
          return {
            id: docSnap.id,
            name: String(d.name ?? ''),
            email: String(d.email ?? ''),
            organisation: String(d.organisation ?? ''),
            sector: sectorVal,
            preferredTopics: Array.isArray(d.preferredTopics)
              ? d.preferredTopics.map(String).slice(0, 8)
              : [],
            sourceIssueId: String(d.sourceIssueId ?? 'issue-04-2026'),
            status: d.status === 'unsubscribed' ? 'unsubscribed' : 'subscribed',
            createdAt: toIsoTimestamp(d.createdAt),
            updatedAt: toIsoTimestamp(d.updatedAt),
          };
        })
      );

      setNewsletterFeedback(
        fbSnap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            issueId: String(d.issueId ?? 'issue-04-2026'),
            pollId: String(d.pollId ?? ''),
            selectedOptionId: String(d.selectedOptionId ?? ''),
            sector: String(d.sector ?? ''),
            quizScore: typeof d.quizScore === 'number' ? d.quizScore : 0,
            quizTotal: typeof d.quizTotal === 'number' ? d.quizTotal : 0,
            feedbackNote: String(d.feedbackNote ?? ''),
            createdAt: toIsoTimestamp(d.createdAt),
          };
        })
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'newsletter-records');
    } finally {
      setNewsletterLoading(false);
    }
  }, [authReady, isAdmin]);

  useEffect(() => {
    if (!isStudioOpen || !isAdmin) return;
    if (studioTab === 'enquiries') {
      void refreshEnquiries();
    } else if (studioTab === 'newsletter') {
      void refreshNewsletterRecords();
    } else if (studioTab === 'handover') {
      void refreshHandoverConfig();
    } else if (studioTab === 'phase2') {
      void refreshPhase2Records();
    }
  }, [
    isStudioOpen,
    isAdmin,
    studioTab,
    refreshEnquiries,
    refreshNewsletterRecords,
    refreshHandoverConfig,
    refreshPhase2Records,
  ]);

  const requireAdminUid = (): string => {
    if (!isAdmin || !user?.uid) {
      throw new Error('Administrator sign-in is required to save changes.');
    }
    return user.uid;
  };

  const selectedAudience = useMemo(
    () => content.audienceOptions.find((opt) => opt.id === selectedAudienceId) ?? null,
    [content.audienceOptions, selectedAudienceId]
  );

  const openStudio = (tab?: OwnerStudioTab) => {
    if (tab) setStudioTab(tab);
    setIsStudioOpen(true);
  };

  const closeStudio = () => setIsStudioOpen(false);

  const upsert = <T extends { id: string }>(list: T[], item: T): T[] => {
    const idx = list.findIndex((entry) => entry.id === item.id);
    if (idx >= 0) {
      const copy = [...list];
      copy[idx] = item;
      return copy;
    }
    return [item, ...list];
  };

  const buildIdentityDocPayload = (identity: SiteIdentityConfig, uid: string) => ({
    parentMark: clampString(identity.parentMark || 'InQ', 40),
    workingName: clampString(identity.workingName || 'Knowledge & Professional Development', 120),
    fullName: clampString(identity.fullName || 'InQ — Knowledge & Professional Development', 160),
    tagline: clampString(identity.tagline || DEFAULT_SITE_IDENTITY.tagline, 180),
    descriptor: clampString(identity.descriptor || DEFAULT_SITE_IDENTITY.descriptor, 200),
    workingIdentityNotice: clampString(identity.workingIdentityNotice, 240),
    separationStatement: clampString(identity.separationStatement, 280),
    showIndividualLeader: Boolean(identity.showIndividualLeader),
    contactPerson: clampString(identity.contactPerson, 120),
    contactRole: clampString(identity.contactRole, 120),
    location: clampString(identity.location, 160),
    googleMapsUrl: sanitizeOptionalUrl(identity.googleMapsUrl),
    email: clampString(identity.email || DEFAULT_SITE_IDENTITY.email, 160),
    phone: clampString(identity.phone, 60),
    whatsappNumber: clampString(identity.whatsappNumber, 60),
    whatsappUrl: sanitizeOptionalUrl(identity.whatsappUrl),
    linkedinUrl: sanitizeOptionalUrl(identity.linkedinUrl),
    youtubeUrl: sanitizeOptionalUrl(identity.youtubeUrl),
    youtubePlaylistId: extractYouTubePlaylistId(identity.youtubePlaylistId) ?? '',
    moodleUrl: sanitizeOptionalUrl(identity.moodleUrl),
    googleClassroomUrl: sanitizeOptionalUrl(identity.googleClassroomUrl),
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  });

  const buildProgrammeDocPayload = (item: ProgrammeItem, uid: string) => {
    const safeId = sanitizeId(item.id, 'prog');
    const feeVal =
      typeof item.feeMyr === 'number' && Number.isFinite(item.feeMyr) && item.feeMyr >= 0
        ? Math.min(item.feeMyr, 100000)
        : 0;
    return {
      safeId,
      docData: {
        id: safeId,
        title: clampString(item.title, 200),
        categoryCode: item.categoryCode,
        categoryLabel: clampString(item.categoryLabel, 140),
        deliveryFormat: clampString(item.deliveryFormat, 140),
        duration: clampString(item.duration || '1 day', 80),
        targetAudience: clampString(item.targetAudience, 240),
        summary: clampString(item.summary, 1000),
        indicativeTopics: (item.indicativeTopics ?? [])
          .map((t) => clampString(t, 240))
          .filter(Boolean)
          .slice(0, 20),
        platformRoute: item.platformRoute,
        statusNote: clampString(item.statusNote, 240),
        feeMyr: feeVal,
        accreditationStatus: clampString(
          item.accreditationStatus || 'Proposed — Certificate of Completion',
          140
        ),
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      },
    };
  };

  const buildEventDocPayload = (item: EventItem, uid: string) => {
    const safeId = sanitizeId(item.id, 'evt');
    const safeCap =
      typeof item.seatCapacity === 'number' && Number.isFinite(item.seatCapacity) && item.seatCapacity >= 1
        ? Math.min(Math.round(item.seatCapacity), 5000)
        : 40;
    const safeFee =
      typeof item.feeMyr === 'number' && Number.isFinite(item.feeMyr) && item.feeMyr >= 0
        ? Math.min(item.feeMyr, 50000)
        : 0;
    return {
      safeId,
      docData: {
        id: safeId,
        programmeTitle: clampString(item.programmeTitle, 220),
        dateTime: clampString(item.dateTime, 120),
        venue: clampString(item.venue, 180),
        targetAudience: clampString(item.targetAudience, 240),
        programmeDetails: clampString(item.programmeDetails, 1200),
        registrationLabel: clampString(item.registrationLabel || 'Register Interest', 80),
        seatCapacity: safeCap,
        feeMyr: safeFee,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      },
    };
  };

  const buildKnowledgeDocPayload = (item: KnowledgeItem, uid: string) => {
    const safeId = sanitizeId(item.id, 'kh');
    const cleanYoutube = sanitizeOptionalUrl(item.youtubeUrl);
    const cleanParagraphs = (item.contentParagraphs ?? [])
      .map((p) => clampString(p, 2000))
      .filter(Boolean)
      .slice(0, 20);
    return {
      safeId,
      docData: {
        id: safeId,
        type: item.type,
        title: clampString(item.title, 240),
        topic: clampString(item.topic || 'General', 120),
        date: clampString(item.date || '2026', 60),
        author: clampString(item.author || 'InQ Desk', 160),
        summary: clampString(item.summary, 1200),
        readTimeOrDuration: clampString(item.readTimeOrDuration || '5 min read', 80),
        youtubeUrl: cleanYoutube,
        contentParagraphs: cleanParagraphs,
        linkedinShareText: clampString(item.linkedinShareText || item.title, 400),
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      },
    };
  };

  const buildAudienceDocPayload = (item: AudienceRepresentationOption, uid: string) => {
    const safeId = sanitizeId(item.id, 'aud');
    return {
      safeId,
      docData: {
        id: safeId,
        label: clampString(item.label, 100),
        suggestedPlateIndices: Array.from(
          new Set(item.suggestedPlateIndices.filter((n) => n === 0 || n === 1 || n === 2))
        ).slice(0, 3),
        defaultServiceInterest: item.defaultServiceInterest,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      },
    };
  };

  const saveSiteIdentity = async (identity: SiteIdentityConfig) => {
    const uid = requireAdminUid();
    const payload = buildIdentityDocPayload(identity, uid);
    try {
      await setDoc(doc(db, 'siteConfig', 'identity'), payload);
      setContent((prev) => ({
        ...prev,
        siteIdentity: {
          ...identity,
          youtubePlaylistId: payload.youtubePlaylistId,
          googleMapsUrl: payload.googleMapsUrl,
          whatsappUrl: payload.whatsappUrl,
          linkedinUrl: payload.linkedinUrl,
          youtubeUrl: payload.youtubeUrl,
          moodleUrl: payload.moodleUrl,
          googleClassroomUrl: payload.googleClassroomUrl,
        },
        updatedAt: new Date().toISOString(),
      }));
      setCloudSynced(true);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'siteConfig/identity');
    }
  };

  const saveHandoverConfig = async (config: HandoverConfig) => {
    const uid = requireAdminUid();
    const cleanFee =
      Number.isFinite(config.annualRenewalFeeMyr) && config.annualRenewalFeeMyr >= 0
        ? Math.min(config.annualRenewalFeeMyr, 100000)
        : 0;
    const payload = {
      domainName: clampString(config.domainName, 160),
      domainRegistrar: clampString(config.domainRegistrar, 160),
      domainRenewalDate: clampString(config.domainRenewalDate, 60),
      hostingProvider: clampString(config.hostingProvider, 160),
      sslStatus: config.sslStatus,
      annualRenewalFeeMyr: cleanFee,
      backupSchedule: clampString(config.backupSchedule, 200),
      securityArrangements: clampString(config.securityArrangements, 400),
      moodleHostingMode: config.moodleHostingMode,
      moodleAdminOwner: clampString(config.moodleAdminOwner, 120),
      moodleCostNote: clampString(config.moodleCostNote, 240),
      moodleHandoverStatus: config.moodleHandoverStatus,
      classroomAdminOwner: clampString(config.classroomAdminOwner, 120),
      classroomCostNote: clampString(config.classroomCostNote, 240),
      classroomHandoverStatus: config.classroomHandoverStatus,
      youtubeAdminOwner: clampString(config.youtubeAdminOwner, 120),
      youtubeCostNote: clampString(config.youtubeCostNote, 240),
      youtubeHandoverStatus: config.youtubeHandoverStatus,
      linkedinAdminOwner: clampString(config.linkedinAdminOwner, 120),
      linkedinCostNote: clampString(config.linkedinCostNote, 240),
      linkedinHandoverStatus: config.linkedinHandoverStatus,
      confirmDomainOwnership: Boolean(config.confirmDomainOwnership),
      confirmContentOwnership: Boolean(config.confirmContentOwnership),
      confirmAdminAccessHandover: Boolean(config.confirmAdminAccessHandover),
      confirmRenewalFeesDisclosed: Boolean(config.confirmRenewalFeesDisclosed),
      confirmSelfEditableProgrammes: Boolean(config.confirmSelfEditableProgrammes),
      confirmNoCompulsoryMaintenance: Boolean(config.confirmNoCompulsoryMaintenance),
      confirmBackupAndSecurity: Boolean(config.confirmBackupAndSecurity),
      quotationReference: clampString(config.quotationReference, 100),
      supplierName: clampString(config.supplierName, 160),
      handoverNotes: clampString(config.handoverNotes, 2000),
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    };

    try {
      await setDoc(doc(db, 'handoverConfig', 'commercial'), payload);
      setHandoverConfig({ ...config, annualRenewalFeeMyr: cleanFee });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'handoverConfig/commercial');
    }
  };

  const savePhase2Settings = async (settings: Phase2Settings) => {
    const uid = requireAdminUid();
    const payload = {
      enableEventBooking: Boolean(settings.enableEventBooking),
      enablePaidEnrolment: Boolean(settings.enablePaidEnrolment),
      enableCertificateVerification: Boolean(settings.enableCertificateVerification),
      billingCurrency: clampString(settings.billingCurrency || 'MYR', 10),
      invoicePrefix: clampString(settings.invoicePrefix || 'INQ-INV', 20),
      bankTransferInstructions: clampString(settings.bankTransferInstructions, 600),
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    };
    try {
      await setDoc(doc(db, 'phase2Settings', 'modules'), payload);
      setPhase2Settings({
        enableEventBooking: payload.enableEventBooking,
        enablePaidEnrolment: payload.enablePaidEnrolment,
        enableCertificateVerification: payload.enableCertificateVerification,
        billingCurrency: payload.billingCurrency,
        invoicePrefix: payload.invoicePrefix,
        bankTransferInstructions: payload.bankTransferInstructions,
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'phase2Settings/modules');
    }
  };

  const submitEventBooking = async (
    input: SubmitEventBookingInput
  ): Promise<{ referenceCode: string }> => {
    const referenceCode = generateBookingReferenceCode();
    const bookingId = `bkg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const safeSeats = Math.max(1, Math.min(50, Math.round(Number(input.seats) || 1)));
    const payload = {
      referenceCode,
      eventId: sanitizeId(input.eventId, 'evt'),
      eventTitle: clampString(input.eventTitle, 220),
      eventDateTime: clampString(input.eventDateTime, 120),
      attendeeName: clampString(input.attendeeName, 160),
      organisation: clampString(input.organisation, 180),
      email: clampString(input.email, 160),
      contactNumber: clampString(input.contactNumber, 60),
      seats: safeSeats,
      dietaryOrNotes: clampString(input.dietaryOrNotes, 800),
      status: 'pending',
      internalNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'bookings', bookingId), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `bookings/${bookingId}`);
    }
    return { referenceCode };
  };

  const updateBookingRecord = async (
    id: string,
    status: BookingStatus,
    internalNotes: string
  ) => {
    requireAdminUid();
    const safeId = sanitizeId(id, 'bkg');
    const cleanNotes = clampString(internalNotes, 1000);
    try {
      await updateDoc(doc(db, 'bookings', safeId), {
        status,
        internalNotes: cleanNotes,
        updatedAt: serverTimestamp(),
      });
      setBookings((prev) =>
        prev.map((rec) =>
          rec.id === id
            ? { ...rec, status, internalNotes: cleanNotes, updatedAtIso: new Date().toISOString() }
            : rec
        )
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `bookings/${safeId}`);
    }
  };

  const deleteBookingRecord = async (id: string) => {
    requireAdminUid();
    const safeId = sanitizeId(id, 'bkg');
    try {
      await deleteDoc(doc(db, 'bookings', safeId));
      setBookings((prev) => prev.filter((rec) => rec.id !== id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `bookings/${safeId}`);
    }
  };

  const submitCourseEnrolment = async (
    input: SubmitCourseEnrolmentInput
  ): Promise<{ referenceCode: string; totalAmountMyr: number }> => {
    const referenceCode = generateEnrolmentReferenceCode();
    const enrolmentId = `enr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const safeParticipants = Math.max(1, Math.min(100, Math.round(Number(input.participants) || 1)));
    const safeUnit =
      Number.isFinite(input.unitFeeMyr) && input.unitFeeMyr >= 0
        ? Math.min(input.unitFeeMyr, 100000)
        : 0;
    const totalAmountMyr = Math.min(
      500000,
      calculateEnrolmentTotalMyr(safeUnit, safeParticipants)
    );

    const payload = {
      referenceCode,
      programmeId: sanitizeId(input.programmeId, 'prog'),
      programmeTitle: clampString(input.programmeTitle, 220),
      participantName: clampString(input.participantName, 160),
      organisation: clampString(input.organisation, 180),
      email: clampString(input.email, 160),
      contactNumber: clampString(input.contactNumber, 60),
      participants: safeParticipants,
      unitFeeMyr: safeUnit,
      totalAmountMyr,
      paymentMethod: input.paymentMethod,
      billingNotes: clampString(input.billingNotes, 1000),
      status: 'pending_payment',
      paymentStatus: 'unpaid',
      internalNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'enrolments', enrolmentId), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `enrolments/${enrolmentId}`);
    }
    return { referenceCode, totalAmountMyr };
  };

  const updateEnrolmentRecord = async (
    id: string,
    status: EnrolmentStatus,
    paymentStatus: PaymentStatus,
    internalNotes: string
  ) => {
    requireAdminUid();
    const safeId = sanitizeId(id, 'enr');
    const cleanNotes = clampString(internalNotes, 1000);
    try {
      await updateDoc(doc(db, 'enrolments', safeId), {
        status,
        paymentStatus,
        internalNotes: cleanNotes,
        updatedAt: serverTimestamp(),
      });
      setEnrolments((prev) =>
        prev.map((rec) =>
          rec.id === id
            ? {
                ...rec,
                status,
                paymentStatus,
                internalNotes: cleanNotes,
                updatedAtIso: new Date().toISOString(),
              }
            : rec
        )
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `enrolments/${safeId}`);
    }
  };

  const deleteEnrolmentRecord = async (id: string) => {
    requireAdminUid();
    const safeId = sanitizeId(id, 'enr');
    try {
      await deleteDoc(doc(db, 'enrolments', safeId));
      setEnrolments((prev) => prev.filter((rec) => rec.id !== id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `enrolments/${safeId}`);
    }
  };

  const issueCertificate = async (input: IssueCertificateInput): Promise<CertificateRecord> => {
    const uid = requireAdminUid();
    const certId = generateCertificateCode();
    const issuedDate = new Date().toLocaleDateString('en-MY', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    const payload = {
      certificateId: certId,
      recipientName: clampString(input.recipientName, 160),
      organisation: clampString(input.organisation, 180),
      programmeTitle: clampString(input.programmeTitle, 220),
      categoryLabel: clampString(input.categoryLabel || 'Professional Development', 140),
      completionDate: clampString(input.completionDate, 60),
      issuedDate: clampString(issuedDate, 60),
      accreditationNote: clampString(
        input.accreditationNote || 'Certificate of Completion — Non-Accredited Executive Programme',
        240
      ),
      signatoryName: clampString(input.signatoryName || content.siteIdentity.contactPerson || 'InQ Secretariat', 120),
      signatoryRole: clampString(input.signatoryRole || content.siteIdentity.contactRole || 'Authorised Signatory', 120),
      status: 'valid' as const,
      issuedBy: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'certificates', certId), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `certificates/${certId}`);
    }

    const nowIso = new Date().toISOString();
    const record: CertificateRecord = {
      certificateId: certId,
      recipientName: payload.recipientName,
      organisation: payload.organisation,
      programmeTitle: payload.programmeTitle,
      categoryLabel: payload.categoryLabel,
      completionDate: payload.completionDate,
      issuedDate: payload.issuedDate,
      accreditationNote: payload.accreditationNote,
      signatoryName: payload.signatoryName,
      signatoryRole: payload.signatoryRole,
      status: 'valid',
      issuedBy: uid,
      createdAtIso: nowIso,
      updatedAtIso: nowIso,
    };
    setCertificates((prev) => [record, ...prev]);
    return record;
  };

  const updateCertificateStatus = async (
    certificateId: string,
    status: CertificateStatus,
    accreditationNote: string
  ) => {
    const uid = requireAdminUid();
    const normalized = normalizeCertificateCode(certificateId);
    if (!isValidCertificateCode(normalized)) {
      throw new Error('Invalid certificate ID format.');
    }
    const cleanNote = clampString(accreditationNote, 240);
    try {
      await updateDoc(doc(db, 'certificates', normalized), {
        status,
        accreditationNote: cleanNote,
        issuedBy: uid,
        updatedAt: serverTimestamp(),
      });
      setCertificates((prev) =>
        prev.map((c) =>
          c.certificateId === normalized
            ? { ...c, status, accreditationNote: cleanNote, updatedAtIso: new Date().toISOString() }
            : c
        )
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `certificates/${normalized}`);
    }
  };

  const deleteCertificateRecord = async (certificateId: string) => {
    requireAdminUid();
    const normalized = normalizeCertificateCode(certificateId);
    if (!isValidCertificateCode(normalized)) return;
    try {
      await deleteDoc(doc(db, 'certificates', normalized));
      setCertificates((prev) => prev.filter((c) => c.certificateId !== normalized));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `certificates/${normalized}`);
    }
  };

  const verifyCertificateByCode = async (rawCode: string): Promise<CertificateRecord | null> => {
    const normalized = normalizeCertificateCode(rawCode);
    if (!isValidCertificateCode(normalized)) {
      return null;
    }
    try {
      const snap = await getDoc(doc(db, 'certificates', normalized));
      if (!snap.exists()) return null;
      const d = snap.data();
      return {
        certificateId: snap.id,
        recipientName: String(d.recipientName ?? ''),
        organisation: String(d.organisation ?? ''),
        programmeTitle: String(d.programmeTitle ?? ''),
        categoryLabel: String(d.categoryLabel ?? ''),
        completionDate: String(d.completionDate ?? ''),
        issuedDate: String(d.issuedDate ?? ''),
        accreditationNote: String(d.accreditationNote ?? ''),
        signatoryName: String(d.signatoryName ?? ''),
        signatoryRole: String(d.signatoryRole ?? ''),
        status: (d.status as CertificateStatus) || 'valid',
        issuedBy: String(d.issuedBy ?? ''),
        createdAtIso: toIsoTimestamp(d.createdAt),
        updatedAtIso: toIsoTimestamp(d.updatedAt),
      };
    } catch {
      return null;
    }
  };

  const saveProgramme = async (item: ProgrammeItem) => {
    const uid = requireAdminUid();
    const { safeId, docData } = buildProgrammeDocPayload(item, uid);
    try {
      await setDoc(doc(db, 'programmes', safeId), docData);
      setContent((prev) => ({
        ...prev,
        programmes: upsert(prev.programmes, { ...item, id: safeId }),
        updatedAt: new Date().toISOString(),
      }));
      setCloudSynced(true);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `programmes/${safeId}`);
    }
  };

  const deleteProgramme = async (id: string) => {
    requireAdminUid();
    const safeId = sanitizeId(id, 'prog');
    try {
      await deleteDoc(doc(db, 'programmes', safeId));
      setContent((prev) => ({
        ...prev,
        programmes: prev.programmes.filter((p) => p.id !== id),
        updatedAt: new Date().toISOString(),
      }));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `programmes/${safeId}`);
    }
  };

  const saveEvent = async (item: EventItem) => {
    const uid = requireAdminUid();
    const { safeId, docData } = buildEventDocPayload(item, uid);
    try {
      await setDoc(doc(db, 'events', safeId), docData);
      setContent((prev) => ({
        ...prev,
        events: upsert(prev.events, { ...item, id: safeId }),
        updatedAt: new Date().toISOString(),
      }));
      setCloudSynced(true);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `events/${safeId}`);
    }
  };

  const deleteEvent = async (id: string) => {
    requireAdminUid();
    const safeId = sanitizeId(id, 'evt');
    try {
      await deleteDoc(doc(db, 'events', safeId));
      setContent((prev) => ({
        ...prev,
        events: prev.events.filter((e) => e.id !== id),
        updatedAt: new Date().toISOString(),
      }));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `events/${safeId}`);
    }
  };

  const saveKnowledgeItem = async (item: KnowledgeItem) => {
    const uid = requireAdminUid();
    const { safeId, docData } = buildKnowledgeDocPayload(item, uid);
    try {
      await setDoc(doc(db, 'knowledgeItems', safeId), docData);
      setContent((prev) => ({
        ...prev,
        knowledgeItems: upsert(prev.knowledgeItems, {
          ...item,
          id: safeId,
          youtubeUrl: docData.youtubeUrl || undefined,
          contentParagraphs: docData.contentParagraphs,
        }),
        updatedAt: new Date().toISOString(),
      }));
      setCloudSynced(true);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `knowledgeItems/${safeId}`);
    }
  };

  const deleteKnowledgeItem = async (id: string) => {
    requireAdminUid();
    const safeId = sanitizeId(id, 'kh');
    try {
      await deleteDoc(doc(db, 'knowledgeItems', safeId));
      setContent((prev) => ({
        ...prev,
        knowledgeItems: prev.knowledgeItems.filter((k) => k.id !== id),
        updatedAt: new Date().toISOString(),
      }));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `knowledgeItems/${safeId}`);
    }
  };

  const saveAudienceOption = async (item: AudienceRepresentationOption) => {
    const uid = requireAdminUid();
    const { safeId, docData } = buildAudienceDocPayload(item, uid);
    try {
      await setDoc(doc(db, 'audienceOptions', safeId), docData);
      setContent((prev) => ({
        ...prev,
        audienceOptions: upsert(prev.audienceOptions, { ...item, id: safeId }),
        updatedAt: new Date().toISOString(),
      }));
      setCloudSynced(true);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `audienceOptions/${safeId}`);
    }
  };

  const submitEnquiry = async (input: SubmitEnquiryInput): Promise<SubmitEnquiryResult> => {
    const referenceCode = generateEnquiryReferenceCode();
    const enquiryId = `enq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const payload = {
      referenceCode,
      nameAndDesignation: clampString(input.nameAndDesignation, 160),
      organisation: clampString(input.organisation, 180),
      audienceType: clampString(input.audienceType, 100),
      email: clampString(input.email, 160),
      contactNumber: clampString(input.contactNumber, 60),
      serviceInterest: clampString(input.serviceInterest, 80),
      expectedParticipants: clampString(input.expectedParticipants, 40),
      message: clampString(input.message, 2500),
      status: 'new',
      internalNotes: '',
      emailNotificationSent: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'enquiries', enquiryId), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `enquiries/${enquiryId}`);
    }

    let emailDispatched = false;
    try {
      const resp = await fetch('/api/enquiries/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          referenceCode,
          nameAndDesignation: payload.nameAndDesignation,
          organisation: payload.organisation,
          audienceType: payload.audienceType,
          email: payload.email,
          contactNumber: payload.contactNumber,
          serviceInterest: payload.serviceInterest,
          expectedParticipants: payload.expectedParticipants,
          message: payload.message,
          recipientEmail: content.siteIdentity.email,
          honeypot: input.honeypot ?? '',
        }),
      });
      if (resp.ok) {
        const json = (await resp.json()) as { emailDispatched?: boolean };
        emailDispatched = Boolean(json.emailDispatched);
      }
    } catch {
      emailDispatched = false;
    }

    return {
      referenceCode,
      savedToInbox: true,
      emailDispatched,
    };
  };

  const updateEnquiryRecord = async (
    id: string,
    status: EnquiryStatus,
    internalNotes: string
  ) => {
    requireAdminUid();
    const safeId = sanitizeId(id, 'enq');
    const cleanNotes = clampString(internalNotes, 1500);
    try {
      await updateDoc(doc(db, 'enquiries', safeId), {
        status,
        internalNotes: cleanNotes,
        updatedAt: serverTimestamp(),
      });
      setEnquiries((prev) =>
        prev.map((rec) =>
          rec.id === id
            ? { ...rec, status, internalNotes: cleanNotes, updatedAtIso: new Date().toISOString() }
            : rec
        )
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `enquiries/${safeId}`);
    }
  };

  const deleteEnquiryRecord = async (id: string) => {
    requireAdminUid();
    const safeId = sanitizeId(id, 'enq');
    try {
      await deleteDoc(doc(db, 'enquiries', safeId));
      setEnquiries((prev) => prev.filter((rec) => rec.id !== id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `enquiries/${safeId}`);
    }
  };

  const subscribeToNewsletter = async (
    input: SubscribeNewsletterInput
  ): Promise<{ ok: boolean }> => {
    if (input.honeypot && input.honeypot.trim().length > 0) {
      return { ok: true };
    }
    const cleanName = clampString(input.name, 140);
    const cleanEmail = clampString(input.email, 160);
    if (cleanName.length < 2 || !isValidNewsletterEmail(cleanEmail)) {
      throw new Error('Please enter your name and a valid email address.');
    }
    const cleanSector: NewsletterSector = NEWSLETTER_SECTORS.includes(input.sector)
      ? input.sector
      : 'Corporate & Islamic Finance';
    const cleanTopics = input.preferredTopics
      .map((t) => clampString(t, 80))
      .filter((t) => t.length > 0)
      .slice(0, 8);
    const safeIssueId = sanitizeId(input.sourceIssueId || 'issue-04-2026', 'issue').slice(0, 64);
    const subId = `sub-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    try {
      await setDoc(doc(db, 'newsletterSubscribers', subId), {
        name: cleanName,
        email: cleanEmail,
        organisation: clampString(input.organisation, 180),
        sector: cleanSector,
        preferredTopics: cleanTopics,
        sourceIssueId: safeIssueId,
        status: 'subscribed',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return { ok: true };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `newsletterSubscribers/${subId}`);
    }
  };

  const submitNewsletterFeedback = async (input: SubmitNewsletterFeedbackInput): Promise<void> => {
    const safeIssueId = sanitizeId(input.issueId || 'issue-04-2026', 'issue').slice(0, 64);
    const safePollId = sanitizeId(input.pollId || 'poll-general', 'poll').slice(0, 80);
    const safeOptionId = sanitizeId(input.selectedOptionId || 'opt-1', 'opt').slice(0, 80);
    const fbId = `fb-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const safeQuizScore = Math.max(0, Math.min(20, Math.round(input.quizScore || 0)));
    const safeQuizTotal = Math.max(0, Math.min(20, Math.round(input.quizTotal || 0)));

    try {
      await setDoc(doc(db, 'newsletterFeedback', fbId), {
        issueId: safeIssueId,
        pollId: safePollId,
        selectedOptionId: safeOptionId,
        sector: clampString(input.sector, 100),
        quizScore: safeQuizScore,
        quizTotal: safeQuizTotal,
        feedbackNote: clampString(input.feedbackNote, 600),
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `newsletterFeedback/${fbId}`);
    }
  };

  const updateNewsletterSubscriberStatus = async (
    id: string,
    status: 'subscribed' | 'unsubscribed'
  ) => {
    requireAdminUid();
    const safeId = sanitizeId(id, 'sub');
    try {
      await updateDoc(doc(db, 'newsletterSubscribers', safeId), {
        status,
        updatedAt: serverTimestamp(),
      });
      setNewsletterSubscribers((prev) =>
        prev.map((rec) =>
          rec.id === id ? { ...rec, status, updatedAt: new Date().toISOString() } : rec
        )
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `newsletterSubscribers/${safeId}`);
    }
  };

  const deleteNewsletterSubscriber = async (id: string) => {
    requireAdminUid();
    const safeId = sanitizeId(id, 'sub');
    try {
      await deleteDoc(doc(db, 'newsletterSubscribers', safeId));
      setNewsletterSubscribers((prev) => prev.filter((rec) => rec.id !== id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `newsletterSubscribers/${safeId}`);
    }
  };

  const deleteNewsletterFeedback = async (id: string) => {
    requireAdminUid();
    const safeId = sanitizeId(id, 'fb');
    try {
      await deleteDoc(doc(db, 'newsletterFeedback', safeId));
      setNewsletterFeedback((prev) => prev.filter((rec) => rec.id !== id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `newsletterFeedback/${safeId}`);
    }
  };

  const publishDatasetToCloud = async (dataset: StoredCmsContent) => {
    const uid = requireAdminUid();
    const batch = writeBatch(db);

    batch.set(
      doc(db, 'siteConfig', 'identity'),
      buildIdentityDocPayload(dataset.siteIdentity, uid)
    );

    for (const prog of dataset.programmes.slice(0, 40)) {
      const { safeId, docData } = buildProgrammeDocPayload(prog, uid);
      batch.set(doc(db, 'programmes', safeId), docData);
    }
    for (const evt of dataset.events.slice(0, 30)) {
      const { safeId, docData } = buildEventDocPayload(evt, uid);
      batch.set(doc(db, 'events', safeId), docData);
    }
    for (const item of dataset.knowledgeItems.slice(0, 40)) {
      const { safeId, docData } = buildKnowledgeDocPayload(item, uid);
      batch.set(doc(db, 'knowledgeItems', safeId), docData);
    }
    for (const aud of dataset.audienceOptions.slice(0, 15)) {
      const { safeId, docData } = buildAudienceDocPayload(aud, uid);
      batch.set(doc(db, 'audienceOptions', safeId), docData);
    }

    try {
      await batch.commit();
      setContent({
        ...dataset,
        updatedAt: new Date().toISOString(),
      });
      setCloudSynced(true);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'batch-sync');
    }
  };

  const publishDefaultsToCloud = async () => {
    await publishDatasetToCloud(content);
  };

  const exportJsonBackup = () => JSON.stringify(content, null, 2);

  const importJsonBackup = async (rawJson: string): Promise<{ ok: boolean; error?: string }> => {
    try {
      requireAdminUid();
      const parsed = JSON.parse(rawJson) as Partial<StoredCmsContent>;
      if (
        !Array.isArray(parsed.programmes) ||
        !Array.isArray(parsed.events) ||
        !Array.isArray(parsed.knowledgeItems)
      ) {
        return {
          ok: false,
          error: 'Backup file must contain programmes, events, and knowledgeItems arrays.',
        };
      }
      const nextDataset: StoredCmsContent = {
        siteIdentity: parsed.siteIdentity
          ? { ...DEFAULT_SITE_IDENTITY, ...parsed.siteIdentity }
          : content.siteIdentity,
        programmes: parsed.programmes,
        events: parsed.events,
        knowledgeItems: parsed.knowledgeItems,
        audienceOptions:
          Array.isArray(parsed.audienceOptions) && parsed.audienceOptions.length > 0
            ? parsed.audienceOptions
            : DEFAULT_AUDIENCE_REPRESENTATIONS,
        updatedAt: new Date().toISOString(),
      };
      await publishDatasetToCloud(nextDataset);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Invalid JSON backup or missing admin permissions.' };
    }
  };

  const resetToDefaults = async () => {
    const defaultDataset: StoredCmsContent = {
      siteIdentity: DEFAULT_SITE_IDENTITY,
      programmes: DEFAULT_PROGRAMMES,
      events: DEFAULT_EVENTS,
      knowledgeItems: DEFAULT_KNOWLEDGE_ITEMS,
      audienceOptions: DEFAULT_AUDIENCE_REPRESENTATIONS,
      updatedAt: new Date().toISOString(),
    };
    await publishDatasetToCloud(defaultDataset);
  };

  return (
    <ContentStoreContext.Provider
      value={{
        ...content,
        cloudSynced,
        cloudLoading,
        isStudioOpen,
        openStudio,
        closeStudio,
        studioTab,
        setStudioTab,
        selectedAudienceId,
        selectedAudience,
        setSelectedAudienceId,
        enquiries,
        enquiriesLoading,
        refreshEnquiries,
        submitEnquiry,
        updateEnquiryRecord,
        deleteEnquiryRecord,
        handoverConfig,
        handoverLoading,
        saveHandoverConfig,
        phase2Settings,
        savePhase2Settings,
        bookings,
        enrolments,
        certificates,
        phase2Loading,
        refreshPhase2Records,
        submitEventBooking,
        updateBookingRecord,
        deleteBookingRecord,
        submitCourseEnrolment,
        updateEnrolmentRecord,
        deleteEnrolmentRecord,
        issueCertificate,
        updateCertificateStatus,
        deleteCertificateRecord,
        verifyCertificateByCode,
        saveSiteIdentity,
        saveProgramme,
        deleteProgramme,
        saveEvent,
        deleteEvent,
        saveKnowledgeItem,
        deleteKnowledgeItem,
        saveAudienceOption,
        newsletterSubscribers,
        newsletterFeedback,
        newsletterLoading,
        refreshNewsletterRecords,
        subscribeToNewsletter,
        submitNewsletterFeedback,
        updateNewsletterSubscriberStatus,
        deleteNewsletterSubscriber,
        deleteNewsletterFeedback,
        publishDefaultsToCloud,
        importJsonBackup,
        exportJsonBackup,
        resetToDefaults,
      }}
    >
      {children}
    </ContentStoreContext.Provider>
  );
}

export function useContentStore(): ContentStoreContextValue {
  const ctx = useContext(ContentStoreContext);
  if (!ctx) {
    throw new Error('useContentStore must be used inside ContentStoreProvider');
  }
  return ctx;
}
