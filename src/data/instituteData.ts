export type ProgrammeCategory =
  | 'Certification'
  | 'Modular courses'
  | 'Executive and professional'
  | 'Customised in-house';

export type ThoughtLeadershipType = 'Article' | 'Publication' | 'Video';

export type EnquiryType = 'Advisory' | 'Learning' | 'Research' | 'Other';

export interface NavItem {
  label: string;
  path: string;
}

export interface PageMeta {
  title: string;
  description: string;
}

export interface AdvisoryService {
  slug: string;
  number: string;
  title: string;
  focusArea: string;
  summary: string;
  isSamplePage?: boolean;
  sampleTag?: boolean;
  overview: string;
  objectives: string[];
  methodology: { phase: string; detail: string }[];
  deliverables: string[];
  typicalDuration: string;
}

export interface ProgrammeItem {
  slug: string;
  title: string;
  category: ProgrammeCategory;
  deliveryMode: string;
  duration: string;
  isSample: boolean;
  targetAudience: string;
  overview: string;
  learningOutcomes: [string, string, string];
  entryRequirement: string;
  assessment: string;
  deliveryBreakdown: {
    component: string;
    onlineHours: string;
    faceToFaceDays: string;
  }[];
  feeSample: string;
  brochureReference: string;
}

export interface ReadingListItem {
  id: string;
  title: string;
  domain: 'Religious Sciences' | 'Commercial Ethics' | 'Religious Sciences & Ethics';
  format: string;
  studyTime: string;
  isSample: boolean;
  summary: string;
  sampleReadings: string[];
  reflectionPrompt: string;
}

export interface ThoughtLeadershipItem {
  id: string;
  slug?: string;
  type: ThoughtLeadershipType;
  topic: string;
  date: string;
  author: string;
  summary: string;
  isSample: boolean;
  videoLabel?: string;
  readingTime?: string;
}

export interface ArticleDetail {
  slug: string;
  title: string;
  type: 'Article' | 'Publication';
  topic: string;
  date: string;
  author: string;
  readingTime: string;
  isSample: boolean;
  dek: string;
  sections: {
    heading: string;
    paragraphs: string[];
    marginNote?: string;
  }[];
  references: string[];
}

export interface EventItem {
  id: string;
  day: string;
  monthYear: string;
  title: string;
  venue: string;
  format: string;
  summary: string;
  isSample: boolean;
}

export interface PastRecording {
  id: string;
  date: string;
  title: string;
  duration: string;
  speakerPlaceholder: string;
  placeholderLabel: string;
  summary: string;
  isSample: boolean;
}

export interface TeamRole {
  role: string;
  division: string;
  holder: string;
  remit: string;
}

export type GlossaryCategory =
  | "Mu'amalah & Ethics"
  | 'Maqasid al-Shariah'
  | 'Quality & Governance';

export interface GlossaryTerm {
  id: string;
  term: string;
  category: GlossaryCategory;
  definition: string;
  relatedLabel: string;
  relatedPath: string;
  isSample: boolean;
}

export type IqTenetId = 'insight' | 'mission' | 'journey';

export interface IqPrompt {
  id: string;
  tenetId: IqTenetId;
  tenetTitle: string;
  focusArea: string;
  statement: string;
}

export interface PlatformPreviewUnit {
  id: string;
  pillarLabel: string;
  title: string;
  duration: string;
  videoLabel: string;
  readingExcerpt: string;
  checkQuestion: string;
  checkOptions: string[];
  correctOptionIndex: number;
  checkExplanation: string;
}

export interface CertificateSpecimen {
  id: 'participation' | 'competency';
  title: string;
  subtitle: string;
  awardStatement: string;
  verificationBasis: string;
  disclaimer: string;
}

export interface UpperMenuLink {
  label: string;
  path: string;
}

export interface UpperMenuGroup {
  id: string;
  label: string;
  path: string;
  items: UpperMenuLink[];
}

export type SocialPlatformId = 'linkedin' | 'instagram' | 'twitter' | 'facebook' | 'youtube';

export interface SocialLinkItem {
  id: SocialPlatformId;
  label: string;
  href: string;
  placeholderNote: string;
}

export const INSTITUTE_IDENTITY = {
  name: "Institute of Business Mu'amalah",
  acronym: 'IBM',
  tagline: 'An Integrated Solution by Intuitive Quotient',
  founderFullName: 'Syed Musa B S J Alhabshi',
  founderShortName: 'Syed Musa Alhabshi',
  founderRole: 'Founder & Principal',
  email: 'smjalhabshi@gmail.com',
  phone: '+6012-810052',
  skypeInvite: 'https://join.skype.com/invite/fhN8fkD6hhXq',
  prospectusUrl: '/assets/aistudio/IBM_INTUITIVE_QUOTIENT_JAN_5_2020_84b04a1d.pdf',
  prospectusLabel: 'Download Official Prospectus (PDF, Jan 2020)',
  creedStatement:
    'As an obedient servant of Allah swt, man is ordained to be truthful and fair as well as to do good and avoid harm to the society to fulfil the purpose, meaning and happiness of creation.',
  motto: 'In God we TRUST and Build Trust with the Community',
};

export const SITE_META = {
  wordmark: "Institute of Business Mu'amalah",
  shortLocation: 'Kuala Lumpur, Malaysia',
  footerClosing: INSTITUTE_IDENTITY.motto,
  copyright:
    "Institute of Business Mu'amalah · Founded by Syed Musa B S J Alhabshi.",
  socialLinks: [
    {
      id: 'linkedin',
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/company/institute-of-business-muamalah-placeholder',
      placeholderNote: 'Placeholder LinkedIn page link',
    },
    {
      id: 'instagram',
      label: 'Instagram',
      href: 'https://www.instagram.com/ibmuamalah.placeholder',
      placeholderNote: 'Placeholder Instagram profile link',
    },
    {
      id: 'twitter',
      label: 'Twitter',
      href: 'https://twitter.com/ibmuamalah_placeholder',
      placeholderNote: 'Placeholder Twitter profile link',
    },
    {
      id: 'facebook',
      label: 'Facebook',
      href: 'https://www.facebook.com/ibmuamalah.placeholder',
      placeholderNote: 'Placeholder Facebook page link',
    },
    {
      id: 'youtube',
      label: 'YouTube',
      href: 'https://www.youtube.com/@ibmuamalah-placeholder',
      placeholderNote: 'Placeholder YouTube channel link',
    },
  ] as SocialLinkItem[],
  navigation: [
    { label: 'About', path: '/about' },
    { label: 'Advisory', path: '/advisory' },
    { label: 'Learning and Development', path: '/learning' },
    { label: 'Thought Leadership', path: '/thought-leadership' },
    { label: 'News and Events', path: '/news-events' },
    { label: 'Contact', path: '/contact' },
  ] as NavItem[],
};

export const UPPER_MENU_GROUPS: UpperMenuGroup[] = [
  {
    id: 'about-iq',
    label: 'About & IQ Framework',
    path: '/about',
    items: [
      { label: 'Concept, Scope & Mandate', path: '/about' },
      { label: 'Five Institutional Deliverables', path: '/#deliverables' },
      { label: 'Intuitive Quotient (IQ)', path: '/about#iq-methodology' },
      { label: 'Philosophy: Nature, Pathways & RBCS', path: '/about#philosophy' },
      { label: 'Founder & Institutional Governance', path: '/about#team' },
      { label: 'IQ Readiness Self-Check', path: '/about#iq-readiness-check' },
      { label: "Mu'amalah & Quality Glossary", path: '/about#glossary' },
    ],
  },
  {
    id: 'advisory-services',
    label: 'Advisory Services',
    path: '/advisory',
    items: [
      { label: 'Overview of Six Services', path: '/advisory' },
      { label: 'RBCS Consulting Methodology', path: '/advisory#rbcs' },
      {
        label: '01. Feasibility scanning and gap analysis',
        path: '/advisory/feasibility-scanning-and-gap-analysis',
      },
      {
        label: '02. Business process & product assessment (Sample)',
        path: '/advisory/business-process-and-product-assessment',
      },
      {
        label: '03. Organisational unit(s) development',
        path: '/advisory/organisational-development-and-restructuring',
      },
      {
        label: '04. Talent gap analysis, development & sourcing',
        path: '/advisory/talent-gap-analysis-and-sourcing',
      },
      {
        label: '05. Customer intimacy intelligence & BD',
        path: '/advisory/customer-intimacy-and-business-development',
      },
      {
        label: '06. Governance for ERM & performance measures',
        path: '/advisory/governance-erm-indicators-and-performance',
      },
    ],
  },
  {
    id: 'learning-pathways',
    label: 'Learning Programmes',
    path: '/learning',
    items: [
      { label: 'BMLP Overview & Full Catalogue', path: '/learning' },
      { label: 'RBLD Academy Strategies', path: '/learning#rbld-framework' },
      { label: 'Certification', path: '/learning?category=Certification' },
      { label: 'Modular courses', path: '/learning?category=Modular+courses' },
      { label: 'Executive and professional', path: '/learning?category=Executive+and+professional' },
      { label: 'Customised in-house (ALPB)', path: '/learning?category=Customised+in-house' },
      { label: 'Digital Learning Resources', path: '/learning#digital-resources' },
      { label: 'Platform & Certificate Preview', path: '/learning#platform-preview' },
    ],
  },
  {
    id: 'research-policy',
    label: 'Research & Maqasid',
    path: '/thought-leadership',
    items: [
      { label: "Ta'lim & Ta'dib Innovation Mandate", path: '/thought-leadership#innovation-mandate' },
      { label: 'Articles Archive', path: '/thought-leadership?tab=Article' },
      {
        label: 'Sample Essay: Maqasid Governance',
        path: '/thought-leadership/maqasid-al-shariah-in-corporate-governance',
      },
      { label: 'Publications & Policy Briefs', path: '/thought-leadership?tab=Publication' },
      { label: 'Recorded Briefings (Videos)', path: '/thought-leadership?tab=Video' },
    ],
  },
  {
    id: 'events-enquiries',
    label: 'Events & Enquiries',
    path: '/news-events',
    items: [
      { label: 'A Tranquil Evening of Discourse', path: '/news-events' },
      { label: 'Past Seminar Recordings', path: '/news-events#recordings' },
      { label: 'Contact Founder & Secretariat', path: '/contact' },
    ],
  },
];

