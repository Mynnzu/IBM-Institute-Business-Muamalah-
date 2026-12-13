# Security Specification — InQ Website Firestore Rules

## 1. Data Invariants
1. **Default-Deny Safety Net**: Every unmatched path under `/databases/{database}/documents` is unconditionally denied for both read and write.
2. **Verified Admin Gate**: Administrative privileges require `request.auth != null && request.auth.token.email_verified == true` AND either the bootstrapped owner email (`muhaiminnabdul@gmail.com`) or an existing document at `/admins/$(request.auth.uid)`. Client claims are never trusted.
3. **Public Catalogue Read, Admin-Only Mutation**: Collections `/siteConfig/identity`, `/phase2Settings/modules`, `/programmes`, `/events`, `/knowledgeItems`, and `/audienceOptions` are publicly readable for the institutional website, but only verified admins can create, update, or delete them, and every write must satisfy strict schema, key allowlist, type, and size bounds.
4. **Admin-Only Commercial Handover Pack**: `/handoverConfig/commercial` contains supplier/registrar/hosting/handover governance records and is strictly restricted to verified admins for all reads (`get`/`list`) and writes.
5. **PII Isolation on Write-Only Public Dropboxes (`/enquiries`, `/bookings`, `/enrolments`)**:
   - Any visitor may `create` ONLY with forced initial server-safe statuses (`enquiries`: `status == 'new'`; `bookings`: `status == 'pending'`; `enrolments`: `status == 'pending_payment'` and `paymentStatus == 'unpaid'`), empty `internalNotes == ''`, `createdAt == request.time`, `updatedAt == request.time`, and bounded numbers/strings matching the blueprint.
   - Reading (`get`), listing (`list`), updating (`update`), or deleting (`delete`) these three collections is strictly restricted to verified admins (`isAdmin()`).
   - No raw payment card numbers or CVV fields are ever accepted or stored in `/enrolments`.
6. **Non-Enumerable Public Certificate Verification (`/certificates/{certificateId}`)**:
   - Public visitors may perform exact-document `get` ONLY when `certificateId` matches `^INQ-CERT-[0-9]{4}-[A-Z0-9]{4,8}$`.
   - `allow list` is strictly admin-only so issued learner records can never be scraped or enumerated.
   - Certificate documents store only credential display metadata (never email or phone numbers).
7. **Immutable Audit Fields & Temporal Integrity**: `createdAt`, `referenceCode`, and `email` on dropbox records are immutable after creation; all create/update timestamps must equal `request.time`.
8. **Path Variable Hardening**: Every single-document `get`, `create`, `update`, and `delete` validates `isValidId(...)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars) or `isValidCertificateId(...)` for `/certificates`.

## 2. Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated CMS Mutation**: Unauthenticated `create` on `/programmes/prog-hack` attempting to publish a fake course.
2. **Email Spoofing (Unverified Admin Email)**: Authenticated user with `email: 'muhaiminnabdul@gmail.com'` and `email_verified: false` attempting to `list` `/enquiries`.
3. **Self-Assigned Admin Escalation**: Non-admin signed-in user attempting to `create` `/admins/<own-uid>` with `{ role: 'admin' }`.
4. **PII Blanket Read on Enquiries/Bookings/Enrolments**: Unauthenticated or non-admin signed-in user attempting `get` or `list` on `/enquiries`, `/bookings`, or `/enrolments`.
5. **Admin-Only Handover Leak**: Unauthenticated or non-admin user attempting `get` or `list` on `/handoverConfig/commercial`.
6. **Certificate Scraping (`list`)**: Unauthenticated or non-admin user attempting `list` on `/certificates`.
7. **Booking Status Forgery**: Public visitor submitting `/bookings/bkg-1` with `{ status: 'confirmed', internalNotes: 'VIP bypass' }` or `seats: 500`.
8. **Paid Enrolment Payment Forgery**: Public visitor submitting `/enrolments/enr-1` with `{ status: 'confirmed', paymentStatus: 'paid' }` or shadow field `{ cardNumber: '4111...' }`.
9. **Client Timestamp Forgery**: Public visitor submitting `/enquiries/enq-1`, `/bookings/bkg-1`, or `/enrolments/enr-1` with a backdated client timestamp instead of `request.time`.
10. **ID Poisoning / Resource Exhaustion**: Writing to `/enquiries/<200-char-invalid-id>` or injecting a 50KB `message` string (> 2500 chars).
11. **XSS / Unsafe URL Scheme in Site Identity**: Admin attempting to write `linkedinUrl: 'javascript:alert(1)'` to `/siteConfig/identity`.
12. **Immutability Violation on Update**: Admin attempting to overwrite `createdAt`, `referenceCode`, or `email` on an existing `/enquiries/{id}`, `/bookings/{id}`, or `/enrolments/{id}` during triage.
