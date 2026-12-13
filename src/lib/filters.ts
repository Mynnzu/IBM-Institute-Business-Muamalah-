import {
  ABOUT_CONTENT,
  DEFAULT_EVENTS,
  DEFAULT_KNOWLEDGE_ITEMS,
  DEFAULT_PROGRAMMES,
  FOUR_PILLARS,
  GLOSSARY_TERMS,
  INQ_IDENTITY,
  PAGE_METADATA,
  RESEARCH_CONSULTANCY_CONTENT,
  TRAINING_CATEGORIES,
  type DeliveryFormat,
  type EnquiryServiceInterest,
  type EventItem,
  type GlossaryCategory,
  type GlossaryTerm,
  type InqPillarId,
  type KnowledgeItem,
  type KnowledgeItemType,
  type PageMeta,
  type ProgrammeItem,
  type ReadinessPrompt,
  type TrainingCategoryCode,
} from '../data/instituteData';
import { INSTITUTE_FAQ_ITEMS } from '../data/faqData';

export type CategoryFilter = 'All' | TrainingCategoryCode;
export type FormatFilter = 'All' | DeliveryFormat;
export type KnowledgeFilter = 'All' | KnowledgeItemType;

const VALID_CATEGORIES: CategoryFilter[] = ['All', 'A', 'B', 'C', 'D', 'E'];

export function parseTrainingCategoryFilter(search: string): CategoryFilter {
  const params = new URLSearchParams(search);
  const value = params.get('category');
  if (value && VALID_CATEGORIES.includes(value as CategoryFilter)) {
    return value as CategoryFilter;
  }
  return 'All';
}

export function parseKnowledgeTab(search: string): KnowledgeFilter {
  const params = new URLSearchParams(search);
  const value = params.get('type');
  if (
    value === 'Publication' ||
    value === 'Policy Brief' ||
    value === 'Report' ||
    value === 'Video'
  ) {
    return value;
  }
  return 'All';
}

export function filterProgrammes(
  programmes: ProgrammeItem[],
  category: CategoryFilter,
  format: FormatFilter = 'All'
): ProgrammeItem[] {
  return programmes.filter((programme) => {
    const matchesCategory = category === 'All' || programme.categoryCode === category;
    const matchesFormat = format === 'All' || programme.deliveryFormat === format;
    return matchesCategory && matchesFormat;
  });
}

export function filterKnowledgeItems(
  items: KnowledgeItem[],
  activeType: KnowledgeFilter,
  topic: string,
  searchQuery = ''
): KnowledgeItem[] {
  const trimmed = searchQuery.trim().toLowerCase();
  return items.filter((item) => {
    const matchesType = activeType === 'All' || item.type === activeType;
    const matchesTopic = topic === 'All topics' || item.topic === topic;
    if (!matchesType || !matchesTopic) return false;
    if (!trimmed) return true;
    return `${item.title} ${item.summary} ${item.topic} ${item.author} ${item.type}`
      .toLowerCase()
      .includes(trimmed);
  });
}

export function getAvailableTopics(items: KnowledgeItem[]): string[] {
  const unique = Array.from(new Set(items.map((item) => item.topic)));
  return ['All topics', ...unique];
}

// 7-Field RFP Section 5.6 Enquiry Form + Spam Protection
export interface EnquiryFormValues {
  nameAndDesignation: string;
  organisation: string;
  audienceType?: string;
  email: string;
  contactNumber: string;
  serviceInterest: EnquiryServiceInterest | '';
  expectedParticipants: string;
  message: string;
  spamAnswer: string;
  honeypot: string;
}