export const PAGE_METADATA: Record<string, PageMeta> = {
  '/': {
    title: "Institute of Business Mu'amalah | Research, Training & Advisory",
    description:
      "A Malaysian research, training and advisory institute integrating quality standards with Mu'amalah commercial principles through Intuitive Quotient (IQ).",
  },
  '/about': {
    title: "About | Institute of Business Mu'amalah",
    description:
      "Concept, scope, Intuitive Quotient (IQ) tenets, institutional philosophy (Nature, Pathways, Approaches), and leadership structure.",
  },
  '/advisory': {
    title: "Advisory Services | Institute of Business Mu'amalah",
    description:
      "Six structured advisory services spanning feasibility scanning, Mu'amalah process assessment, organisational development, talent, customer intimacy, and ERM governance.",
  },
  '/advisory/service': {
    title: "Sample Advisory Service | Institute of Business Mu'amalah",
    description:
      "Detailed methodology and deliverables for Business Process and Product Assessment under Mu'amalah Principles.",
  },
  '/learning': {
    title: "Learning and Development | Institute of Business Mu'amalah",
    description:
      "Business Mu'amalah Learning Platform catalogue, competency pathways, and customised Action Learning Problem-Based (ALPB) case studies.",
  },
  '/programmes': {
    title: "Programme Specification | Institute of Business Mu'amalah",
    description:
      "Programme outcomes, entry requirements, assessment structure, online and face-to-face delivery hours, and enquiry form.",
  },
  '/thought-leadership': {
    title: "Thought Leadership & Research | Institute of Business Mu'amalah",
    description:
      "Environmental scanning, industry policy research guided by Maqasid al-Shariah, publications, and recorded briefings.",
  },
  '/article': {
    title: "Sample Research Article | Institute of Business Mu'amalah",
    description:
      "Sample editorial article exploring Maqasid al-Shariah governance and enterprise performance management.",
  },
  '/news-events': {
    title: "News and Events | Institute of Business Mu'amalah",
    description:
      "Upcoming seminars including A Tranquil Evening of Intellectual Discourse and Spiritual Enlightenment, and past recordings.",
  },
  '/contact': {
    title: "Contact | Institute of Business Mu'amalah",
    description:
      "Submit an advisory, learning, research, or general institutional enquiry to the Institute of Business Mu'amalah.",
  },
};

export const HOME_CONTENT = {
  eyebrow: "Institute of Business Mu'amalah · An Integrated Solution by Intuitive Quotient",
  headline: "Integrating quality standards with Mu'amalah principles for resilient organisations.",
  intro:
    "Founded by Syed Musa B S J Alhabshi, the Institute of Business Mu'amalah (IBM) conducts transdisciplinary research and delivers training and consultancy to organisations and corporations through our Intuitive Quotient (IQ) approach.",
  creedStatement: INSTITUTE_IDENTITY.creedStatement,
  creedLabel: 'Founding Mandate & Ethical Standard',
  primaryCta: { label: 'Explore advisory services', path: '/advisory' },
  secondaryCta: { label: 'View learning catalogue', path: '/learning' },
  heroPanelLabel: 'Integrated Approach',
  heroPanelTitle: 'Intuitive Quotient (IQ)',
  heroPanelPoints: [
    "Solutions & value propositions uniting Quality Standards and Mu'amalah principles",
    'Institutional governance, risk and audit for performance management and social equity',
    'Transdisciplinary research and policy development guided by Maqasid al-Shariah',
  ],
  serviceLinesEyebrow: 'Three Service Lines',
  serviceLinesHeading: 'How the institute works with organisations',
  serviceLines: [
    {
      index: '01',
      title: 'Advisory (RBCS)',
      path: '/advisory',
      description:
        "Six Research Based Consulting and Solutioning engagements covering feasibility scanning, Mu'amalah process and product solutioning, organisational units, talent sourcing, customer intimacy intelligence, and ERM governance.",
      cta: 'Review six advisory services',
    },
    {
      index: '02',
      title: 'Learning and Development (BMLP & RBLD)',
      path: '/learning',
      description:
        "Online lifelong learning through the Business Mu'amalah Learning Platform (BMLP) alongside formative, experimental and performance-related Action Learning Problem-Based (ALPB) case studies.",
      cta: 'Browse learning catalogue',
    },
    {
      index: '03',
      title: 'Innovation & Thought Leadership',
      path: '/thought-leadership',
      description:
        "Continuous quality improvement through research (ta'lim) and discipline (ta'dib)—environmental scanning and industry policy research guided by Maqasid al-Shariah.",
      cta: 'Read research and publications',
    },
  ],
  deliverablesEyebrow: 'Institutional Deliverables',
  deliverablesHeading: "Five core commitments powering the Business Mu'amalah ecosystem",
  deliverablesIntro:
    'Every advisory mandate, learning cohort, and research initiative is measured against five tangible institutional deliverables designed to enhance both commercial value and social equity.',
  deliverables: [
    {
      number: '01',
      title: 'Organisational Relationships & Balanced Performance',
      description:
        'Engage in enduring organisational relationships and focus performance to enhance both commercial value and social equity.',
    },
    {
      number: '02',
      title: 'Empathetic End-to-End Research-Based Solutions',
      description:
        "Listen attentively to empathise with every client's preference and propose end-to-end research-based solutions spanning advisory/consultation, learning development/coaching, and key stakeholder publications.",
    },
    {
      number: '03',
      title: 'Micro-Credential Upskilling & Re-Skilling',
      description:
        'Conduct micro-credential upskilling and re-skilling courses for continuous executive and professional advancement and development.',
    },
    {
      number: '04',
      title: "Standard Development & Best-Practice Innovation",
      description:
        "Commit to innovate with Business Mu'amalah standard development and industry best practices as a defining institutional value proposition.",
    },
    {
      number: '05',
      title: "Equitable Ecosystem Demand & Community Discourse",
      description:
        "Build community engagement through intellectual discourse and outreach to generate sustainable, equitable demand for an integrated Business Mu'amalah Ecosystem.",
    },
  ],
  iqBandEyebrow: 'Focus Areas & Scope',
  iqBandHeading: 'Governance, risk and audit for performance management and social equity',
  iqBandBody:
    'Our work connects operational quality systems with ethical commercial conduct so institutions evaluate performance not only by financial output, but by fairness, transparency, and stewardship.',
  scopeColumns: [
    {
      title: 'Organisational & Process Development',
      detail:
        "Aligning internal workflows, role accountability, and service quality benchmarks with Mu'amalah principles.",
    },
    {
      title: 'Islamic Wealth & Halal Management',
      detail:
        'Assuring integrity across commercial contracts, Halal supply-chain governance, and stewardship of institutional assets.',
    },
    {
      title: "Business Mu'amalah Strategy & Performance Evaluation",
      detail:
        'Establishing enterprise risk indicators and balanced performance measures rooted in social equity.',
    },
  ],
  featuredTitle: 'Selected Research & Upcoming Discourse',
};

