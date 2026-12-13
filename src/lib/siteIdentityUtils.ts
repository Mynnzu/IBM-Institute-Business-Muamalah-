import type { ParsedRoute } from './filters';
import {
  extractYouTubePlaylistId,
  isSafeHttpUrl,
  type SiteIdentityConfig,
} from './mediaLinks';

export type ReadinessStatus = 'confirmed' | 'placeholder' | 'optional';

export interface Section12ChecklistItem {
  id:
    | 'organisationName'
    | 'tagline'
    | 'leadership'
    | 'location'
    | 'contactDetails'
    | 'platforms';
  label: string;
  sectionAnchor: string;
  status: ReadinessStatus;
  detail: string;
}

export interface PlatformReadinessItem {
  key: 'linkedin' | 'youtube' | 'youtubePlaylist' | 'moodle' | 'googleClassroom' | 'whatsapp';
  label: string;
  status: ReadinessStatus;
  detail: string;
}

export interface Section12ReadinessReport {
  items: Section12ChecklistItem[];
  platforms: PlatformReadinessItem[];
  confirmedCount: number;
  totalCount: number;
  allConfirmed: boolean;
}

const DEFAULT_PLACEHOLDER_PATTERNS = {
  workingName: /knowledge\s*&\s*professional\s*development/i,
  email: /inq-kpd\.org\.my|example\.(com|org)/i,
  phone: /0000$/,
  whatsapp: /60120000000/,
  linkedin: /linkedin\.com\/company\/inq-knowledge-professional-development/i,
  youtube: /youtube\.com\/@inq-knowledge-development/i,
  moodle: /moodle\.inq-kpd\.org\.my/i,
  classroomGeneric: /^https?:\/\/classroom\.google\.com\/?$/i,
};

export function isPlaceholderContactEmail(email: string): boolean {
  const trimmed = email.trim();
  return !trimmed || DEFAULT_PLACEHOLDER_PATTERNS.email.test(trimmed);
}

export function isPlaceholderPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length < 7 || DEFAULT_PLACEHOLDER_PATTERNS.phone.test(digits);
}

export function isPlaceholderPlatformUrl(
  platform: 'linkedin' | 'youtube' | 'moodle' | 'googleClassroom' | 'whatsapp',
  url: string
): boolean {
  const trimmed = url.trim();
  if (!trimmed || !isSafeHttpUrl(trimmed)) return true;
  switch (platform) {
    case 'linkedin':
      return DEFAULT_PLACEHOLDER_PATTERNS.linkedin.test(trimmed);
    case 'youtube':
      return DEFAULT_PLACEHOLDER_PATTERNS.youtube.test(trimmed);
    case 'moodle':
      return DEFAULT_PLACEHOLDER_PATTERNS.moodle.test(trimmed);
    case 'googleClassroom':
      return DEFAULT_PLACEHOLDER_PATTERNS.classroomGeneric.test(trimmed);
    case 'whatsapp':
      return DEFAULT_PLACEHOLDER_PATTERNS.whatsapp.test(trimmed);
    default:
      return false;
  }
}

export function buildWhatsAppUrlFromNumber(
  rawPhone: string,
  organisationName = 'InQ'
): string | null {
  const digits = rawPhone.replace(/\D/g, '');
  if (digits.length < 8 || digits.length > 15) {
    return null;
  }
  const normalizedDigits = digits.startsWith('0') ? `60${digits.slice(1)}` : digits;
  const cleanOrg = organisationName.trim() || 'InQ';
  const text = `Hello ${cleanOrg}, I would like to discuss a programme, research study, or advisory collaboration.`;
  return `https://wa.me/${normalizedDigits}?text=${encodeURIComponent(text)}`;
}

