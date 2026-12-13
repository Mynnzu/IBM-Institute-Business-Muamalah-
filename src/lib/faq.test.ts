import test from 'node:test';
import assert from 'node:assert/strict';
import { INSTITUTE_FAQ_ITEMS } from '../data/faqData';
import {
  countFaqsByCategory,
  filterFaqItems,
  parseFaqQueryParam,
  toggleFaqId,
} from './faq';

test('INSTITUTE_FAQ_ITEMS covers courses, advisory services, and Muamalah compliance standards', () => {
  const counts = countFaqsByCategory(INSTITUTE_FAQ_ITEMS);
  assert.equal(counts.All, INSTITUTE_FAQ_ITEMS.length);
  assert.ok(counts['Courses & Learning'] >= 4);
  assert.ok(counts['Advisory Services'] >= 4);
  assert.ok(counts["Mu'amalah Compliance"] >= 4);
  assert.equal(
    counts['Courses & Learning'] +
      counts['Advisory Services'] +
      counts["Mu'amalah Compliance"],
    counts.All
  );
});

test('filterFaqItems filters cleanly by category and multi-token keyword search', () => {
  const complianceOnly = filterFaqItems(INSTITUTE_FAQ_ITEMS, "Mu'amalah Compliance", '');
  assert.equal(complianceOnly.length, 4);
  assert.ok(complianceOnly.every((item) => item.category === "Mu'amalah Compliance"));

  const ribaMatches = filterFaqItems(INSTITUTE_FAQ_ITEMS, 'All', 'riba gharar');
  assert.equal(ribaMatches.length, 1);
  assert.equal(ribaMatches[0].id, 'faq-muamalah-principles');

  const moodleMatches = filterFaqItems(INSTITUTE_FAQ_ITEMS, 'Courses & Learning', 'Moodle');
  assert.equal(moodleMatches.length, 1);
  assert.equal(moodleMatches[0].id, 'faq-courses-delivery');

  const noMatches = filterFaqItems(INSTITUTE_FAQ_ITEMS, 'Advisory Services', 'xyznonexistent');
  assert.equal(noMatches.length, 0);
});

test('toggleFaqId opens and closes items cleanly in multi-open and single-open modes', () => {
  assert.deepEqual(toggleFaqId(['faq-1'], 'faq-2', true), ['faq-1', 'faq-2']);
  assert.deepEqual(toggleFaqId(['faq-1', 'faq-2'], 'faq-1', true), ['faq-2']);
  assert.deepEqual(toggleFaqId(['faq-1'], 'faq-2', false), ['faq-2']);
  assert.deepEqual(toggleFaqId(['faq-2'], 'faq-2', false), []);
});

test('parseFaqQueryParam resolves valid deep-link IDs and ignores unknown IDs', () => {
  assert.equal(
    parseFaqQueryParam('?faq=faq-muamalah-principles', INSTITUTE_FAQ_ITEMS),
    'faq-muamalah-principles'
  );
  assert.equal(parseFaqQueryParam('?faq=does-not-exist', INSTITUTE_FAQ_ITEMS), null);
  assert.equal(parseFaqQueryParam('', INSTITUTE_FAQ_ITEMS), null);
});