export const ABOUT_CONTENT = {
  eyebrow: 'About the Institute',
  headline: "An integrated solution uniting Quality Standards and Mu'amalah principles through Intuitive Quotient.",
  intro:
    "Founded in Malaysia by Syed Musa B S J Alhabshi, the Institute of Business Mu'amalah (IBM) conducts transdisciplinary research and delivers training and consultancy services to organisations and corporations seeking commercial value alongside social equity.",
  creedStatement: INSTITUTE_IDENTITY.creedStatement,
  conceptHeading: 'Business Concept and Scope',
  conceptBody: [
    "IBM is a research institute that conducts transdisciplinary research and provides training and consultancy services to organisations and corporations. Intuitive Quotient (IQ) is the integrated approach adopted by IBM to offer solutions and value propositions based on both Quality Standards and Mu'amalah principles.",
    'Institutional governance, risk, and audit for performance management and social equity stand as the principal areas of focus in Business Mu\'amalah.',
  ],
  scopeAreas: [
    {
      title: 'Organisational and process development',
      description:
        "Restructuring workflows, organisational units, operational controls, and decision pathways so commercial execution reflects both quality assurance and Mu'amalah integrity.",
    },
    {
      title: 'Islamic wealth and Halal management',
      description:
        'Advising on compliant wealth administration, Halal assurance processes, and transparent stakeholder obligations across value chains.',
    },
    {
      title: "Business Mu'amalah strategy and performance evaluation",
      description:
        'Designing enterprise risk management indicators and governance scorecards that evaluate social equity alongside organisational effectiveness.',
    },
  ],
  iqHeading: 'Intuitive Quotient (IQ) & Business Mu\'amalah Philosophy',
  iqIntro:
    'Our integrated methodology combines analytical quality standards with Intuitive Quotient (IQ)—grounding ethical discernment in institutional strategy, governance, and lifelong discipline.',
  tenetsHeading: 'Three Tenets of Intuitive Quotient',
  tenets: [
    {
      number: '01',
      title: 'Intuition and Insight',
      description:
        'Cultivating discerning judgement that sees beyond surface compliance to understand root operational and ethical implications.',
    },
    {
      number: '02',
      title: 'Purposeful Mission',
      description:
        'Anchoring corporate strategy and governance structures in clear service to community well-being and equitable commerce.',
    },
    {
      number: '03',
      title: 'Meaningful Journey',
      description:
        'Treating organisational development and lifelong learning as a continuous, accountable progression rather than a one-off audit exercise.',
    },
  ],
  philosophyHeading: "Business Mu'amalah Philosophy",
  philosophyPillars: [
    {
      label: 'Nature',
      description:
        "Life is endowed with purpose and meaning to submit as an obedient servant ('abd) and diligent as well as vigilant vicegerent (khalifah) of Allah swt to serve humanity with humility, dignity, and mutual respect and excel in the community.",
    },
    {
      label: 'Pathways',
      description:
        'Design, Structure, and Strategic Thinking to Learn, Practice, and Share across organisations, academies, and communities.',
    },
    {
      label: 'Approaches (RBCS & RBLD)',
      description:
        'Operationalised through Research Based Consulting and Solutioning (RBCS) for organisational transformation and Research Based Learning and Development (RBLD) across academic, corporate, and professional fellowships.',
    },
  ],
  rbcsPillars: [
    {
      code: 'RBCS · 01',
      title: 'Policy Initiatives and Imperatives',
      detail: 'Formulating governance charters, Maqasid-aligned institutional policies, and sector best-practice standards.',
    },
    {
      code: 'RBCS · 02',
      title: 'Organisational Development and Strategy',
      detail: 'Restructuring divisions, accountability mandates, and talent capabilities for purposeful commercial intent.',
    },
    {
      code: 'RBCS · 03',
      title: 'Product Development and Strategy',
      detail: "Structuring commercial offerings, contracts, and Halal value chains under Mu'amalah principles and quality criteria.",
    },
  ],
  teamHeading: 'Founder, Leadership & Governance',
  teamNote:
    "Founded by Syed Musa B S J Alhabshi in Malaysia. Divisional chair and fellow appointments reflect the Institute's integrated research, advisory, and learning mandate.",
  teamRoles: [
    {
      role: 'Founder & Principal',
      division: 'Institutional Leadership & Strategy',
      holder: 'Syed Musa B S J Alhabshi',
      remit:
        "Overall institutional stewardship, Intuitive Quotient (IQ) methodology oversight, strategic partnerships, and direct client consultation.",
    },
    {
      role: 'Advisory Practice (RBCS)',
      division: 'Research Based Consulting & Solutioning',
      holder: 'Led by Founder · Specialist Associates',
      remit:
        'Leads feasibility scanning, process and product assessment, organisational unit restructuring, and ERM indicator design.',
    },
    {
      role: 'Learning & Development (BMLP / RBLD)',
      division: "Business Mu'amalah Learning Platform",
      holder: 'Academic & Curriculum Faculty Panel',
      remit:
        'Oversees course and programme design, micro-credentials, competency assessment, and ALPB case labs.',
    },
    {
      role: "Innovation & Policy Research (Ta'lim & Ta'dib)",
      division: 'Research and Thought Leadership',
      holder: 'Principal Research Contributors',
      remit:
        "Directs environmental scanning, Maqasid al-Shariah policy briefs, and Business Mu'amalah standard proposals.",
    },
  ] as TeamRole[],
};

export const RBCS_FRAMEWORK = {
  eyebrow: 'Advisory Methodology · Slide 07 Philosophy',
  heading: 'Research Based Consulting and Solutioning (RBCS)',
  intro:
    "All advisory services apply our Research Based Consulting and Solutioning (RBCS) discipline—listening with empathy to each client's strategic context and translating empirical diagnostics into verifiable solutions.",
  pillars: ABOUT_CONTENT.rbcsPillars,
};

export const ADVISORY_SERVICES: AdvisoryService[] = [
  {
    slug: 'feasibility-scanning-and-gap-analysis',
    number: '01',
    title: 'Project or institutional feasibility scanning and gap analysis',
    focusArea: 'Strategy & Pre-implementation',
    summary:
      "Baseline review of organisational readiness, regulatory context, and alignment gaps between current operations and Mu'amalah quality criteria.",
    overview:
      "Supporting client initiatives from the earliest planning stage, this engagement provides an objective diagnosis of where proposed projects or existing business units diverge from quality standards and Mu'amalah commercial principles.",
    objectives: [
      'Map existing commercial practices, documentation, and internal controls.',
      'Identify structural, compliance, and capability gaps across departments.',
      'Establish a phased roadmap with clear governance milestones.',
    ],
    methodology: [
      { phase: 'Phase 1 · Scoping', detail: 'Stakeholder interviews and review of charter, policies, and process maps.' },
      { phase: 'Phase 2 · Diagnostic', detail: "Gap scoring against quality benchmarks and Mu'amalah commercial criteria." },
      { phase: 'Phase 3 · Roadmap', detail: 'Prioritised remediation report for board and senior management review.' },
    ],
    deliverables: [
      'Baseline Feasibility & Readiness Dossier (Sample deliverable)',
      'Gap Register with risk priority classifications',
      '12-month implementation sequence',
    ],
    typicalDuration: '4 to 6 weeks (Sample)',
  },
  {
    slug: 'business-process-and-product-assessment',
    number: '02',
    title: "Business process or product assessment, analysis, structuring and solutioning with Mu'amalah principles and best practices",
    focusArea: 'Process & Halal / Contract Assurance',
    summary:
      'End-to-end examination, structuring, and solutioning of commercial workflows, contract structures, and product lifecycles for transparency and quality.',
    isSamplePage: true,
    sampleTag: true,
    overview:
      "This sample advisory engagement evaluates, structures, and solutions an organisation’s core business processes, service agreements, and product delivery chains under Mu'amalah principles paired with recognised quality management best practices.",
    objectives: [
      "Verify that commercial workflows and customer-facing agreements reflect transparent Mu'amalah principles without ambiguity (gharar) or inequitable terms.",
      'Cross-check operational procedures against established quality management standards and internal audit requirements.',
      'Provide practical structuring and corrective controls for product design, procurement, and client servicing teams.',
    ],
    methodology: [
      {
        phase: '01. Process & Contract Mapping',
        detail:
          'Walkthroughs of end-to-end commercial flows, standard operating procedures, supplier terms, and customer agreements.',
      },
      {
        phase: "02. Mu'amalah & Quality Evaluation",
        detail:
          "Joint assessment by quality systems specialists and Mu'amalah scholars reviewing fairness, disclosure, asset backing, and Halal integrity.",
      },
      {
        phase: '03. Structuring, Solutioning & Handover',
        detail:
          'Drafting updated workflow controls, product structures, governance checklists, and staff briefing notes for internal audit teams.',
      },
    ],
    deliverables: [
      'Process & Product Assessment Report (Sample)',
      'Revised Workflow & Contract Control Matrix',
      'Executive walkthrough and internal audit briefing',
    ],
    typicalDuration: '6 to 8 weeks (Sample)',
  },
  {
    slug: 'organisational-development-and-restructuring',
    number: '03',
    title: 'Organisational unit(s) development and restructuring for strategic intent',
    focusArea: 'Organisational Design',
    summary:
      'Aligning reporting lines, unit mandates, and operational structures with strategic intent and Intuitive Quotient (IQ) governance.',
    overview:
      'Supports growing or transitioning enterprises in clarifying unit accountability, eliminating overlapping mandates, and embedding ethical stewardship across divisions for strategic intent.',
    objectives: [
      'Review current organogram, decision authorities, and committee charters.',
      'Realign division structures to support performance management and social equity.',
      'Define transition roles and change-communication plans.',
    ],
    methodology: [
      { phase: 'Phase 1 · Structural Audit', detail: 'Analysis of reporting spans, bottlenecks, and governance charters.' },
      { phase: 'Phase 2 · Target Operating Model', detail: 'Design of updated divisional boundaries and unit mandates.' },
      { phase: 'Phase 3 · Transition Plan', detail: 'Phased handover protocol and leadership alignment workshops.' },
    ],
    deliverables: [
      'Target Operating Model Specification (Sample)',
      'Updated Governance & Unit Terms of Reference',
      'Transition Implementation Schedule',
    ],
    typicalDuration: '8 to 12 weeks (Sample)',
  },
  {
    slug: 'talent-gap-analysis-and-sourcing',
    number: '04',
    title: 'Talent gap analysis, development and sourcing',
    focusArea: 'Human Capital & Capability',
    summary:
      "Assessing internal competency gaps across governance, Mu'amalah operations, and quality assurance, paired with structured development and sourcing.",
    overview:
      'Identifies where technical, ethical, and governance capabilities are missing in key functions and pairs role specifications with targeted RBLD upskilling or external sourcing pathways.',
    objectives: [
      'Benchmark current staff competencies against role expectations.',
      "Define capability requirements for Mu'amalah governance and quality roles.",
      'Connect talent gaps to targeted BMLP learning modules, fellowships, or external sourcing.',
    ],
    methodology: [
      { phase: 'Phase 1 · Competency Profiling', detail: "Role-by-role mapping of required quality and Mu'amalah skills." },
      { phase: 'Phase 2 · Capability Review', detail: 'Structured interviews and assessment of existing team readiness.' },
      { phase: 'Phase 3 · Sourcing & Upskilling Plan', detail: 'Role briefs and modular training recommendations.' },
    ],
    deliverables: [
      'Organisational Competency Matrix (Sample)',
      'Critical Role Specifications & Sourcing Criteria',
      'Targeted Upskilling Pathway',
    ],
    typicalDuration: '4 to 6 weeks (Sample)',
  },
  {
    slug: 'customer-intimacy-and-business-development',
    number: '05',
    title: 'Customer intimacy intelligence and business development',
    focusArea: 'Market & Stakeholder Trust',
    summary:
      'Building durable commercial relationships rooted in customer intimacy intelligence, transparent communication, fair value exchange, and trust.',
    overview:
      'Helps organisations strengthen market positioning and client retention by applying customer intimacy intelligence to align commercial outreach and service standards with genuine stakeholder needs.',
    objectives: [
      'Evaluate existing client touchpoints for clarity, fairness, and responsiveness.',
      'Design ethical customer intelligence and business development frameworks suited to Malaysian and regional markets.',
      'Establish feedback loops that measure long-term stakeholder trust.',
    ],
    methodology: [
      { phase: 'Phase 1 · Stakeholder Listening', detail: 'Structured review of client journeys and service expectations.' },
      { phase: 'Phase 2 · Value Proposition Alignment', detail: "Refining service commitments under Mu'amalah transparency standards." },
      { phase: 'Phase 3 · Relationship Governance', detail: 'Practical service standards and review cadences for commercial teams.' },
    ],
    deliverables: [
      'Client Journey & Trust Diagnostic (Sample)',
      'Ethical Commercial Engagement Charter',
      'Business Development Review Cadence',
    ],
    typicalDuration: '5 to 7 weeks (Sample)',
  },
  {
    slug: 'governance-erm-indicators-and-performance',
    number: '06',
    title: 'Governance for ERM indicators/analysis and performance measures',
    focusArea: 'Governance, Risk & Audit',
    summary:
      'Designing measurable ERM indicators, risk analysis, and balanced performance measures uniting quality outcomes with social equity.',
    overview:
      'Equips boards, risk committees, and audit functions with clear, auditable enterprise risk indicators and analytical measures that reflect both operational resilience and ethical accountability.',
    objectives: [
      "Integrate Mu'amalah risk factors into existing enterprise risk registers.",
      'Establish leading and lagging indicators for performance management and social equity.',
      'Prepare board-ready reporting templates for periodic audit review.',
    ],
    methodology: [
      { phase: 'Phase 1 · Risk Register Review', detail: 'Audit of existing ERM categories, tolerances, and reporting cadence.' },
      { phase: 'Phase 2 · Indicator Design', detail: 'Co-creation of quantitative and qualitative IQ performance measures.' },
      { phase: 'Phase 3 · Board Reporting Integration', detail: 'Testing dashboards and audit trails with risk committee members.' },
    ],
    deliverables: [
      'ERM Indicator & Threshold Framework (Sample)',
      'Social Equity & Performance Scorecard Template',
      'Audit Committee Reporting Guide',
    ],
    typicalDuration: '6 to 10 weeks (Sample)',
  },
];

