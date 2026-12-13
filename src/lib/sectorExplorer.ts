import type { EnquiryServiceInterest } from '../data/instituteData';
import type { EnquiryDrawerPrefill } from './enquiryDrawer';

export interface SectorPathway {
  id: string;
  number: string;
  title: string;
  shortDescriptor: string;
  audienceOptionId: string;
  audienceLabel: string;
  headline: string;
  overview: string;
  recommendedTrack: string;
  primaryDelivery: string;
  engagementFocus: [string, string, string];
  recommendedPath: string;
  recommendedLinkLabel: string;
  enquiryServiceInterest: EnquiryServiceInterest;
  enquirySubject: string;
}

export const SECTOR_PATHWAYS: SectorPathway[] = [
  {
    id: 'corporate-organisations',
    number: '01',
    title: 'Corporate Organisations',
    shortDescriptor: 'Executive leadership, governance compliance & workforce cohorts',
    audienceOptionId: 'corporate',
    audienceLabel: 'Corporate',
    headline: 'Governance-aligned leadership and workforce capability for Islamic finance and Halal enterprises.',
    overview:
      'Tailored executive clinics, Shariah-informed financial stewardship modules, and custom internal cohorts designed around your operational risk profile and leadership bench.',
    recommendedTrack: 'Categories A & B · Leadership & Financial Stewardship',
    primaryDelivery: 'Executive workshops & Moodle LMS',
    engagementFocus: [
      'Board and senior management clinics on Islamic governance, ethics, and enterprise risk oversight.',
      'Practical staff financial literacy and Shariah-aligned mu\u2019amalah workflows for operational teams.',
      'Custom in-house cohorts scoped via Training Needs Assessment (TNA) with structured competency tracking.',
    ],
    recommendedPath: '/training?category=A',
    recommendedLinkLabel: 'Explore leadership programmes',
    enquiryServiceInterest: 'Training Programme',
    enquirySubject: 'Corporate Organisations — Executive & Workforce Training Pathway',
  },
  {
    id: 'professional-bodies',
    number: '02',
    title: 'Professional Bodies',
    shortDescriptor: 'Continuing development frameworks & specialist sector clinics',
    audienceOptionId: 'professional-body',
    audienceLabel: 'Professional body',
    headline: 'Structured continuing professional development and accredited technical curricula for member institutes.',
    overview:
      'We collaborate with industry associations, institutes, and chartered bodies to design specialist modules, certify facilitators, and sustain member knowledge centres.',
    recommendedTrack: 'Categories A & D · CPD & Training of Trainers',
    primaryDelivery: 'Blended seminars & Moodle LMS',
    engagementFocus: [
      'Co-designed continuing professional development (CPD) modules aligned to sector competency standards.',
      'Specialist technical clinics across Islamic wealth management, compliance, and Halal value chains.',
      'Training of Trainers (ToT) cohorts enabling member bodies to scale internal faculty delivery.',
    ],
    recommendedPath: '/training?category=D',
    recommendedLinkLabel: 'Explore facilitator & CPD tracks',
    enquiryServiceInterest: 'Training Programme',
    enquirySubject: 'Professional Bodies — CPD & Specialist Sector Curriculum',
  },
  {
    id: 'community-groups',
    number: '03',
    title: 'Community Groups',
    shortDescriptor: 'Financial literacy, family wealth planning & welfare stewardship',
    audienceOptionId: 'ngo-community',
    audienceLabel: 'NGO or community group',
    headline: 'Accessible financial stewardship and accountable welfare administration for community leaders.',
    overview:
      'Grounded, practical education helping mosque committees, community cooperatives, and grassroots associations strengthen household financial resilience and transparent fund care.',
    recommendedTrack: 'Categories B & C · Financial Literacy & Welfare Stewardship',
    primaryDelivery: 'Community workshops & Google Classroom',
    engagementFocus: [
      'Practical family financial literacy, responsible debt management, and Islamic estate fundamentals.',
      'Transparent governance clinics for community welfare, zakat, and charitable collection committees.',
      'Guided multi-week workshops delivered via Google Classroom and accessible regional seminars.',
    ],
    recommendedPath: '/training?category=B',
    recommendedLinkLabel: 'Explore literacy programmes',
    enquiryServiceInterest: 'Training Programme',
    enquirySubject: 'Community Groups — Financial Literacy & Welfare Stewardship',
  },
  {
    id: 'civil-service-ngos',
    number: '04',
    title: 'Civil Service & NGOs',
    shortDescriptor: 'Capacity building, charitable fund accountability & impact reviews',
    audienceOptionId: 'government-agency',
    audienceLabel: 'Government agency',
    headline: 'Institutional governance diagnostics, waqf and charitable fund oversight, and impact evaluation.',
    overview:
      'Independent advisory and capacity-building support for public agencies, statutory foundations, and non-profit trusts seeking defensible risk frameworks and measurable programme outcomes.',
    recommendedTrack: 'Category C & Institutional Advisory · Governance & Fund Oversight',
    primaryDelivery: 'Advisory diagnostics & in-person clinics',
    engagementFocus: [
      'Governance, compliance, and ring-fenced accountability frameworks for waqf, zakat, and social funds.',
      'Operational risk diagnostics, strategic planning facilitation, and board-ready policy guidelines.',
      'Independent programme monitoring, socioeconomic feasibility, and outcome impact evaluations.',
    ],
    recommendedPath: '/research-consultancy#advisory',
    recommendedLinkLabel: 'Explore institutional advisory',
    enquiryServiceInterest: 'Institutional Advisory',
    enquirySubject: 'Civil Service & NGOs — Governance, Risk & Fund Stewardship Advisory',
  },
  {
    id: 'universities',
    number: '05',
    title: 'Universities',
    shortDescriptor: 'Joint research, training of trainers & academic seminars',
    audienceOptionId: 'university',
    audienceLabel: 'University',
    headline: 'Applied policy research, joint academic seminars, and practice-ready faculty development.',
    overview:
      'Bridging rigorous scholarship with industry practice through collaborative socioeconomic studies, co-hosted policy roundtables, and Training of Trainers pathways for university centres.',
    recommendedTrack: 'Applied Research & Category D · Research & Faculty ToT',
    primaryDelivery: 'Joint studies & Google Classroom cohorts',
    engagementFocus: [
      'Collaborative policy, governance, and socioeconomic studies co-authored with university research centres.',
      'Practice-oriented Training of Trainers (ToT) and curriculum enrichment for Islamic finance faculties.',
      'Co-hosted public seminars, working papers, and Knowledge Centre dissemination briefs.',
    ],
    recommendedPath: '/research-consultancy#research',
    recommendedLinkLabel: 'Explore research collaboration',
    enquiryServiceInterest: 'Research Collaboration',
    enquirySubject: 'Universities — Joint Research, Seminars & Faculty Collaboration',
  },
];

