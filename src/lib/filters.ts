import {
  ABOUT_CONTENT,
  ADVISORY_SERVICES,
  CONTACT_INFO,
  GLOSSARY_TERMS,
  HOME_CONTENT,
  INNOVATION_MANDATE,
  INSTITUTE_IDENTITY,
  PAGE_METADATA,
  PAST_RECORDINGS,
  PROGRAMMES,
  RBCS_FRAMEWORK,
  RBLD_FRAMEWORK,
  SAMPLE_ARTICLE,
  SELF_DIRECTED_READING_LISTS,
  THOUGHT_LEADERSHIP_ITEMS,
  UPCOMING_EVENTS,
  type AdvisoryService,
  type EnquiryType,
  type GlossaryCategory,
  type GlossaryTerm,
  type IqPrompt,
  type IqTenetId,
  type PageMeta,
  type ProgrammeCategory,
  type ProgrammeItem,
  type ThoughtLeadershipItem,
  type ThoughtLeadershipType,
} from '../data/instituteData';

export type ProgrammeFilter = 'All' | ProgrammeCategory;

const VALID_PROGRAMME_FILTERS: ProgrammeFilter[] = [
  'All',
  'Certification',
  'Modular courses',
  'Executive and professional',
  'Customised in-house',
];

export function parseProgrammeFilter(search: string): ProgrammeFilter {
  const params = new URLSearchParams(search);
  const value = params.get('category');
  if (value && VALID_PROGRAMME_FILTERS.includes(value as ProgrammeFilter)) {
    return value as ProgrammeFilter;
  }
  return 'All';
}

export function parseThoughtTab(search: string): ThoughtLeadershipType {
  const params = new URLSearchParams(search);
  const value = params.get('tab');
  if (value === 'Article' || value === 'Publication' || value === 'Video') {
    return value;
  }
  return 'Article';
}

export function filterProgrammes(
  programmes: ProgrammeItem[],
  category: ProgrammeFilter
): ProgrammeItem[] {
  if (category === 'All') {
    return programmes;
  }
  return programmes.filter((programme) => programme.category === category);
}

export function filterThoughtLeadership(
  items: ThoughtLeadershipItem[],
  activeType: ThoughtLeadershipType,
  topic: string
): ThoughtLeadershipItem[] {
  return items.filter((item) => {
    const matchesType = item.type === activeType;
    const matchesTopic = topic === 'All topics' || item.topic === topic;
    return matchesType && matchesTopic;
  });
}

export function getAvailableTopics(items: ThoughtLeadershipItem[]): string[] {
  const unique = Array.from(new Set(items.map((item) => item.topic)));
  return ['All topics', ...unique];
}

export interface ContactFormValues {
  name: string;
  organisation: string;
  email: string;
  phone: string;
  enquiryType: EnquiryType | '';
  message: string;
}