export type EnquiryFormErrors = Partial<Record<keyof EnquiryFormValues, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEnquiryForm(
  values: EnquiryFormValues,
  expectedSpamAnswer: string
): EnquiryFormErrors {
  const errors: EnquiryFormErrors = {};

  if (values.honeypot.trim().length > 0) {
    errors.spamAnswer = 'Automated submission detected. Please try again.';
    return errors;
  }

  if (!values.nameAndDesignation.trim()) {
    errors.nameAndDesignation = 'Please enter your name and designation.';
  }
  if (!values.organisation.trim()) {
    errors.organisation = 'Please enter your organisation or institution.';
  }
  if (!values.email.trim()) {
    errors.email = 'Please enter an email address.';
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!values.contactNumber.trim() || values.contactNumber.trim().length < 7) {
    errors.contactNumber = 'Please enter a valid telephone or WhatsApp contact number.';
  }
  if (!values.serviceInterest) {
    errors.serviceInterest = 'Please select a training, research, or advisory service.';
  }
  if (values.expectedParticipants.trim()) {
    const count = Number(values.expectedParticipants);
    if (!Number.isFinite(count) || count < 1) {
      errors.expectedParticipants = 'Please enter a positive participant count or leave blank.';
    }
  }
  if (!values.message.trim() || values.message.trim().length < 10) {
    errors.message = 'Please enter at least 10 characters outlining your requirements.';
  }
  if (values.spamAnswer.trim() !== expectedSpamAnswer.trim()) {
    errors.spamAnswer = 'Verification answer is incorrect. Please check the simple sum.';
  }

  return errors;
}

export type SearchCategory =
  | 'All'
  | 'About & Governance'
  | 'Training & Portals'
  | 'Research & Consultancy'
  | 'Knowledge Hub & Events'
  | 'Glossary'
  | 'FAQ';

export interface SearchResultItem {
  id: string;
  title: string;
  categoryLabel: string;
  group: Exclude<SearchCategory, 'All'>;
  subtitle: string;
  path: string;
  keywords?: string;
}

