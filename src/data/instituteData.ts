export type TrainingCategoryCode = 'A' | 'B' | 'C' | 'D' | 'E';

export type DeliveryFormat =
  | 'In-person workshops and seminars'
  | 'Online training'
  | 'Executive and professional development sessions'
  | 'Tailor-made institutional programmes';

export type KnowledgeItemType = 'Publication' | 'Policy Brief' | 'Report' | 'Video';

export type EnquiryServiceInterest =
  | 'Training Programme'
  | 'Research Collaboration'
  | 'Institutional Advisory'
  | 'Event Registration / Enquiry'
  | 'Other';

export type CoreServicePlateId = 0 | 1 | 2;

export interface AudienceRepresentationOption {
  id: string;
  label: string;
  suggestedPlateIndices: CoreServicePlateId[];
  defaultServiceInterest: EnquiryServiceInterest;
}

export interface NavItem {
  label: string;
  path: string;
}

export interface PageMeta {
  title: string;
  description: string;
}

export type SocialPlatformId = 'linkedin' | 'youtube' | 'whatsapp';

export interface SocialLinkItem {
  id: SocialPlatformId;
  label: string;
  href: string;
  note: string;
}

export interface PillarItem {
  number: string;
  title: string;
  focus: string;
  description: string;
}

export interface CoreServiceArea {
  index: string;
  title: string;
  path: string;
  description: string;
  cta: string;
}

export interface TrainingCategoryInfo {
  code: TrainingCategoryCode;
  name: string;
  fullTitle: string;
  indicativeTopics: string[];
  summary: string;
}

export interface ProgrammeItem {
  id: string;
  title: string;
  categoryCode: TrainingCategoryCode;
  categoryLabel: string;
  deliveryFormat: DeliveryFormat;
  duration: string;
  targetAudience: string;
  summary: string;
  indicativeTopics: string[];
  platformRoute: 'Moodle' | 'Google Classroom' | 'Blended / In-person';
  statusNote: string;
  feeMyr?: number;
  accreditationStatus?: string;
}

export interface AdvisoryPillar {
  id: string;
  number: string;
  title: string;
  focusArea: string;
  summary: string;
  scopeDetails: string[];
  typicalOutputs: string[];
  indicativeTimeline: string;
}

export interface KnowledgeItem {
  id: string;
  type: KnowledgeItemType;
  title: string;
  topic: string;
  date: string;
  author: string;
  summary: string;
  readTimeOrDuration: string;
  youtubeUrl?: string;
  contentParagraphs?: string[];
  linkedinShareText: string;
}

export interface EventItem {
  id: string;
  programmeTitle: string;
  dateTime: string;
  venue: string;
  targetAudience: string;
  programmeDetails: string;
  registrationLabel: string;
  seatCapacity?: number;
  feeMyr?: number;
}

export interface TeamRole {
  role: string;
  division: string;
  holder: string;
  remit: string;
}

export type GlossaryCategory =
  | 'Islamic Finance & Ethics'
  | 'Governance & Risk'
  | 'Halal & Social Sector';

export interface GlossaryTerm {
  id: string;
  term: string;
  category: GlossaryCategory;
  definition: string;
  relatedLabel: string;
  relatedPath: string;
}

export type InqPillarId = 'training' | 'education' | 'research' | 'institutional';

export interface ReadinessPrompt {
  id: string;
  pillarId: InqPillarId;
  pillarTitle: string;
  focusArea: string;
  statement: string;
}

export interface SampleModuleUnit {
  id: string;
  categoryLabel: string;
  title: string;
  duration: string;
  platformHint: 'Moodle' | 'Google Classroom';
  readingExcerpt: string;
  checkQuestion: string;
  checkOptions: string[];
  correctOptionIndex: number;
  checkExplanation: string;
}

export const INQ_IDENTITY = {
  parentMark: 'InQ',
  workingName: 'Knowledge & Professional Development',
  fullName: 'InQ — Knowledge & Professional Development',
  tagline: 'Building Knowledge. Strengthening Capabilities.',
  descriptor: 'Professional Training • Education • Research • Institutional Development',
  workingIdentityNotice:
    'Working identity under InQ, independent from InQ Wealth Advisory.',
  separationStatement:
    'Independent training, education, research and advisory institute—separate from InQ Wealth Advisory.',
  contactPerson: 'Dr. Sharifah Khadijah',
  contactRole: 'InQ Partner / Fellow',
  leadershipNote:
    'Enquiries coordinated by Dr. Sharifah Khadijah (Partner / Fellow).',
  location: 'Shah Alam, Selangor, Malaysia',
  googleMapsUrl: 'https://maps.google.com/?q=Shah+Alam,+Selangor,+Malaysia',
  email: 'enquiries@inq-kpd.org.my',
  phone: '+60 3-5510 0000',
  whatsappNumber: '+60 12-000 0000',
  whatsappUrl:
    'https://wa.me/60120000000?text=Hello%20InQ%20Knowledge%20%26%20Professional%20Development%2C%20I%20would%20like%20to%20discuss%20a%20programme%20or%20collaboration.',
  linkedinUrl: 'https://www.linkedin.com/company/inq-knowledge-professional-development',
  youtubeUrl: 'https://www.youtube.com/@inq-knowledge-development',
  moodleUrl: 'https://learn.inq-kpd.org.my/moodle',
  googleClassroomUrl: 'https://classroom.google.com',
};