export type ContactFormErrors = Partial<Record<keyof ContactFormValues, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateContactForm(values: ContactFormValues): ContactFormErrors {
  const errors: ContactFormErrors = {};

  if (!values.name.trim()) {
    errors.name = 'Please enter your full name.';
  }
  if (!values.organisation.trim()) {
    errors.organisation = 'Please enter your organisation or affiliation.';
  }
  if (!values.email.trim()) {
    errors.email = 'Please enter an email address.';
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (values.phone.trim() && values.phone.trim().length < 7) {
    errors.phone = 'Please enter a valid contact number or leave blank.';
  }
  if (!values.enquiryType) {
    errors.enquiryType = 'Please select an enquiry type.';
  }
  if (!values.message.trim()) {
    errors.message = 'Please provide brief details of your enquiry.';
  } else if (values.message.trim().length < 12) {
    errors.message = 'Please enter at least 12 characters so we can direct your enquiry.';
  }

  return errors;
}

export interface QuickEnquiryValues {
  name: string;
  organisation: string;
  email: string;
  notes: string;
}

export type QuickEnquiryErrors = Partial<Record<keyof QuickEnquiryValues, string>>;

export function validateQuickEnquiry(values: QuickEnquiryValues): QuickEnquiryErrors {
  const errors: QuickEnquiryErrors = {};

  if (!values.name.trim()) {
    errors.name = 'Please enter your name.';
  }
  if (!values.organisation.trim()) {
    errors.organisation = 'Please enter your organisation.';
  }
  if (!values.email.trim()) {
    errors.email = 'Please enter an email address.';
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  return errors;
}

export type SearchCategory =
  | 'All'
  | 'Institute & Tools'
  | 'Advisory'
  | 'Learning & Reading'
  | 'Research & Events'
  | 'Glossary';

export interface SearchResultItem {
  id: string;
  title: string;
  categoryLabel: string;
  group: Exclude<SearchCategory, 'All'>;
  subtitle: string;
  path: string;
  keywords?: string;
  isSample?: boolean;
}

export function buildSiteSearchIndex(): SearchResultItem[] {
  const institutePages: SearchResultItem[] = [
    {
      id: 'page-about',
      title: 'About the Institute & Institutional Scope',
      categoryLabel: 'Institute · Concept & Governance',
      group: 'Institute & Tools',
      subtitle: ABOUT_CONTENT.intro,
      path: '/about',
      keywords: 'overview concept scope governance risk audit quality standards malaysia',
    },
    {
      id: 'page-iq-method',
      title: 'Intuitive Quotient (IQ) Methodology & Three Tenets',
      categoryLabel: 'Institute · Methodology',
      group: 'Institute & Tools',
      subtitle: ABOUT_CONTENT.iqIntro,
      path: '/about#iq-methodology',
      keywords: 'intuition insight purposeful mission meaningful journey philosophy tawhidic amanah',
    },
    {
      id: 'page-iq-check',
      title: 'Intuitive Quotient (IQ) Readiness Self-Check',
      categoryLabel: 'Interactive Tool · Questionnaire',
      group: 'Institute & Tools',
      subtitle:
        'Three-tenet organisational self-assessment providing qualitative alignment bands and recommended pathways.',
      path: '/about#iq-readiness-check',
      keywords: 'assessment readiness check quiz diagnostic self-check',
      isSample: true,
    },
    {
      id: 'page-team',
      title: `Founder & Governance: ${INSTITUTE_IDENTITY.founderFullName}`,
      categoryLabel: 'Institute · Leadership & Governance',
      group: 'Institute & Tools',
      subtitle: ABOUT_CONTENT.teamNote,
      path: '/about#team',
      keywords: `${INSTITUTE_IDENTITY.founderFullName} ${INSTITUTE_IDENTITY.email} ${INSTITUTE_IDENTITY.phone} executive founder`,
    },
    {
      id: 'page-deliverables',
      title: 'Five Institutional Deliverables',
      categoryLabel: 'Institute · Ecosystem Commitments',
      group: 'Institute & Tools',
      subtitle: HOME_CONTENT.deliverablesIntro,
      path: '/#deliverables',
      keywords: HOME_CONTENT.deliverables.map((d) => `${d.title} ${d.description}`).join(' '),
    },
    {
      id: 'page-rbcs',
      title: RBCS_FRAMEWORK.heading,
      categoryLabel: 'Advisory · Consulting Methodology',
      group: 'Advisory',
      subtitle: RBCS_FRAMEWORK.intro,
      path: '/advisory#rbcs',
      keywords: RBCS_FRAMEWORK.pillars.map((p) => `${p.title} ${p.detail}`).join(' '),
    },
    {
      id: 'page-rbld',
      title: RBLD_FRAMEWORK.heading,
      categoryLabel: 'Learning Platform · Academy Strategies',
      group: 'Learning & Reading',
      subtitle: RBLD_FRAMEWORK.intro,
      path: '/learning#rbld-framework',
      keywords: RBLD_FRAMEWORK.strategies
        .map((s) => `${s.title} ${s.elements.join(' ')}`)
        .join(' '),
    },
    {
      id: 'page-innovation-mandate',
      title: INNOVATION_MANDATE.heading,
      categoryLabel: "Research & Policy · Ta'lim & Ta'dib",
      group: 'Research & Events',
      subtitle: INNOVATION_MANDATE.summary,
      path: '/thought-leadership#innovation-mandate',
      keywords: "talim tadib ta'lim ta'dib maqasid innovation standards best practice",
    },
    {
      id: 'page-certificate-preview',
      title: 'Certificate of Competency & Participation Preview',
      categoryLabel: 'Learning Platform · Credentials',
      group: 'Institute & Tools',
      subtitle:
        'Interactive specimen mockup displaying the Certificate of Competency and Certificate of Participation for each programme.',
      path: '/learning#certificate-preview',
      keywords: 'certificate competency participation credential mockup specimen',
      isSample: true,
    },
    {
      id: 'page-platform-preview',
      title: "Business Mu'amalah Learning Platform Workspace",
      categoryLabel: 'Learning Platform · Interactive Demo',
      group: 'Institute & Tools',
      subtitle:
        'Explore sample self-paced module units, core study excerpts, and interactive comprehension checks across all three learning pillars.',
      path: '/learning#platform-preview',
      keywords: 'online learning bmlp elearning module video lecture excerpt',
      isSample: true,
    },
    {
      id: 'page-contact',
      title: `Contact ${INSTITUTE_IDENTITY.founderFullName} & Institutional Office`,
      categoryLabel: 'Institute · Contact & Enquiries',
      group: 'Institute & Tools',
      subtitle: `${CONTACT_INFO.headline} (${CONTACT_INFO.officeHours})`,
      path: '/contact',
      keywords: `${INSTITUTE_IDENTITY.email} ${INSTITUTE_IDENTITY.phone} skype prospectus pdf kuala lumpur enquiry`,
    },
  ];

  const advisoryResults: SearchResultItem[] = ADVISORY_SERVICES.map((service) => ({
    id: `adv-${service.slug}`,
    title: service.title,
    categoryLabel: `Advisory · ${service.focusArea}`,
    group: 'Advisory',
    subtitle: service.summary,
    path: `/advisory/${service.slug}`,
    keywords: `${service.overview} ${service.deliverables.join(' ')}`,
    isSample: service.sampleTag,
  }));

  const programmeResults: SearchResultItem[] = PROGRAMMES.map((programme) => ({
    id: `prog-${programme.slug}`,
    title: programme.title,
    categoryLabel: `${programme.category} · ${programme.duration}`,
    group: 'Learning & Reading',
    subtitle: programme.overview,
    path: `/programmes/${programme.slug}`,
    keywords: `${programme.deliveryMode} ${programme.targetAudience} ${programme.assessment}`,
    isSample: programme.isSample,
  }));

  const readingListResults: SearchResultItem[] = SELF_DIRECTED_READING_LISTS.map((list) => ({
    id: `read-${list.id}`,
    title: list.title,
    categoryLabel: `Self-Directed Reading · ${list.domain}`,
    group: 'Learning & Reading',
    subtitle: list.summary,
    path: '/learning#digital-resources',
    keywords: `${list.format} ${list.sampleReadings.join(' ')}`,
    isSample: list.isSample,
  }));

  const thoughtResults: SearchResultItem[] = THOUGHT_LEADERSHIP_ITEMS.map((item) => {
    const title =
      item.id === 'tl-1'
        ? SAMPLE_ARTICLE.title
        : item.videoLabel
        ? item.videoLabel.replace(/^YouTube video placeholder:\s*/i, '')
        : `${item.topic} — ${item.type} (${item.date})`;

    const path = item.slug
      ? `/thought-leadership/${item.slug}`
      : `/thought-leadership?tab=${item.type}`;

    return {
      id: `tl-${item.id}`,
      title,
      categoryLabel: `${item.type} · ${item.topic}`,
      group: 'Research & Events',
      subtitle: item.summary,
      path,
      keywords: `${item.author} ${item.date}`,
      isSample: item.isSample,
    };
  });

  const eventResults: SearchResultItem[] = UPCOMING_EVENTS.map((evt) => ({
    id: `evt-${evt.id}`,
    title: evt.title,
    categoryLabel: `Event · ${evt.day} ${evt.monthYear}`,
    group: 'Research & Events',
    subtitle: evt.summary,
    path: '/news-events',
    keywords: `${evt.venue} ${evt.format}`,
    isSample: evt.isSample,
  }));

  const recordingResults: SearchResultItem[] = PAST_RECORDINGS.map((rec) => ({
    id: `rec-${rec.id}`,
    title: rec.title,
    categoryLabel: `Past Recording · ${rec.date}`,
    group: 'Research & Events',
    subtitle: rec.summary,
    path: '/news-events',
    keywords: `${rec.duration} ${rec.speakerPlaceholder}`,
    isSample: rec.isSample,
  }));

  const glossaryResults: SearchResultItem[] = GLOSSARY_TERMS.map((entry) => ({
    id: `gl-${entry.id}`,
    title: entry.term,
    categoryLabel: `Glossary · ${entry.category}`,
    group: 'Glossary',
    subtitle: entry.definition,
    path: '/about#glossary',
    keywords: entry.relatedLabel,
    isSample: entry.isSample,
  }));

  return [
    ...advisoryResults,
    ...programmeResults,
    ...readingListResults,
    ...institutePages,
    ...thoughtResults,
    ...eventResults,
    ...recordingResults,
    ...glossaryResults,
  ];
}

export function searchSiteContent(
  query: string,
  group: SearchCategory = 'All'
): SearchResultItem[] {
  const index = buildSiteSearchIndex();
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

export type IqMaturityBand = 'Foundational' | 'Developing' | 'Aligned';

export interface IqTenetEvaluation {
  tenetId: IqTenetId;
  tenetTitle: string;
  answered: number;
  total: number;
  band: IqMaturityBand | null;
}

export interface IqReadinessResult {
  answeredCount: number;
  totalCount: number;
  isComplete: boolean;
  overallBand: IqMaturityBand | null;
  tenets: IqTenetEvaluation[];
  priorityTenetId: IqTenetId;
  guidanceSummary: string;
  recommendedServices: AdvisoryService[];
  recommendedProgrammes: ProgrammeItem[];
}

function bandFromAverage(avg: number): IqMaturityBand {
  if (avg < 2.25) return 'Foundational';
  if (avg < 3.25) return 'Developing';
  return 'Aligned';
}

const TENET_GUIDANCE: Record<
  IqTenetId,
  {
    title: string;
    summary: string;
    serviceSlugs: string[];
    programmeSlugs: string[];
  }
> = {
  insight: {
    title: 'Intuition and Insight',
    summary:
      "Focus on uncovering hidden contractual ambiguities (gharar) and strengthening early-warning audit checkpoints across core workflows under Mu'amalah standards.",
    serviceSlugs: [
      'business-process-and-product-assessment',
      'feasibility-scanning-and-gap-analysis',
    ],
    programmeSlugs: [
      'quality-standards-and-iq-process-alignment',
      'muamalah-contracts-and-halal-assurance',
    ],
  },
  mission: {
    title: 'Purposeful Mission',
    summary:
      'Focus on linking board enterprise risk registers, committee mandates, and measurable social equity outcomes with institutional accountability.',
    serviceSlugs: [
      'governance-erm-indicators-and-performance',
      'organisational-development-and-restructuring',
    ],
    programmeSlugs: [
      'executive-erm-and-social-equity-governance',
      'senior-leadership-organisational-restructuring-iq',
    ],
  },
  journey: {
    title: 'Meaningful Journey',
    summary:
      'Focus on cultivating ongoing staff competence, structured commercial ethics reflection, and collaborative problem-based improvement across teams.',
    serviceSlugs: [
      'talent-gap-analysis-and-sourcing',
      'customer-intimacy-and-business-development',
    ],
    programmeSlugs: [
      'customised-alpb-organisational-case-lab',
      'religious-sciences-and-commercial-ethics',
    ],
  },
};

export function evaluateIqReadiness(
  answers: Record<string, number>,
  prompts: IqPrompt[]
): IqReadinessResult {
  const tenetOrder: IqTenetId[] = ['insight', 'mission', 'journey'];
  let totalScore = 0;
  let answeredCount = 0;

  const tenets: IqTenetEvaluation[] = tenetOrder.map((tenetId) => {
    const groupPrompts = prompts.filter((p) => p.tenetId === tenetId);
    let groupSum = 0;
    let groupAnswered = 0;

    for (const prompt of groupPrompts) {
      const value = answers[prompt.id];
      if (typeof value === 'number' && value >= 1 && value <= 4) {
        groupSum += value;
        groupAnswered += 1;
        totalScore += value;
        answeredCount += 1;
      }
    }

    return {
      tenetId,
      tenetTitle: TENET_GUIDANCE[tenetId].title,
      answered: groupAnswered,
      total: groupPrompts.length,
      band: groupAnswered > 0 ? bandFromAverage(groupSum / groupAnswered) : null,
    };
  });

  const overallBand = answeredCount > 0 ? bandFromAverage(totalScore / answeredCount) : null;

  // Determine lowest-scoring answered tenet for tailored recommendations
  let priorityTenetId: IqTenetId = 'insight';
  let lowestAverage = Infinity;

  for (const tenetId of tenetOrder) {
    const groupPrompts = prompts.filter((p) => p.tenetId === tenetId);
    const values = groupPrompts
      .map((p) => answers[p.id])
      .filter((v): v is number => typeof v === 'number' && v >= 1 && v <= 4);
    if (values.length > 0) {
      const avg = values.reduce((acc, v) => acc + v, 0) / values.length;
      if (avg < lowestAverage) {
        lowestAverage = avg;
        priorityTenetId = tenetId;
      }
    }
  }

  const recommendation = TENET_GUIDANCE[priorityTenetId];
  const recommendedServices = recommendation.serviceSlugs
    .map((slug) => ADVISORY_SERVICES.find((s) => s.slug === slug))
    .filter((s): s is AdvisoryService => Boolean(s));
  const recommendedProgrammes = recommendation.programmeSlugs
    .map((slug) => PROGRAMMES.find((p) => p.slug === slug))
    .filter((p): p is ProgrammeItem => Boolean(p));

  return {
    answeredCount,
    totalCount: prompts.length,
    isComplete: answeredCount === prompts.length,
    overallBand,
    tenets,
    priorityTenetId,
    guidanceSummary: recommendation.summary,
    recommendedServices,
    recommendedProgrammes,
  };
}

export interface ParsedRoute {
  page:
    | 'home'
    | 'about'
    | 'advisory'
    | 'advisory-service'
    | 'learning'
    | 'programme'
    | 'thought-leadership'
    | 'article'
    | 'news-events'
    | 'contact';
  slug?: string;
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
  if (clean === '/advisory') {
    return { page: 'advisory', meta: PAGE_METADATA['/advisory'], activeNavPath: '/advisory' };
  }
  if (clean.startsWith('/advisory/')) {
    const slug = clean.slice('/advisory/'.length);
    const service = ADVISORY_SERVICES.find((item) => item.slug === slug) ?? ADVISORY_SERVICES[1];
    return {
      page: 'advisory-service',
      slug: service.slug,
      meta: {
        title: `${service.title} | Institute of Business Mu'amalah`,
        description: service.summary,
      },
      activeNavPath: '/advisory',
    };
  }
  if (clean === '/learning') {
    return { page: 'learning', meta: PAGE_METADATA['/learning'], activeNavPath: '/learning' };
  }
  if (clean === '/programmes' || clean.startsWith('/programmes/')) {
    const slug = clean.startsWith('/programmes/')
      ? clean.slice('/programmes/'.length)
      : PROGRAMMES[0].slug;
    const programme = PROGRAMMES.find((item) => item.slug === slug) ?? PROGRAMMES[0];
    return {
      page: 'programme',
      slug: programme.slug,
      meta: {
        title: `${programme.title} | Institute of Business Mu'amalah`,
        description: programme.overview,
      },
      activeNavPath: '/learning',
    };
  }
  if (clean === '/thought-leadership') {
    return {
      page: 'thought-leadership',
      meta: PAGE_METADATA['/thought-leadership'],
      activeNavPath: '/thought-leadership',
    };
  }
  if (clean.startsWith('/thought-leadership/')) {
    const slug = clean.slice('/thought-leadership/'.length);
    return {
      page: 'article',
      slug,
      meta: {
        title: `${SAMPLE_ARTICLE.title} | Institute of Business Mu'amalah`,
        description: SAMPLE_ARTICLE.dek,
      },
      activeNavPath: '/thought-leadership',
    };
  }
  if (clean === '/news-events') {
    return {
      page: 'news-events',
      meta: PAGE_METADATA['/news-events'],
      activeNavPath: '/news-events',
    };
  }
  if (clean === '/contact') {
    return { page: 'contact', meta: PAGE_METADATA['/contact'], activeNavPath: '/contact' };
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
      return [{ label: 'Home', path: '/' }, { label: 'About' }];
    case 'advisory':
      return [{ label: 'Home', path: '/' }, { label: 'Advisory' }];
    case 'advisory-service': {
      const service =
        ADVISORY_SERVICES.find((item) => item.slug === route.slug) ?? ADVISORY_SERVICES[1];
      return [
        { label: 'Home', path: '/' },
        { label: 'Advisory', path: '/advisory' },
        { label: service.title },
      ];
    }
    case 'learning':
      return [{ label: 'Home', path: '/' }, { label: 'Learning and Development' }];
    case 'programme': {
      const programme = PROGRAMMES.find((item) => item.slug === route.slug) ?? PROGRAMMES[0];
      return [
        { label: 'Home', path: '/' },
        { label: 'Learning and Development', path: '/learning' },
        { label: programme.title },
      ];
    }
    case 'thought-leadership':
      return [{ label: 'Home', path: '/' }, { label: 'Thought Leadership' }];
    case 'article':
      return [
        { label: 'Home', path: '/' },
        { label: 'Thought Leadership', path: '/thought-leadership' },
        { label: SAMPLE_ARTICLE.title },
      ];
    case 'news-events':
      return [{ label: 'Home', path: '/' }, { label: 'News and Events' }];
    case 'contact':
      return [{ label: 'Home', path: '/' }, { label: 'Contact' }];
    default:
      return [];
  }
}