export function buildSiteSearchIndex(
  programmes: ProgrammeItem[] = DEFAULT_PROGRAMMES,
  events: EventItem[] = DEFAULT_EVENTS,
  knowledgeItems: KnowledgeItem[] = DEFAULT_KNOWLEDGE_ITEMS
): SearchResultItem[] {
  const aboutEntries: SearchResultItem[] = [
    {
      id: 'page-about',
      title: 'About InQ — Knowledge & Professional Development',
      categoryLabel: 'About Us · Positioning & Independence',
      group: 'About & Governance',
      subtitle: ABOUT_CONTENT.separationBannerBody,
      path: '/about',
      keywords: 'shah alam vision mission values independent inq wealth advisory',
    },
    {
      id: 'page-pillars',
      title: 'Four Pillars: Training, Education, Research & Institutional Development',
      categoryLabel: 'About Us · Institutional Architecture',
      group: 'About & Governance',
      subtitle: FOUR_PILLARS.map((p) => `${p.title}: ${p.focus}`).join(' · '),
      path: '/about#approach',
      keywords: 'four pillars islamic finance halal capacity building',
    },
    {
      id: 'page-contact-lead',
      title: `${INQ_IDENTITY.contactPerson} — ${INQ_IDENTITY.contactRole}`,
      categoryLabel: 'Leadership & Contact',
      group: 'About & Governance',
      subtitle: INQ_IDENTITY.leadershipNote,
      path: '/about#leadership',
      keywords: 'sharifah khadijah shah alam partner fellow contact',
    },
    {
      id: 'page-readiness',
      title: 'Four-Pillar Institutional Readiness Self-Check',
      categoryLabel: 'Interactive Diagnostic Tool',
      group: 'About & Governance',
      subtitle: 'Assess readiness across Training, Education, Research, and Institutional Development.',
      path: '/about#readiness-check',
      keywords: 'assessment diagnostic readiness check four pillars',
    },
  ];

  const categoryEntries: SearchResultItem[] = TRAINING_CATEGORIES.map((cat) => ({
    id: `cat-${cat.code}`,
    title: cat.fullTitle,
    categoryLabel: `Training Category ${cat.code}`,
    group: 'Training & Portals',
    subtitle: cat.summary,
    path: `/training?category=${cat.code}#programme-catalogue`,
    keywords: cat.indicativeTopics.join(' '),
  }));

  const programmeEntries: SearchResultItem[] = programmes.map((prog) => ({
    id: `prog-${prog.id}`,
    title: prog.title,
    categoryLabel: `Category ${prog.categoryCode} · ${prog.deliveryFormat}`,
    group: 'Training & Portals',
    subtitle: prog.summary,
    path: `/training?category=${prog.categoryCode}#programme-catalogue`,
    keywords: `${prog.indicativeTopics.join(' ')} ${prog.targetAudience} ${prog.platformRoute}`,
  }));

  const portalEntries: SearchResultItem[] = [
    {
      id: 'portal-moodle',
      title: 'Moodle Learning Portal (Structured Online Courses)',
      categoryLabel: 'Learning Environment · Moodle',
      group: 'Training & Portals',
      subtitle: 'Direct learner login route and structured module guidance.',
      path: '/training#learning-portals',
      keywords: 'moodle lms online courses login learner',
    },
    {
      id: 'portal-classroom',
      title: 'Google Classroom (Cohort-Based Workshops)',
      categoryLabel: 'Learning Environment · Google Classroom',
      group: 'Training & Portals',
      subtitle: 'Class code onboarding guide and cohort access for institutional clients.',
      path: '/training#learning-portals',
      keywords: 'google classroom class code workshop cohort',
    },
  ];

  const researchEntries: SearchResultItem[] = [
    {
      id: 'res-overview',
      title: 'Research Areas, Services & Outputs',
      categoryLabel: 'Research Practice',
      group: 'Research & Consultancy',
      subtitle: RESEARCH_CONSULTANCY_CONTENT.researchAreas.map((r) => r.title).join(' · '),
      path: '/research-consultancy#research',
      keywords: RESEARCH_CONSULTANCY_CONTENT.researchServices.join(' '),
    },
    ...RESEARCH_CONSULTANCY_CONTENT.advisoryPillars.map((adv) => ({
      id: adv.id,
      title: adv.title,
      categoryLabel: `Advisory · ${adv.focusArea}`,
      group: 'Research & Consultancy' as const,
      subtitle: adv.summary,
      path: '/research-consultancy#advisory',
      keywords: `${adv.scopeDetails.join(' ')} ${adv.typicalOutputs.join(' ')}`,
    })),
  ];

  const knowledgeEntries: SearchResultItem[] = knowledgeItems.map((item) => ({
    id: `kh-${item.id}`,
    title: item.title,
    categoryLabel: `${item.type} · ${item.topic}`,
    group: 'Knowledge Hub & Events',
    subtitle: item.summary,
    path: `/knowledge-hub?type=${encodeURIComponent(item.type)}#publications`,
    keywords: `${item.author} ${item.date}`,
  }));

  const eventEntries: SearchResultItem[] = events.map((evt) => ({
    id: `evt-${evt.id}`,
    title: evt.programmeTitle,
    categoryLabel: `Event · ${evt.dateTime}`,
    group: 'Knowledge Hub & Events',
    subtitle: `${evt.venue} · ${evt.targetAudience}`,
    path: '/knowledge-hub#events',
    keywords: evt.programmeDetails,
  }));

  const glossaryEntries: SearchResultItem[] = GLOSSARY_TERMS.map((entry) => ({
    id: `gl-${entry.id}`,
    title: entry.term,
    categoryLabel: `Glossary · ${entry.category}`,
    group: 'Glossary',
    subtitle: entry.definition,
    path: '/about#glossary',
    keywords: entry.relatedLabel,
  }));

  const faqEntries: SearchResultItem[] = INSTITUTE_FAQ_ITEMS.map((faq) => ({
    id: faq.id,
    title: faq.question,
    categoryLabel: `FAQ · ${faq.category}`,
    group: 'FAQ',
    subtitle: faq.answer,
    path: `/?faq=${encodeURIComponent(faq.id)}#faq`,
    keywords: [faq.category, ...(faq.keyPoints ?? [])].join(' '),
  }));

  return [
    ...programmeEntries,
    ...categoryEntries,
    ...portalEntries,
    ...researchEntries,
    ...knowledgeEntries,
    ...eventEntries,
    ...aboutEntries,
    ...glossaryEntries,
    ...faqEntries,
  ];
}