export const SITE_META = {
  wordmark: 'InQ',
  wordmarkSubtitle: 'Knowledge & Professional Development',
  shortLocation: INQ_IDENTITY.location,
  tagline: INQ_IDENTITY.tagline,
  descriptor: INQ_IDENTITY.descriptor,
  footerClosing: 'Building Knowledge. Strengthening Capabilities.',
  copyright:
    'InQ · Shah Alam, Selangor, Malaysia · Independent from InQ Wealth Advisory.',
  socialLinks: [
    {
      id: 'linkedin',
      label: 'LinkedIn',
      href: INQ_IDENTITY.linkedinUrl,
      note: 'InQ Professional LinkedIn Profile',
    },
    {
      id: 'youtube',
      label: 'YouTube',
      href: INQ_IDENTITY.youtubeUrl,
      note: 'InQ Webinar & Seminar Channel',
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      href: INQ_IDENTITY.whatsappUrl,
      note: 'Direct WhatsApp Advisory Desk',
    },
  ] as SocialLinkItem[],
  // Strict 5-Page RFP Structure (Section 5.1)
  navigation: [
    { label: 'Home', path: '/' },
    { label: 'About Us', path: '/about' },
    { label: 'Training & Education', path: '/training' },
    { label: 'Research & Consultancy', path: '/research-consultancy' },
    { label: 'Knowledge Hub & Contact', path: '/knowledge-hub' },
  ] as NavItem[],
};

export const PAGE_METADATA: Record<string, PageMeta> = {
  '/': {
    title: 'InQ — Knowledge & Professional Development | Building Knowledge. Strengthening Capabilities.',
    description:
      'Independent professional training, education, research and institutional development for the Islamic Finance and Halal sectors in Malaysia and globally.',
  },
  '/about': {
    title: 'About Us | InQ — Knowledge & Professional Development',
    description:
      'Who we are, independence from InQ Wealth Advisory, vision, mission, values, four institutional pillars, and governance expertise in Shah Alam.',
  },
  '/training': {
    title: 'Training & Education | InQ — Knowledge & Professional Development',
    description:
      'Five proposed training categories, delivery formats, accreditation guidance, and direct access to Moodle and Google Classroom learning environments.',
  },
  '/research-consultancy': {
    title: 'Research & Consultancy | InQ — Knowledge & Professional Development',
    description:
      'Policy, governance, socioeconomic and institutional research alongside advisory services covering risk, strategy, and charitable fund stewardship.',
  },
  '/knowledge-hub': {
    title: 'Knowledge Hub & Contact | InQ — Knowledge & Professional Development',
    description:
      'Publications, policy briefs, YouTube seminar gallery, upcoming workshop cards, Shah Alam contact details, and institutional enquiry form.',
  },
};

export const FOUR_PILLARS: PillarItem[] = [
  {
    number: '01',
    title: 'Training',
    focus: 'Skills & capacity building',
    description:
      'Applied workshops, executive clinics, and training of trainers for workplace effectiveness.',
  },
  {
    number: '02',
    title: 'Education',
    focus: 'Lifelong learning',
    description:
      'Structured coursework via Moodle, Google Classroom, and partner Knowledge Centres.',
  },
  {
    number: '03',
    title: 'Research',
    focus: 'Evidence-based insights',
    description:
      'Policy, governance, socioeconomic, and impact studies built for practical decisions.',
  },
  {
    number: '04',
    title: 'Institutional Development',
    focus: 'Governance & strategy',
    description:
      'Strategic planning, risk oversight, and accountable charitable fund stewardship.',
  },
];

