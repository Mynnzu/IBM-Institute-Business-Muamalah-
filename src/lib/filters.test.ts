import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_KNOWLEDGE_ITEMS,
  DEFAULT_PROGRAMMES,
  GLOSSARY_TERMS,
  READINESS_CHECK_CONFIG,
} from '../data/instituteData';
import {
  computeScrollDepth,
  evaluateReadiness,
  filterGlossaryTerms,
  filterKnowledgeItems,
  filterProgrammes,
  getAvailableTopics,
  getBreadcrumbsForRoute,
  parseKnowledgeTab,
  parseTrainingCategoryFilter,
  resolveRoute,
  searchSiteContent,
  validateEnquiryForm,
} from './filters';

test('parseTrainingCategoryFilter and parseKnowledgeTab resolve query parameters safely', () => {
  assert.equal(parseTrainingCategoryFilter('?category=B'), 'B');
  assert.equal(parseTrainingCategoryFilter('?category=E'), 'E');
  assert.equal(parseTrainingCategoryFilter('?category=Invalid'), 'All');
  assert.equal(parseTrainingCategoryFilter(''), 'All');

  assert.equal(parseKnowledgeTab('?type=Video'), 'Video');
  assert.equal(parseKnowledgeTab('?type=Policy+Brief'), 'Policy Brief');
  assert.equal(parseKnowledgeTab('?type=Unknown'), 'All');
});

test('filterProgrammes filters cleanly across Categories A-E and delivery formats', () => {
  const all = filterProgrammes(DEFAULT_PROGRAMMES, 'All');
  assert.equal(all.length, 5);

  const catC = filterProgrammes(DEFAULT_PROGRAMMES, 'C');
  assert.equal(catC.length, 1);
  assert.equal(catC[0].categoryCode, 'C');

  const onlineOnly = filterProgrammes(DEFAULT_PROGRAMMES, 'All', 'Online training');
  assert.equal(onlineOnly.length, 1);
  assert.equal(onlineOnly[0].categoryCode, 'B');
});

test('filterKnowledgeItems filters by type and topic cleanly', () => {
  const videos = filterKnowledgeItems(DEFAULT_KNOWLEDGE_ITEMS, 'Video', 'All topics');
  assert.equal(videos.length, 2);
  assert.ok(videos.every((v) => v.type === 'Video'));

  const halalBriefs = filterKnowledgeItems(
    DEFAULT_KNOWLEDGE_ITEMS,
    'All',
    'Halal & Islamic Finance'
  );
  assert.equal(halalBriefs.length, 2);

  const topics = getAvailableTopics(DEFAULT_KNOWLEDGE_ITEMS);
  assert.equal(topics[0], 'All topics');
  assert.ok(topics.includes('Governance & Social Finance'));
});

test('validateEnquiryForm enforces all 7 RFP enquiry fields and basic anti-spam protection', () => {
  const invalid = validateEnquiryForm(
    {
      nameAndDesignation: '',
      organisation: '',
      email: 'bad-email',
      contactNumber: '12',
      serviceInterest: '',
      expectedParticipants: '0',
      message: 'short',
      spamAnswer: '99',
      honeypot: '',
    },
    '7'
  );
  assert.ok(invalid.nameAndDesignation);
  assert.ok(invalid.organisation);
  assert.ok(invalid.email);
  assert.ok(invalid.contactNumber);
  assert.ok(invalid.serviceInterest);
  assert.ok(invalid.expectedParticipants);
  assert.ok(invalid.message);
  assert.ok(invalid.spamAnswer);

  const botAttempt = validateEnquiryForm(
    {
      nameAndDesignation: 'Bot User',
      organisation: 'Spam Co',
      email: 'bot@example.com',
      contactNumber: '+60123456789',
      serviceInterest: 'Training Programme',
      expectedParticipants: '10',
      message: 'Valid length inquiry message here.',
      spamAnswer: '7',
      honeypot: 'http://spam.example',
    },
    '7'
  );
  assert.ok(botAttempt.spamAnswer);

  const valid = validateEnquiryForm(
    {
      nameAndDesignation: 'Nurul Iman, Training Manager',
      organisation: 'Shah Alam Community Foundation',
      email: 'nurul@foundation.my',
      contactNumber: '+60 12 345 6789',
      serviceInterest: 'Institutional Advisory',
      expectedParticipants: '25',
      message: 'We would like to schedule an in-person workshop on welfare fund governance.',
      spamAnswer: '7',
      honeypot: '',
    },
    '7'
  );
  assert.deepEqual(valid, {});
});