export function searchSiteContent(
  query: string,
  group: SearchCategory = 'All',
  programmes: ProgrammeItem[] = DEFAULT_PROGRAMMES,
  events: EventItem[] = DEFAULT_EVENTS,
  knowledgeItems: KnowledgeItem[] = DEFAULT_KNOWLEDGE_ITEMS
): SearchResultItem[] {
  const index = buildSiteSearchIndex(programmes, events, knowledgeItems);
  const groupFiltered = group === 'All' ? index : index.filter((item) => item.group === group);
  const trimmed = query.trim().toLowerCase();

  if (!trimmed) {
    return groupFiltered;
  }

  const tokens = trimmed.split(/\s+/).filter(Boolean);

  return groupFiltered
    .map((item) => {
      const titleLower = item.title.toLowerCase();
      const categoryLower = item.categoryLabel.toLowerCase();
      const subtitleLower = item.subtitle.toLowerCase();
      const keywordsLower = (item.keywords ?? '').toLowerCase();
      const fullHaystack = `${titleLower} ${categoryLower} ${subtitleLower} ${keywordsLower}`;

      if (!tokens.every((token) => fullHaystack.includes(token))) {
        return null;
      }

      let rank = 0;
      if (titleLower.includes(trimmed)) rank += 10;
      for (const token of tokens) {
        if (titleLower.includes(token)) rank += 4;
        if (categoryLower.includes(token)) rank += 2;
      }

      return { item, rank };
    })
    .filter((entry): entry is { item: SearchResultItem; rank: number } => entry !== null)
    .sort((a, b) => b.rank - a.rank)
    .map((entry) => entry.item);
}

export function filterGlossaryTerms(
  terms: GlossaryTerm[],
  category: 'All' | GlossaryCategory,
  query: string
): GlossaryTerm[] {
  const trimmed = query.trim().toLowerCase();
  return terms.filter((entry) => {
    const matchesCategory = category === 'All' || entry.category === category;
    if (!matchesCategory) return false;
    if (!trimmed) return true;
    return `${entry.term} ${entry.definition} ${entry.category}`.toLowerCase().includes(trimmed);
  });
}

export type ReadinessBand = 'Foundational' | 'Developing' | 'Established';

export interface PillarEvaluation {
  pillarId: InqPillarId;
  pillarTitle: string;
  answered: number;
  total: number;
  band: ReadinessBand | null;
}

export interface ReadinessResult {
  answeredCount: number;
  totalCount: number;
  isComplete: boolean;
  overallBand: ReadinessBand | null;
  pillars: PillarEvaluation[];
  priorityPillarId: InqPillarId;
  guidanceSummary: string;
  recommendedPath: string;
  recommendedLabel: string;
}

function bandFromAverage(avg: number): ReadinessBand {
  if (avg < 2.25) return 'Foundational';
  if (avg < 3.25) return 'Developing';
  return 'Established';
}

const PILLAR_GUIDANCE: Record<
  InqPillarId,
  {
    title: string;
    summary: string;
    recommendedPath: string;
    recommendedLabel: string;
  }
> = {
  training: {
    title: 'Training',
    summary:
      'Prioritise Category A (Leadership & Workplace Effectiveness) and Category D (Training of Trainers) workshops to build practical team competencies.',
    recommendedPath: '/training?category=A#programme-catalogue',
    recommendedLabel: 'Explore Leadership & Skills Programmes',
  },
  education: {
    title: 'Education',
    summary:
      'Establish ongoing financial literacy and Islamic wealth stewardship modules via Moodle or Google Classroom cohorts tailored for your members.',
    recommendedPath: '/training?category=B#learning-portals',
    recommendedLabel: 'Explore Education & LMS Portals',
  },
  research: {
    title: 'Research',
    summary:
      'Initiate a structured training needs assessment, stakeholder survey, or feasibility study with InQ Research & Consultancy.',
    recommendedPath: '/research-consultancy#research',
    recommendedLabel: 'Explore Research Services',
  },
  institutional: {
    title: 'Institutional Development',
    summary:
      'Focus on Category C governance workshops and advisory support covering board accountability, risk management, and welfare fund stewardship.',
    recommendedPath: '/research-consultancy#advisory',
    recommendedLabel: 'Explore Institutional Advisory',
  },
};