export const HOME_CONTENT = {
  eyebrow: 'InQ · Knowledge & Professional Development',
  headline: 'Building Knowledge. Strengthening Capabilities.',
  descriptor: INQ_IDENTITY.descriptor,
  intro:
    'Independent training, education, research and institutional advisory for the Islamic Finance and Halal sectors.',
  primaryCta: {
    label: 'Discuss a Programme',
    path: '/knowledge-hub?service=Training+Programme#enquiry-form',
  },
  secondaryCta: {
    label: 'Explore Training',
    path: '/training',
  },
  heroPanelLabel: 'Institutional Positioning',
  heroPanelTitle: 'Separate & Purpose-Built',
  heroPanelNote:
    'Independent from InQ Wealth Advisory—partnering with universities, agencies, corporates, and NGOs.',
  heroPanelHighlights: [
    'Islamic Finance & Halal sector focus',
    'Moodle & Google Classroom delivery',
    'Applied policy, governance & impact research',
  ],
  pillarsEyebrow: 'Four Pillars',
  pillarsHeading: 'Four interconnected pillars of practice',
  pillarsIntro:
    'Every cohort, study, and advisory engagement builds on four core tracks.',
  mandateLabel: 'Founding Mandate',
  mandateQuote:
    'As an obedient servant of Allah swt, man is ordained to be truthful and fair as well as to do good and avoid harm to the society to fulfil the purpose, meaning and happiness of creation.',
  coreAreasEyebrow: 'Three Core Service Areas',
  coreAreasHeading: 'Practical outcomes for partners and learners',
  coreAreas: [
    {
      index: '01',
      title: 'Advisory',
      path: '/research-consultancy#advisory',
      description:
        'Governance, risk management, strategic planning, and welfare fund stewardship.',
      cta: 'Explore advisory areas',
    },
    {
      index: '02',
      title: 'Research',
      path: '/research-consultancy#research',
      description:
        'Policy, governance, socioeconomic, human capital, feasibility, and impact studies.',
      cta: 'Review research capabilities',
    },
    {
      index: '03',
      title: 'Training & Education',
      path: '/training',
      description:
        'Leadership, financial literacy, Islamic wealth management, training of trainers, and custom cohorts.',
      cta: 'Browse programme categories',
    },
  ] as CoreServiceArea[],
  audiencesEyebrow: 'Who We Serve',
  audiencesHeading: 'Serving the Islamic Finance & Halal ecosystem',
  audiencesIntro:
    'Supporting partner Knowledge Centres—and serving as a central knowledge hub across the sector.',
  audiences: [
    {
      number: '01',
      title: 'Corporate Organisations',
      detail: 'Executive leadership, governance compliance, and tailored workforce training.',
    },
    {
      number: '02',
      title: 'Professional Bodies',
      detail: 'Continuing development frameworks and specialist sector workshops.',
    },
    {
      number: '03',
      title: 'Community Groups',
      detail: 'Financial literacy, family wealth planning, and welfare stewardship.',
    },
    {
      number: '04',
      title: 'Civil Service & NGOs',
      detail: 'Capacity building, charitable fund accountability, and impact reviews.',
    },
    {
      number: '05',
      title: 'Universities',
      detail: 'Joint research, training of trainers, and academic seminars.',
    },
  ],
  platformsHeading: 'Connected Learning & Knowledge Channels',
  featuredTitle: 'Knowledge Hub & Upcoming Session',
};

export const ABOUT_CONTENT = {
  eyebrow: 'About Us · Shah Alam, Selangor',
  headline: 'Independent training, education, research and institutional advisory.',
  intro:
    'InQ strengthens professional capability, lifelong learning, and institutional governance across the Islamic Finance and Halal sectors.',
  separationBannerTitle: 'Institutional Independence',
  separationBannerBody:
    'Structured independently from InQ Wealth Advisory so universities, regulators, professional bodies, and NGOs work with a dedicated capability partner.',
  workingIdentityNote:
    'Note: "Knowledge & Professional Development" is our working identity pending final name registration.',
  visionMissionValues: [
    {
      label: 'Vision',
      title: 'Trusted Capability Partner',
      description:
        'A credible reference hub uniting rigorous research, principled ethics, and practical learning across Islamic Finance and Halal sectors.',
    },
    {
      label: 'Mission',
      title: 'Knowledge Into Practice',
      description:
        'Elevating governance, professional effectiveness, and financial stewardship through applied research, advisory, and accessible education.',
    },
    {
      label: 'Core Values',
      title: 'Credibility & Stewardship',
      description:
        'Evidence-based scholarship, honest representation of scope, transparent fund stewardship, and open partnership.',
    },
  ],
  approachHeading: 'Our Integrated Approach',
  approachIntro:
    'Supporting partner Knowledge Centres or acting as a central hub across four discipline tracks:',
  expertiseEyebrow: 'Leadership & Contact',
  expertiseHeading: 'Practice Oversight & Secretariat',
  expertiseNote:
    'Partner enquiries and programme scoping are coordinated from our Shah Alam secretariat.',
  teamRoles: [
    {
      role: 'Primary Partner / Fellow',
      division: 'Institutional Relations',
      holder: 'Dr. Sharifah Khadijah',
      remit:
        'Stakeholder partnerships, university collaboration, and governance engagements.',
    },
    {
      role: 'Training & Education Practice',
      division: 'Curriculum & LMS Delivery',
      holder: 'Curriculum & Faculty Fellows',
      remit:
        'Moodle coursework, Google Classroom workshops, seminars, and training of trainers.',
    },
    {
      role: 'Research & Policy Unit',
      division: 'Applied Studies',
      holder: 'Research & Advisory Associates',
      remit:
        'Feasibility scans, surveys, policy briefs, and programme impact evaluations.',
    },
    {
      role: 'Institutional Advisory Desk',
      division: 'Governance & Charitable Funds',
      holder: 'Governance & Risk Specialists',
      remit:
        'Board strategy, risk frameworks, and welfare or charitable fund stewardship.',
    },
  ] as TeamRole[],
};

