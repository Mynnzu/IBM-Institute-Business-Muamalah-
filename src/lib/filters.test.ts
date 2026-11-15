import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GLOSSARY_TERMS,
  IQ_READINESS_CONFIG,
  PROGRAMMES,
  THOUGHT_LEADERSHIP_ITEMS,
} from '../data/instituteData';
import {
  evaluateIqReadiness,
  filterGlossaryTerms,
  filterProgrammes,
  filterThoughtLeadership,
  getAvailableTopics,
  getBreadcrumbsForRoute,
  parseProgrammeFilter,
  parseThoughtTab,
  resolveRoute,
  searchSiteContent,
  validateContactForm,
  validateQuickEnquiry,
} from './filters';

test('parseProgrammeFilter and parseThoughtTab resolve valid query parameters and fallback safely', () => {
  assert.equal(parseProgrammeFilter('?category=Modular+courses'), 'Modular courses');
  assert.equal(parseProgrammeFilter('?category=Invalid'), 'All');
  assert.equal(parseProgrammeFilter(''), 'All');

  assert.equal(parseThoughtTab('?tab=Video'), 'Video');
  assert.equal(parseThoughtTab('?tab=Publication'), 'Publication');
  assert.equal(parseThoughtTab('?tab=Unknown'), 'Article');
});

test('filterProgrammes returns all items for All and subsets for specific categories', () => {
  const all = filterProgrammes(PROGRAMMES, 'All');
  assert.equal(all.length, PROGRAMMES.length);
  assert.equal(all.length, 10);

  const cert = filterProgrammes(PROGRAMMES, 'Certification');
  assert.equal(cert.length, 2);
  assert.ok(cert.every((p) => p.category === 'Certification'));

  const modular = filterProgrammes(PROGRAMMES, 'Modular courses');
  assert.equal(modular.length, 4);
  assert.ok(modular.every((p) => p.category === 'Modular courses'));

  const exec = filterProgrammes(PROGRAMMES, 'Executive and professional');
  assert.equal(exec.length, 2);
  assert.ok(exec.every((p) => p.category === 'Executive and professional'));

  const custom = filterProgrammes(PROGRAMMES, 'Customised in-house');
  assert.equal(custom.length, 2);
  assert.ok(custom.some((p) => p.slug === 'customised-alpb-organisational-case-lab'));
});

test('filterThoughtLeadership filters by active tab type and topic', () => {
  const articles = filterThoughtLeadership(THOUGHT_LEADERSHIP_ITEMS, 'Article', 'All topics');
  assert.equal(articles.length, 3);
  assert.ok(articles.every((item) => item.type === 'Article'));

  const maqasidVideos = filterThoughtLeadership(
    THOUGHT_LEADERSHIP_ITEMS,
    'Video',
    'Maqasid al-Shariah'
  );
  assert.equal(maqasidVideos.length, 1);
  assert.equal(maqasidVideos[0].id, 'tl-7');

  const topics = getAvailableTopics(THOUGHT_LEADERSHIP_ITEMS);
  assert.equal(topics[0], 'All topics');
  assert.ok(topics.includes('Governance & Risk'));
});

test('validateContactForm rejects empty or invalid inputs and accepts complete entries', () => {
  const emptyErrors = validateContactForm({
    name: '',
    organisation: '',
    email: 'not-an-email',
    phone: '123',
    enquiryType: '',
    message: 'short',
  });
  assert.ok(emptyErrors.name);
  assert.ok(emptyErrors.organisation);
  assert.ok(emptyErrors.email);
  assert.ok(emptyErrors.phone);
  assert.ok(emptyErrors.enquiryType);
  assert.ok(emptyErrors.message);

  const validErrors = validateContactForm({
    name: 'Amina Hassan',
    organisation: 'Amanah Holdings Berhad',
    email: 'amina@example.my',
    phone: '+60 12 345 6789',
    enquiryType: 'Advisory',
    message: 'We would like to discuss a feasibility scan for our procurement division.',
  });
  assert.deepEqual(validErrors, {});
});