export function evaluateReadiness(
  answers: Record<string, number>,
  prompts: ReadinessPrompt[]
): ReadinessResult {
  const order: InqPillarId[] = ['training', 'education', 'research', 'institutional'];
  let totalScore = 0;
  let answeredCount = 0;

  const pillars: PillarEvaluation[] = order.map((pillarId) => {
    const groupPrompts = prompts.filter((p) => p.pillarId === pillarId);
    let groupSum = 0;
    let groupAnswered = 0;

    for (const prompt of groupPrompts) {
      const val = answers[prompt.id];
      if (typeof val === 'number' && val >= 1 && val <= 4) {
        groupSum += val;
        groupAnswered += 1;
        totalScore += val;
        answeredCount += 1;
      }
    }

    return {
      pillarId,
      pillarTitle: PILLAR_GUIDANCE[pillarId].title,
      answered: groupAnswered,
      total: groupPrompts.length,
      band: groupAnswered > 0 ? bandFromAverage(groupSum / groupAnswered) : null,
    };
  });

  const overallBand = answeredCount > 0 ? bandFromAverage(totalScore / answeredCount) : null;

  let priorityPillarId: InqPillarId = 'training';
  let lowestAverage = Infinity;

  for (const pillarId of order) {
    const groupPrompts = prompts.filter((p) => p.pillarId === pillarId);
    const values = groupPrompts
      .map((p) => answers[p.id])
      .filter((v): v is number => typeof v === 'number' && v >= 1 && v <= 4);
    if (values.length > 0) {
      const avg = values.reduce((acc, v) => acc + v, 0) / values.length;
      if (avg < lowestAverage) {
        lowestAverage = avg;
        priorityPillarId = pillarId;
      }
    }
  }

  const guide = PILLAR_GUIDANCE[priorityPillarId];

  return {
    answeredCount,
    totalCount: prompts.length,
    isComplete: answeredCount === prompts.length,
    overallBand,
    pillars,
    priorityPillarId,
    guidanceSummary: guide.summary,
    recommendedPath: guide.recommendedPath,
    recommendedLabel: guide.recommendedLabel,
  };
}

// Strict 5-Page Routing with Legacy Alias Fallbacks
export interface ParsedRoute {
  page: 'home' | 'about' | 'training' | 'research-consultancy' | 'knowledge-hub';
  meta: PageMeta;
  activeNavPath: string;
}

export function resolveRoute(pathname: string): ParsedRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';

  if (clean === '/') {
    return { page: 'home', meta: PAGE_METADATA['/'], activeNavPath: '/' };
  }
  if (clean === '/about') {
    return { page: 'about', meta: PAGE_METADATA['/about'], activeNavPath: '/about' };
  }
  if (clean === '/training' || clean === '/learning' || clean.startsWith('/programmes')) {
    return { page: 'training', meta: PAGE_METADATA['/training'], activeNavPath: '/training' };
  }
  if (
    clean === '/research-consultancy' ||
    clean === '/advisory' ||
    clean.startsWith('/advisory/') ||
    clean === '/thought-leadership' ||
    clean.startsWith('/thought-leadership/')
  ) {
    return {
      page: 'research-consultancy',
      meta: PAGE_METADATA['/research-consultancy'],
      activeNavPath: '/research-consultancy',
    };
  }
  if (clean === '/knowledge-hub' || clean === '/news-events' || clean === '/contact') {
    return {
      page: 'knowledge-hub',
      meta: PAGE_METADATA['/knowledge-hub'],
      activeNavPath: '/knowledge-hub',
    };
  }

  return { page: 'home', meta: PAGE_METADATA['/'], activeNavPath: '/' };
}

export interface BreadcrumbItem {
  label: string;
  path?: string;
}

export function getBreadcrumbsForRoute(route: ParsedRoute): BreadcrumbItem[] {
  switch (route.page) {
    case 'home':
      return [];
    case 'about':
      return [{ label: 'Home', path: '/' }, { label: 'About Us' }];
    case 'training':
      return [{ label: 'Home', path: '/' }, { label: 'Training & Education' }];
    case 'research-consultancy':
      return [{ label: 'Home', path: '/' }, { label: 'Research & Consultancy' }];
    case 'knowledge-hub':
      return [{ label: 'Home', path: '/' }, { label: 'Knowledge Hub & Contact' }];
    default:
      return [];
  }
}

export function computeScrollDepth(
  scrollY: number,
  scrollHeight: number,
  clientHeight: number
): number {
  const maxScroll = Math.max(0, scrollHeight - clientHeight);
  if (maxScroll < 1) return 0;
  const raw = scrollY / maxScroll;
  return Math.min(1, Math.max(0, raw));
}