export const TRAINING_CATEGORIES: TrainingCategoryInfo[] = [
  {
    code: 'A',
    name: 'Leadership & Professional Development',
    fullTitle: 'A. Leadership & Professional Development',
    indicativeTopics: [
      'Leadership and strategic thinking',
      'Professional communication',
      'Executive development',
      'Workplace effectiveness',
    ],
    summary:
      'Executive judgement, ethical decision-making, and team effectiveness for managers and leaders.',
  },
  {
    code: 'B',
    name: 'Financial Literacy & Management',
    fullTitle: 'B. Financial Literacy & Management',
    indicativeTopics: [
      'Financial literacy',
      'Personal financial planning',
      'Islamic wealth management',
      'Financial management for organisations',
    ],
    summary:
      'Personal and organisational financial stewardship anchored in Islamic wealth principles.',
  },
  {
    code: 'C',
    name: 'Governance & Institutional Management',
    fullTitle: 'C. Governance & Institutional Management',
    indicativeTopics: [
      'Good governance and accountability',
      'Risk management',
      'Management of welfare and charitable funds',
      'Institutional administration',
    ],
    summary:
      'Practical controls for board oversight, risk management, and charitable fund integrity.',
  },
  {
    code: 'D',
    name: 'Education & Knowledge Development',
    fullTitle: 'D. Education & Knowledge Development',
    indicativeTopics: [
      'Educational programme development',
      'Research and knowledge-sharing',
      'Training of trainers',
      'Professional learning workshops',
    ],
    summary:
      'Curriculum design, adult facilitation, and knowledge sharing for trainers and educators.',
  },
  {
    code: 'E',
    name: 'Institutional Capacity Building',
    fullTitle: 'E. Institutional Capacity Building',
    indicativeTopics: [
      'Organisational development',
      'Strategic planning',
      'Programme evaluation',
      'Institutional training needs assessment',
    ],
    summary:
      'Capability diagnostics, strategic planning, and measurable programme evaluation.',
  },
];

export const DELIVERY_FORMATS: DeliveryFormat[] = [
  'In-person workshops and seminars',
  'Online training',
  'Executive and professional development sessions',
  'Tailor-made institutional programmes',
];

export const TRAINING_COMPLIANCE_NOTICE = {
  heading: 'Scope & Accreditation Notice',
  body: 'Categories A–E represent proposed service areas for partner discussion. Formal accreditation is offered only where explicitly approved by relevant authorities.',
};

export const LEARNING_PLATFORMS = {
  moodle: {
    name: 'Moodle Learning Portal',
    purpose: 'Structured online courses for learners and members',
    hostingArchitecture:
      'Dedicated external LMS linked directly from this site.',
    administrator: 'InQ Training Coordinator.',
    accessSteps: [
      'Open Moodle Learner Login below.',
      'Sign in with your onboarding credentials.',
      'Access your assigned modules, readings, and recordings.',
    ],
  },
  googleClassroom: {
    name: 'Google Classroom',
    purpose: 'Cohort workshops for institutional clients',
    hostingArchitecture:
      'Managed via Google Workspace cohorts using class invite links and codes.',
    administrator: 'InQ Facilitators & Dr. Sharifah Khadijah’s team.',
    accessSteps: [
      'Sign in to Google Classroom with your registered email.',
      'Click "Join class" (+) and enter your Class Code.',
      'Access workshop decks, case briefs, and updates.',
    ],
  },
};

export const DEFAULT_PROGRAMMES: ProgrammeItem[] = [
  {
    id: 'prog-a1',
    title: 'Strategic Leadership & Ethical Decision-Making',
    categoryCode: 'A',
    categoryLabel: 'Leadership & Professional Development',
    deliveryFormat: 'Executive and professional development sessions',
    duration: '2 days · Executive',
    targetAudience: 'Department heads and senior managers',
    summary:
      'Strategic foresight, board communication, and values-based accountability for Islamic Finance and Halal leaders.',
    indicativeTopics: [
      'Leadership and strategic thinking under uncertainty',
      'Executive communication and stakeholder alignment',
      'Accountability culture and workplace effectiveness',
    ],
    platformRoute: 'Google Classroom',
    statusNote: 'Proposed · Scoping upon request',
    feeMyr: 1450,
    accreditationStatus: 'Proposed — Non-Accredited Executive Programme',
  },
  {
    id: 'prog-b1',
    title: 'Islamic Wealth Management & Financial Stewardship',
    categoryCode: 'B',
    categoryLabel: 'Financial Literacy & Management',
    deliveryFormat: 'Online training',
    duration: '6 modules · Self-paced + Q&A',
    targetAudience: 'Finance officers, leaders, and professionals',
    summary:
      'Personal financial literacy paired with Shariah-compliant budgeting, cash-flow governance, and ethical asset planning.',
    indicativeTopics: [
      'Financial literacy and personal planning',
      'Islamic wealth structures and risk sharing',
      'Financial management for organisations',
    ],
    platformRoute: 'Moodle',
    statusNote: 'Proposed · Cohort intake',
    feeMyr: 890,
    accreditationStatus: 'Proposed — Certificate of Completion',
  },
  {
    id: 'prog-c1',
    title: 'Good Governance & Welfare Fund Stewardship',
    categoryCode: 'C',
    categoryLabel: 'Governance & Institutional Management',
    deliveryFormat: 'In-person workshops and seminars',
    duration: '2 days · Shah Alam / On-site',
    targetAudience: 'NGO trustees, zakat/waqf teams, and CSO committees',
    summary:
      'Internal controls, donor transparency, beneficiary reporting, and risk registers for charitable and welfare funds.',
    indicativeTopics: [
      'Good governance and board charters',
      'Operational risk for non-profit funds',
      'Audit trails for welfare and charitable funds',
    ],
    platformRoute: 'Blended / In-person',
    statusNote: 'Proposed · Customisable for NGOs',
    feeMyr: 1200,
    accreditationStatus: 'Proposed — Certificate of Completion',
  },
  {
    id: 'prog-d1',
    title: 'Training of Trainers: Muamalah & Halal Workshops',
    categoryCode: 'D',
    categoryLabel: 'Education & Knowledge Development',
    deliveryFormat: 'In-person workshops and seminars',
    duration: '3 days · Studio',
    targetAudience: 'Lecturers, Knowledge Centre leads, and trainers',
    summary:
      'Adult facilitation, curriculum design, and blended Moodle and Google Classroom delivery.',
    indicativeTopics: [
      'Programme development and outcome mapping',
      'Facilitating knowledge-sharing workshops',
      'Blended online and face-to-face delivery',
    ],
    platformRoute: 'Google Classroom',
    statusNote: 'Proposed · University & agency track',
    feeMyr: 1850,
    accreditationStatus: 'Proposed — Subject to Partner Approval',
  },
  {
    id: 'prog-e1',
    title: 'Training Needs Assessment & Capacity Planning',
    categoryCode: 'E',
    categoryLabel: 'Institutional Capacity Building',
    deliveryFormat: 'Tailor-made institutional programmes',
    duration: '4 weeks · Diagnostic + Workshop',
    targetAudience: 'HR directors, academies, and leadership teams',
    summary:
      'Capability diagnostics paired with strategic roadmapping and measurable programme evaluation.',
    indicativeTopics: [
      'Institutional training needs assessments',
      'Organisational capability roadmapping',
      'Evaluating training transfer and impact',
    ],
    platformRoute: 'Moodle',
    statusNote: 'Proposed · Bespoke engagement',
    feeMyr: 2200,
    accreditationStatus: 'Proposed — Bespoke Institutional Track',
  },
];

