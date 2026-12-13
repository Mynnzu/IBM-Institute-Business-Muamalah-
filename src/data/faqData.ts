export type FaqCategory =
  | 'Courses & Learning'
  | 'Advisory Services'
  | 'Mu\'amalah Compliance';

export type FaqCategoryFilter = 'All' | FaqCategory;

export interface FaqItem {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
  keyPoints?: string[];
  relatedAction?: {
    label: string;
    path: string;
  };
}

export const FAQ_CATEGORIES: readonly FaqCategory[] = [
  'Courses & Learning',
  'Advisory Services',
  "Mu'amalah Compliance",
] as const;

export const FAQ_SECTION_CONTENT = {
  eyebrow: 'Frequently Asked Questions',
  heading: "Courses, advisory & Mu'amalah standards",
  intro:
    "Clear answers on Institute of Business Mu'amalah programmes, institutional advisory engagements, and practical Mu'amalah governance standards.",
  enquiryPromptTitle: 'Need guidance on a specific institutional mandate?',
  enquiryPromptBody:
    'Share your cohort goals, compliance review scope, or collaboration brief with our Shah Alam secretariat.',
  enquiryCtaLabel: 'Discuss a Programme',
};

export const INSTITUTE_FAQ_ITEMS: FaqItem[] = [
  // 1. Courses & Learning
  {
    id: 'faq-courses-categories',
    category: 'Courses & Learning',
    question:
      "What courses and training tracks does the Institute of Business Mu'amalah offer?",
    answer:
      "The Institute organises its curriculum across five core tracks (Categories A–E) tailored to Islamic Finance, Halal enterprises, public agencies, and civil society institutions. Programmes bridge classical Mu'amalah principles with practical leadership, financial stewardship, and institutional governance.",
    keyPoints: [
      'Category A: Leadership, strategic thinking, and ethical executive communication.',
      'Category B: Financial literacy, personal planning, and Islamic wealth management.',
      'Category C: Good governance, risk management, and welfare or charitable fund stewardship.',
      'Categories D & E: Training of trainers, curriculum development, and institutional capacity building.',
    ],
    relatedAction: {
      label: 'Browse Training & Education',
      path: '/training#programme-catalogue',
    },
  },
  {
    id: 'faq-courses-delivery',
    category: 'Courses & Learning',
    question:
      'How are courses delivered across Moodle, Google Classroom, and in-person workshops?',
    answer:
      'Delivery is matched to institutional needs and learner schedules. Structured self-paced and modular courses run on our Moodle Learning Portal, interactive cohort workshops and case-study clinics use Google Classroom, and executive seminars are hosted in-person in Shah Alam or on-site at partner premises.',
    keyPoints: [
      'Moodle: Modular coursework, reading briefs, and progress tracking for individual or cohort learners.',
      'Google Classroom: Facilitated workshop decks, applied case briefs, and live cohort Q&A.',
      'In-person & blended: Executive clinics, board roundtables, and on-site institutional workshops.',
    ],
    relatedAction: {
      label: 'View learning portal access',
      path: '/training#learning-portals',
    },
  },
  {
    id: 'faq-courses-accreditation',
    category: 'Courses & Learning',
    question:
      'Are courses formally accredited, and what completion records do participants receive?',
    answer:
      'We maintain strict transparency regarding academic and professional recognition. Categories A–E represent proposed and partner-scoped capability tracks; formal regulatory or academic accreditation is offered only where explicitly approved by the relevant authorities or university partners.',
    keyPoints: [
      'Participants in scoped workshops and structured cohorts receive official attendance or completion documentation agreed with the sponsoring organisation.',
      'Where credit-bearing or professional continuing-development recognition is required, we co-design delivery with accredited university or professional-body partners.',
    ],
    relatedAction: {
      label: 'Review scope & accreditation notice',
      path: '/training',
    },
  },
  {
    id: 'faq-courses-custom',
    category: 'Courses & Learning',
    question:
      'Can organisations commission tailor-made cohorts or Training of Trainers (ToT) programmes?',
    answer:
      "Yes. Corporate organisations, government agencies, universities, professional bodies, and NGOs regularly request bespoke cohorts anchored to their operational workflows. Before curriculum design begins, we can conduct a structured Training Needs Assessment (TNA) so modules directly address capability gaps and internal trainers can sustain delivery.",
    relatedAction: {
      label: 'Enquire about a custom cohort',
      path: '/knowledge-hub?service=Training+Programme#enquiry-form',
    },
  },

  // 2. Advisory Services
  {
    id: 'faq-advisory-scope',
    category: 'Advisory Services',
    question:
      'What institutional advisory services are available for businesses, agencies, and NGOs?',
    answer:
      'Our consultancy desk supports leaders across five defined pillars: Institutional Advisory and Knowledge Centre design, Governance and Accountability, Risk Management, Strategic Planning, and the Management of Welfare and Charitable Funds.',
    keyPoints: [
      'Board charters, committee terms of reference, and internal disclosure workflows.',
      'Operational, contractual, and Halal supply-chain risk registers with clear ownership.',
      'Welfare, zakat, and waqf fund disbursement SOPs and measurable impact frameworks.',
    ],
    relatedAction: {
      label: 'Explore advisory pillars',
      path: '/research-consultancy#advisory',
    },
  },
  {
    id: 'faq-advisory-independence',
    category: 'Advisory Services',
    question:
      'How is the Institute positioned relative to InQ Wealth Advisory?',
    answer:
      'InQ — Knowledge & Professional Development operates as an independent capability, research, and institutional governance institute, structured separately from InQ Wealth Advisory. This separation ensures universities, regulators, Halal enterprises, and charitable foundations work with an objective education and governance partner free from retail financial product distribution.',
    relatedAction: {
      label: 'Read our governance statement',
      path: '/about',
    },
  },
  {
    id: 'faq-advisory-deliverables',
    category: 'Advisory Services',
    question:
      'What timelines and deliverables should partners expect from an advisory or research mandate?',
    answer:
      'Focused advisory diagnostics and governance reviews typically run 3 to 8 weeks depending on stakeholder interviews, document review depth, and committee workshops. Research engagements—including policy studies, feasibility scans, and impact evaluations—are scoped with clear milestones and practical board-ready outputs.',
    keyPoints: [
      'Advisory deliverables: Scoping briefs, governance matrices, risk registers, operating charters, and disbursement SOPs.',
      'Research deliverables: Policy briefs, empirical survey reports, institutional assessments, and executive presentations.',
    ],
    relatedAction: {
      label: 'Review research & advisory outputs',
      path: '/research-consultancy#research',
    },
  },
  {
    id: 'faq-advisory-engage',
    category: 'Advisory Services',
    question:
      'How do we initiate a scoping discussion or partner collaboration?',
    answer:
      'Partner enquiries and scoping briefs are coordinated from our Shah Alam secretariat led by Dr. Sharifah Khadijah (InQ Partner / Fellow). Submit your organisational context, preferred service track, and indicative timeline through our Enquiry Form or reach the secretariat directly via email or WhatsApp.',
    relatedAction: {
      label: 'Open the enquiry form',
      path: '/knowledge-hub?service=Institutional+Advisory#enquiry-form',
    },
  },

  // 3. Mu'amalah Compliance Standards
  {
    id: 'faq-muamalah-principles',
    category: "Mu'amalah Compliance",
    question:
      "What are the core Mu'amalah compliance standards governing commercial conduct?",
    answer:
      "Business Mu'amalah standards translate classical Fiqh al-Mu'amalat ethics into verifiable commercial governance. At minimum, sound Mu'amalah practice requires mutual consent (taradi), transparent contractual terms, ethical asset stewardship (amanah), and strict avoidance of prohibited elements across financing, pricing, and trade agreements.",
    keyPoints: [
      'Avoidance of riba (interest or unjustified contractual increment) in financing, credit terms, and treasury placement.',
      'Elimination of gharar (excessive ambiguity or concealed material risk) through clear deliverables, pricing, and dispute terms.',
      'Exclusion of maysir (speculative gambling) and non-permissible commercial activities across revenue streams and partnerships.',
      'Truthful representation, fair treatment of counterparties, and documented fulfilment of contractual covenants.',
    ],
  },
  {
    id: 'faq-muamalah-halal-operations',
    category: "Mu'amalah Compliance",
    question:
      "How do Mu'amalah standards extend beyond Halal product certification in everyday operations?",
    answer:
      "While Halal certification verifies product ingredients, handling, and manufacturing integrity, Mu'amalah compliance addresses the broader commercial and financial ecosystem surrounding the business. Organisations strengthen institutional credibility when supplier contracts, staff incentives, working-capital facilities, marketing claims, and dispute resolution all adhere to consistent ethical and Shariah-aligned standards.",
    keyPoints: [
      'Procurement & vendor integrity: Transparent tender criteria, fair settlement timelines, and conflict-of-interest controls.',
      'Treasury & financial management: Shariah-compliant banking, Takaful risk protection, and ethical cash-flow governance.',
      'Internal audit readiness: Clear documentation linking operational SOPs to board-level governance reviews.',
    ],
    relatedAction: {
      label: 'Explore Halal & governance glossary',
      path: '/about#glossary',
    },
  },
  {
    id: 'faq-muamalah-authority',
    category: "Mu'amalah Compliance",
    question:
      'Does the Institute issue formal Shariah rulings (fatwas) or statutory compliance certification?',
    answer:
      'No. To uphold regulatory clarity and scholarly governance, the Institute does not issue binding fatwas or act as a statutory certification authority. Instead, we provide structured training, governance readiness diagnostics, risk frameworks, and applied research aligned with recognised Malaysian and international Shariah governance benchmarks—helping teams prepare effectively for reviews by their appointed Shariah committees or statutory regulators.',
  },
  {
    id: 'faq-muamalah-charitable-funds',
    category: "Mu'amalah Compliance",
    question:
      "What Mu'amalah governance standards apply to welfare, zakat, and charitable fund stewardship?",
    answer:
      'Organisations entrusted with public welfare, zakat, waqf, or philanthropic funds carry heightened fiduciary duties. Sound stewardship combines transparent donor disclosures, strict ring-fencing between restricted beneficiary funds and operating expenses, documented eligibility screening, and periodic independent governance reviews.',
    keyPoints: [
      'Ring-fenced fund accounting so restricted contributions serve their stipulated mandate.',
      'Verifiable disbursement trails with dual-signatory authorisation and beneficiary confirmation.',
      'Clear annual impact and governance summaries shared with trustees, contributors, and community stakeholders.',
    ],
    relatedAction: {
      label: 'Read our welfare fund policy brief',
      path: '/knowledge-hub?type=Policy%20Brief#publications',
    },
  },
];
