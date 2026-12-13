import type { KnowledgeItem, ProgrammeItem } from '../data/instituteData';
import type { SiteIdentityConfig } from './mediaLinks';

export type NewsletterSector =
  | 'Corporate & Islamic Finance'
  | 'University & Academic'
  | 'Government & Regulator'
  | 'NGO & Waqf Institution'
  | 'Community & Professional';

export const NEWSLETTER_SECTORS: NewsletterSector[] = [
  'Corporate & Islamic Finance',
  'University & Academic',
  'Government & Regulator',
  'NGO & Waqf Institution',
  'Community & Professional',
];

export const NEWSLETTER_TOPIC_OPTIONS = [
  'Executive Training',
  'Applied Research',
  'Governance & Waqf',
  'Halal Ecosystem',
  'Upcoming Seminars',
] as const;

export interface NewsletterPollOption {
  id: string;
  label: string;
  baselineVotes: number;
}

export interface NewsletterQuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface NewsletterAccordionBrief {
  id: string;
  kicker: string;
  title: string;
  summary: string;
  details: string[];
  ctaLabel?: string;
  ctaPath?: string;
}

export interface NewsletterDynamicRecommendation {
  sector: NewsletterSector;
  headline: string;
  rationale: string;
  programmeHint: string;
  actionLabel: string;
  actionPath: string;
}

export interface NewsletterEdition {
  id: string;
  issueNumber: string;
  dateLabel: string;
  readTime: string;
  title: string;
  subtitle: string;
  editorNote: string;
  countdownLabel: string;
  countdownEventTitle: string;
  countdownTargetIso: string;
  countdownVenue: string;
  pollId: string;
  pollQuestion: string;
  pollPrompt: string;
  pollOptions: NewsletterPollOption[];
  quizTitle: string;
  quizIntro: string;
  quizQuestions: NewsletterQuizQuestion[];
  briefingAccordions: NewsletterAccordionBrief[];
  recommendations: NewsletterDynamicRecommendation[];
  featuredVideoId: string;
}

export interface NewsletterSubscriberRecord {
  id: string;
  name: string;
  email: string;
  organisation: string;
  sector: NewsletterSector;
  preferredTopics: string[];
  sourceIssueId: string;
  status: 'subscribed' | 'unsubscribed';
  createdAt: string;
  updatedAt: string;
}

export interface NewsletterFeedbackRecord {
  id: string;
  issueId: string;
  pollId: string;
  selectedOptionId: string;
  sector: string;
  quizScore: number;
  quizTotal: number;
  feedbackNote: string;
  createdAt: string;
}

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

export interface PollTallyItem {
  id: string;
  label: string;
  votes: number;
  percentage: number;
}

export interface QuizEvaluationResult {
  answeredCount: number;
  correctCount: number;
  totalCount: number;
  percentage: number;
  completed: boolean;
  masteryBand: 'introductory' | 'proficient' | 'distinguished';
}