export const RESEARCH_CONSULTANCY_CONTENT = {
  eyebrow: 'Research & Consultancy',
  headline: 'Evidence-based research and institutional advisory.',
  intro:
    'Applied research and practical consultancy for universities, public agencies, Halal organisations, corporates, and NGOs.',
  researchAreasHeading: 'Five Research Areas',
  researchAreas: [
    {
      index: '01',
      title: 'Policy and Governance',
      detail: 'Regulatory frameworks, institutional charters, and Shariah governance standards.',
    },
    {
      index: '02',
      title: 'Socioeconomic Studies',
      detail: 'Community resilience, Islamic social finance, and Halal sector growth.',
    },
    {
      index: '03',
      title: 'Education and Human Capital',
      detail: 'Competency gaps, curriculum quality, and workforce readiness.',
    },
    {
      index: '04',
      title: 'Institutional Research',
      detail: 'Organisational design, Knowledge Centres, and governance maturity.',
    },
    {
      index: '05',
      title: 'Feasibility and Impact Studies',
      detail: 'Programme viability, social return, and multi-year outcome evaluation.',
    },
  ],
  researchServicesHeading: 'Research Services',
  researchServices: [
    'Research design and methodology',
    'Quantitative and qualitative research',
    'Survey design and data analysis',
    'Policy studies',
    'Feasibility studies',
    'Programme monitoring and impact evaluation',
    'Collaboration with universities and institutions',
  ],
  researchOutputsHeading: 'Research Deliverables',
  researchOutputs: [
    'Research reports',
    'Policy briefs and discussion papers',
    'Institutional assessment reports',
    'Conference papers and presentations',
    'Publications and knowledge-sharing materials',
  ],
  advisoryHeading: 'Institutional Advisory',
  advisoryIntro:
    'Targeted consultancy for Islamic Finance, Halal enterprises, public agencies, and charitable foundations.',
  advisoryPillars: [
    {
      id: 'adv-institutional',
      number: '01',
      title: 'Institutional Advisory',
      focusArea: 'Mandate Alignment & Knowledge Centres',
      summary:
        'Objective counsel for teams launching new divisions, Knowledge Centres, or partnerships.',
      scopeDetails: [
        'Diagnostic review of institutional mandate and operational workflows.',
        'Structuring Knowledge Centre hubs linking training and public resources.',
      ],
      typicalOutputs: ['Scoping Brief', 'Operating Charter Notes', 'Partner Roadmap'],
      indicativeTimeline: '3–6 weeks',
    },
    {
      id: 'adv-governance',
      number: '02',
      title: 'Governance and Accountability',
      focusArea: 'Boards & Ethical Controls',
      summary:
        'Board oversight, committee charters, disclosure discipline, and commercial assurance.',
      scopeDetails: [
        'Benchmarking charters and reporting lines against governance standards.',
        'Accountability checklists for Islamic Finance and Halal operations.',
      ],
      typicalOutputs: ['Governance Matrix', 'Committee Terms of Reference', 'Audit Brief'],
      indicativeTimeline: '4–8 weeks',
    },
    {
      id: 'adv-risk',
      number: '03',
      title: 'Risk Management',
      focusArea: 'Operational & Compliance Risk',
      summary:
        'Surfacing operational, contractual, and compliance exposures before they disrupt delivery.',
      scopeDetails: [
        'Risk register workshops covering supply chain and Halal assurance.',
        'Early-warning indicators and clear mitigation ownership.',
      ],
      typicalOutputs: ['Risk Register Template', 'Mitigation Plan', 'Risk Brief'],
      indicativeTimeline: '4–6 weeks',
    },
    {
      id: 'adv-strategy',
      number: '04',
      title: 'Strategic Planning',
      focusArea: 'Multi-Year Direction',
      summary:
        'Turning institutional mandates into clear priorities, budgets, and measurable milestones.',
      scopeDetails: [
        'Sector scanning across Islamic Finance, Halal trade, and civil society.',
        'Executive strategy labs aligning KPIs with real capacity.',
      ],
      typicalOutputs: ['3-Year Strategy', 'Action Matrix', 'Review Cadence'],
      indicativeTimeline: '5–8 weeks',
    },
    {
      id: 'adv-charitable',
      number: '05',
      title: 'Management of Welfare & Charitable Funds',
      focusArea: 'Zakat, Waqf & NGO Stewardship',
      summary:
        'Dedicated advisory for trustees and NGOs safeguarding fund governance and impact.',
      scopeDetails: [
        'Reviewing disbursement rules, beneficiary verification, and donor reporting.',
        'Setting clear impact indicators for community stakeholders.',
      ],
      typicalOutputs: ['Fund Governance Guide', 'Disbursement SOP', 'Impact Framework'],
      indicativeTimeline: '4–8 weeks',
    },
  ] as AdvisoryPillar[],
};

