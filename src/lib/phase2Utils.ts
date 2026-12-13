// Pure domain logic and types for RFP Sections 5.2, 5.6, 6, 8, 9, 10 (Commercial Handover & Email)
// and Section 13 (Phase 2 Expansion: Event Seat Booking, Paid Course Checkout, Verifiable Certificates).

export type SslStatus = 'active' | 'pending_dns' | 'not_configured';
export type MoodleHostingMode = 'external' | 'same_server';
export type PlatformHandoverStatus = 'pending' | 'configured' | 'handed_over';

export interface HandoverConfig {
  domainName: string;
  domainRegistrar: string;
  domainRenewalDate: string;
  hostingProvider: string;
  sslStatus: SslStatus;
  annualRenewalFeeMyr: number;
  backupSchedule: string;
  securityArrangements: string;
  moodleHostingMode: MoodleHostingMode;
  moodleAdminOwner: string;
  moodleCostNote: string;
  moodleHandoverStatus: PlatformHandoverStatus;
  classroomAdminOwner: string;
  classroomCostNote: string;
  classroomHandoverStatus: PlatformHandoverStatus;
  youtubeAdminOwner: string;
  youtubeCostNote: string;
  youtubeHandoverStatus: PlatformHandoverStatus;
  linkedinAdminOwner: string;
  linkedinCostNote: string;
  linkedinHandoverStatus: PlatformHandoverStatus;
  confirmDomainOwnership: boolean;
  confirmContentOwnership: boolean;
  confirmAdminAccessHandover: boolean;
  confirmRenewalFeesDisclosed: boolean;
  confirmSelfEditableProgrammes: boolean;
  confirmNoCompulsoryMaintenance: boolean;
  confirmBackupAndSecurity: boolean;
  quotationReference: string;
  supplierName: string;
  handoverNotes: string;
}

export interface Phase2Settings {
  enableEventBooking: boolean;
  enablePaidEnrolment: boolean;
  enableCertificateVerification: boolean;
  billingCurrency: string;
  invoicePrefix: string;
  bankTransferInstructions: string;
}

export type BookingStatus = 'pending' | 'confirmed' | 'waitlisted' | 'cancelled';

export interface EventBookingRecord {
  id: string;
  referenceCode: string;
  eventId: string;
  eventTitle: string;
  eventDateTime: string;
  attendeeName: string;
  organisation: string;
  email: string;
  contactNumber: string;
  seats: number;
  dietaryOrNotes: string;
  status: BookingStatus;
  internalNotes: string;
  createdAtIso: string;
  updatedAtIso: string;
}

export type EnrolmentPaymentMethod = 'corporate_invoice' | 'hrd_corp' | 'fpx_card_request';
export type EnrolmentStatus = 'pending_payment' | 'confirmed' | 'completed' | 'cancelled';
export type PaymentStatus = 'unpaid' | 'invoiced' | 'paid' | 'refunded';

export interface CourseEnrolmentRecord {
  id: string;
  referenceCode: string;
  programmeId: string;
  programmeTitle: string;
  participantName: string;
  organisation: string;
  email: string;
  contactNumber: string;
  participants: number;
  unitFeeMyr: number;
  totalAmountMyr: number;
  paymentMethod: EnrolmentPaymentMethod;
  billingNotes: string;
  status: EnrolmentStatus;
  paymentStatus: PaymentStatus;
  internalNotes: string;
  createdAtIso: string;
  updatedAtIso: string;
}

export type CertificateStatus = 'valid' | 'revoked';

export interface CertificateRecord {
  certificateId: string;
  recipientName: string;
  organisation: string;
  programmeTitle: string;
  categoryLabel: string;
  completionDate: string;
  issuedDate: string;
  accreditationNote: string;
  signatoryName: string;
  signatoryRole: string;
  status: CertificateStatus;
  issuedBy: string;
  createdAtIso: string;
  updatedAtIso: string;
}

