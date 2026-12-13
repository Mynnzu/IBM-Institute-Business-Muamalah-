import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_HANDOVER_CONFIG,
  RFP_INDICATIVE_BUDGET,
  calculateEnrolmentTotalMyr,
  calculateHandoverBudgetTotal,
  evaluateCommercialHandoverReadiness,
  formatBookingsAsCsv,
  formatEnrolmentsAsCsv,
  formatMyr,
  generateBookingReferenceCode,
  generateCertificateCode,
  generateEnrolmentReferenceCode,
  isValidCertificateCode,
  normalizeCertificateCode,
} from './phase2Utils';

test('reference code and certificate code generators produce blueprint-compliant IDs', () => {
  const fixedDate = new Date('2026-12-05T10:00:00Z');
  const bkg = generateBookingReferenceCode(fixedDate);
  const enr = generateEnrolmentReferenceCode(fixedDate);
  const cert = generateCertificateCode(fixedDate);

  assert.match(bkg, /^BKG-20261205-[A-Z0-9]{4}$/);
  assert.match(enr, /^ENR-20261205-[A-Z0-9]{4}$/);
  assert.match(cert, /^INQ-CERT-2026-[A-Z0-9]{6}$/);
  assert.equal(isValidCertificateCode(cert), true);
  assert.equal(isValidCertificateCode('  inq-cert-2026-ab12cd  '), true);
  assert.equal(normalizeCertificateCode(' inq-cert-2026-ab12 '), 'INQ-CERT-2026-AB12');
  assert.equal(isValidCertificateCode('FAKE-123'), false);
  assert.equal(isValidCertificateCode('INQ-CERT-2026-DROP TABLE'), false);
});

test('enrolment fee calculation and MYR formatting clamp invalid values safely', () => {
  assert.equal(calculateEnrolmentTotalMyr(1450, 3), 4350);
  assert.equal(calculateEnrolmentTotalMyr(890, 0), 890);
  assert.equal(calculateEnrolmentTotalMyr(-200, 2), 0);
  assert.equal(calculateEnrolmentTotalMyr(100, 500), 10000); // capped at 100 participants
  assert.equal(formatMyr(1450), 'RM 1,450');
  assert.equal(formatMyr(0), 'Complimentary / TBD');
});

test('RFP Section 8 indicative budget totals exactly RM2,500 within ceiling', () => {
  assert.equal(calculateHandoverBudgetTotal(RFP_INDICATIVE_BUDGET), 2500);
});

test('commercial handover readiness tracks all 7 Section 10 confirmations and 4 platforms', () => {
  const initial = evaluateCommercialHandoverReadiness(DEFAULT_HANDOVER_CONFIG);
  assert.equal(initial.confirmedOwnershipCount, 7);
  assert.equal(initial.totalOwnershipItems, 7);
  assert.equal(initial.platformsReadyCount, 0);
  assert.equal(initial.domainAndSslReady, true);
  assert.equal(initial.allReady, false);

  const handedOver = evaluateCommercialHandoverReadiness({
    ...DEFAULT_HANDOVER_CONFIG,
    moodleHandoverStatus: 'handed_over',
    classroomHandoverStatus: 'handed_over',
    youtubeHandoverStatus: 'handed_over',
    linkedinHandoverStatus: 'handed_over',
  });
  assert.equal(handedOver.platformsReadyCount, 4);
  assert.equal(handedOver.allReady, true);
});

test('CSV exporters neutralize formula injection payloads', () => {
  const bookingsCsv = formatBookingsAsCsv([
    {
      id: 'b1',
      referenceCode: 'BKG-20261205-ABCD',
      eventId: 'evt-1',
      eventTitle: 'Governance Seminar',
      eventDateTime: '22 Jan 2027',
      attendeeName: '=HYPERLINK("http://evil.test")',
      organisation: '+OrgName',
      email: 'user@example.com',
      contactNumber: '+60123456789',
      seats: 2,
      dietaryOrNotes: '@note',
      status: 'pending',
      internalNotes: '',
      createdAtIso: '2026-12-05T00:00:00Z',
      updatedAtIso: '2026-12-05T00:00:00Z',
    },
  ]);
  assert.ok(bookingsCsv.includes(`"'=HYPERLINK(""http://evil.test"")"`));
  assert.ok(bookingsCsv.includes(`"'+OrgName"`));
  assert.ok(bookingsCsv.includes(`"'@note"`));

  const enrolmentsCsv = formatEnrolmentsAsCsv([
    {
      id: 'e1',
      referenceCode: 'ENR-20261205-WXYZ',
      programmeId: 'prog-a1',
      programmeTitle: 'Strategic Leadership',
      participantName: '-CmdAttempt',
      organisation: 'Halal Corp',
      email: 'lead@corp.my',
      contactNumber: '0123456789',
      participants: 4,
      unitFeeMyr: 1450,
      totalAmountMyr: 5800,
      paymentMethod: 'hrd_corp',
      billingNotes: '',
      status: 'pending_payment',
      paymentStatus: 'unpaid',
      internalNotes: '',
      createdAtIso: '2026-12-05T00:00:00Z',
      updatedAtIso: '2026-12-05T00:00:00Z',
    },
  ]);
  assert.ok(enrolmentsCsv.includes(`"'-CmdAttempt"`));
  assert.ok(enrolmentsCsv.includes('"5800"'));
});