export const DEFAULT_KNOWLEDGE_ITEMS: KnowledgeItem[] = [
  {
    id: 'kh-pub-1',
    type: 'Policy Brief',
    title: 'Strengthening Governance & Transparency in Welfare and Charitable Fund Management',
    topic: 'Governance & Social Finance',
    date: 'November 2026',
    author: 'InQ Research & Advisory Desk',
    readTimeOrDuration: '6 min read · Policy Brief',
    summary:
      'Practical accountability checkpoints, disbursement audit trails, and reporting standards for NGOs and charitable fund trustees.',
    contentParagraphs: [
      'Charitable and welfare institutions rely on public and institutional trust. Beyond financial bookkeeping, trustees increasingly face expectations to demonstrate fair beneficiary selection, timely disbursement, and measurable community outcomes.',
      'This policy brief sets out a three-layer governance checklist combining board committee oversight, documented disbursement verification, and accessible annual impact summaries suited to civil society organisations and community foundations.',
    ],
    linkedinShareText:
      'Policy Brief from InQ Knowledge & Professional Development: Strengthening Governance & Transparency in Welfare and Charitable Fund Management.',
  },
  {
    id: 'kh-rep-1',
    type: 'Report',
    title: 'Capacity Priorities Across Islamic Finance & Halal SMEs',
    topic: 'Halal & Islamic Finance',
    date: 'October 2026',
    author: 'InQ Applied Research Unit',
    readTimeOrDuration: '10 min read · Report',
    summary:
      'Capability gaps in leadership, financial management, and Knowledge Centre adoption across Halal and financial institutions.',
    contentParagraphs: [
      'Organisations operating across Islamic Finance and Halal value chains frequently separate operational quality compliance from strategic staff education. When training stays ad hoc, mid-level managers struggle to translate high-level principles into procurement and client-servicing decisions.',
      'Structured training needs assessments paired with accessible online coursework via Moodle and cohort workshops via Google Classroom offer a cost-effective pathway to institutionalise lasting competencies.',
    ],
    linkedinShareText:
      'Sector Synthesis from InQ: Capacity Priorities Across Islamic Finance & Halal SMEs.',
  },
  {
    id: 'kh-pub-2',
    type: 'Publication',
    title: 'Designing Effective Knowledge Centres for Associations & Universities',
    topic: 'Education & Capacity Building',
    date: 'September 2026',
    author: 'Dr. Sharifah Khadijah & Research Associates',
    readTimeOrDuration: '8 min read · Paper',
    summary:
      'Practical guide to structuring central repositories, policy roundtables, and training of trainers.',
    contentParagraphs: [
      'Where associations or agencies already maintain a Knowledge Centre, external partners should strengthen curation rather than duplicate infrastructure. Where none exists, a focused digital hub uniting publications, video briefings, and structured learning gateways bridges the gap immediately.',
    ],
    linkedinShareText:
      'Discussion Paper: Designing Effective Knowledge Centres for Professional Associations and Universities — InQ Knowledge & Professional Development.',
  },
  {
    id: 'kh-vid-1',
    type: 'Video',
    title: 'Good Governance & Risk Awareness for Non-Profit Boards',
    topic: 'Governance & Social Finance',
    date: 'November 2026',
    author: 'InQ Seminar Series · YouTube',
    readTimeOrDuration: '38 min · Recording',
    youtubeUrl: INQ_IDENTITY.youtubeUrl,
    summary:
      'Recorded briefing covering practical risk registers, conflict-of-interest disclosure, and trustee oversight for NGOs and welfare foundations.',
    linkedinShareText:
      'Watch the recorded briefing on Good Governance & Risk Awareness for Non-Profit Boards by InQ Knowledge & Professional Development.',
  },
  {
    id: 'kh-vid-2',
    type: 'Video',
    title: 'Executive Briefing: Bridging Islamic Wealth Principles & Everyday Organisational Finance',
    topic: 'Halal & Islamic Finance',
    date: 'October 2026',
    author: 'InQ Executive Series · YouTube',
    readTimeOrDuration: '29 min · Video Briefing',
    youtubeUrl: INQ_IDENTITY.youtubeUrl,
    summary:
      'Introduces practical personal and institutional financial stewardship topics from Category B of InQ’s proposed training portfolio.',
    linkedinShareText:
      'Watch InQ’s Executive Briefing on Bridging Islamic Wealth Principles & Organisational Finance.',
  },
];