export const RBLD_FRAMEWORK = {
  eyebrow: 'Institute Philosophy · Slide 08 Architecture',
  heading: 'Research Based Learning and Development (RBLD)',
  intro:
    "The Business Mu'amalah Learning Platform (BMLP) structures educational and institutional progression across three strategic RBLD tracks spanning academic design, organisational capability, and professional credentials.",
  strategies: [
    {
      index: '01',
      title: 'Academic Learning and Development Strategies',
      summary:
        'Rigorous curriculum design connecting Islamic commercial sciences with quality management standards for online lifelong learners.',
      elements: [
        'Course and Programme Design',
        'Course and Programme Accreditation',
        'Course and Programme Certification',
      ],
    },
    {
      index: '02',
      title: 'Organisational Learning and Development Strategies',
      summary:
        'Tailored corporate and institutional assessment linking workplace performance benchmarks with social equity outcomes.',
      elements: [
        'Competency Based Assessment',
        'Organisational Assessment & Certification',
      ],
    },
    {
      index: '03',
      title: 'Professional Learning and Development Strategies',
      summary:
        'Practical executive, practitioner, and scholar-practitioner progression pathways anchored in community leadership.',
      elements: [
        'Professional Certification',
        'Professional Internship',
        'Professional Fellowship',
      ],
    },
  ],
};

export const LEARNING_CONTENT = {
  curriculumEyebrow: "Business Mu'amalah Learning Platform (BMLP)",
  curriculumHeading: 'Three online lifelong learning pillars',
  curriculumIntro:
    "Open to all institutions, organisations, and corporations of the Business Mu'amalah community, the Business Mu'amalah Learning Platform (BMLP) structures lifelong study across three interlocking domains.",
  curriculumPillars: [
    {
      index: '01',
      title: 'Religious Sciences and Commercial Ethics',
      summary:
        'Foundations of tawhidic stewardship, amanah (trust), contractual integrity, and moral discernment in daily management decisions.',
      topics: [
        'Trust, transparency, and accountability in organisational leadership',
        'Ethical reasoning for resource allocation and stakeholder fairness',
        'Aligning personal conduct with institutional purpose',
      ],
    },
    {
      index: '02',
      title: "Mu'amalah Principles and Rulings",
      summary:
        'Applied Islamic commercial jurisprudence covering valid contract formation, prohibition of ambiguity (gharar), Halal governance, and wealth stewardship.',
      topics: [
        'Core commercial exchange contracts and fair risk-sharing rules',
        'Halal value-chain documentation and procurement verification',
        'Islamic wealth administration and equitable obligation management',
      ],
    },
    {
      index: '03',
      title: 'Business, Quality and Governance Modules',
      summary:
        'Practical management tools uniting recognised quality standards with Intuitive Quotient (IQ), internal audit checkpoints, and enterprise risk indicators.',
      topics: [
        'Integrating quality management controls with ethical audit trails',
        'Enterprise risk management (ERM) indicators for social equity',
        'Organisational process evaluation and continuous improvement briefs',
      ],
    },
  ],
  credentialHeading: 'Certification of Study & Summative Assessment',
  credentialNote:
    'Members subscribing to Online Life Long Business Mu\'amalah Learning Programmes may pursue a Certificate of Participation or an assessed Certificate of Competency accredited through formal summative assessment.',
  credentials: [
    {
      title: 'Certificate of Participation',
      criteria:
        'Awarded upon completing scheduled online platform hours, guided readings, and seminar attendance requirements.',
    },
    {
      title: 'Certificate of Competency',
      criteria:
        'Awarded upon passing formal summative assessment—comprising written examination, documented workflow review, or Action Learning Problem-Based (ALPB) case defence.',
    },
  ],
  alpbStages: [
    {
      step: 'Stage 01',
      title: 'Organisational Case Scoping',
      detail:
        'Consultative scoping with executive sponsors to select an authentic governance, Halal assurance, or operational bottleneck tailored to in-house needs.',
    },
    {
      step: 'Stage 02',
      title: 'Formative & Experimental Case Inquiry',
      detail:
        "Member institutions may structure ALPB case studies to be formative (constructive) as well as experimental and performance-related within live teams.",
    },
    {
      step: 'Stage 03',
      title: 'Facilitated Project Defence & Implementation Brief',
      detail:
        'Cross-functional teams present an auditable action proposal to faculty facilitators and organisational leadership for summative competency evaluation.',
    },
  ],
  digitalResourcesEyebrow: 'Digital Learning Resources',
  digitalResourcesHeading: 'Self-Directed Reading Lists',
  digitalResourcesIntro:
    "Curated sample study sequences in religious sciences and commercial ethics hosted on the Business Mu'amalah Learning Platform (BMLP) for independent reflection ahead of formal modules.",
};

export const SELF_DIRECTED_READING_LISTS: ReadingListItem[] = [
  {
    id: 'rl-amanah-trust',
    title: 'Foundations of Amanah, Sincerity (Ikhlas) and Commercial Trust',
    domain: 'Religious Sciences',
    format: 'Annotated Digital Texts · Guided Notes',
    studyTime: '6 hours · 4 texts',
    isSample: true,
    summary:
      'Classical and contemporary readings on moral accountability (amanah), stewardship, and truthful representation in commercial conduct.',
    sampleReadings: [
      'Section A · Conceptual Foundations of Amanah in Economic Life (Sample Study Excerpt)',
      'Section B · Truthfulness in Disclosure and Prohibition of Deception in Trade (Sample Primary Text Guide)',
      'Section C · Tawhidic Worldview and Organisational Accountability (Sample Discussion Note)',
    ],
    reflectionPrompt:
      'Where do routine operational targets pressure teams to omit material disclosures, and how does amanah reframe responsibility?',
  },
  {
    id: 'rl-commercial-ethics-justice',
    title: 'Commercial Ethics, Fairness and Stakeholder Justice (Al-Adl)',
    domain: 'Commercial Ethics',
    format: 'Ethics Dossier · Reflection Prompts',
    studyTime: '5 hours · 3 texts',
    isSample: true,
    summary:
      'Structured readings on equity in contracting, fair vendor terms and wage dignity, and managing conflicts of interest inside Malaysian enterprises.',
    sampleReadings: [
      'Section A · Al-Adl (Justice) and Ihsan (Excellence) in Workplace Relations (Sample Monograph)',
      'Section B · Fair Vendor Payment Terms and Supply-Chain Equity (Sample Case Brief)',
      'Section C · Managing Conflicts of Interest Beyond Minimum Legal Compliance (Sample Checklist)',
    ],
    reflectionPrompt:
      'How can internal quality checkpoints verify not only procedural compliance, but substantive fairness toward smaller suppliers and employees?',
  },
  {
    id: 'rl-usul-maqasid',
    title: 'Usul al-Fiqh and Maqasid al-Shariah for Non-Jurists',
    domain: 'Religious Sciences',
    format: 'Concept Primer · Audio + Text',
    studyTime: '8 hours · 5 texts',
    isSample: true,
    summary:
      'Accessible orientation to the higher objectives of Islamic law (Maqasid al-Shariah) and how preservation of wealth, intellect, and life informs policy evaluation.',
    sampleReadings: [
      'Section A · Introduction to the Five Essential Preservations (Daruriyyat) (Sample Primer)',
      'Section B · Fixed Principles (Thawabit) vs Evolving Instruments (Mutaghayyirat) (Sample Study Guide)',
      'Section C · Applying Maqasid Reasoning to Modern Corporate Governance (Sample Policy Note)',
    ],
    reflectionPrompt:
      'Which stakeholder outcomes in your division reflect durable preservation of wealth and community well-being rather than short-term extraction?',
  },
  {
    id: 'rl-virtue-ethics-iq',
    title: 'Virtue Ethics, Intuitive Quotient (IQ) and Reflective Stewardship',
    domain: 'Religious Sciences & Ethics',
    format: 'Self-Paced Workbook · Platform',
    studyTime: '4 hours · 3 texts',
    isSample: true,
    summary:
      'Connects ethical discernment (Intuition and Insight) with Purposeful Mission and a Meaningful Journey of continuous professional learning.',
    sampleReadings: [
      'Section A · Inner Integrity and Moral Discernment in Leadership Decisions (Sample Essay)',
      'Section B · Moving Beyond Checklist Compliance Toward Purposeful Mission (Sample Workbook)',
      'Section C · Sustaining a Meaningful Journey of Professional Inquiry (Sample Study Plan)',
    ],
    reflectionPrompt:
      'What recurring operational habits strengthen reflective judgement before high-stakes commercial decisions are finalised?',
  },
];