test('validateQuickEnquiry enforces required name, organisation, and valid email', () => {
  const errors = validateQuickEnquiry({
    name: ' ',
    organisation: '',
    email: 'bad',
    notes: '',
  });
  assert.ok(errors.name);
  assert.ok(errors.organisation);
  assert.ok(errors.email);

  const ok = validateQuickEnquiry({
    name: 'Farid Razak',
    organisation: 'Syarikat Contoh Sdn Bhd',
    email: 'farid@contoh.my',
    notes: 'Interested in the January cohort.',
  });
  assert.deepEqual(ok, {});
});

test('resolveRoute maps known paths, dynamic slugs, and unknown fallback cleanly', () => {
  assert.equal(resolveRoute('/').page, 'home');
  assert.equal(resolveRoute('/about/').page, 'about');

  const serviceRoute = resolveRoute('/advisory/business-process-and-product-assessment');
  assert.equal(serviceRoute.page, 'advisory-service');
  assert.equal(serviceRoute.activeNavPath, '/advisory');
  assert.equal(serviceRoute.slug, 'business-process-and-product-assessment');

  const progRoute = resolveRoute('/programmes/foundations-of-business-muamalah');
  assert.equal(progRoute.page, 'programme');
  assert.equal(progRoute.activeNavPath, '/learning');

  const articleRoute = resolveRoute('/thought-leadership/maqasid-al-shariah-in-corporate-governance');
  assert.equal(articleRoute.page, 'article');
  assert.equal(articleRoute.activeNavPath, '/thought-leadership');

  assert.equal(resolveRoute('/unknown-path').page, 'home');
});

test('searchSiteContent indexes advisory, programmes, tools, reading lists, research, events, and glossary terms', () => {
  const all = searchSiteContent('', 'All');
  assert.ok(all.length >= 35);

  const ghararMatches = searchSiteContent('Gharar', 'Glossary');
  assert.equal(ghararMatches.length, 1);
  assert.equal(ghararMatches[0].path, '/about#glossary');

  const alpbMatches = searchSiteContent('ALPB', 'Learning & Reading');
  assert.ok(alpbMatches.some((item) => item.path.includes('customised-alpb-organisational-case-lab')));

  // Multi-word query across words appearing anywhere in the item
  const halalGovernanceMatches = searchSiteContent('halal governance', 'All');
  assert.ok(halalGovernanceMatches.length >= 2);
  assert.ok(
    halalGovernanceMatches[0].title.toLowerCase().includes('halal') ||
      halalGovernanceMatches[0].title.toLowerCase().includes('governance')
  );

  // Institute & Tools entries (IQ check and Certificate Preview)
  const certMatches = searchSiteContent('certificate competency', 'Institute & Tools');
  assert.equal(certMatches.length, 1);
  assert.equal(certMatches[0].path, '/learning#certificate-preview');

  const iqMatches = searchSiteContent('readiness check', 'Institute & Tools');
  assert.ok(iqMatches.some((item) => item.path === '/about#iq-readiness-check'));

  const founderMatches = searchSiteContent('Syed Musa', 'All');
  assert.ok(founderMatches.some((item) => item.path === '/about#team'));
  assert.ok(founderMatches.some((item) => item.path === '/contact'));

  const regMatches = searchSiteContent('SA0537904-V', 'All');
  assert.equal(regMatches.length, 0);

  const emailMatches = searchSiteContent('smjalhabshi@gmail.com', 'All');
  assert.ok(emailMatches.some((item) => item.path === '/contact'));

  const rbcsMatches = searchSiteContent('RBCS', 'Advisory');
  assert.ok(rbcsMatches.some((item) => item.path === '/advisory#rbcs'));

  const rbldMatches = searchSiteContent('RBLD', 'Learning & Reading');
  assert.ok(rbldMatches.some((item) => item.path === '/learning#rbld-framework'));

  const talimMatches = searchSiteContent("ta'lim", 'Research & Events');
  assert.ok(talimMatches.some((item) => item.path === '/thought-leadership#innovation-mandate'));
});

