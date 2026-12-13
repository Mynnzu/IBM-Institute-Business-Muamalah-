import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildKnowledgePermalink,
  buildLinkedInShareUrl,
  buildYouTubeEmbedUrl,
  buildYouTubePlaylistEmbedUrl,
  extractYouTubePlaylistId,
  extractYouTubeVideoId,
  formatEnquiriesAsCsv,
  generateEnquiryReferenceCode,
  isSafeHttpUrl,
  sanitizeOptionalUrl,
} from './mediaLinks';

test('extractYouTubeVideoId parses watch, short, embed, and shorts URLs safely', () => {
  assert.equal(extractYouTubeVideoId('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeVideoId('https://youtu.be/dQw4w9WgXcQ?t=42'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeVideoId('https://www.youtube.com/embed/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeVideoId('https://youtube.com/shorts/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeVideoId('https://www.youtube.com/@inq-knowledge-development'), null);
  assert.equal(extractYouTubeVideoId('javascript:alert(1)'), null);
  assert.equal(extractYouTubeVideoId('https://evil.example.com/watch?v=dQw4w9WgXcQ'), null);
});

test('buildYouTubeEmbedUrl uses privacy-enhanced youtube-nocookie.com domain', () => {
  assert.equal(
    buildYouTubeEmbedUrl('https://youtu.be/dQw4w9WgXcQ'),
    'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0&modestbranding=1'
  );
  assert.equal(buildYouTubeEmbedUrl('https://www.youtube.com/@inq-knowledge-development'), null);
});

test('extractYouTubePlaylistId and buildYouTubePlaylistEmbedUrl validate playlist links and IDs', () => {
  assert.equal(
    extractYouTubePlaylistId('https://www.youtube.com/playlist?list=PL1234567890ABCDEF'),
    'PL1234567890ABCDEF'
  );
  assert.equal(extractYouTubePlaylistId('PL1234567890ABCDEF'), 'PL1234567890ABCDEF');
  assert.equal(extractYouTubePlaylistId('javascript:alert(1)'), null);
  assert.equal(
    buildYouTubePlaylistEmbedUrl('PL1234567890ABCDEF'),
    'https://www.youtube-nocookie.com/embed/videoseries?list=PL1234567890ABCDEF&rel=0&modestbranding=1'
  );
});

test('isSafeHttpUrl and sanitizeOptionalUrl block unsafe schemes', () => {
  assert.equal(isSafeHttpUrl('https://learn.inq-kpd.org.my/moodle'), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(sanitizeOptionalUrl('javascript:void(0)'), '');
  assert.equal(sanitizeOptionalUrl('  https://classroom.google.com  '), 'https://classroom.google.com');
});

test('buildLinkedInShareUrl and buildKnowledgePermalink construct valid LinkedIn share URLs', () => {
  const permalink = buildKnowledgePermalink('https://inq-kpd.org.my', 'publications', 'kh-pub-1');
  assert.equal(permalink, 'https://inq-kpd.org.my/knowledge-hub?item=kh-pub-1#publications');
  const shareUrl = buildLinkedInShareUrl(permalink);
  assert.equal(
    shareUrl,
    'https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Finq-kpd.org.my%2Fknowledge-hub%3Fitem%3Dkh-pub-1%23publications'
  );
});

test('generateEnquiryReferenceCode matches blueprint regex ^[A-Z0-9-]+$', () => {
  const code = generateEnquiryReferenceCode(new Date('2026-12-11T10:00:00Z'));
  assert.match(code, /^INQ-20261211-[A-Z0-9]{4}$/);
});

test('formatEnquiriesAsCsv neutralizes CSV formula injection and escapes quotes', () => {
  const csv = formatEnquiriesAsCsv([
    {
      id: 'enq-1',
      referenceCode: 'INQ-20261211-ABCD',
      nameAndDesignation: '=CMD() "Admin"',
      organisation: 'Test Org',
      audienceType: 'Corporate',
      email: 'user@example.com',
      contactNumber: '+60123456789',
      serviceInterest: 'Training Programme',
      expectedParticipants: '20',
      message: 'Need cohort\nnext quarter',
      status: 'new',
      internalNotes: '',
      emailNotificationSent: true,
      createdAtIso: '2026-12-11T00:00:00.000Z',
      updatedAtIso: '2026-12-11T00:00:00.000Z',
    },
  ]);

  assert.ok(csv.includes('"\'=CMD() ""Admin"""'));
  assert.ok(csv.includes('"Need cohort next quarter"'));
});