export const PROGRAMMES: ProgrammeItem[] = [
  {
    slug: 'foundations-of-business-muamalah',
    title: "Foundations of Business Mu'amalah and Quality Standards",
    category: 'Certification',
    deliveryMode: 'Blended (Online + Kuala Lumpur)',
    duration: '8 weeks · 42 hours',
    isSample: true,
    targetAudience: 'Managers, compliance officers, quality leads, and operations practitioners',
    overview:
      "This sample foundation programme introduces managers, compliance officers, and practitioners to the core principles of Mu'amalah in commercial life alongside established quality management practices. Participants examine how Intuitive Quotient (IQ) connects ethical stewardship with operational rigour across Malaysian enterprises.",
    learningOutcomes: [
      "Explain core Mu'amalah commercial principles—including transparency, contractual fairness, and risk stewardship—within contemporary corporate workflows.",
      'Apply quality management checkpoints and basic audit documentation to identify operational and ethical gaps in business processes.',
      'Construct an introductory Intuitive Quotient (IQ) improvement brief tailored to a team or departmental process.',
    ],
    entryRequirement:
      "Open to professionals holding a recognised diploma or bachelor's degree in any discipline, or individuals with at least three years of relevant operational, governance, or supervisory experience.",
    assessment:
      'Participants who complete all asynchronous modules and seminar attendance qualify for a Certificate of Participation. Participants who complete and pass the applied case assessment and written examination qualify for a Certificate of Competency issued by the Institute.',
    deliveryBreakdown: [
      {
        component: '01. Religious Sciences, Ethics & Intuitive Quotient (IQ)',
        onlineHours: '10 hours',
        faceToFaceDays: '1 day',
      },
      {
        component: "02. Mu'amalah Principles and Commercial Rulings",
        onlineHours: '12 hours',
        faceToFaceDays: '1 day',
      },
      {
        component: '03. Quality Management, Governance & Applied Workshop',
        onlineHours: '8 hours',
        faceToFaceDays: '1 day',
      },
    ],
    feeSample: 'MYR 3,200 per participant (Sample fee)',
    brochureReference: 'IBM-Cert-Foundations-Sample-Brochure.pdf',
  },
  {
    slug: 'professional-certificate-muamalah-audit-halal-governance',
    title: "Professional Certificate in Mu'amalah Audit and Halal Governance",
    category: 'Certification',
    deliveryMode: 'Blended (Online + Kuala Lumpur)',
    duration: '10 weeks · 56 hours',
    isSample: true,
    targetAudience: 'Internal auditors, Shariah/Halal assurance leads, and procurement controllers',
    overview:
      "An applied practitioner certification examining end-to-end process verification across Halal supply chains, commercial contracts, and quality assurance frameworks under Mu'amalah principles.",
    learningOutcomes: [
      "Design audit testing steps that evaluate commercial workflow integrity against Mu'amalah contractual clarity and quality standards.",
      'Assess Halal supply-chain records, vendor disclosures, and process deviations for root-cause remediation.',
      'Compile a board-ready audit assurance report integrating performance metrics and social equity observations.',
    ],
    entryRequirement:
      'Minimum two years of experience in internal audit, quality assurance, compliance, or Halal operations, or completion of the Foundations certificate.',
    assessment:
      'Certificate of Participation for full module completion; Certificate of Competency requires passing a mock audit dossier evaluation and panel review.',
    deliveryBreakdown: [
      {
        component: "01. Audit Principles & Mu'amalah Contract Review",
        onlineHours: '14 hours',
        faceToFaceDays: '1 day',
      },
      {
        component: '02. Halal Supply-Chain & Quality Control Systems',
        onlineHours: '14 hours',
        faceToFaceDays: '1 day',
      },
      {
        component: '03. Integrated Audit Simulation & Reporting Lab',
        onlineHours: '8 hours',
        faceToFaceDays: '2 days',
      },
    ],
    feeSample: 'MYR 4,100 per participant (Sample fee)',
    brochureReference: 'IBM-Cert-Audit-Halal-Sample-Brochure.pdf',
  },
  {
    slug: 'religious-sciences-and-commercial-ethics',
    title: 'Religious Sciences and Commercial Ethics in Practice',
    category: 'Modular courses',
    deliveryMode: 'Online (Learning Platform)',
    duration: '4 weeks · 16 hours',
    isSample: true,
    targetAudience: 'Early-to-mid-career professionals, team supervisors, and administrative leads',
    overview:
      "A focused online module on the Business Mu'amalah Learning Platform examining foundational ethics, amanah (trust), and accountability in day-to-day organisational decision-making.",
    learningOutcomes: [
      'Articulate ethical responsibilities of commercial stewardship using primary principles of religious sciences.',
      'Identify common workplace dilemmas where efficiency pressures conflict with transparent disclosure.',
      'Draft an ethical decision checklist suitable for operational teams.',
    ],
    entryRequirement:
      'Open to working professionals and supervisors; no prior formal training in Islamic jurisprudence is required.',
    assessment:
      'Online reflective quiz and short scenario response for a Certificate of Competency; module completion alone awards a Certificate of Participation.',
    deliveryBreakdown: [
      { component: '01. Foundations of Amanah and Equity', onlineHours: '8 hours', faceToFaceDays: '0 days' },
      { component: '02. Ethical Case Scenarios', onlineHours: '8 hours', faceToFaceDays: '0 days' },
    ],
    feeSample: 'MYR 950 per participant (Sample fee)',
    brochureReference: 'IBM-Mod-Ethics-Sample-Brochure.pdf',
  },
  {
    slug: 'muamalah-contracts-and-halal-assurance',
    title: "Mu'amalah Principles, Rulings and Halal Governance",
    category: 'Modular courses',
    deliveryMode: 'Online (Learning Platform)',
    duration: '5 weeks · 20 hours',
    isSample: true,
    targetAudience: 'Procurement specialists, quality assurance staff, and contract administrators',
    overview:
      "Covers essential Mu'amalah rulings governing commercial exchange, supply-chain documentation, and Halal operational stewardship for Malaysian organisations.",
    learningOutcomes: [
      'Distinguish core permissible commercial contract structures and identify prohibited ambiguities.',
      'Review Halal supply-chain workflows for documentation completeness and quality consistency.',
      'Collaborate effectively with internal audit and compliance advisors on remedial actions.',
    ],
    entryRequirement:
      'Recommended for procurement, operations, quality assurance, and compliance personnel.',
    assessment:
      'Documented workflow review assignment and online assessment for Certificate of Competency; coursework attendance earns a Certificate of Participation.',
    deliveryBreakdown: [
      { component: '01. Commercial Contracts & Rulings', onlineHours: '10 hours', faceToFaceDays: '0 days' },
      { component: '02. Halal Governance & Process Controls', onlineHours: '10 hours', faceToFaceDays: '0 days' },
    ],
    feeSample: 'MYR 1,200 per participant (Sample fee)',
    brochureReference: 'IBM-Mod-Halal-Sample-Brochure.pdf',
  },
  {
    slug: 'islamic-wealth-and-corporate-stewardship',
    title: 'Islamic Wealth Administration and Corporate Stewardship',
    category: 'Modular courses',
    deliveryMode: 'Online (Learning Platform)',
    duration: '4 weeks · 18 hours',
    isSample: true,
    targetAudience: 'Treasury officers, corporate trustees, endowment administrators, and finance leads',
    overview:
      'Examines principles of Islamic wealth stewardship, treasury transparency, and equitable stakeholder distribution across corporate and institutional holdings.',
    learningOutcomes: [
      'Evaluate corporate asset stewardship policies against fairness, transparency, and Maqasid al-Shariah criteria.',
      'Structure transparent documentation for commercial surplus distribution, obligations, and stakeholder trust.',
      'Identify treasury governance vulnerabilities that weaken long-term institutional accountability.',
    ],
    entryRequirement:
      'Suitable for finance, treasury, secretariat, or corporate governance practitioners with foundational business literacy.',
    assessment:
      'Applied treasury case memo for Certificate of Competency; full online completion qualifies for a Certificate of Participation.',
    deliveryBreakdown: [
      { component: '01. Principles of Islamic Wealth & Amanah', onlineHours: '9 hours', faceToFaceDays: '0 days' },
      { component: '02. Institutional Stewardship & Stakeholder Equity', onlineHours: '9 hours', faceToFaceDays: '0 days' },
    ],
    feeSample: 'MYR 1,100 per participant (Sample fee)',
    brochureReference: 'IBM-Mod-Wealth-Sample-Brochure.pdf',
  },
  {
    slug: 'quality-standards-and-iq-process-alignment',
    title: 'Quality Standards and Process Alignment under Intuitive Quotient (IQ)',
    category: 'Modular courses',
    deliveryMode: 'Online (Learning Platform)',
    duration: '5 weeks · 22 hours',
    isSample: true,
    targetAudience: 'Process owners, continuous improvement leads, and quality management officers',
    overview:
      "Demonstrates how established quality management systems pair with the three tenets of Intuitive Quotient (IQ) to eliminate checklist-only compliance and strengthen operational consistency.",
    learningOutcomes: [
      'Map standard operating procedures against quality management checkpoints and IQ ethical insight criteria.',
      'Diagnose gaps between documented quality policies and actual service-line behaviour.',
      'Formulate practical process improvements that enhance both operational reliability and stakeholder trust.',
    ],
    entryRequirement:
      'Open to process owners, operational supervisors, and quality practitioners across public or private organisations.',
    assessment:
      'Process mapping submission and structured online review for Certificate of Competency; module completion awards a Certificate of Participation.',
    deliveryBreakdown: [
      { component: '01. Quality Systems & IQ Tenets in Operations', onlineHours: '10 hours', faceToFaceDays: '0 days' },
      { component: '02. Process Mapping, Variance & Remediation', onlineHours: '12 hours', faceToFaceDays: '0 days' },
    ],
    feeSample: 'MYR 1,250 per participant (Sample fee)',
    brochureReference: 'IBM-Mod-QualityIQ-Sample-Brochure.pdf',
  },
  {
    slug: 'executive-erm-and-social-equity-governance',
    title: 'Executive Briefing: ERM Indicators and Social Equity',
    category: 'Executive and professional',
    deliveryMode: 'Face-to-face (Kuala Lumpur)',
    duration: '2 days · 14 hours',
    isSample: true,
    targetAudience: 'Board directors, chief risk officers, audit chairs, and senior executives',
    overview:
      'Designed for board members, chief risk officers, and senior executives seeking practical methods to integrate Maqasid al-Shariah and social equity metrics into enterprise risk registers.',
    learningOutcomes: [
      'Evaluate existing enterprise risk indicators against Maqasid al-Shariah and stakeholder equity criteria.',
      'Structure board-level performance dashboards combining quality outcomes and ethical stewardship.',
      'Lead governance reviews that balance commercial resilience with community trust.',
    ],
    entryRequirement:
      'Senior managers, directors, audit committee members, and corporate governance leads.',
    assessment:
      'Executive roundtable simulation awarding a Certificate of Participation (optional applied policy note for Certificate of Competency).',
    deliveryBreakdown: [
      { component: '01. Pre-reading & Diagnostic Brief', onlineHours: '4 hours', faceToFaceDays: '0 days' },
      { component: '02. Executive Seminar & Board Simulation', onlineHours: '0 hours', faceToFaceDays: '2 days' },
    ],
    feeSample: 'MYR 4,500 per participant (Sample fee)',
    brochureReference: 'IBM-Exec-ERM-Sample-Brochure.pdf',
  },
  {
    slug: 'senior-leadership-organisational-restructuring-iq',
    title: 'Senior Leadership Intensive: Organisational Restructuring & Purposeful Mission',
    category: 'Executive and professional',
    deliveryMode: 'Blended (Online + Kuala Lumpur)',
    duration: '3 days · 21 hours',
    isSample: true,
    targetAudience: 'Chief executives, division heads, and transformation programme directors',
    overview:
      "Equips executive leadership teams to design and sequence organisational restructuring using Intuitive Quotient (IQ) principles—ensuring role clarity, governance integrity, and fair workforce transitions.",
    learningOutcomes: [
      'Assess existing reporting lines and committee mandates for governance clarity and ethical accountability.',
      'Align structural change initiatives with Purposeful Mission and measurable quality service levels.',
      'Guide leadership teams through transparent stakeholder communication during organisational transition.',
    ],
    entryRequirement:
      'C-suite officers, general managers, and senior transformation leads with organisational mandate.',
    assessment:
      'Executive charter presentation for Certificate of Participation, with optional post-workshop transformation brief for Certificate of Competency.',
    deliveryBreakdown: [
      { component: '01. Executive Diagnostic Pre-work', onlineHours: '6 hours', faceToFaceDays: '0 days' },
      { component: '02. Kuala Lumpur Leadership Intensive', onlineHours: '0 hours', faceToFaceDays: '2 days' },
      { component: '03. Post-Workshop Charter Clinic', onlineHours: '3 hours', faceToFaceDays: '1 day (half-day)' },
    ],
    feeSample: 'MYR 5,200 per participant (Sample fee)',
    brochureReference: 'IBM-Exec-Restructuring-Sample-Brochure.pdf',
  },
  {
    slug: 'customised-alpb-organisational-case-lab',
    title: 'Customised ALPB Organisational Case Lab',
    category: 'Customised in-house',
    deliveryMode: 'In-house + Learning Platform',
    duration: '6 weeks · Tailored',
    isSample: true,
    targetAudience: 'Cross-functional corporate teams (12 to 24 staff per member cohort)',
    overview:
      "A bespoke Action Learning Problem-Based (ALPB) programme built around a member organisation's real operational challenge, combining self-paced Learning Platform modules with facilitated team problem-solving.",
    learningOutcomes: [
      'Diagnose a live organisational workflow or governance bottleneck using Intuitive Quotient (IQ) tools.',
      "Co-design practical process improvements grounded in Mu'amalah principles and quality benchmarks.",
      'Present an implementable internal action proposal to executive sponsors.',
    ],
    entryRequirement:
      'Cohort nominated by a participating member organisation (typically 12 to 24 cross-functional staff).',
    assessment:
      'Team-based ALPB project defence and individual reflection for Certificate of Competency; session participation earns a Certificate of Participation.',
    deliveryBreakdown: [
      { component: '01. Tailored Online Foundation Modules', onlineHours: '12 hours', faceToFaceDays: '0 days' },
      { component: '02. Facilitated ALPB Case Workshops', onlineHours: '0 hours', faceToFaceDays: '3 days' },
    ],
    feeSample: 'Custom institutional quotation (Sample)',
    brochureReference: 'IBM-InHouse-ALPB-Sample-Brochure.pdf',
  },
  {
    slug: 'customised-enterprise-muamalah-quality-induction',
    title: "Customised Enterprise Mu'amalah & Quality Induction Cohort",
    category: 'Customised in-house',
    deliveryMode: 'In-house + Learning Platform',
    duration: '4 weeks · Tailored',
    isSample: true,
    targetAudience: 'Departmental cohorts, newly appointed managers, and subsidiary staff',
    overview:
      "An organisation-wide induction and capability pathway embedding shared vocabulary across quality management standards, Mu'amalah ethics, and internal risk controls for member organisations.",
    learningOutcomes: [
      "Interpret internal company policies through shared quality standards and Mu'amalah ethical principles.",
      'Recognise escalation triggers for contractual ambiguity, supplier compliance, and operational risk.',
      'Apply consistent audit-ready documentation habits across branch or departmental workflows.',
    ],
    entryRequirement:
      'Commissioned by member organisations for departmental cohorts of 20 to 60 participants.',
    assessment:
      'Online platform competency check plus facilitated team clinic awarding Certificate of Participation or Certificate of Competency.',
    deliveryBreakdown: [
      { component: '01. Cohort Learning Platform Modules', onlineHours: '10 hours', faceToFaceDays: '0 days' },
      { component: '02. Customised Internal Policy Clinic', onlineHours: '0 hours', faceToFaceDays: '1 day' },
    ],
    feeSample: 'Custom institutional quotation (Sample)',
    brochureReference: 'IBM-InHouse-Induction-Sample-Brochure.pdf',
  },
];

