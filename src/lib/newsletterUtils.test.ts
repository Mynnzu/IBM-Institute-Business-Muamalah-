import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_KNOWLEDGE_ITEMS,
  DEFAULT_PROGRAMMES,
  INQ_IDENTITY,
} from '../data/instituteData';
import {
  DEFAULT_READINESS_SCORES,
  NEWSLETTER_EDITIONS,
  READINESS_DIMENSIONS,
  buildReadinessEnquirySummary,
  buildSpotlightSlides,
  buildStaticEmailHtml,
  calculatePollTallies,
  clampCarouselIndex,
  computeCountdownParts,
  computeRadarPolygonPoints,
  escapeHtml,
  evaluateQuizAnswers,
  evaluateReadinessScorecard,
  formatSubscribersAsCsv,
  getReadinessLevelLabel,
  isValidNewsletterEmail,
  mapSectorToEnquiryAudience,
} from './newsletterUtils';

test('computeCountdownParts accurately splits remaining days, hours, minutes, seconds and clamps expired dates', () => {
  const now = Date.parse('2026-12-12T00:00:00Z');
  const target = '2026-12-14T03:04:05Z';
  const res = computeCountdownParts(target, now);
  assert.deepEqual(res, { days: 2, hours: 3, minutes: 4, seconds: 5, expired: false });

  const past = computeCountdownParts('2026-12-11T23:59:59Z', now);
  assert.deepEqual(past, { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true });
});

test('calculatePollTallies combines baseline counts, user vote, and live counts with accurate percentages', () => {
  const edition = NEWSLETTER_EDITIONS[0];
  const base = calculatePollTallies(edition.pollOptions, null);
  const expectedBaseTotal = edition.pollOptions.reduce((sum, o) => sum + o.baselineVotes, 0);
  assert.equal(base.totalVotes, expectedBaseTotal);

  const voted = calculatePollTallies(edition.pollOptions, edition.pollOptions[0].id, {
    [edition.pollOptions[1].id]: 5,
  });
  assert.equal(voted.totalVotes, expectedBaseTotal + 6);
  assert.equal(voted.items[0].votes, edition.pollOptions[0].baselineVotes + 1);
  assert.equal(voted.items[1].votes, edition.pollOptions[1].baselineVotes + 5);
  assert.ok(voted.items.every((item) => item.percentage >= 0 && item.percentage <= 100));
});

test('evaluateQuizAnswers computes score, completion state, and mastery band accurately', () => {
  const questions = NEWSLETTER_EDITIONS[0].quizQuestions;

  const partial = evaluateQuizAnswers(questions, { [questions[0].id]: questions[0].correctIndex });
  assert.equal(partial.answeredCount, 1);
  assert.equal(partial.correctCount, 1);
  assert.equal(partial.completed, false);

  const perfect = evaluateQuizAnswers(questions, {
    [questions[0].id]: questions[0].correctIndex,
    [questions[1].id]: questions[1].correctIndex,
    [questions[2].id]: questions[2].correctIndex,
  });
  assert.equal(perfect.completed, true);
  assert.equal(perfect.percentage, 100);
  assert.equal(perfect.masteryBand, 'distinguished');
});

test('clampCarouselIndex wraps cleanly for negative and overflow indices', () => {
  assert.equal(clampCarouselIndex(0, 6), 0);
  assert.equal(clampCarouselIndex(-1, 6), 5);
  assert.equal(clampCarouselIndex(6, 6), 0);
  assert.equal(clampCarouselIndex(8, 6), 2);
  assert.equal(clampCarouselIndex(3, 0), 0);
});

test('isValidNewsletterEmail validates realistic addresses and rejects malformed strings', () => {
  assert.equal(isValidNewsletterEmail('partner@university.edu.my'), true);
  assert.equal(isValidNewsletterEmail('not-an-email'), false);
  assert.equal(isValidNewsletterEmail('a@b'), false);
  assert.equal(isValidNewsletterEmail(''), false);
});

test('buildStaticEmailHtml escapes unsafe HTML and embeds fallback web links and spotlight cards', () => {
  const edition = NEWSLETTER_EDITIONS[0];
  const slides = buildSpotlightSlides(DEFAULT_PROGRAMMES, DEFAULT_KNOWLEDGE_ITEMS);
  assert.ok(slides.length >= 4);

  const html = buildStaticEmailHtml(
    edition,
    {
      ...INQ_IDENTITY,
      fullName: 'InQ <Advisory> & "Training"',
      showIndividualLeader: true,
      youtubePlaylistId: '',
    },
    slides,
    'https://inq-kpd.org.my/knowledge-hub#newsletter'
  );

  assert.ok(html.includes('InQ &lt;Advisory&gt; &amp; &quot;Training&quot;'));
  assert.ok(html.includes('https://inq-kpd.org.my/knowledge-hub#newsletter'));
  assert.ok(html.includes('Mailjet, MailerLite, HubSpot'));
  assert.ok(html.includes(escapeHtml(edition.pollQuestion)));
});

