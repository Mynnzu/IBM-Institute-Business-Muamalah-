import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_AUDIENCE_REPRESENTATIONS } from '../data/instituteData';
import {
  SECTOR_PATHWAYS,
  buildSectorEnquiryPayload,
  getNextSectorIndex,
  resolveSectorPathway,
} from './sectorExplorer';

const VALID_AUDIENCE_LABELS = new Set(DEFAULT_AUDIENCE_REPRESENTATIONS.map((opt) => opt.label));

test('SECTOR_PATHWAYS defines all 5 distinct institutional sectors with complete dossier metadata', () => {
  assert.equal(SECTOR_PATHWAYS.length, 5);
  const numbers = SECTOR_PATHWAYS.map((s) => s.number);
  assert.deepEqual(numbers, ['01', '02', '03', '04', '05']);

  for (const sector of SECTOR_PATHWAYS) {
    assert.ok(sector.title.length > 0);
    assert.ok(sector.headline.length > 10);
    assert.ok(sector.overview.length > 20);
    assert.equal(sector.engagementFocus.length, 3);
    assert.ok(sector.recommendedPath.startsWith('/'));
    assert.ok(
      VALID_AUDIENCE_LABELS.has(sector.audienceLabel),
      `Audience label "${sector.audienceLabel}" must match DEFAULT_AUDIENCE_REPRESENTATIONS`
    );
  }
});

test('resolveSectorPathway resolves by id, number, or audienceOptionId with safe fallback', () => {
  assert.equal(resolveSectorPathway('universities').number, '05');
  assert.equal(resolveSectorPathway('04').id, 'civil-service-ngos');
  assert.equal(resolveSectorPathway('professional-body').id, 'professional-bodies');
  assert.equal(resolveSectorPathway('unknown-key').number, '01');
  assert.equal(resolveSectorPathway(null).number, '01');
});

test('getNextSectorIndex handles vertical/horizontal arrows, Home, End, and wrap-around', () => {
  assert.equal(getNextSectorIndex(0, 'ArrowDown', 5), 1);
  assert.equal(getNextSectorIndex(4, 'ArrowDown', 5), 0);
  assert.equal(getNextSectorIndex(0, 'ArrowUp', 5), 4);
  assert.equal(getNextSectorIndex(2, 'ArrowLeft', 5), 1);
  assert.equal(getNextSectorIndex(2, 'ArrowRight', 5), 3);
  assert.equal(getNextSectorIndex(3, 'Home', 5), 0);
  assert.equal(getNextSectorIndex(1, 'End', 5), 4);
  assert.equal(getNextSectorIndex(1, 'Enter', 5), null);
  assert.equal(getNextSectorIndex(0, 'ArrowDown', 0), null);
});

test('buildSectorEnquiryPayload creates pre-filled enquiry payload aligned with EnquiryDrawer', () => {
  const civilService = resolveSectorPathway('04');
  const payload = buildSectorEnquiryPayload(civilService);

  assert.equal(payload.serviceInterest, 'Institutional Advisory');
  assert.equal(payload.audience, 'Government agency');
  assert.ok(payload.subject?.includes('Civil Service & NGOs'));
  assert.ok(payload.message?.includes('04 · Civil Service & NGOs'));
  assert.ok(payload.message?.includes(civilService.recommendedTrack));
});