test('resolveRoute enforces the strict 5-page RFP structure and maps legacy aliases cleanly', () => {
  assert.equal(resolveRoute('/').page, 'home');
  assert.equal(resolveRoute('/about').page, 'about');
  assert.equal(resolveRoute('/training').page, 'training');
  assert.equal(resolveRoute('/research-consultancy').page, 'research-consultancy');
  assert.equal(resolveRoute('/knowledge-hub').page, 'knowledge-hub');

  // Legacy route aliases redirect safely inside the 5 pages
  assert.equal(resolveRoute('/learning').page, 'training');
  assert.equal(resolveRoute('/advisory/some-slug').page, 'research-consultancy');
  assert.equal(resolveRoute('/thought-leadership').page, 'research-consultancy');
  assert.equal(resolveRoute('/news-events').page, 'knowledge-hub');
  assert.equal(resolveRoute('/contact').page, 'knowledge-hub');
});

test('searchSiteContent indexes InQ categories, portals, research, knowledge hub, events, and glossary', () => {
  const all = searchSiteContent('', 'All');
  assert.ok(all.length >= 20);

  const moodleMatches = searchSiteContent('Moodle', 'Training & Portals');
  assert.ok(moodleMatches.some((item) => item.path === '/training#learning-portals'));

  const classroomMatches = searchSiteContent('Google Classroom', 'Training & Portals');
  assert.ok(classroomMatches.some((item) => item.path === '/training#learning-portals'));

  const sharifahMatches = searchSiteContent('Sharifah Khadijah', 'About & Governance');
  assert.ok(sharifahMatches.some((item) => item.path === '/about#leadership'));

  const faqMatches = searchSiteContent('riba', 'FAQ');
  assert.ok(faqMatches.some((item) => item.path === '/?faq=faq-muamalah-principles#faq'));

  // Zero unapproved certificate pages remain indexed
  const certMatches = searchSiteContent('Certificate of Competency', 'All');
  assert.equal(certMatches.length, 0);
});

test('filterGlossaryTerms filters cleanly by category and keyword', () => {
  assert.equal(filterGlossaryTerms(GLOSSARY_TERMS, 'All', '').length, 6);
  const halalMatch = filterGlossaryTerms(GLOSSARY_TERMS, 'Halal & Social Sector', 'charitable');
  assert.equal(halalMatch.length, 1);
  assert.equal(halalMatch[0].id, 'gl-charitable-stewardship');
});

test('evaluateReadiness computes Four-Pillar capability bands and targets lowest pillar', () => {
  const prompts = READINESS_CHECK_CONFIG.prompts;
  const empty = evaluateReadiness({}, prompts);
  assert.equal(empty.answeredCount, 0);
  assert.equal(empty.overallBand, null);

  const researchLow = evaluateReadiness(
    {
      'inq-1': 4,
      'inq-2': 3,
      'inq-3': 1,
      'inq-4': 4,
    },
    prompts
  );
  assert.equal(researchLow.isComplete, true);
  assert.equal(researchLow.priorityPillarId, 'research');
  assert.equal(researchLow.recommendedPath, '/research-consultancy#research');
});

test('getBreadcrumbsForRoute returns clean trails for all 5 RFP pages', () => {
  assert.deepEqual(getBreadcrumbsForRoute(resolveRoute('/')), []);
  assert.deepEqual(getBreadcrumbsForRoute(resolveRoute('/about')), [
    { label: 'Home', path: '/' },
    { label: 'About Us' },
  ]);
  assert.deepEqual(getBreadcrumbsForRoute(resolveRoute('/training')), [
    { label: 'Home', path: '/' },
    { label: 'Training & Education' },
  ]);
  assert.deepEqual(getBreadcrumbsForRoute(resolveRoute('/research-consultancy')), [
    { label: 'Home', path: '/' },
    { label: 'Research & Consultancy' },
  ]);
  assert.deepEqual(getBreadcrumbsForRoute(resolveRoute('/knowledge-hub')), [
    { label: 'Home', path: '/' },
    { label: 'Knowledge Hub & Contact' },
  ]);
});

test('filterKnowledgeItems supports keyword filtering alongside type and topic', () => {
  const welfareMatches = filterKnowledgeItems(
    DEFAULT_KNOWLEDGE_ITEMS,
    'All',
    'All topics',
    'charitable'
  );
  assert.equal(welfareMatches.length, 1);
  assert.equal(welfareMatches[0].id, 'kh-pub-1');
});

test('computeScrollDepth clamps progress cleanly between 0 and 1', () => {
  assert.equal(computeScrollDepth(0, 2400, 900), 0);
  assert.equal(computeScrollDepth(750, 2400, 900), 0.5);
  assert.equal(computeScrollDepth(2000, 2400, 900), 1);
  assert.equal(computeScrollDepth(-50, 2400, 900), 0);
  assert.equal(computeScrollDepth(100, 800, 900), 0);
});

