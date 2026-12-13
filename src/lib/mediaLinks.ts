export const RFP_TAGLINE_OPTIONS = [
  'Building Knowledge. Strengthening Capabilities.',
  'Empowering People Through Knowledge.',
  'Excellence Through Education and Professional Development.',
] as const;

export const RFP_LEADERSHIP_TITLE_OPTIONS = [
  'InQ Partner / Fellow',
  'Founder / Principal',
  'Founder / Director',
  'Managing Director',
] as const;

export interface SiteIdentityConfig {
  parentMark: string;
  workingName: string;
  fullName: string;
  tagline: string;
  descriptor: string;
  workingIdentityNotice: string;
  separationStatement: string;
  showIndividualLeader: boolean;
  contactPerson: string;
  contactRole: string;
  location: string;
  googleMapsUrl: string;
  email: string;
  phone: string;
  whatsappNumber: string;
  whatsappUrl: string;
  linkedinUrl: string;
  youtubeUrl: string;
  youtubePlaylistId: string;
  moodleUrl: string;
  googleClassroomUrl: string;
}

export type EnquiryStatus = 'new' | 'in_review' | 'responded' | 'archived';

export interface StoredEnquiryRecord {
  id: string;
  referenceCode: string;
  nameAndDesignation: string;
  organisation: string;
  audienceType: string;
  email: string;
  contactNumber: string;
  serviceInterest: string;
  expectedParticipants: string;
  message: string;
  status: EnquiryStatus;
  internalNotes: string;
  emailNotificationSent: boolean;
  createdAtIso: string;
  updatedAtIso: string;
}

const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;
const YOUTUBE_VIDEO_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;
const YOUTUBE_PLAYLIST_ID_REGEX = /^[a-zA-Z0-9_-]{12,64}$/;
const OPTIONAL_HTTP_URL_REGEX = /^(https?:\/\/.*)?$/;

export function isValidDocumentId(id: string): boolean {
  return SAFE_ID_REGEX.test(id);
}

export function isSafeHttpUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (!OPTIONAL_HTTP_URL_REGEX.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeOptionalUrl(rawUrl: string | undefined, maxLength = 500): string {
  const trimmed = (rawUrl ?? '').trim().slice(0, maxLength);
  if (!trimmed) return '';
  return isSafeHttpUrl(trimmed) ? trimmed : '';
}

export function extractYouTubeVideoId(rawUrl: string | undefined): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (YOUTUBE_VIDEO_ID_REGEX.test(trimmed)) {
    return trimmed;
  }
  if (!isSafeHttpUrl(trimmed)) return null;

  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./, '').toLowerCase();

    if (host === 'youtu.be') {
      const candidate = url.pathname.split('/').filter(Boolean)[0] ?? '';
      return YOUTUBE_VIDEO_ID_REGEX.test(candidate) ? candidate : null;
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const vParam = url.searchParams.get('v');
      if (vParam && YOUTUBE_VIDEO_ID_REGEX.test(vParam)) {
        return vParam;
      }
      const segments = url.pathname.split('/').filter(Boolean);
      if (
        segments.length >= 2 &&
        (segments[0] === 'embed' || segments[0] === 'shorts' || segments[0] === 'live')
      ) {
        const candidate = segments[1];
        return YOUTUBE_VIDEO_ID_REGEX.test(candidate) ? candidate : null;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function extractYouTubePlaylistId(rawUrlOrId: string | undefined): string | null {
  if (!rawUrlOrId) return null;
  const trimmed = rawUrlOrId.trim();
  if (!trimmed) return null;

  if (YOUTUBE_PLAYLIST_ID_REGEX.test(trimmed) && !trimmed.includes('://')) {
    return trimmed;
  }

  if (!isSafeHttpUrl(trimmed)) return null;
  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./, '').toLowerCase();
    if (host !== 'youtube.com' && host !== 'm.youtube.com' && host !== 'youtube-nocookie.com' && host !== 'youtu.be') {
      return null;
    }
    const listParam = url.searchParams.get('list');
    if (listParam && YOUTUBE_PLAYLIST_ID_REGEX.test(listParam)) {
      return listParam;
    }
  } catch {
    return null;
  }
  return null;
}

export function buildYouTubeEmbedUrl(videoUrlOrId: string | undefined): string | null {
  const videoId = extractYouTubeVideoId(videoUrlOrId);
  if (!videoId) return null;
  return `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`;
}

export function buildYouTubePlaylistEmbedUrl(playlistUrlOrId: string | undefined): string | null {
  const playlistId = extractYouTubePlaylistId(playlistUrlOrId);
  if (!playlistId) return null;
  return `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(
    playlistId
  )}&rel=0&modestbranding=1`;
}

export function buildYouTubeThumbnailUrl(videoId: string): string {
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}

export function buildLinkedInShareUrl(targetUrl: string): string {
  const safeTarget = isSafeHttpUrl(targetUrl) ? targetUrl : 'https://www.linkedin.com';
  return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(safeTarget)}`;
}

export function buildKnowledgePermalink(
  origin: string,
  section: 'publications' | 'events',
  itemId: string
): string {
  const cleanOrigin = isSafeHttpUrl(origin) ? origin.replace(/\/$/, '') : 'https://inq-kpd.org.my';
  const paramName = section === 'publications' ? 'item' : 'event';
  return `${cleanOrigin}/knowledge-hub?${paramName}=${encodeURIComponent(itemId)}#${section}`;
}

export function generateEnquiryReferenceCode(now: Date = new Date()): string {
  const yyyy = now.getUTCFullYear();
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(now.getUTCDate()).padStart(2, '0');
  const randomSuffix = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, 'X');
  return `INQ-${yyyy}${mm}${dd}-${randomSuffix}`;
}

function escapeCsvCell(value: string): string {
  const normalized = value.replace(/\r?\n/g, ' ').trim();
  const neutralized = /^[=+\-@\t\r]/.test(normalized) ? `'${normalized}` : normalized;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export function formatEnquiriesAsCsv(records: StoredEnquiryRecord[]): string {
  const headers = [
    'Reference Code',
    'Submitted At',
    'Status',
    'Name & Designation',
    'Organisation',
    'Audience Type',
    'Email',
    'Contact Number',
    'Service of Interest',
    'Expected Participants',
    'Message',
    'Internal Notes',
  ];

  const rows = records.map((rec) =>
    [
      rec.referenceCode,
      rec.createdAtIso,
      rec.status,
      rec.nameAndDesignation,
      rec.organisation,
      rec.audienceType,
      rec.email,
      rec.contactNumber,
      rec.serviceInterest,
      rec.expectedParticipants,
      rec.message,
      rec.internalNotes,
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  return [headers.map(escapeCsvCell).join(','), ...rows].join('\n');
}

export function clampString(val: string | undefined, maxLen: number): string {
  return (val ?? '').trim().slice(0, maxLen);
}
