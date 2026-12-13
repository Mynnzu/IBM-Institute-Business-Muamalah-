import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDynamicPageTitle,
  buildWhatsAppUrlFromNumber,
  evaluateSection12Readiness,
  formatFooterAttribution,
  formatFooterLegalLine,
} from './siteIdentityUtils';
import type { SiteIdentityConfig } from './mediaLinks';

const PLACEHOLDER_IDENTITY: SiteIdentityConfig = {
  parentMark: 'InQ',
  workingName: 'Knowledge & Professional Development',
  fullName: 'InQ — Knowledge & Professional Development',
  tagline: 'Building Knowledge. Strengthening Capabilities.',
  descriptor: 'Professional Training · Education · Research · Institutional Development',
  workingIdentityNotice:
    'Working identity pending final registered organisation name confirmation by InQ.',
  separationStatement:
    'Independent training, education, research and advisory institute—separate from InQ Wealth Advisory.',
  showIndividualLeader: true,
  contactPerson: 'Dr. Sharifah Khadijah',
  contactRole: 'InQ Partner / Fellow',
  location: 'Shah Alam, Selangor, Malaysia',
  googleMapsUrl: 'https://maps.google.com/?q=Shah+Alam,+Selangor,+Malaysia',
  email: 'enquiries@inq-kpd.org.my',
  phone: '+60 3-5510 0000',
  whatsappNumber: '+60 12-000 0000',
  whatsappUrl:
    'https://wa.me/60120000000?text=Hello%20InQ%20Knowledge%20%26%20Professional%20Development',
  linkedinUrl: 'https://www.linkedin.com/company/inq-knowledge-professional-development',
  youtubeUrl: 'https://www.youtube.com/@inq-knowledge-development',
  youtubePlaylistId: '',
  moodleUrl: 'https://moodle.inq-kpd.org.my',
  googleClassroomUrl: 'https://classroom.google.com',
};

test('evaluateSection12Readiness flags default placeholders and marks confirmed config as complete', () => {
  const initialReport = evaluateSection12Readiness(PLACEHOLDER_IDENTITY);
  assert.equal(initialReport.allConfirmed, false);
  assert.equal(
    initialReport.items.find((i) => i.id === 'organisationName')?.status,
    'placeholder'
  );
  assert.equal(
    initialReport.items.find((i) => i.id === 'contactDetails')?.status,
    'placeholder'
  );
  assert.equal(initialReport.items.find((i) => i.id === 'platforms')?.status, 'placeholder');

  const confirmedIdentity: SiteIdentityConfig = {
    ...PLACEHOLDER_IDENTITY,
    workingName: 'Institute of Business Muamalah',
    fullName: 'InQ Institute of Business Muamalah',
    tagline: 'Empowering People Through Knowledge.',
    workingIdentityNotice: '',
    showIndividualLeader: false,
    email: 'secretariat@ibmuamalah.org.my',
    phone: '+60 3-5519 4280',
    whatsappNumber: '+60 12-345 6789',
    whatsappUrl: 'https://wa.me/60123456789?text=Hello',
    linkedinUrl: 'https://www.linkedin.com/company/ibmuamalah',
    youtubeUrl: 'https://www.youtube.com/@ibmuamalah',
    youtubePlaylistId: 'PL1234567890ABCDEF',
    moodleUrl: 'https://learn.ibmuamalah.org.my',
    googleClassroomUrl: 'https://classroom.google.com/c/MTIzNDU2Nzg5',
  };

  const confirmedReport = evaluateSection12Readiness(confirmedIdentity);
  assert.equal(confirmedReport.allConfirmed, true);
  assert.equal(confirmedReport.confirmedCount, confirmedReport.totalCount);
  assert.equal(
    confirmedReport.platforms.find((p) => p.key === 'youtubePlaylist')?.status,
    'confirmed'
  );
});

test('buildWhatsAppUrlFromNumber normalizes local Malaysian and international numbers safely', () => {
  assert.equal(
    buildWhatsAppUrlFromNumber('012-345 6789', 'InQ Institute'),
    'https://wa.me/60123456789?text=Hello%20InQ%20Institute%2C%20I%20would%20like%20to%20discuss%20a%20programme%2C%20research%20study%2C%20or%20advisory%20collaboration.'
  );
  assert.equal(
    buildWhatsAppUrlFromNumber('+60 19-888 7766', 'InQ'),
    'https://wa.me/60198887766?text=Hello%20InQ%2C%20I%20would%20like%20to%20discuss%20a%20programme%2C%20research%20study%2C%20or%20advisory%20collaboration.'
  );
  assert.equal(buildWhatsAppUrlFromNumber('123', 'InQ'), null);
});

test('buildDynamicPageTitle updates browser tab titles across all 5 RFP pages', () => {
  const custom: SiteIdentityConfig = {
    ...PLACEHOLDER_IDENTITY,
    fullName: 'InQ Institute of Business Muamalah',
    tagline: 'Excellence Through Education and Professional Development.',
  };
  assert.equal(
    buildDynamicPageTitle('home', custom),
    'InQ Institute of Business Muamalah | Excellence Through Education and Professional Development.'
  );
  assert.equal(buildDynamicPageTitle('about', custom), 'About Us | InQ Institute of Business Muamalah');
  assert.equal(
    buildDynamicPageTitle('training', custom),
    'Training & Education | InQ Institute of Business Muamalah'
  );
  assert.equal(
    buildDynamicPageTitle('research-consultancy', custom),
    'Research & Consultancy | InQ Institute of Business Muamalah'
  );
  assert.equal(
    buildDynamicPageTitle('knowledge-hub', custom),
    'Knowledge Hub & Contact | InQ Institute of Business Muamalah'
  );
});

test('formatFooterAttribution and formatFooterLegalLine omit dangling separators when leader or location is empty', () => {
  assert.equal(
    formatFooterAttribution(PLACEHOLDER_IDENTITY),
    'Dr. Sharifah Khadijah · Shah Alam, Selangor, Malaysia'
  );
  assert.equal(
    formatFooterAttribution({ ...PLACEHOLDER_IDENTITY, showIndividualLeader: false }),
    'Shah Alam, Selangor, Malaysia'
  );
  assert.equal(
    formatFooterAttribution({ ...PLACEHOLDER_IDENTITY, showIndividualLeader: false, location: '' }),
    ''
  );
  assert.equal(
    formatFooterLegalLine({ ...PLACEHOLDER_IDENTITY, location: '' }),
    'InQ · Independent from InQ Wealth Advisory.'
  );
});