export const DEFAULT_EVENTS: EventItem[] = [
  {
    id: 'evt-1',
    programmeTitle: 'Good Governance & Stewardship of Welfare and Charitable Funds',
    dateTime: '22 Jan 2027 · 9:00 AM – 4:30 PM',
    venue: 'Shah Alam, Selangor (In-person)',
    targetAudience: 'NGO trustees, fund managers & governance committees',
    programmeDetails:
      'Board charters, operational risk controls, disbursement SOPs, and practical impact reporting.',
    registrationLabel: 'Register Interest',
    seatCapacity: 40,
    feeMyr: 250,
  },
  {
    id: 'evt-2',
    programmeTitle: 'Islamic Wealth Management & Financial Literacy',
    dateTime: '11 Feb 2027 · 2:00 PM – 5:00 PM',
    venue: 'Online (Google Classroom + Zoom)',
    targetAudience: 'Finance professionals, managers & associations',
    programmeDetails:
      'Personal planning fundamentals, Islamic wealth structuring, and organisational cash-flow stewardship.',
    registrationLabel: 'Register Interest',
    seatCapacity: 120,
    feeMyr: 0,
  },
  {
    id: 'evt-3',
    programmeTitle: 'Policy Colloquium: Capacity Building in the Halal Ecosystem',
    dateTime: '4 Mar 2027 · 10:00 AM – 1:00 PM',
    venue: 'Shah Alam & YouTube Livestream',
    targetAudience: 'Researchers, Halal practitioners & industry bodies',
    programmeDetails:
      'Training needs assessment, joint policy studies, and Knowledge Centre collaboration.',
    registrationLabel: 'Register Interest',
    seatCapacity: 80,
    feeMyr: 0,
  },
];

export const READINESS_CHECK_CONFIG = {
  eyebrow: 'Self-Check',
  heading: 'Four-Pillar Readiness Check',
  intro:
    'Rate your organisation across Training, Education, Research, and Institutional Development. Responses stay local in your browser.',
  scaleLabels: [
    { value: 1, label: 'Not yet in place' },
    { value: 2, label: 'Informal / ad hoc' },
    { value: 3, label: 'Structured in units' },
    { value: 4, label: 'Embedded & reviewed' },
  ],
  prompts: [
    {
      id: 'inq-1',
      pillarId: 'training',
      pillarTitle: 'Training',
      focusArea: 'Skills & Workplace Effectiveness',
      statement:
        'Staff and leaders regularly complete structured skills and communication training linked to real operational roles.',
    },
    {
      id: 'inq-2',
      pillarId: 'education',
      pillarTitle: 'Education',
      focusArea: 'Lifelong Learning & Financial Literacy',
      statement:
        'Members have clear access to ongoing lifelong learning resources, financial stewardship education, or partner Knowledge Centres.',
    },
    {
      id: 'inq-3',
      pillarId: 'research',
      pillarTitle: 'Research',
      focusArea: 'Evidence & Feasibility Insights',
      statement:
        'Major programme or policy initiatives are supported by systematic feasibility studies, stakeholder surveys, and impact evaluation.',
    },
    {
      id: 'inq-4',
      pillarId: 'institutional',
      pillarTitle: 'Institutional Development',
      focusArea: 'Governance, Risk & Fund Accountability',
      statement:
        'Board charters, risk registers, and welfare or charitable fund disbursement controls are documented and audited consistently.',
    },
  ] as ReadinessPrompt[],
};