export const INNOVATION_MANDATE = {
  eyebrow: "Slide 06 · Innovation & Thought Leadership Mandate",
  heading: "Continuous quality improvement through research (ta'lim) and discipline (ta'dib)",
  summary:
    "IBM is committed to Thought Leadership on Excellence with Integrity in Business Mu'amalah Enterprising Strategic Initiatives—uniting scholarly instruction with ethical discipline.",
  pillars: [
    {
      code: "01 · Ta'lim & Ta'dib",
      title: "Continuous Quality Improvement via Research & Discipline",
      detail:
        "Pairs empirical intellectual inquiry (ta'lim) with moral formation and organisational discipline (ta'dib) so enterprise reforms endure beyond periodic audits.",
    },
    {
      code: '02 · Maqasid Policy Scan',
      title: 'Environmental Scanning & Industry Policy Research',
      detail:
        'Conducted in view of the enlightened Goals of Shariah (Maqasid al-Shariah) to stimulate community innovation and propose incisive, forward-looking standards and policies.',
    },
    {
      code: '03 · Frontier Review',
      title: "Reviewing Models, Strategies, Policies & Products",
      detail:
        "Systematically evaluates extant business models, strategy and policies alongside products and services to address current issues, fortify existing position, and advance the Business Mu'amalah frontier.",
    },
  ],
};

export const THOUGHT_LEADERSHIP_ITEMS: ThoughtLeadershipItem[] = [
  {
    id: 'tl-1',
    slug: 'maqasid-al-shariah-in-corporate-governance',
    type: 'Article',
    topic: 'Maqasid al-Shariah',
    date: 'October 2026',
    author: 'Syed Musa B S J Alhabshi · Founder & Principal',
    summary:
      'Examines how Maqasid al-Shariah principles translate into verifiable board oversight and equitable performance measures.',
    isSample: true,
    readingTime: '7 min read',
  },
  {
    id: 'tl-2',
    type: 'Article',
    topic: 'Intuitive Quotient',
    date: 'September 2026',
    author: 'Syed Musa B S J Alhabshi · Intuitive Quotient Research Lead',
    summary:
      'Explores why pairing quality management standards with Intuitive Quotient (IQ) prevents checklist-only compliance.',
    isSample: true,
    readingTime: '5 min read',
  },
  {
    id: 'tl-3',
    type: 'Article',
    topic: 'Halal & Wealth',
    date: 'August 2026',
    author: 'IBM Advisory Practice Contributors',
    summary:
      'Outlines practical documentation controls for Malaysian organisations managing multi-tier Halal supply chains.',
    isSample: true,
    readingTime: '6 min read',
  },
  {
    id: 'tl-4',
    slug: 'maqasid-al-shariah-in-corporate-governance',
    type: 'Publication',
    topic: 'Governance & Risk',
    date: 'Q3 2026',
    author: 'IBM Research & Policy Division',
    summary:
      'Draft proposal for integrating social equity indicators into enterprise risk management (ERM) audit frameworks.',
    isSample: true,
  },
  {
    id: 'tl-5',
    type: 'Publication',
    topic: 'Organisational Strategy',
    date: 'Q2 2026',
    author: 'IBM Research & Policy Division',
    summary:
      'Industry environmental scan assessing extant business models, strategies, and ethical procurement standards.',
    isSample: true,
  },
  {
    id: 'tl-6',
    type: 'Video',
    topic: 'Intuitive Quotient',
    date: 'October 2026',
    author: 'Syed Musa B S J Alhabshi · Principal Briefing',
    summary:
      'Recorded 18-minute walkthrough of the three Intuitive Quotient tenets: Intuition and Insight, Purposeful Mission, and Meaningful Journey.',
    videoLabel: 'YouTube video placeholder: Intuitive Quotient (IQ) Framework Briefing (18:20)',
    isSample: true,
  },
  {
    id: 'tl-7',
    type: 'Video',
    topic: 'Maqasid al-Shariah',
    date: 'September 2026',
    author: 'IBM Research Colloquium',
    summary:
      "Panel discussion on ta'lim, ta'dib, environmental scanning, and industry policy proposals for institutional best practice.",
    videoLabel: 'YouTube video placeholder: Maqasid al-Shariah in Industry Policy Research (26:45)',
    isSample: true,
  },
];