export const DEFAULT_HANDOVER_CONFIG: HandoverConfig = {
  domainName: 'inq-kpd.org.my',
  domainRegistrar: 'MYNIC / Accredited Registrar (Confirm on purchase)',
  domainRenewalDate: 'December 2027',
  hostingProvider: 'Cloud Managed Hosting + Firebase Firestore',
  sslStatus: 'active',
  annualRenewalFeeMyr: 300,
  backupSchedule: 'Automated weekly database JSON export + daily cloud snapshots',
  securityArrangements:
    'HTTPS/SSL enforced, verified Google admin authentication, role-based Firestore rules, and enquiry spam rate-limiting.',
  moodleHostingMode: 'external',
  moodleAdminOwner: 'InQ Training Coordinator',
  moodleCostNote: 'External MoodleCloud / dedicated LMS subscription billed directly to InQ.',
  moodleHandoverStatus: 'configured',
  classroomAdminOwner: 'InQ Facilitators & Secretariat',
  classroomCostNote: 'Included under Google Workspace / Google for Education account.',
  classroomHandoverStatus: 'configured',
  youtubeAdminOwner: 'InQ Communications / Secretariat',
  youtubeCostNote: 'No platform licensing fee (standard YouTube channel).',
  youtubeHandoverStatus: 'configured',
  linkedinAdminOwner: 'Dr. Sharifah Khadijah / InQ Secretariat',
  linkedinCostNote: 'No platform licensing fee (standard LinkedIn organisation page).',
  linkedinHandoverStatus: 'configured',
  confirmDomainOwnership: true,
  confirmContentOwnership: true,
  confirmAdminAccessHandover: true,
  confirmRenewalFeesDisclosed: true,
  confirmSelfEditableProgrammes: true,
  confirmNoCompulsoryMaintenance: true,
  confirmBackupAndSecurity: true,
  quotationReference: 'INQ-RFP-2026-01',
  supplierName: 'Appointed Web Development Partner',
  handoverNotes:
    'All credentials, DNS records, Firebase administrator access, and external platform admin roles handed over in writing upon sign-off.',
};

export const DEFAULT_PHASE2_SETTINGS: Phase2Settings = {
  enableEventBooking: true,
  enablePaidEnrolment: true,
  enableCertificateVerification: true,
  billingCurrency: 'MYR',
  invoicePrefix: 'INQ-INV',
  bankTransferInstructions:
    'Official tax/pro-forma invoice with Maybank Islamic / Bank Islam transfer details and HRD Corp grant documentation will be issued by the InQ Secretariat within 1 business day.',
};

// RFP Section 8 Indicative RM2,500 Budget Schedule
export interface BudgetLineItem {
  id: string;
  item: string;
  amountMyr: number;
  notes: string;
}

export const RFP_INDICATIVE_BUDGET: BudgetLineItem[] = [
  {
    id: 'design-setup',
    item: 'Design and website setup',
    amountMyr: 1050,
    notes: 'Institutional design system, typography, navigation, and CMS setup',
  },
  {
    id: 'five-pages',
    item: 'Five-page development and content',
    amountMyr: 500,
    notes: 'Home, About Us, Training & Education, Research & Consultancy, Knowledge Hub & Contact',
  },
  {
    id: 'integrations',
    item: 'LinkedIn, YouTube, Moodle, Classroom & enquiry integration',
    amountMyr: 150,
    notes: 'Connected learning portals, embedded video gallery, and enquiry inbox/alerts',
  },
  {
    id: 'mobile-seo',
    item: 'Mobile optimisation and SEO',
    amountMyr: 200,
    notes: 'Responsive tablet/mobile layout, metadata, and clean accessibility',
  },
  {
    id: 'domain-hosting',
    item: 'Domain and hosting, first year',
    amountMyr: 300,
    notes: 'Annual renewal fees disclosed transparently prior to sign-off',
  },
  {
    id: 'testing-handover',
    item: 'Testing and handover',
    amountMyr: 150,
    notes: 'Cross-device testing, owner training, and written credentials handover',
  },
  {
    id: 'contingency',
    item: 'Contingency',
    amountMyr: 150,
    notes: 'Reserved buffer within the RM2,500 ceiling',
  },
];

// RFP Section 9 Implementation Timeline
export const RFP_IMPLEMENTATION_TIMELINE = [
  { stage: 'Confirm organisation name and branding', duration: '2–3 days' },
  { stage: 'Finalise website content', duration: '2–3 days' },
  { stage: 'Design and development', duration: '5–7 days' },
  { stage: 'Review and revisions (two rounds)', duration: '2–3 days' },
  { stage: 'Testing, training and launch', duration: '1–2 days' },
];

export const CERTIFICATE_CODE_REGEX = /^INQ-CERT-[0-9]{4}-[A-Z0-9]{4,8}$/;

export function normalizeCertificateCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, '');
}

export function isValidCertificateCode(raw: string): boolean {
  return CERTIFICATE_CODE_REGEX.test(normalizeCertificateCode(raw));
}

export function generateBookingReferenceCode(now: Date = new Date()): string {
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, 'X');
  return `BKG-${yyyy}${mm}${dd}-${suffix}`;
}

export function generateEnrolmentReferenceCode(now: Date = new Date()): string {
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, 'X');
  return `ENR-${yyyy}${mm}${dd}-${suffix}`;
}

export function generateCertificateCode(now: Date = new Date()): string {
  const yyyy = now.getFullYear();
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `INQ-CERT-${yyyy}-${suffix}`;
}