test('formatSubscribersAsCsv outputs properly quoted CSV header and rows', () => {
  const csv = formatSubscribersAsCsv([
    {
      id: 'sub-1',
      name: 'Dr. Aminah "Hana"',
      email: 'aminah@institution.my',
      organisation: 'Academy of Muamalah',
      sector: 'University & Academic',
      preferredTopics: ['Applied Research', 'Governance & Waqf'],
      sourceIssueId: 'issue-04-2026',
      status: 'subscribed',
      createdAt: '2026-12-12T06:00:00.000Z',
      updatedAt: '2026-12-12T06:00:00.000Z',
    },
  ]);

  const lines = csv.split('\n');
  assert.equal(lines.length, 2);
  assert.ok(lines[0].includes('"Email"'));
  assert.ok(lines[1].includes('"Dr. Aminah ""Hana"""'));
  assert.ok(lines[1].includes('"Applied Research; Governance & Waqf"'));
});

test('evaluateReadinessScorecard maps each priority gap and exemplary profile to exact InQ Categories A–E', () => {
  assert.equal(READINESS_DIMENSIONS.length, 4);
  assert.equal(getReadinessLevelLabel(1), 'Initial');
  assert.equal(getReadinessLevelLabel(5), 'Mature');

  // Default profile has waqf = 2 (lowest) -> Category C Waqf Stewardship
  const waqfMatch = evaluateReadinessScorecard(DEFAULT_READINESS_SCORES);
  assert.equal(waqfMatch.priorityDimension.id, 'waqf');
  assert.equal(waqfMatch.matchedCategoryCode, 'Category C');
  assert.equal(waqfMatch.recommendedService, 'Institutional Advisory');
  assert.equal(waqfMatch.overallPercentage, 55);

  // Governance lowest -> Category C Governance Advisory
  const govMatch = evaluateReadinessScorecard({ governance: 1, waqf: 4, literacy: 4, knowledge: 3 });
  assert.equal(govMatch.priorityDimension.id, 'governance');
  assert.equal(govMatch.matchedCategoryCode, 'Category C');
  assert.equal(govMatch.recommendedService, 'Institutional Advisory');

  // Literacy lowest -> Category B Financial Literacy
  const litMatch = evaluateReadinessScorecard({ governance: 4, waqf: 4, literacy: 1, knowledge: 4 });
  assert.equal(litMatch.priorityDimension.id, 'literacy');
  assert.equal(litMatch.matchedCategoryCode, 'Category B');
  assert.equal(litMatch.recommendedService, 'Training Programme');

  // Knowledge lowest -> Category D & E Capacity Building
  const knowMatch = evaluateReadinessScorecard({ governance: 4, waqf: 3, literacy: 4, knowledge: 2 });
  assert.equal(knowMatch.priorityDimension.id, 'knowledge');
  assert.equal(knowMatch.matchedCategoryCode, 'Category D & E');
  assert.equal(knowMatch.recommendedService, 'Training Programme');

  // Exemplary across all 4 -> Category A Executive Leadership & Research
  const exemplary = evaluateReadinessScorecard({ governance: 5, waqf: 4, literacy: 5, knowledge: 4 });
  assert.equal(exemplary.maturityBand, 'Exemplary');
  assert.equal(exemplary.matchedCategoryCode, 'Category A');
  assert.equal(exemplary.recommendedService, 'Research Collaboration');
});

test('computeRadarPolygonPoints and buildReadinessEnquirySummary produce accurate geometry and prefill copy', () => {
  const radar = computeRadarPolygonPoints({ governance: 5, waqf: 5, literacy: 5, knowledge: 5 }, 120, 80);
  assert.equal(radar.vertices.length, 4);
  assert.equal(radar.vertices[0].y, 40); // Top axis (governance)
  assert.equal(radar.vertices[1].x, 200); // Right axis (waqf)
  assert.equal(radar.vertices[2].y, 200); // Bottom axis (literacy)
  assert.equal(radar.vertices[3].x, 40); // Left axis (knowledge)

  const evalResult = evaluateReadinessScorecard({ governance: 4, waqf: 4, literacy: 2, knowledge: 3 });
  const summary = buildReadinessEnquirySummary(evalResult, 'University & Academic', 'Issue 04');
  assert.ok(summary.includes('Issue 04'));
  assert.ok(summary.includes('Category B'));
  assert.ok(summary.includes('Staff Financial & Wealth Literacy: 2/5 (Emerging)'));
  assert.equal(mapSectorToEnquiryAudience('University & Academic'), 'University');
  assert.equal(mapSectorToEnquiryAudience('NGO & Waqf Institution'), 'NGO or community group');
});