export const NEWSLETTER_EDITIONS: NewsletterEdition[] = [
  {
    id: 'issue-04-2026',
    issueNumber: 'Issue 04',
    dateLabel: 'December 2026',
    readTime: '5 min interactive briefing',
    title: 'Governance, Waqf Stewardship & Institutional Capability',
    subtitle:
      'Interactive quarterly digest for boards, researchers, and training leads across the Islamic Finance and Halal sectors.',
    editorNote:
      'Rather than sending a passive PDF attachment, this interactive edition lets you vote on upcoming 2027 workshops, test governance readiness in 90 seconds, explore tailored programmes for your sector, and export a static email fallback for institutional distribution.',
    countdownLabel: 'Next Executive Briefing Registration Cutoff',
    countdownEventTitle: 'Governance & Risk Stewardship in Islamic Social Finance',
    countdownTargetIso: '2027-01-21T09:00:00+08:00',
    countdownVenue: 'Shah Alam, Selangor & Live Online Cohort',
    pollId: 'poll-q1-2027-priority',
    pollQuestion: 'Which executive learning priority should InQ schedule first in Q1 2027?',
    pollPrompt: 'Cast one vote to shape next quarter’s open-enrolment calendar and Moodle cohort.',
    pollOptions: [
      { id: 'shariah-governance', label: 'Shariah Governance & Board Risk Oversight', baselineVotes: 38 },
      { id: 'waqf-stewardship', label: 'Waqf, Zakat & Charitable Fund Governance', baselineVotes: 31 },
      { id: 'halal-assurance', label: 'Halal Supply Chain Integrity & Audit Readiness', baselineVotes: 22 },
      { id: 'applied-policy', label: 'Applied Socioeconomic & Policy Impact Research', baselineVotes: 17 },
    ],
    quizTitle: 'Mu’amalah Governance Pulse Check',
    quizIntro:
      'Three concise scenario checks drawn from InQ’s Category C institutional governance curriculum.',
    quizQuestions: [
      {
        id: 'q4-1',
        prompt:
          'When an institutional training provider advertises a proposed programme before formal regulatory approval, what standard applies under InQ’s integrity policy?',
        options: [
          'Label it clearly as a proposed service area and advertise accreditation only once formally approved',
          'Use provisional accreditation badges while awaiting partner review',
          'List external university names to imply joint endorsement',
        ],
        correctIndex: 0,
        explanation:
          'Institutional credibility requires transparent positioning: proposed programmes are presented as scoping areas, and accreditation or certification is stated only where formally approved.',
      },
      {
        id: 'q4-2',
        prompt:
          'Which governance safeguard is most essential when managing charitable or waqf endowment funds for a foundation board?',
        options: [
          'Informal verbal approval of disbursements by a single committee member',
          'Segregated fund accounting, documented disbursement criteria, and periodic independent audit review',
          'Commingling endowment principal with short-term operating expenses',
        ],
        correctIndex: 1,
        explanation:
          'Stewardship of waqf and charitable funds rests on fiduciary ring-fencing, documented Shariah-aligned disbursement rules, and transparent audit trails.',
      },
      {
        id: 'q4-3',
        prompt:
          'For organisations operating without an internal Knowledge Centre, how is InQ’s digital platform designed to support them?',
        options: [
          'As a central knowledge repository pairing open policy briefs with Moodle and Google Classroom cohorts',
          'Exclusively through printed binders shipped once a year',
          'Only for in-person workshops with no digital follow-up',
        ],
        correctIndex: 0,
        explanation:
          'Where Knowledge Centres exist, InQ supports them as learning hubs; where they do not, the platform serves directly as the organisation’s central knowledge repository.',
      },
    ],
    briefingAccordions: [
      {
        id: 'acc-board-oversight',
        kicker: 'Governance Note',
        title: 'Key 2027 priorities for board accountability and risk committees',
        summary:
          'Practical governance checklists for directors overseeing Islamic financial services, foundations, and halal enterprises.',
        details: [
          'Align board risk appetite statements with transparent Shariah compliance checkpoints and clear escalation pathways.',
          'Establish annual competency reviews linking executive training hours directly to operational governance gaps.',
        ],
        ctaLabel: 'Explore Advisory Services',
        ctaPath: '/research-consultancy',
      },
      {
        id: 'acc-learning-routes',
        kicker: 'Digital Learning',
        title: 'How Moodle and Google Classroom cohorts work together',
        summary:
          'Clear pathways for self-paced structured modules alongside interactive institutional cohort workshops.',
        details: [
          'Moodle hosts structured online modules, readings, and progress tracking for learners and institutional members.',
          'Google Classroom supports live institutional cohorts, workshop case briefs, and facilitator feedback with guided onboarding.',
        ],
        ctaLabel: 'View Learning Portals',
        ctaPath: '/training#learning-portals',
      },
      {
        id: 'acc-email-fallback',
        kicker: 'Distribution Format',
        title: 'Email client compatibility & static HTML fallback guidance',
        summary:
          'Why interactive web editions pair with table-safe email HTML for Outlook, Gmail, Mailjet, and MailerLite.',
        details: [
          'Email clients vary widely in support for interactive forms, live timers, and carousels (AMP/CSS interactivity).',
          'Switch to the Email Fallback Preview tab above to copy clean static HTML with direct web links back to every poll, quiz, and seminar card.',
        ],
      },
    ],
    recommendations: [
      {
        sector: 'Corporate & Islamic Finance',
        headline: 'Tailor-Made Executive Governance & Islamic Wealth Cohorts',
        rationale:
          'Equip senior managers and Shariah committees with applied case studies in risk oversight, mu’amalah structuring, and ethical financial leadership.',
        programmeHint: 'Recommended Category A & B · Blended Moodle + Executive Workshop',
        actionLabel: 'Browse Corporate Programmes',
        actionPath: '/training',
      },
      {
        sector: 'University & Academic',
        headline: 'Joint Applied Research & Curriculum Knowledge Transfer',
        rationale:
          'Partner with InQ fellows on socioeconomic studies, survey methodology, training-of-trainers seminars, and co-authored policy briefs.',
        programmeHint: 'Recommended Category D · Research Collaboration & Seminars',
        actionLabel: 'Review Research Capabilities',
        actionPath: '/research-consultancy',
      },
      {
        sector: 'Government & Regulator',
        headline: 'Policy Evaluation, Feasibility Studies & Institutional Capacity',
        rationale:
          'Commission evidence-based policy assessments and institutional training needs diagnostics across public and statutory agencies.',
        programmeHint: 'Recommended Category C & E · Policy Studies & Capacity Building',
        actionLabel: 'Explore Research & Advisory',
        actionPath: '/research-consultancy',
      },
      {
        sector: 'NGO & Waqf Institution',
        headline: 'Charitable Fund Stewardship & Accountability Frameworks',
        rationale:
          'Strengthen trustee governance, donor reporting, and impact evaluation for waqf boards, zakat agencies, and civil society organisations.',
        programmeHint: 'Recommended Category C · Governance & Institutional Management',
        actionLabel: 'Discuss an Advisory Mandate',
        actionPath: '/knowledge-hub?service=Institutional+Advisory#enquiry-form',
      },
      {
        sector: 'Community & Professional',
        headline: 'Lifelong Financial Literacy & Open Knowledge Briefings',
        rationale:
          'Join open seminar recordings on YouTube, practical Islamic personal finance sessions, and community learning workshops.',
        programmeHint: 'Recommended Category B · Financial Literacy & Seminars',
        actionLabel: 'Explore Upcoming Seminars',
        actionPath: '/knowledge-hub#events',
      },
    ],
    featuredVideoId: 'kh-vid-01',
  },
  {
    id: 'issue-03-2026',
    issueNumber: 'Issue 03',
    dateLabel: 'September 2026',
    readTime: '4 min interactive briefing',
    title: 'Halal Ecosystem Assurance & Institutional Readiness',
    subtitle:
      'Field insights on SME halal compliance capacity, supply chain verification, and sector training pathways.',
    editorNote:
      'This archive edition captures our Q3 institutional briefing on Halal supply chain standards, practical SME readiness diagnostics, and university-industry training partnerships.',
    countdownLabel: 'Next Halal Governance Workshop Window',
    countdownEventTitle: 'Institutional Training Needs Assessment & Halal Compliance Clinic',
    countdownTargetIso: '2027-02-18T09:30:00+08:00',
    countdownVenue: 'Klang Valley & Online Cohort via Google Classroom',
    pollId: 'poll-halal-format',
    pollQuestion: 'Which delivery format works best for your team’s Halal & compliance upskilling?',
    pollPrompt: 'Help us calibrate cohort length and online/in-person balance.',
    pollOptions: [
      { id: 'half-day-clinic', label: 'Half-day live online compliance clinic', baselineVotes: 44 },
      { id: 'two-day-workshop', label: '2-day in-person institutional workshop', baselineVotes: 29 },
      { id: 'self-paced-moodle', label: 'Self-paced modular track on Moodle', baselineVotes: 35 },
      { id: 'custom-inhouse', label: 'Custom in-house training needs audit', baselineVotes: 19 },
    ],
    quizTitle: 'Halal Assurance Readiness Check',
    quizIntro: 'Three quick diagnostics on institutional readiness and training-of-trainers design.',
    quizQuestions: [
      {
        id: 'q3-1',
        prompt:
          'What is the recommended first step before rolling out an organisation-wide Halal compliance training programme?',
        options: [
          'Conduct an institutional training needs assessment mapped to operational roles',
          'Assign identical generic slides to every department regardless of function',
          'Wait until an external audit finding is issued',
        ],
        correctIndex: 0,
        explanation:
          'Role-specific training needs assessments ensure procurement, QA, and executive teams receive targeted competencies rather than generic overviews.',
      },
      {
        id: 'q3-2',
        prompt:
          'Why do institutions pair internal Training of Trainers (ToT) cohorts with digital knowledge repositories?',
        options: [
          'To sustain consistent standards across branches without relying on one-off external sessions',
          'To eliminate the need for periodic compliance updates',
          'To replace documented SOPs entirely',
        ],
        correctIndex: 0,
        explanation:
          'Training internal facilitators while maintaining an updated digital repository multiplies institutional capacity across departments.',
      },
      {
        id: 'q3-3',
        prompt:
          'Which research output helps industry associations measure whether SME Halal training improves audit pass rates?',
        options: [
          'Programme monitoring and longitudinal impact evaluation studies',
          'Unstructured attendance counts alone',
          'Promotional press releases',
        ],
        correctIndex: 0,
        explanation:
          'Structured monitoring and impact evaluation translates training participation into measurable operational and audit outcomes.',
      },
    ],
    briefingAccordions: [
      {
        id: 'acc-halal-sme',
        kicker: 'Sector Insight',
        title: 'Bridging compliance documentation gaps for growing Halal SMEs',
        summary:
          'How structured checklists and cohort coaching shorten readiness cycles without excessive consultancy overhead.',
        details: [
          'Focus initial training on supplier traceability logs, internal halal committee charters, and corrective action tracking.',
          'Use Google Classroom cohort assignments so compliance officers complete real templates during the workshop.',
        ],
        ctaLabel: 'View Category E Programmes',
        ctaPath: '/training',
      },
      {
        id: 'acc-research-partnerships',
        kicker: 'Applied Research',
        title: 'Co-designing socioeconomic and Halal sector feasibility studies',
        summary:
          'Structured methodology covering quantitative surveys, qualitative interviews, and policy brief publication.',
        details: [
          'InQ collaborates with universities, associations, and agencies on evidence-based baseline and impact assessments.',
        ],
        ctaLabel: 'Explore Research Services',
        ctaPath: '/research-consultancy',
      },
    ],
    recommendations: [
      {
        sector: 'Corporate & Islamic Finance',
        headline: 'Halal Industry Financing & Supply Chain Risk Briefings',
        rationale:
          'Align relationship managers and risk analysts with operational realities across Malaysia’s Halal SME ecosystem.',
        programmeHint: 'Recommended Category B & E · Custom Institutional Workshop',
        actionLabel: 'Request Corporate Scoping',
        actionPath: '/knowledge-hub?service=Training+Programme#enquiry-form',
      },
      {
        sector: 'University & Academic',
        headline: 'Training of Trainers & Applied Field Studies',
        rationale:
          'Connect faculty researchers with industry associations on practical Halal ecosystem evaluations.',
        programmeHint: 'Recommended Category D · Education & Knowledge Development',
        actionLabel: 'Explore Research Collaboration',
        actionPath: '/research-consultancy',
      },
      {
        sector: 'Government & Regulator',
        headline: 'Ecosystem Readiness Diagnostics & Policy Briefs',
        rationale:
          'Evidence-led baseline assessments to guide public sector SME enablement grants and capacity programmes.',
        programmeHint: 'Recommended Category E · Institutional Capacity Building',
        actionLabel: 'Discuss a Policy Study',
        actionPath: '/knowledge-hub?service=Research+Collaboration#enquiry-form',
      },
      {
        sector: 'NGO & Waqf Institution',
        headline: 'Community Enterprise Capacity & Micro-Halal Literacy',
        rationale:
          'Practical workshops helping community-based micro-entrepreneurs adopt accountable record-keeping and compliance basics.',
        programmeHint: 'Recommended Category B & D · Community Workshops',
        actionLabel: 'Plan a Community Cohort',
        actionPath: '/training',
      },
      {
        sector: 'Community & Professional',
        headline: 'Open Seminars on Halal Assurance & Ethical Commerce',
        rationale:
          'Access recorded briefings and upcoming workshops covering practical mu’amalah standards in everyday business.',
        programmeHint: 'Knowledge Hub · Video Briefings & Events',
        actionLabel: 'Watch Seminar Briefings',
        actionPath: '/knowledge-hub#video-gallery',
      },
    ],
    featuredVideoId: 'kh-vid-02',
  },
  {
    id: 'issue-02-2026',
    issueNumber: 'Issue 02',
    dateLabel: 'June 2026',
    readTime: '4 min interactive briefing',
    title: 'Islamic Wealth Literacy & Practical Financial Capability',
    subtitle:
      'Foundational literacy frameworks for households, professionals, and institutional HR wellbeing programmes.',
    editorNote:
      'Explore how structured Islamic financial literacy programmes bridge conceptual mu’amalah principles with practical budgeting, takaful protection, and ethical estate planning.',
    countdownLabel: 'Next Financial Literacy Cohort Intake',
    countdownEventTitle: 'Practical Islamic Wealth Management & Organisational Financial Literacy',
    countdownTargetIso: '2027-03-11T14:00:00+08:00',
    countdownVenue: 'Online via Moodle & Google Classroom',
    pollId: 'poll-wealth-focus',
    pollQuestion: 'Which financial literacy topic generates the highest demand in your organisation?',
    pollPrompt: 'Vote to guide upcoming Category B open briefings and downloadable workbooks.',
    pollOptions: [
      { id: 'personal-budgeting', label: 'Shariah-aligned personal financial planning & debt resilience', baselineVotes: 41 },
      { id: 'islamic-estate', label: 'Estate planning, hibah, wasiyyah & faraid literacy', baselineVotes: 49 },
      { id: 'org-finance', label: 'Financial management for non-finance institutional leaders', baselineVotes: 27 },
      { id: 'takaful-protection', label: 'Risk protection & takaful fundamentals for staff', baselineVotes: 23 },
    ],
    quizTitle: 'Islamic Financial Literacy Quick Check',
    quizIntro: 'Test core concepts from InQ’s Category B Financial Literacy & Management track.',
    quizQuestions: [
      {
        id: 'q2-1',
        prompt:
          'How does InQ (Knowledge & Professional Development) position its Islamic wealth education relative to commercial wealth advisory?',
        options: [
          'As an independent professional training, education, and research organisation separate from InQ Wealth Advisory',
          'As a product-sales channel tied to specific investment funds',
          'As a retail brokerage platform',
        ],
        correctIndex: 0,
        explanation:
          'InQ Knowledge & Professional Development operates independently as an education, training, and applied research platform, distinct from InQ Wealth Advisory.',
      },
      {
        id: 'q2-2',
        prompt:
          'Which element makes workplace financial literacy sessions measurably effective for participants?',
        options: [
          'Actionable worksheets, real Malaysian household scenarios, and post-session self-check exercises',
          'Dense regulatory statutes read verbatim without practical examples',
          'Single 15-minute awareness slides with no practical tools',
        ],
        correctIndex: 0,
        explanation:
          'Practical learning outcomes depend on applied tools and realistic scenarios participants can use immediately after the workshop.',
      },
      {
        id: 'q2-3',
        prompt:
          'Which core pillar of Islamic wealth management focuses on structured asset transfer and family continuity?',
        options: [
          'Wealth distribution (faraid, wasiyyah, hibah, and waqf planning)',
          'Short-term speculative trading',
          'Unsecured consumer credit expansion',
        ],
        correctIndex: 0,
        explanation:
          'Comprehensive Islamic wealth literacy balances creation, protection, purification (zakat), and orderly distribution.',
      },
    ],
    briefingAccordions: [
      {
        id: 'acc-workplace-literacy',
        kicker: 'Category B Highlight',
        title: 'Structuring workplace Islamic financial wellbeing series',
        summary:
          'Modular 3-part series adaptable for corporate staff, university final-year students, and civil servants.',
        details: [
          'Part 1 covers cash-flow resilience and Shariah-compliant obligations; Part 2 addresses protection and takaful; Part 3 introduces estate and waqf planning.',
        ],
        ctaLabel: 'Browse Financial Literacy Track',
        ctaPath: '/training',
      },
      {
        id: 'acc-flipbook-web',
        kicker: 'Interactive Format',
        title: 'Using web-based quarterly editions to engage institutional partners',
        summary:
          'Interactive web editions deliver higher engagement than static attachments while remaining easy to archive.',
        details: [
          'Readers can switch editions, vote in live polls, complete knowledge checks, and jump directly to seminar registration without leaving the browser.',
        ],
      },
    ],
    recommendations: [
      {
        sector: 'Corporate & Islamic Finance',
        headline: 'Employee Financial Wellbeing & Wealth Literacy Series',
        rationale:
          'Offer non-sales, independent Islamic financial planning workshops tailored for HR wellbeing calendars.',
        programmeHint: 'Recommended Category B · In-Person or Online Executive Series',
        actionLabel: 'Enquire for Your Team',
        actionPath: '/knowledge-hub?service=Training+Programme#enquiry-form',
      },
      {
        sector: 'University & Academic',
        headline: 'Graduate Financial Readiness & Mu’amalah Seminars',
        rationale:
          'Prepare graduating cohorts with practical ethical finance and career-ready governance literacy.',
        programmeHint: 'Recommended Category B & D · Campus Seminars',
        actionLabel: 'Explore University Programmes',
        actionPath: '/training',
      },
      {
        sector: 'Government & Regulator',
        headline: 'Public Financial Capability Research & Workshops',
        rationale:
          'Measure household financial resilience through survey studies and targeted civil service briefings.',
        programmeHint: 'Recommended Category B · Research & Capacity Building',
        actionLabel: 'Review Research Capabilities',
        actionPath: '/research-consultancy',
      },
      {
        sector: 'NGO & Waqf Institution',
        headline: 'Community Zakat, Waqf & Family Financial Literacy',
        rationale:
          'Equip community leaders to run accessible, culturally grounded financial resilience sessions.',
        programmeHint: 'Recommended Category B & C · Community Cohorts',
        actionLabel: 'Discuss Community Partnership',
        actionPath: '/knowledge-hub?service=Training+Programme#enquiry-form',
      },
      {
        sector: 'Community & Professional',
        headline: 'Self-Paced Literacy Modules & Open Video Briefings',
        rationale:
          'Start with InQ’s open Knowledge Hub briefs and structured online learning modules.',
        programmeHint: 'Recommended Category B · Moodle Self-Paced',
        actionLabel: 'Explore Training & Education',
        actionPath: '/training',
      },
    ],
    featuredVideoId: 'kh-vid-01',
  },
];