test('filterGlossaryTerms filters cleanly by category and keyword', () => {
  assert.equal(filterGlossaryTerms(GLOSSARY_TERMS, 'All', '').length, 11);
  const maqasidOnly = filterGlossaryTerms(GLOSSARY_TERMS, 'Maqasid al-Shariah', '');
  assert.equal(maqasidOnly.length, 2);

  const amanahMatch = filterGlossaryTerms(GLOSSARY_TERMS, "Mu'amalah & Ethics", 'amanah');
  assert.equal(amanahMatch.length, 1);
  assert.equal(amanahMatch[0].id, 'gl-amanah');
});

test('evaluateIqReadiness returns qualitative maturity bands and targets lowest-scoring tenet', () => {
  const prompts = IQ_READINESS_CONFIG.prompts;
  const empty = evaluateIqReadiness({}, prompts);
  assert.equal(empty.answeredCount, 0);
  assert.equal(empty.overallBand, null);
  assert.equal(empty.isComplete, false);

  const missionLow = evaluateIqReadiness(
    {
      'iq-1': 4,
      'iq-2': 4,
      'iq-3': 1,
      'iq-4': 1,
      'iq-5': 3,
      'iq-6': 4,
    },
    prompts
  );
  assert.equal(missionLow.isComplete, true);
  assert.equal(missionLow.overallBand, 'Developing');
  assert.equal(missionLow.priorityTenetId, 'mission');
  assert.ok(
    missionLow.recommendedServices.some(
      (s) => s.slug === 'governance-erm-indicators-and-performance'
    )
  );
  assert.ok(
    missionLow.recommendedServices.some(
      (s) => s.slug === 'organisational-development-and-restructuring'
    )
  );
  assert.ok(
    missionLow.recommendedProgrammes.some(
      (p) => p.slug === 'executive-erm-and-social-equity-governance'
    )
  );
});

test('getBreadcrumbsForRoute returns empty on home and structured trails on all internal pages', () => {
  assert.deepEqual(getBreadcrumbsForRoute(resolveRoute('/')), []);

  assert.deepEqual(getBreadcrumbsForRoute(resolveRoute('/about')), [
    { label: 'Home', path: '/' },
    { label: 'About' },
  ]);

  assert.deepEqual(
    getBreadcrumbsForRoute(resolveRoute('/advisory/business-process-and-product-assessment')),
    [
      { label: 'Home', path: '/' },
      { label: 'Advisory', path: '/advisory' },
      {
        label:
          "Business process or product assessment, analysis, structuring and solutioning with Mu'amalah principles and best practices",
      },
    ]
  );

  assert.deepEqual(
    getBreadcrumbsForRoute(resolveRoute('/programmes/foundations-of-business-muamalah')),
    [
      { label: 'Home', path: '/' },
      { label: 'Learning and Development', path: '/learning' },
      { label: "Foundations of Business Mu'amalah and Quality Standards" },
    ]
  );

  assert.deepEqual(
    getBreadcrumbsForRoute(resolveRoute('/thought-leadership/maqasid-al-shariah-in-corporate-governance')),
    [
      { label: 'Home', path: '/' },
      { label: 'Thought Leadership', path: '/thought-leadership' },
      { label: 'Translating Maqasid al-Shariah into Auditable Corporate Governance and Social Equity' },
    ]
  );

  assert.deepEqual(getBreadcrumbsForRoute(resolveRoute('/news-events')), [
    { label: 'Home', path: '/' },
    { label: 'News and Events' },
  ]);

  assert.deepEqual(getBreadcrumbsForRoute(resolveRoute('/contact')), [
    { label: 'Home', path: '/' },
    { label: 'Contact' },
  ]);
});