export const SAMPLE_ARTICLE: ArticleDetail = {
  slug: 'maqasid-al-shariah-in-corporate-governance',
  title: 'Translating Maqasid al-Shariah into Auditable Corporate Governance and Social Equity',
  type: 'Article',
  topic: 'Maqasid al-Shariah',
  date: 'October 2026',
  author: 'Syed Musa B S J Alhabshi · Founder & Principal',
  readingTime: '7 min read',
  isSample: true,
  dek:
    'Moving beyond high-level ethical statements toward measurable enterprise risk indicators, process transparency, and community accountability.',
  sections: [
    {
      heading: 'Why ethical intent requires operational standards',
      marginNote: 'Sample working paper excerpt · IBM Research Division',
      paragraphs: [
        'Many commercial organisations state a commitment to fairness and social responsibility, yet their internal audit schedules measure only narrow financial variance and procedural compliance. Without an operational bridge, ethical commitments remain detached from everyday workflow decisions.',
        "When Mu'amalah principles are paired with recognised quality management standards, organisations gain both a moral compass and a verifiable method of execution. Governance, risk, and audit become instruments not solely for protecting corporate balance sheets, but for safeguarding social equity across employees, suppliers, and customers.",
      ],
    },
    {
      heading: 'Environmental scanning under Maqasid al-Shariah',
      marginNote: 'Focus area: Governance, risk and audit',
      paragraphs: [
        "At the Institute of Business Mu'amalah, industry policy research begins with structured environmental scanning grounded in ta'lim (research) and ta'dib (discipline). Rather than reacting to regulatory change after the fact, research reviews extant business models, strategies, policies, and products across Malaysian sectors.",
        'Guided by the enlightened goals of Maqasid al-Shariah—preserving faith, life, intellect, lineage, and wealth—each policy review proposes incisive standards that fortify current institutional positions while advancing new emerging opportunities.',
      ],
    },
    {
      heading: 'Applying Intuitive Quotient (IQ) to performance evaluation',
      marginNote: 'IQ Tenets: Insight · Mission · Journey',
      paragraphs: [
        'Checklists alone cannot guarantee commercial integrity. Through our Intuitive Quotient (IQ) approach, leadership teams evaluate indicators across three lenses: Intuition and Insight to spot early ethical strain; Purposeful Mission to align commercial targets with societal benefit; and Meaningful Journey to sustain continuous learning rather than episodic compliance.',
        'In practice, this translates into concrete proposals for standards and best practice—such as transparent supplier payment metrics, clear contract disclosure rules, and balanced enterprise risk indicators reviewed quarterly by audit committees.',
      ],
    },
  ],
  references: [
    "Institute of Business Mu'amalah Working Paper Series: Environmental Scanning & Ta'lim/Ta'dib Protocol.",
    'Proposal for Enterprise Risk Indicators Integrating Social Equity and Quality Assurance (Sample Draft Standard).',
  ],
};

export const UPCOMING_EVENTS: EventItem[] = [
  {
    id: 'evt-tranquil-evening',
    day: '14',
    monthYear: 'Jan 2027',
    title: 'A Tranquil Evening of Intellectual Discourse and Spiritual Enlightenment',
    venue: 'Kuala Lumpur Convention & Seminar Hall (Sample venue)',
    format: 'Evening Discourse · BMLP Community Gathering',
    summary:
      "Hosted for members of the Business Mu'amalah Learning community with our Inspiring Scholars and Distinguished Business Mu'amalah Leaders—reflecting on commercial trust (amanah), social equity, and purposeful leadership in Malaysia.",
    isSample: true,
  },
  {
    id: 'evt-iq-roundtable',
    day: '04',
    monthYear: 'Feb 2027',
    title: "Quality Standards and Mu'amalah Governance Roundtable",
    venue: 'Kuala Lumpur Seminar Venue (Sample venue)',
    format: 'Half-day Workshop · Hybrid',
    summary:
      'Practical working session on designing enterprise risk management indicators and audit trails for performance management and social equity.',
    isSample: true,
  },
  {
    id: 'evt-alpb-clinic',
    day: '25',
    monthYear: 'Feb 2027',
    title: 'Action Learning Problem-Based (ALPB) Curriculum Briefing',
    venue: 'Online Briefing Room (Sample venue)',
    format: 'Online Session · 90 minutes',
    summary:
      'Introduction for human-resource and learning leads on commissioning formative, experimental, and performance-related ALPB case studies for member organisations.',
    isSample: true,
  },
];

export const PAST_RECORDINGS: PastRecording[] = [
  {
    id: 'rec-1',
    date: 'September 2026',
    title: 'Building Trust Through Transparent Commercial Workflows',
    duration: '42:15',
    speakerPlaceholder: 'Syed Musa B S J Alhabshi · Founder & Principal',
    placeholderLabel: 'Video recording placeholder: September 2026 Seminar',
    summary:
      'Session reviewing common contractual ambiguities in corporate procurement and practical process remedies.',
    isSample: true,
  },
  {
    id: 'rec-2',
    date: 'August 2026',
    title: 'Maqasid al-Shariah Perspectives on Industry Policy and Risk',
    duration: '51:00',
    speakerPlaceholder: 'IBM Research & Policy Forum',
    placeholderLabel: 'Video recording placeholder: August 2026 Policy Forum',
    summary:
      'Overview of the institute’s environmental scanning methodology and proposals for sector best practice.',
    isSample: true,
  },
];

export const CONTACT_INFO = {
  eyebrow: 'Contact & Consultation',
  headline: 'Connect directly with the Institute founder regarding advisory, BMLP programmes, or research.',
  intro:
    'Reach out via the enquiry form below (validated locally in your browser) or use our official institutional contact details listed alongside.',
  officeLabel: "Institute of Business Mu'amalah (IBM)",
  contactName: INSTITUTE_IDENTITY.founderFullName,
  contactRole: INSTITUTE_IDENTITY.founderRole,
  officeAddress: [
    "Institute of Business Mu'amalah (IBM)",
    'An Integrated Solution by Intuitive Quotient',
    'Kuala Lumpur, Malaysia',
  ],
  officeHours: 'Monday to Friday, 9:00 AM – 5:30 PM (MYT)',
  email: INSTITUTE_IDENTITY.email,
  phone: INSTITUTE_IDENTITY.phone,
  skypeInvite: INSTITUTE_IDENTITY.skypeInvite,
  prospectusUrl: INSTITUTE_IDENTITY.prospectusUrl,
  prospectusLabel: INSTITUTE_IDENTITY.prospectusLabel,
  enquiryTypes: ['Advisory', 'Learning', 'Research', 'Other'] as EnquiryType[],
};

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    id: 'gl-muamalah',
    term: "Mu'amalah",
    category: "Mu'amalah & Ethics",
    definition:
      'Islamic commercial jurisprudence governing human transactions, contracts, property rights, and fair trade conduct—grounded in consent, clarity, and mutual equity.',
    relatedLabel: 'Business process & product assessment',
    relatedPath: '/advisory/business-process-and-product-assessment',
    isSample: true,
  },
  {
    id: 'gl-amanah',
    term: 'Amanah (Trust Stewardship)',
    category: "Mu'amalah & Ethics",
    definition:
      'Moral and fiduciary accountability requiring organisations and leaders to safeguard entrusted resources, disclose material terms honestly, and honour commitments.',
    relatedLabel: 'Self-Directed Reading Lists',
    relatedPath: '/learning#digital-resources',
    isSample: true,
  },
  {
    id: 'gl-gharar',
    term: 'Gharar (Commercial Ambiguity)',
    category: "Mu'amalah & Ethics",
    definition:
      'Excessive uncertainty or undisclosed risk in a contract' +
      "'s deliverables, pricing, or obligations that undermines transparent consent and invites disputes.",
    relatedLabel: "Mu'amalah Principles & Halal Governance",
    relatedPath: '/programmes/muamalah-contracts-and-halal-assurance',
    isSample: true,
  },
  {
    id: 'gl-maqasid',
    term: 'Maqasid al-Shariah',
    category: 'Maqasid al-Shariah',
    definition:
      'The higher objectives of Islamic law—preserving faith, life, intellect, lineage, and wealth—used by the Institute to guide environmental scanning and industry policy research.',
    relatedLabel: 'Sample Maqasid governance essay',
    relatedPath: '/thought-leadership/maqasid-al-shariah-in-corporate-governance',
    isSample: true,
  },
  {
    id: 'gl-al-adl',
    term: 'Al-Adl & Social Equity',
    category: 'Maqasid al-Shariah',
    definition:
      'Substantive justice and balanced fairness across employees, suppliers, customers, and communities, evaluated alongside financial resilience in governance reviews.',
    relatedLabel: 'ERM Indicators & Social Equity Briefing',
    relatedPath: '/programmes/executive-erm-and-social-equity-governance',
    isSample: true,
  },
  {
    id: 'gl-iq',
    term: 'Intuitive Quotient (IQ)',
    category: 'Quality & Governance',
    definition:
      "The Institute's integrated methodology uniting recognised quality management standards with Mu'amalah principles across three tenets: Intuition and Insight, Purposeful Mission, and Meaningful Journey.",
    relatedLabel: 'Try the IQ Readiness Check',
    relatedPath: '/about#iq-readiness-check',
    isSample: true,
  },
  {
    id: 'gl-erm',
    term: 'Enterprise Risk Management (ERM) Indicators',
    category: 'Quality & Governance',
    definition:
      'Auditable leading and lagging governance metrics tracked by boards and audit committees to monitor operational controls, ethical compliance, and social equity outcomes.',
    relatedLabel: 'Governance for ERM Indicators',
    relatedPath: '/advisory/governance-erm-indicators-and-performance',
    isSample: true,
  },
  {
    id: 'gl-alpb',
    term: 'Action Learning Problem-Based (ALPB)',
    category: 'Quality & Governance',
    definition:
      "Customised in-house inquiry format—structured to be formative (constructive) as well as experimental and performance-related—where cross-functional cohorts diagnose a live governance or Halal process bottleneck.",
    relatedLabel: 'Customised ALPB Case Lab',
    relatedPath: '/programmes/customised-alpb-organisational-case-lab',
    isSample: true,
  },
  {
    id: 'gl-rbcs-rbld',
    term: 'RBCS & RBLD Methodologies',
    category: 'Quality & Governance',
    definition:
      "IBM's twin operational approaches: Research Based Consulting and Solutioning (RBCS) for organisational/product strategy, and Research Based Learning and Development (RBLD) across academic, corporate, and fellowship programmes.",
    relatedLabel: 'Explore RBLD Academy Matrix',
    relatedPath: '/learning#rbld-framework',
    isSample: false,
  },
  {
    id: 'gl-talim-tadib',
    term: "Ta'lim & Ta'dib",
    category: "Mu'amalah & Ethics",
    definition:
      "Intellectual instruction/research (ta'lim) unified with moral and practical discipline (ta'dib) as the foundation for continuous quality improvement at IBM.",
    relatedLabel: "Ta'lim & Ta'dib Innovation Mandate",
    relatedPath: '/thought-leadership#innovation-mandate',
    isSample: false,
  },
  {
    id: 'gl-abd-khalifah',
    term: "Obedient Servant ('Abd) & Vicegerent (Khalifah)",
    category: "Mu'amalah & Ethics",
    definition:
      "Foundational philosophical posture of Business Mu'amalah: submitting in truthfulness and fairness while serving humanity with humility, dignity, mutual respect, and stewardship.",
    relatedLabel: 'Business Mu\'amalah Philosophy',
    relatedPath: '/about#philosophy',
    isSample: false,
  },
];

