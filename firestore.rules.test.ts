import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const RULES_PATH = path.resolve(process.cwd(), 'firestore.rules');
const BLUEPRINT_PATH = path.resolve(process.cwd(), 'firebase-blueprint.json');
const rulesText = fs.readFileSync(RULES_PATH, 'utf8');
const blueprint = JSON.parse(fs.readFileSync(BLUEPRINT_PATH, 'utf8'));

test('firestore.rules enforces default-deny catch-all and verified admin email gate', () => {
  assert.ok(rulesText.includes("rules_version = '2';"));
  assert.ok(rulesText.includes('match /{document=**} {\n      allow read, write: if false;\n    }'));
  assert.ok(rulesText.includes('request.auth.token.email_verified == true'));
  assert.ok(rulesText.includes("request.auth.token.email == 'muhaiminnabdul@gmail.com'"));
  assert.ok(rulesText.includes('exists(/databases/$(database)/documents/admins/$(request.auth.uid))'));
});

test('every collection in firebase-blueprint.json has a matching rule block in firestore.rules', () => {
  const firestorePaths = Object.keys(blueprint.firestore);
  assert.equal(firestorePaths.length, 14);
  for (const collectionPath of firestorePaths) {
    assert.ok(
      rulesText.includes(`match ${collectionPath}`),
      `Missing match block in firestore.rules for ${collectionPath}`
    );
  }
});

test('enquiries collection enforces strict PII isolation and create/update guards', () => {
  const start = rulesText.indexOf('match /enquiries/{enquiryId}');
  assert.ok(start > 0);
  const section = rulesText.slice(start, start + 1200);

  assert.ok(section.includes('allow get: if isVerifiedUser() && isValidId(enquiryId) && isAdmin();'));
  assert.ok(section.includes('allow list: if isVerifiedUser() && isAdmin();'));
  assert.ok(section.includes("incoming().status == 'new'"));
  assert.ok(section.includes("incoming().internalNotes == ''"));
  assert.ok(section.includes('incoming().emailNotificationSent == false'));
  assert.ok(section.includes('incoming().createdAt == request.time'));
  assert.ok(section.includes('incoming().updatedAt == request.time'));
  assert.ok(section.includes('incoming().createdAt == existing().createdAt'));
  assert.ok(section.includes('incoming().referenceCode == existing().referenceCode'));
  assert.ok(section.includes('incoming().email == existing().email'));
});

test('handoverConfig is strictly admin-only and phase2Settings allows only single-doc public get', () => {
  const handoverStart = rulesText.indexOf('match /handoverConfig/{docId}');
  assert.ok(handoverStart > 0);
  const handoverSection = rulesText.slice(handoverStart, handoverStart + 600);
  assert.ok(
    handoverSection.includes(
      "allow get: if isVerifiedUser() && isValidId(docId) && docId == 'commercial' && isAdmin();"
    )
  );
  assert.ok(handoverSection.includes('allow list: if false;'));

  const phase2Start = rulesText.indexOf('match /phase2Settings/{docId}');
  assert.ok(phase2Start > 0);
  const phase2Section = rulesText.slice(phase2Start, phase2Start + 500);
  assert.ok(phase2Section.includes("allow get: if isValidId(docId) && docId == 'modules';"));
  assert.ok(phase2Section.includes('allow list: if false;'));
});

test('bookings and enrolments isolate PII and prevent forged confirmed/paid states on create', () => {
  const bookingsStart = rulesText.indexOf('match /bookings/{bookingId}');
  assert.ok(bookingsStart > 0);
  const bookingsSection = rulesText.slice(bookingsStart, bookingsStart + 900);
  assert.ok(bookingsSection.includes('allow get: if isVerifiedUser() && isValidId(bookingId) && isAdmin();'));
  assert.ok(bookingsSection.includes('allow list: if isVerifiedUser() && isAdmin();'));
  assert.ok(bookingsSection.includes("incoming().status == 'pending'"));
  assert.ok(bookingsSection.includes('incoming().createdAt == request.time'));

  const enrolmentsStart = rulesText.indexOf('match /enrolments/{enrolmentId}');
  assert.ok(enrolmentsStart > 0);
  const enrolmentsSection = rulesText.slice(enrolmentsStart, enrolmentsStart + 950);
  assert.ok(enrolmentsSection.includes('allow get: if isVerifiedUser() && isValidId(enrolmentId) && isAdmin();'));
  assert.ok(enrolmentsSection.includes('allow list: if isVerifiedUser() && isAdmin();'));
  assert.ok(enrolmentsSection.includes("incoming().status == 'pending_payment'"));
  assert.ok(enrolmentsSection.includes("incoming().paymentStatus == 'unpaid'"));
  assert.ok(enrolmentsSection.includes('incoming().createdAt == request.time'));
});

test('certificates allow public exact-ID verification get only and forbid public list scraping', () => {
  const certsStart = rulesText.indexOf('match /certificates/{certificateId}');
  assert.ok(certsStart > 0);
  const certsSection = rulesText.slice(certsStart, certsStart + 800);
  assert.ok(certsSection.includes('allow get: if isValidCertificateId(certificateId);'));
  assert.ok(certsSection.includes('allow list: if isVerifiedUser() && isAdmin();'));
  assert.ok(rulesText.includes("id.matches('^INQ-CERT-[0-9]{4}-[A-Z0-9]{4,8}$')"));
});

test('ID regex, URL scheme guard, and bounded arrays match blueprint', () => {
  assert.ok(rulesText.includes("id.matches('^[a-zA-Z0-9_\\\\-]+$')"));
  assert.ok(rulesText.includes("val.matches('^(https?://.*)?$')"));
  assert.ok(rulesText.includes('data.indicativeTopics.size() <= 20'));
  assert.ok(rulesText.includes('data.suggestedPlateIndices.hasOnly([0, 1, 2])'));
  assert.ok(rulesText.includes('data.message.size() >= 5 && data.message.size() <= 2500'));
});

test('newsletterSubscribers and newsletterFeedback enforce PII isolation and append-only create guards', () => {
  const subsStart = rulesText.indexOf('match /newsletterSubscribers/{subscriberId}');
  assert.ok(subsStart > 0);
  const subsSection = rulesText.slice(subsStart, subsStart + 900);
  assert.ok(subsSection.includes('allow get: if isVerifiedUser() && isValidId(subscriberId) && isAdmin();'));
  assert.ok(subsSection.includes('allow list: if isVerifiedUser() && isAdmin();'));
  assert.ok(subsSection.includes("incoming().status == 'subscribed'"));
  assert.ok(subsSection.includes('incoming().createdAt == request.time'));
  assert.ok(subsSection.includes('incoming().email == existing().email'));

  const fbStart = rulesText.indexOf('match /newsletterFeedback/{feedbackId}');
  assert.ok(fbStart > 0);
  const fbSection = rulesText.slice(fbStart, fbStart + 500);
  assert.ok(fbSection.includes('allow get: if isVerifiedUser() && isValidId(feedbackId) && isAdmin();'));
  assert.ok(fbSection.includes('allow list: if isVerifiedUser() && isAdmin();'));
  assert.ok(fbSection.includes('allow update: if false;'));
  assert.ok(fbSection.includes('incoming().createdAt == request.time'));
});