export function resolveSectorPathway(
  idOrKey?: string | null,
  pathways: SectorPathway[] = SECTOR_PATHWAYS
): SectorPathway {
  if (!pathways.length) {
    throw new Error('SECTOR_PATHWAYS must contain at least one pathway');
  }
  const normalized = (idOrKey ?? '').trim().toLowerCase();
  if (!normalized) return pathways[0];

  const match = pathways.find(
    (item) =>
      item.id.toLowerCase() === normalized ||
      item.number.toLowerCase() === normalized ||
      item.audienceOptionId.toLowerCase() === normalized
  );
  return match ?? pathways[0];
}

export function getNextSectorIndex(
  currentIndex: number,
  key: string,
  total: number
): number | null {
  if (total <= 0) return null;
  const safeCurrent = ((currentIndex % total) + total) % total;

  switch (key) {
    case 'ArrowDown':
    case 'ArrowRight':
      return (safeCurrent + 1) % total;
    case 'ArrowUp':
    case 'ArrowLeft':
      return (safeCurrent - 1 + total) % total;
    case 'Home':
      return 0;
    case 'End':
      return total - 1;
    default:
      return null;
  }
}

export function buildSectorEnquiryPayload(sector: SectorPathway): EnquiryDrawerPrefill {
  return {
    serviceInterest: sector.enquiryServiceInterest,
    audience: sector.audienceLabel,
    subject: sector.enquirySubject,
    message: `Sector pathway enquiry (${sector.number} · ${sector.title})\nRecommended track: ${sector.recommendedTrack}\nPreferred delivery: ${sector.primaryDelivery}\n\nPlease share scoping availability and next steps for our organisation.`,
  };
}