export function calculateEnrolmentTotalMyr(unitFeeMyr: number, participants: number): number {
  const safeUnit = Number.isFinite(unitFeeMyr) && unitFeeMyr > 0 ? unitFeeMyr : 0;
  const safeCount =
    Number.isInteger(participants) && participants >= 1 ? Math.min(participants, 100) : 1;
  return Math.round(safeUnit * safeCount * 100) / 100;
}

export function formatMyr(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return 'Complimentary / TBD';
  return `RM ${amount.toLocaleString('en-MY', {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function calculateHandoverBudgetTotal(items: BudgetLineItem[] = RFP_INDICATIVE_BUDGET): number {
  return items.reduce((sum, item) => sum + (Number.isFinite(item.amountMyr) ? item.amountMyr : 0), 0);
}

export interface CommercialHandoverReadiness {
  confirmedOwnershipCount: number;
  totalOwnershipItems: number;
  platformsReadyCount: number;
  totalPlatforms: number;
  domainAndSslReady: boolean;
  allReady: boolean;
}

export function evaluateCommercialHandoverReadiness(
  config: HandoverConfig
): CommercialHandoverReadiness {
  const ownershipChecks = [
    config.confirmDomainOwnership,
    config.confirmContentOwnership,
    config.confirmAdminAccessHandover,
    config.confirmRenewalFeesDisclosed,
    config.confirmSelfEditableProgrammes,
    config.confirmNoCompulsoryMaintenance,
    config.confirmBackupAndSecurity,
  ];
  const confirmedOwnershipCount = ownershipChecks.filter(Boolean).length;

  const platformStatuses: PlatformHandoverStatus[] = [
    config.moodleHandoverStatus,
    config.classroomHandoverStatus,
    config.youtubeHandoverStatus,
    config.linkedinHandoverStatus,
  ];
  const platformsReadyCount = platformStatuses.filter((s) => s === 'handed_over').length;

  const domainAndSslReady =
    config.domainName.trim().length > 3 &&
    config.hostingProvider.trim().length > 2 &&
    config.sslStatus === 'active';

  return {
    confirmedOwnershipCount,
    totalOwnershipItems: ownershipChecks.length,
    platformsReadyCount,
    totalPlatforms: platformStatuses.length,
    domainAndSslReady,
    allReady:
      confirmedOwnershipCount === ownershipChecks.length &&
      platformsReadyCount === platformStatuses.length &&
      domainAndSslReady,
  };
}

function escapeCsvCell(value: string | number): string {
  const raw = String(value ?? '');
  const trimmedStart = raw.trimStart();
  const safe =
    trimmedStart.startsWith('=') ||
    trimmedStart.startsWith('+') ||
    trimmedStart.startsWith('-') ||
    trimmedStart.startsWith('@')
      ? `'${raw}`
      : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function formatBookingsAsCsv(records: EventBookingRecord[]): string {
  const headers = [
    'Reference',
    'Event',
    'Date & Time',
    'Attendee',
    'Organisation',
    'Email',
    'Contact',
    'Seats',
    'Status',
    'Notes',
    'Created At',
  ];
  const rows = records.map((r) =>
    [
      r.referenceCode,
      r.eventTitle,
      r.eventDateTime,
      r.attendeeName,
      r.organisation,
      r.email,
      r.contactNumber,
      r.seats,
      r.status,
      r.dietaryOrNotes,
      r.createdAtIso,
    ]
      .map(escapeCsvCell)
      .join(',')
  );
  return [headers.map(escapeCsvCell).join(','), ...rows].join('\n');
}

export function formatEnrolmentsAsCsv(records: CourseEnrolmentRecord[]): string {
  const headers = [
    'Reference',
    'Programme',
    'Participant / Coordinator',
    'Organisation',
    'Email',
    'Contact',
    'Participants',
    'Unit Fee (MYR)',
    'Total (MYR)',
    'Payment Method',
    'Payment Status',
    'Enrolment Status',
    'Created At',
  ];
  const rows = records.map((r) =>
    [
      r.referenceCode,
      r.programmeTitle,
      r.participantName,
      r.organisation,
      r.email,
      r.contactNumber,
      r.participants,
      r.unitFeeMyr,
      r.totalAmountMyr,
      r.paymentMethod,
      r.paymentStatus,
      r.status,
      r.createdAtIso,
    ]
      .map(escapeCsvCell)
      .join(',')
  );
  return [headers.map(escapeCsvCell).join(','), ...rows].join('\n');
}

export const PAYMENT_METHOD_LABELS: Record<EnrolmentPaymentMethod, string> = {
  corporate_invoice: 'Corporate / Institutional Invoice (Bank Transfer)',
  hrd_corp: 'HRD Corp Claimable Grant (SBL-Khas)',
  fpx_card_request: 'Online FPX / Card Payment Link Request',
};