export const IQ_READINESS_CONFIG = {
  eyebrow: 'Interactive Organisational Reflection',
  heading: 'Intuitive Quotient (IQ) Readiness Check',
  intro:
    "Rate each statement honestly to reflect your organisation's current alignment between quality management standards and Mu'amalah principles. All reflection occurs locally in your browser.",
  scaleLabels: [
    { value: 1, label: 'Not yet established' },
    { value: 2, label: 'Informal or ad hoc' },
    { value: 3, label: 'Documented in key units' },
    { value: 4, label: 'Embedded & audited' },
  ],
  prompts: [
    {
      id: 'iq-1',
      tenetId: 'insight',
      tenetTitle: 'Intuition and Insight',
      focusArea: 'Process & Contract Clarity',
      statement:
        'Commercial agreements and client workflows are routinely reviewed for transparent disclosure rather than relying purely on legalistic boilerplate.',
    },
    {
      id: 'iq-2',
      tenetId: 'insight',
      tenetTitle: 'Intuition and Insight',
      focusArea: 'Audit & Early Warning',
      statement:
        'Internal audit checkpoints surface ethical or stakeholder strain before procedural non-compliance escalates into reputational risk.',
    },
    {
      id: 'iq-3',
      tenetId: 'mission',
      tenetTitle: 'Purposeful Mission',
      focusArea: 'Governance & Social Equity',
      statement:
        'Board and departmental performance indicators track supplier fairness, community trust, or Halal stewardship alongside financial output.',
    },
    {
      id: 'iq-4',
      tenetId: 'mission',
      tenetTitle: 'Purposeful Mission',
      focusArea: 'Organisational Structure',
      statement:
        'Committee mandates and reporting lines clearly assign accountability for both quality assurance and ethical commercial execution.',
    },
    {
      id: 'iq-5',
      tenetId: 'journey',
      tenetTitle: 'Meaningful Journey',
      focusArea: 'Lifelong Capability',
      statement:
        'Managers and operational staff engage in structured, ongoing learning on commercial ethics and quality benchmarks rather than one-off inductions.',
    },
    {
      id: 'iq-6',
      tenetId: 'journey',
      tenetTitle: 'Meaningful Journey',
      focusArea: 'Problem-Based Improvement',
      statement:
        'Cross-functional teams resolve live operational bottlenecks through documented collaborative inquiry and leadership review.',
    },
  ] as IqPrompt[],
};

export const PLATFORM_PREVIEW_CONTENT = {
  eyebrow: 'Interactive Prototype Demonstration',
  heading: "Inside the Business Mu'amalah Learning Platform",
  intro:
    'Inspect a sample self-paced learning module workspace alongside specimen previews of the Institute’s Certificate of Participation and Certificate of Competency.',
  units: [
    {
      id: 'unit-ethics',
      pillarLabel: 'Pillar 01 · Religious Sciences & Ethics',
      title: 'Unit 1.2 · Commercial Amanah and Transparent Disclosure',
      duration: '45 min sample module',
      videoLabel: 'Platform Lecture Placeholder: Foundations of Amanah in Corporate Workflows (14:30)',
      readingExcerpt:
        'In commercial stewardship, contractual consent presupposes that neither party conceals defects, hidden penalties, or delivery contingencies known internally. Aligning standard operating procedures with amanah shifts disclosure from reactive compliance to routine operational discipline.',
      checkQuestion:
        'Sample Comprehension Check: Why does pairing quality checkpoints with amanah go beyond standard procedural audit?',
      checkOptions: [
        'It replaces documented contracts with informal verbal agreements.',
        'It examines whether stakeholders genuinely understand terms and equitable risk-sharing, not merely whether checkboxes are signed.',
        'It restricts review strictly to year-end financial statements.',
      ],
      correctOptionIndex: 1,
      checkExplanation:
        'Intuitive Quotient (IQ) combines documented quality trails with substantive Mu’amalah fairness, ensuring clarity and equitable risk allocation.',
    },
    {
      id: 'unit-rulings',
      pillarLabel: "Pillar 02 · Mu'amalah Principles & Rulings",
      title: 'Unit 2.1 · Identifying Commercial Ambiguity (Gharar) in Procurement',
      duration: '55 min sample module',
      videoLabel: 'Platform Lecture Placeholder: Procurement Contract Structures & Halal Integrity (18:10)',
      readingExcerpt:
        'When supplier service-level agreements leave pricing adjustments, penalty formulas, or deliverable specifications vague, operational friction mirrors contractual ambiguity (gharar). Structured Mu’amalah assessment clarifies unit scope, handover criteria, and dispute escalation.',
      checkQuestion:
        'Sample Comprehension Check: Which procurement condition most commonly introduces avoidable gharar?',
      checkOptions: [
        'Open-ended scope obligations with unstated fee escalation formulas.',
        'Publishing clear delivery acceptance criteria prior to tender award.',
        'Maintaining documented Halal supply-chain traceability records.',
      ],
      correctOptionIndex: 0,
      checkExplanation:
        'Unstated escalation formulas or vague deliverables weaken transparent consent and create disproportionate counterparty risk.',
    },
    {
      id: 'unit-quality',
      pillarLabel: 'Pillar 03 · Quality & Governance Modules',
      title: 'Unit 3.3 · Balanced ERM Indicators for Social Equity',
      duration: '50 min sample module',
      videoLabel: 'Platform Lecture Placeholder: Designing Board Risk & Equity Scorecards (16:40)',
      readingExcerpt:
        'Enterprise risk registers often capture liquidity and regulatory fines while overlooking vendor payment delays or quality drift affecting smaller counterparties. Balanced IQ indicators pair operational variance metrics with verifiable social equity thresholds.',
      checkQuestion:
        'Sample Comprehension Check: What distinguishes an IQ-aligned ERM indicator in audit reporting?',
      checkOptions: [
        'It relies exclusively on annual subjective impressions.',
        'It links measurable operational data with transparent stakeholder fairness thresholds.',
        'It focuses solely on marketing brand sentiment.',
      ],
      correctOptionIndex: 1,
      checkExplanation:
        'Auditable ERM indicators combine empirical measurement with clear thresholds protecting stakeholder fairness.',
    },
  ] as PlatformPreviewUnit[],
  certificates: [
    {
      id: 'participation',
      title: 'Certificate of Participation',
      subtitle: 'Completion of Structured Coursework & Dialogue',
      awardStatement:
        'Issued to recognise full completion of scheduled asynchronous online modules, guided readings, and seminar attendance in the specified programme.',
      verificationBasis:
        'Verification Basis: Platform module completion logs and facilitated seminar participation.',
      disclaimer:
        'Sample Specimen — Issued internally by the Institute of Business Mu’amalah. No external regulatory or body accreditation is claimed.',
    },
    {
      id: 'competency',
      title: 'Certificate of Competency',
      subtitle: 'Verified Applied Assessment & Case Evaluation',
      awardStatement:
        'Issued upon successfully passing formal assessment—comprising applied case evaluation, workflow audit review, or Action Learning Problem-Based (ALPB) project defence.',
      verificationBasis:
        'Verification Basis: Assessed applied submission and formal examination / panel review.',
      disclaimer:
        'Sample Specimen — Issued internally by the Institute of Business Mu’amalah. No external regulatory or body accreditation is claimed.',
    },
  ] as CertificateSpecimen[],
};