export function computeCountdownParts(targetIso: string, nowMs: number = Date.now()): CountdownParts {
  const targetMs = Date.parse(targetIso);
  if (!Number.isFinite(targetMs) || targetMs <= nowMs) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  const diffSec = Math.floor((targetMs - nowMs) / 1000);
  const days = Math.floor(diffSec / 86400);
  const hours = Math.floor((diffSec % 86400) / 3600);
  const minutes = Math.floor((diffSec % 3600) / 60);
  const seconds = diffSec % 60;
  return { days, hours, minutes, seconds, expired: false };
}

export function calculatePollTallies(
  options: NewsletterPollOption[],
  userSelectedOptionId: string | null,
  extraCounts?: Record<string, number>
): { totalVotes: number; items: PollTallyItem[] } {
  const rawCounts = options.map((opt) => {
    const extra = extraCounts?.[opt.id] ?? 0;
    const userBoost = userSelectedOptionId === opt.id ? 1 : 0;
    return {
      id: opt.id,
      label: opt.label,
      votes: Math.max(0, opt.baselineVotes + extra + userBoost),
    };
  });

  const totalVotes = rawCounts.reduce((acc, item) => acc + item.votes, 0);
  const items: PollTallyItem[] = rawCounts.map((item) => ({
    ...item,
    percentage: totalVotes > 0 ? Math.round((item.votes / totalVotes) * 100) : 0,
  }));

  return { totalVotes, items };
}