export function evaluateSection12Readiness(
  identity: SiteIdentityConfig
): Section12ReadinessReport {
  const hasWorkingNotice = identity.workingIdentityNotice.trim().length > 0;
  const isDefaultWorkingName = DEFAULT_PLACEHOLDER_PATTERNS.workingName.test(identity.fullName);
  const nameConfirmed = Boolean(identity.fullName.trim()) && !hasWorkingNotice && !isDefaultWorkingName;

  const taglineConfirmed = identity.tagline.trim().length >= 8;

  const leadershipConfirmed = identity.showIndividualLeader
    ? Boolean(identity.contactPerson.trim() && identity.contactRole.trim())
    : true;

  const locationConfirmed = true; // Location is confirmed whether filled or explicitly omitted ("if applicable")

  const emailPlaceholder = isPlaceholderContactEmail(identity.email);
  const phonePlaceholder = isPlaceholderPhone(identity.phone);
  const whatsappPlaceholder = isPlaceholderPlatformUrl('whatsapp', identity.whatsappUrl);
  const contactConfirmed = !emailPlaceholder && (!phonePlaceholder || !whatsappPlaceholder);

  const platforms: PlatformReadinessItem[] = [
    {
      key: 'linkedin',
      label: 'LinkedIn',
      status: isPlaceholderPlatformUrl('linkedin', identity.linkedinUrl)
        ? 'placeholder'
        : 'confirmed',
      detail: isPlaceholderPlatformUrl('linkedin', identity.linkedinUrl)
        ? 'Placeholder company URL'
        : 'Live profile linked',
    },
    {
      key: 'youtube',
      label: 'YouTube Channel',
      status: isPlaceholderPlatformUrl('youtube', identity.youtubeUrl)
        ? 'placeholder'
        : 'confirmed',
      detail: isPlaceholderPlatformUrl('youtube', identity.youtubeUrl)
        ? 'Placeholder channel URL'
        : 'Live channel linked',
    },
    {
      key: 'youtubePlaylist',
      label: 'YouTube Playlist',
      status: extractYouTubePlaylistId(identity.youtubePlaylistId) ? 'confirmed' : 'optional',
      detail: extractYouTubePlaylistId(identity.youtubePlaylistId)
        ? `Playlist ${extractYouTubePlaylistId(identity.youtubePlaylistId)} ready`
        : 'Optional embedded playlist ID',
    },
    {
      key: 'moodle',
      label: 'Moodle Portal',
      status: isPlaceholderPlatformUrl('moodle', identity.moodleUrl)
        ? 'placeholder'
        : 'confirmed',
      detail: isPlaceholderPlatformUrl('moodle', identity.moodleUrl)
        ? 'Placeholder Moodle URL'
        : 'Live learner portal linked',
    },
    {
      key: 'googleClassroom',
      label: 'Google Classroom',
      status: isPlaceholderPlatformUrl('googleClassroom', identity.googleClassroomUrl)
        ? 'placeholder'
        : 'confirmed',
      detail: isPlaceholderPlatformUrl('googleClassroom', identity.googleClassroomUrl)
        ? 'Generic classroom home link'
        : 'Live cohort link set',
    },
    {
      key: 'whatsapp',
      label: 'WhatsApp Desk',
      status: whatsappPlaceholder ? 'placeholder' : 'confirmed',
      detail: whatsappPlaceholder ? 'Placeholder 60120000000 number' : 'Live WhatsApp desk linked',
    },
  ];

  const requiredPlatformsConfirmed = platforms
    .filter((p) => p.key !== 'youtubePlaylist')
    .every((p) => p.status === 'confirmed');

  const items: Section12ChecklistItem[] = [
    {
      id: 'organisationName',
      label: 'Organisation Name',
      sectionAnchor: 'sec12-name',
      status: nameConfirmed ? 'confirmed' : 'placeholder',
      detail: nameConfirmed
        ? `Confirmed: ${identity.fullName}`
        : 'Working identity still active — update when final name is registered',
    },
    {
      id: 'tagline',
      label: 'Preferred Tagline',
      sectionAnchor: 'sec12-tagline',
      status: taglineConfirmed ? 'confirmed' : 'placeholder',
      detail: taglineConfirmed ? identity.tagline : 'Select or enter a tagline',
    },
    {
      id: 'leadership',
      label: 'Leadership Title / Visibility',
      sectionAnchor: 'sec12-leadership',
      status: leadershipConfirmed ? 'confirmed' : 'placeholder',
      detail: identity.showIndividualLeader
        ? `${identity.contactPerson || 'Unnamed'} · ${identity.contactRole || 'No title'}`
        : 'Set to institutional secretariat (no individual name initially)',
    },
    {
      id: 'location',
      label: 'Organisation Location',
      sectionAnchor: 'sec12-contact',
      status: locationConfirmed ? 'confirmed' : 'optional',
      detail: identity.location.trim()
        ? identity.location.trim()
        : 'Omitted (location hidden across site)',
    },
    {
      id: 'contactDetails',
      label: 'Official Contact Desk',
      sectionAnchor: 'sec12-contact',
      status: contactConfirmed ? 'confirmed' : 'placeholder',
      detail: contactConfirmed
        ? `${identity.email}${identity.phone ? ` · ${identity.phone}` : ''}`
        : 'Replace placeholder email, telephone, or WhatsApp number',
    },
    {
      id: 'platforms',
      label: 'Connected Platforms',
      sectionAnchor: 'sec12-platforms',
      status: requiredPlatformsConfirmed ? 'confirmed' : 'placeholder',
      detail: requiredPlatformsConfirmed
        ? 'LinkedIn, YouTube, Moodle, Classroom & WhatsApp confirmed'
        : `${
            platforms.filter((p) => p.key !== 'youtubePlaylist' && p.status === 'confirmed').length
          }/5 live platform URLs confirmed`,
    },
  ];

  const confirmedCount = items.filter((item) => item.status === 'confirmed').length;
  return {
    items,
    platforms,
    confirmedCount,
    totalCount: items.length,
    allConfirmed: confirmedCount === items.length,
  };
}

export function buildDynamicPageTitle(
  page: ParsedRoute['page'],
  identity: SiteIdentityConfig
): string {
  const org = identity.fullName.trim() || 'InQ — Knowledge & Professional Development';
  const tag = identity.tagline.trim() || 'Building Knowledge. Strengthening Capabilities.';

  switch (page) {
    case 'home':
      return `${org} | ${tag}`;
    case 'about':
      return `About Us | ${org}`;
    case 'training':
      return `Training & Education | ${org}`;
    case 'research-consultancy':
      return `Research & Consultancy | ${org}`;
    case 'knowledge-hub':
      return `Knowledge Hub & Contact | ${org}`;
    default:
      return `${org} | ${tag}`;
  }
}

export function formatFooterAttribution(identity: SiteIdentityConfig): string {
  const parts: string[] = [];
  if (identity.showIndividualLeader && identity.contactPerson.trim()) {
    parts.push(identity.contactPerson.trim());
  }
  if (identity.location.trim()) {
    parts.push(identity.location.trim());
  }
  return parts.join(' · ');
}

export function formatFooterLegalLine(identity: SiteIdentityConfig): string {
  const parts: string[] = [identity.parentMark.trim() || 'InQ'];
  if (identity.location.trim()) {
    parts.push(identity.location.trim());
  }
  parts.push('Independent from InQ Wealth Advisory.');
  return parts.join(' · ');
}