export const SAMPLE_MODULE_UNITS: SampleModuleUnit[] = [
  {
    id: 'unit-leadership',
    categoryLabel: 'Category A · Leadership & Professional Development',
    title: 'Sample Preview: Ethical Judgement & Workplace Accountability',
    duration: '20 min interactive excerpt',
    platformHint: 'Google Classroom',
    readingExcerpt:
      'Effective leadership in Islamic Finance and Halal enterprises goes beyond meeting narrow technical checklists. Clear communication of expectations, transparent escalation channels, and shared responsibility allow teams to resolve operational issues before they escalate into compliance failures.',
    checkQuestion:
      'Reflection Check: What most strengthens workplace accountability during rapid institutional growth?',
    checkOptions: [
      'Relying on informal verbal assumptions without written role expectations.',
      'Pairing clear role mandates and ethical decision principles with regular feedback cycles.',
      'Restricting compliance communication strictly to annual audit reports.',
    ],
    correctOptionIndex: 1,
    checkExplanation:
      'Clear role mandates combined with ongoing ethical reflection embed accountability into daily operational habits.',
  },
  {
    id: 'unit-finance',
    categoryLabel: 'Category B · Financial Literacy & Management',
    title: 'Sample Preview: Stewardship Principles in Organisational Budgeting',
    duration: '25 min interactive excerpt',
    platformHint: 'Moodle',
    readingExcerpt:
      'Financial stewardship aligns resource allocation with institutional purpose. Whether managing corporate budgets or charitable funds, distinguishing restricted allocations from general operating reserves safeguards beneficiary trust and financial sustainability.',
    checkQuestion:
      'Reflection Check: Why must organisations separate restricted programme or welfare funds from general operating budgets?',
    checkOptions: [
      'To preserve accountability to contributors and verify funds serve their intended mandate.',
      'Because restricted funds never require periodic reporting.',
      'To avoid documenting expenditure approvals.',
    ],
    correctOptionIndex: 0,
    checkExplanation:
      'Ring-fencing restricted funds protects donor trust, regulatory standing, and verifiable impact delivery.',
  },
  {
    id: 'unit-governance',
    categoryLabel: 'Category C · Governance & Institutional Management',
    title: 'Sample Preview: Early-Warning Risk Controls for Community Institutions',
    duration: '20 min interactive excerpt',
    platformHint: 'Moodle',
    readingExcerpt:
      'Effective risk management does not require excessive bureaucracy. Small and mid-sized institutions, associations, and NGOs benefit from concise quarterly risk reviews tracking counterparty reliability, data integrity, and fund disbursement timeliness.',
    checkQuestion:
      'Reflection Check: What distinguishes a practical institutional risk control from passive paperwork?',
    checkOptions: [
      'Clear ownership, realistic review frequency, and documented corrective steps when thresholds slip.',
      'Copying lengthy generic templates with no assigned owner.',
      'Reviewing risks only after a regulatory dispute occurs.',
    ],
    correctOptionIndex: 0,
    checkExplanation:
      'Assigned ownership and regular review turn risk registers into active decision tools.',
  },
];

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    id: 'gl-islamic-wealth',
    term: 'Islamic Wealth Management',
    category: 'Islamic Finance & Ethics',
    definition:
      'Structured generation, preservation, purification, and distribution of personal or institutional assets in compliance with Shariah ethical and contractual principles.',
    relatedLabel: 'Category B Programmes',
    relatedPath: '/training',
  },
  {
    id: 'gl-halal-governance',
    term: 'Halal Supply-Chain Governance',
    category: 'Halal & Social Sector',
    definition:
      'End-to-end documentation, procurement controls, and audit verification ensuring products and commercial processes uphold Halal integrity and ethical transparency.',
    relatedLabel: 'Research & Consultancy',
    relatedPath: '/research-consultancy',
  },
  {
    id: 'gl-charitable-stewardship',
    term: 'Welfare & Charitable Fund Stewardship',
    category: 'Halal & Social Sector',
    definition:
      'Accountable administration of zakat, waqf, and philanthropic funds through verified beneficiary screening, ring-fenced accounting, and measurable social impact.',
    relatedLabel: 'Institutional Advisory',
    relatedPath: '/research-consultancy#advisory',
  },
  {
    id: 'gl-knowledge-centre',
    term: 'Knowledge Centre Hub',
    category: 'Governance & Risk',
    definition:
      'Dedicated institutional repository curating research outputs, reference guidance, and lifelong learning pathways for staff, members, or partner communities.',
    relatedLabel: 'Knowledge Hub',
    relatedPath: '/knowledge-hub',
  },
  {
    id: 'gl-tna',
    term: 'Training Needs Assessment (TNA)',
    category: 'Governance & Risk',
    definition:
      'Systematic diagnostic comparing current staff competencies against strategic institutional goals to target learning investments effectively.',
    relatedLabel: 'Category E Capacity Building',
    relatedPath: '/training',
  },
  {
    id: 'gl-impact-eval',
    term: 'Programme Monitoring & Impact Evaluation',
    category: 'Governance & Risk',
    definition:
      'Evidence-based tracking of short-term outputs and long-term socioeconomic or organisational outcomes to guide institutional strategy and funding decisions.',
    relatedLabel: 'Research Services',
    relatedPath: '/research-consultancy#research',
  },
];

export const CORE_AREAS_AUDIENCE_UI = {
  selectorLabel: 'I represent:',
  suggestedBadgeLabel: 'Suggested for you',
  clearHint: 'Select again to clear',
};

// Editable placeholder mapping connecting audience representation options to core service plates
// (0 = Advisory, 1 = Research, 2 = Training & Education) — editable via Owner Editor or data file
export const DEFAULT_AUDIENCE_REPRESENTATIONS: AudienceRepresentationOption[] = [
  {
    id: 'corporate',
    label: 'Corporate',
    suggestedPlateIndices: [0, 2],
    defaultServiceInterest: 'Training Programme',
  },
  {
    id: 'government-agency',
    label: 'Government agency',
    suggestedPlateIndices: [0, 1],
    defaultServiceInterest: 'Institutional Advisory',
  },
  {
    id: 'university',
    label: 'University',
    suggestedPlateIndices: [1, 2],
    defaultServiceInterest: 'Research Collaboration',
  },
  {
    id: 'professional-body',
    label: 'Professional body',
    suggestedPlateIndices: [2],
    defaultServiceInterest: 'Training Programme',
  },
  {
    id: 'ngo-community',
    label: 'NGO or community group',
    suggestedPlateIndices: [0, 2],
    defaultServiceInterest: 'Institutional Advisory',
  },
];