export function evaluateQuizAnswers(
  questions: NewsletterQuizQuestion[],
  selectedAnswers: Record<string, number>
): QuizEvaluationResult {
  const totalCount = questions.length;
  let answeredCount = 0;
  let correctCount = 0;

  for (const q of questions) {
    const picked = selectedAnswers[q.id];
    if (typeof picked === 'number') {
      answeredCount += 1;
      if (picked === q.correctIndex) {
        correctCount += 1;
      }
    }
  }

  const percentage = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
  const completed = totalCount > 0 && answeredCount === totalCount;
  const masteryBand: QuizEvaluationResult['masteryBand'] =
    percentage >= 85 ? 'distinguished' : percentage >= 60 ? 'proficient' : 'introductory';

  return {
    answeredCount,
    correctCount,
    totalCount,
    percentage,
    completed,
    masteryBand,
  };
}

export function clampCarouselIndex(index: number, total: number): number {
  if (total <= 0) return 0;
  return ((index % total) + total) % total;
}

export function isValidNewsletterEmail(email: string): boolean {
  const trimmed = email.trim();
  if (trimmed.length < 5 || trimmed.length > 160) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface NewsletterSpotlightSlide {
  id: string;
  kind: 'Programme' | 'Publication' | 'Policy Brief' | 'Report' | 'Video';
  kicker: string;
  title: string;
  summary: string;
  meta: string;
  ctaLabel: string;
  ctaPath: string;
}

export function buildSpotlightSlides(
  programmes: ProgrammeItem[],
  knowledgeItems: KnowledgeItem[]
): NewsletterSpotlightSlide[] {
  const slides: NewsletterSpotlightSlide[] = [];

  for (const prog of programmes.slice(0, 3)) {
    slides.push({
      id: `prog-${prog.id}`,
      kind: 'Programme',
      kicker: `Category ${prog.categoryCode} · ${prog.platformRoute}`,
      title: prog.title,
      summary: prog.summary,
      meta: `${prog.deliveryFormat} · ${prog.duration}`,
      ctaLabel: 'Explore programme',
      ctaPath: '/training',
    });
  }

  for (const item of knowledgeItems.slice(0, 3)) {
    slides.push({
      id: `kh-${item.id}`,
      kind: item.type,
      kicker: `${item.type} · ${item.topic}`,
      title: item.title,
      summary: item.summary,
      meta: `${item.date} · ${item.readTimeOrDuration}`,
      ctaLabel: item.type === 'Video' ? 'Watch briefing' : 'Read publication',
      ctaPath: `/knowledge-hub?item=${encodeURIComponent(item.id)}#publications`,
    });
  }

  return slides;
}

/**
 * Generates table-safe static HTML email markup with explicit web fallback links
 * for email marketing platforms (Mailjet, MailerLite, HubSpot, Mailmodo) and
 * restrictive email clients (Outlook, Apple Mail, Gmail).
 */
export function buildStaticEmailHtml(
  edition: NewsletterEdition,
  siteIdentity: SiteIdentityConfig,
  slides: NewsletterSpotlightSlide[],
  webEditionUrl: string
): string {
  const safeOrg = escapeHtml(siteIdentity.fullName);
  const safeTagline = escapeHtml(siteIdentity.tagline);
  const safeUrl = escapeHtml(webEditionUrl);
  const safeTitle = escapeHtml(edition.title);
  const safeSubtitle = escapeHtml(edition.subtitle);
  const safeIssue = escapeHtml(`${edition.issueNumber} · ${edition.dateLabel}`);
  const safePollQ = escapeHtml(edition.pollQuestion);
  const safeEvent = escapeHtml(edition.countdownEventTitle);
  const safeVenue = escapeHtml(edition.countdownVenue);

  const pollLinksHtml = edition.pollOptions
    .map(
      (opt) =>
        `<tr><td style="padding:6px 0;"><a href="${safeUrl}" style="display:block;padding:10px 14px;border:1px solid #CBD5E1;border-radius:4px;color:#0B2545;text-decoration:none;font-size:14px;font-weight:600;background:#F8FAFC;">&#9744; ${escapeHtml(
          opt.label
        )} &rarr; Vote online</a></td></tr>`
    )
    .join('\n');

  const spotlightRowsHtml = slides
    .slice(0, 3)
    .map(
      (slide) => `<tr>
        <td style="padding:14px 16px;border:1px solid #CBD5E1;border-radius:4px;background:#FFFFFF;">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#8A6D1D;">${escapeHtml(
            slide.kicker
          )}</div>
          <div style="margin-top:4px;font-family:Georgia,serif;font-size:17px;font-weight:700;color:#0B2545;">${escapeHtml(
            slide.title
          )}</div>
          <div style="margin-top:6px;font-size:14px;line-height:1.55;color:#334155;">${escapeHtml(
            slide.summary
          )}</div>
          <div style="margin-top:8px;font-size:12px;color:#64748B;">${escapeHtml(slide.meta)}</div>
        </td>
      </tr>
      <tr><td style="height:10px;"></td></tr>`
    )
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeOrg} — ${safeTitle}</title>
</head>
<body style="margin:0;padding:0;background-color:#F1F5F9;font-family:Arial,Helvetica,sans-serif;color:#242F41;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F1F5F9;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#FFFFFF;border:1px solid #CBD5E1;border-radius:4px;overflow:hidden;">
          <tr>
            <td style="background-color:#0B2545;padding:24px 28px;color:#FFFFFF;">
              <div style="font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#DEC084;">${safeOrg} &middot; ${safeIssue}</div>
              <h1 style="margin:10px 0 8px 0;font-family:Georgia,serif;font-size:24px;line-height:1.25;color:#FFFFFF;">${safeTitle}</h1>
              <p style="margin:0;font-size:14px;line-height:1.6;color:#E2E8F0;">${safeSubtitle}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:14px 28px;background-color:#FAF5E8;border-bottom:1px solid #E2E8F0;font-size:13px;color:#0B2545;">
              <strong>Interactive web edition:</strong> Want to vote live, spin the programme carousel, and take the 3-question quiz?
              <a href="${safeUrl}" style="color:#8A6D1D;font-weight:700;text-decoration:underline;">Open interactive edition &rarr;</a>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 28px;">
              <div style="font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#8A6D1D;">Upcoming Seminar Spotlight</div>
              <h2 style="margin:6px 0 4px 0;font-family:Georgia,serif;font-size:19px;color:#0B2545;">${safeEvent}</h2>
              <p style="margin:0 0 14px 0;font-size:14px;color:#475569;">${safeVenue}</p>
              <a href="${safeUrl}" style="display:inline-block;padding:11px 18px;background-color:#8A6D1D;color:#FFFFFF;text-decoration:none;font-size:14px;font-weight:700;border-radius:4px;">View Countdown &amp; Register Interest</a>
            </td>
          </tr>
          <tr>
            <td style="padding:0 28px 24px 28px;">
              <div style="border-top:1px solid #E2E8F0;padding-top:20px;">
                <div style="font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#8A6D1D;">Reader Poll (Click to Vote Online)</div>
                <p style="margin:6px 0 12px 0;font-family:Georgia,serif;font-size:17px;font-weight:700;color:#0B2545;">${safePollQ}</p>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                  ${pollLinksHtml}
                </table>
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:0 28px 24px 28px;">
              <div style="border-top:1px solid #E2E8F0;padding-top:20px;">
                <div style="font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#8A6D1D;">Featured Programmes &amp; Briefs</div>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:12px;">
                  ${spotlightRowsHtml}
                </table>
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:18px 28px;background-color:#F8FAFC;border-top:1px solid #CBD5E1;font-size:12px;line-height:1.6;color:#475569;">
              <div style="font-family:Georgia,serif;font-style:italic;color:#0B2545;font-size:13px;">${safeTagline}</div>
              <div style="margin-top:6px;">${safeOrg} &middot; ${escapeHtml(
    siteIdentity.location
  )} &middot; <a href="mailto:${escapeHtml(siteIdentity.email)}" style="color:#0B2545;">${escapeHtml(
    siteIdentity.email
  )}</a></div>
              <div style="margin-top:6px;">Static fallback generated for Mailjet, MailerLite, HubSpot &amp; Mailmodo compatibility. <a href="${safeUrl}" style="color:#8A6D1D;">View full interactive edition</a></div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function formatSubscribersAsCsv(records: NewsletterSubscriberRecord[]): string {
  const headers = [
    'Name',
    'Email',
    'Organisation',
    'Sector',
    'Preferred Topics',
    'Source Issue',
    'Status',
    'Subscribed At',
  ];

  const escapeCsv = (value: string) => `"${String(value ?? '').replace(/"/g, '""')}"`;

  const rows = records.map((rec) =>
    [
      rec.name,
      rec.email,
      rec.organisation,
      rec.sector,
      rec.preferredTopics.join('; '),
      rec.sourceIssueId,
      rec.status,
      rec.createdAt,
    ]
      .map(escapeCsv)
      .join(',')
  );

  return [headers.map(escapeCsv).join(','), ...rows].join('\n');
}

/* ------------------------------------------------------------------ */
/* Interactive Readiness Scorecard & Programme Matcher (Pure Logic)   */
/* ------------------------------------------------------------------ */

export type ReadinessDimensionId = 'governance' | 'waqf' | 'literacy' | 'knowledge';

export interface ReadinessDimension {
  id: ReadinessDimensionId;
  label: string;
  shortLabel: string;
  description: string;
  lowHint: string;
  highHint: string;
}

export const READINESS_DIMENSIONS: ReadinessDimension[] = [
  {
    id: 'governance',
    label: 'Governance & Risk Oversight',
    shortLabel: 'Governance & Risk',
    description: 'Board charters, Shariah compliance checkpoints, and structured risk escalation.',
    lowHint: 'Ad-hoc oversight',
    highHint: 'Board-audited framework',
  },
  {
    id: 'waqf',
    label: 'Waqf & Charitable Fund Stewardship',
    shortLabel: 'Waqf & Fund Oversight',
    description: 'Ring-fenced accounting, documented disbursement rules, and trustee reporting.',
    lowHint: 'Informal tracking',
    highHint: 'Full fiduciary trail',
  },
  {
    id: 'literacy',
    label: 'Staff Financial & Wealth Literacy',
    shortLabel: 'Financial Literacy',
    description: 'Practical mu’amalah literacy, budgeting resilience, and ethical financial capability.',
    lowHint: 'No structured programme',
    highHint: 'Role-tailored curriculum',
  },
  {
    id: 'knowledge',
    label: 'Knowledge Sharing & Institutional Capacity',
    shortLabel: 'Knowledge Sharing',
    description: 'Internal Knowledge Centre workflows, Training of Trainers, and applied research.',
    lowHint: 'Siloed documentation',
    highHint: 'Active repository & ToT',
  },
];

export type ReadinessScores = Record<ReadinessDimensionId, number>;

export const DEFAULT_READINESS_SCORES: ReadinessScores = {
  governance: 3,
  waqf: 2,
  literacy: 3,
  knowledge: 3,
};

export type ReadinessBand = 'Foundational' | 'Developing' | 'Established' | 'Exemplary';

export type ReadinessServiceMatch =
  | 'Training Programme'
  | 'Institutional Advisory'
  | 'Research Collaboration';

export interface ReadinessEvaluationResult {
  clampedScores: ReadinessScores;
  averageScore: number;
  overallPercentage: number;
  maturityBand: ReadinessBand;
  priorityDimension: ReadinessDimension;
  matchedCategoryCode: string;
  matchedCategoryLabel: string;
  recommendedService: ReadinessServiceMatch;
  recommendationTitle: string;
  recommendationRationale: string;
  deliveryFormatHint: string;
  exploreLabel: string;
  explorePath: string;
}

export function clampReadinessScore(value: number): number {
  if (!Number.isFinite(value)) return 3;
  return Math.min(5, Math.max(1, Math.round(value)));
}

export function getReadinessLevelLabel(score: number): string {
  const clamped = clampReadinessScore(score);
  switch (clamped) {
    case 1:
      return 'Initial';
    case 2:
      return 'Emerging';
    case 3:
      return 'Developing';
    case 4:
      return 'Established';
    default:
      return 'Mature';
  }
}

export function evaluateReadinessScorecard(scores: ReadinessScores): ReadinessEvaluationResult {
  const clampedScores: ReadinessScores = {
    governance: clampReadinessScore(scores.governance),
    waqf: clampReadinessScore(scores.waqf),
    literacy: clampReadinessScore(scores.literacy),
    knowledge: clampReadinessScore(scores.knowledge),
  };

  const values = READINESS_DIMENSIONS.map((d) => clampedScores[d.id]);
  const total = values.reduce((sum, v) => sum + v, 0);
  const averageScore = Number((total / values.length).toFixed(2));
  const overallPercentage = Math.round((averageScore / 5) * 100);

  const maturityBand: ReadinessBand =
    averageScore >= 4.25
      ? 'Exemplary'
      : averageScore >= 3.25
        ? 'Established'
        : averageScore >= 2.25
          ? 'Developing'
          : 'Foundational';

  let priorityDimension = READINESS_DIMENSIONS[0];
  let lowestScore = clampedScores[priorityDimension.id];
  for (const dim of READINESS_DIMENSIONS) {
    if (clampedScores[dim.id] < lowestScore) {
      lowestScore = clampedScores[dim.id];
      priorityDimension = dim;
    }
  }

  if (averageScore >= 4.25) {
    return {
      clampedScores,
      averageScore,
      overallPercentage,
      maturityBand,
      priorityDimension,
      matchedCategoryCode: 'Category A',
      matchedCategoryLabel: 'Leadership & Professional Development',
      recommendedService: 'Research Collaboration',
      recommendationTitle: 'Executive Leadership Colloquium & Joint Applied Policy Research',
      recommendationRationale:
        'Your core governance and literacy controls are already mature. Partner with InQ fellows on executive foresight roundtables, joint impact studies, or sector policy briefs.',
      deliveryFormatHint: 'Executive dialogues · Co-authored policy briefs & feasibility studies',
      exploreLabel: 'Explore Research & Consultancy',
      explorePath: '/research-consultancy',
    };
  }

  if (priorityDimension.id === 'governance') {
    return {
      clampedScores,
      averageScore,
      overallPercentage,
      maturityBand,
      priorityDimension,
      matchedCategoryCode: 'Category C',
      matchedCategoryLabel: 'Governance & Institutional Management',
      recommendedService: 'Institutional Advisory',
      recommendationTitle: 'Board Governance, Risk Oversight & Accountability Mandate',
      recommendationRationale:
        'Strengthen board charters, risk registers, and Shariah compliance checkpoints through structured institutional advisory and committee workshops.',
      deliveryFormatHint: 'Institutional advisory diagnostic · Executive board workshop',
      exploreLabel: 'Explore Advisory Services',
      explorePath: '/research-consultancy',
    };
  }

  if (priorityDimension.id === 'waqf') {
    return {
      clampedScores,
      averageScore,
      overallPercentage,
      maturityBand,
      priorityDimension,
      matchedCategoryCode: 'Category C',
      matchedCategoryLabel: 'Governance & Institutional Management',
      recommendedService: 'Institutional Advisory',
      recommendationTitle: 'Waqf, Zakat & Charitable Fund Stewardship Framework',
      recommendationRationale:
        'Establish ring-fenced fund accounting, documented disbursement SOPs, and transparent audit reporting tailored for foundations, NGOs, and trustees.',
      deliveryFormatHint: 'Fund stewardship advisory · Trustee workshop via Google Classroom',
      exploreLabel: 'Explore Advisory Services',
      explorePath: '/research-consultancy',
    };
  }

  if (priorityDimension.id === 'literacy') {
    return {
      clampedScores,
      averageScore,
      overallPercentage,
      maturityBand,
      priorityDimension,
      matchedCategoryCode: 'Category B',
      matchedCategoryLabel: 'Financial Literacy & Management',
      recommendedService: 'Training Programme',
      recommendationTitle: 'Workplace Islamic Financial Literacy & Wealth Management Track',
      recommendationRationale:
        'Equip staff and institutional leaders with practical, non-sales Islamic personal planning, cash-flow stewardship, and organisational financial management skills.',
      deliveryFormatHint: 'Blended Moodle modules · In-person or online cohort workshops',
      exploreLabel: 'Browse Category B Programmes',
      explorePath: '/training',
    };
  }

  return {
    clampedScores,
    averageScore,
    overallPercentage,
    maturityBand,
    priorityDimension,
    matchedCategoryCode: 'Category D & E',
    matchedCategoryLabel: 'Education, Knowledge Development & Institutional Capacity',
    recommendedService: 'Training Programme',
    recommendationTitle: 'Knowledge Centre Design, Training of Trainers & Capacity Building',
    recommendationRationale:
      'Build lasting internal capability through institutional training needs assessments, Training of Trainers (ToT) cohorts, and structured Moodle/Classroom knowledge repositories.',
    deliveryFormatHint: 'Institutional TNA · Training of Trainers & Moodle repository setup',
    exploreLabel: 'Browse Category D & E Programmes',
    explorePath: '/training',
  };
}

export interface RadarPoint {
  id: ReadinessDimensionId;
  x: number;
  y: number;
  score: number;
}

/**
 * Computes SVG polygon vertices for a 4-axis diamond radar chart
 * ordered Top (governance), Right (waqf), Bottom (literacy), Left (knowledge).
 */
export function computeRadarPolygonPoints(
  scores: ReadinessScores,
  center = 120,
  maxRadius = 82
): { vertices: RadarPoint[]; pointsString: string } {
  const axes: { id: ReadinessDimensionId; dx: number; dy: number }[] = [
    { id: 'governance', dx: 0, dy: -1 },
    { id: 'waqf', dx: 1, dy: 0 },
    { id: 'literacy', dx: 0, dy: 1 },
    { id: 'knowledge', dx: -1, dy: 0 },
  ];

  const vertices: RadarPoint[] = axes.map((axis) => {
    const score = clampReadinessScore(scores[axis.id]);
    const ratio = score / 5;
    return {
      id: axis.id,
      score,
      x: Number((center + axis.dx * maxRadius * ratio).toFixed(1)),
      y: Number((center + axis.dy * maxRadius * ratio).toFixed(1)),
    };
  });

  return {
    vertices,
    pointsString: vertices.map((v) => `${v.x},${v.y}`).join(' '),
  };
}

export function mapSectorToEnquiryAudience(sector: NewsletterSector): string {
  switch (sector) {
    case 'Corporate & Islamic Finance':
      return 'Corporate';
    case 'University & Academic':
      return 'University';
    case 'Government & Regulator':
      return 'Government agency';
    case 'NGO & Waqf Institution':
      return 'NGO or community group';
    case 'Community & Professional':
      return 'Professional body';
  }
}

export function buildReadinessEnquirySummary(
  evaluation: ReadinessEvaluationResult,
  sector: NewsletterSector,
  issueNumber: string
): string {
  const lines = [
    `Institutional Readiness Scorecard Summary (${issueNumber})`,
    `Sector: ${sector}`,
    `Overall Readiness: ${evaluation.overallPercentage}% (${evaluation.maturityBand} · avg ${evaluation.averageScore}/5)`,
    `Priority Gap: ${evaluation.priorityDimension.label} (${evaluation.clampedScores[evaluation.priorityDimension.id]}/5)`,
    `Matched Pathway: ${evaluation.matchedCategoryCode} — ${evaluation.recommendationTitle}`,
    '',
    'Dimension Ratings:',
    ...READINESS_DIMENSIONS.map(
      (dim) =>
        `- ${dim.label}: ${evaluation.clampedScores[dim.id]}/5 (${getReadinessLevelLabel(
          evaluation.clampedScores[dim.id]
        )})`
    ),
    '',
    'We would like to discuss a tailored programme or advisory engagement addressing these priorities.',
  ];
  return lines.join('\n');
}


