# Security Specification — London Kids Preschool, Lohegaon

## 1. Data Invariants
1. Admission enquiries and contact messages contain PII (parent names, phone numbers, email addresses, child DOB, residential area). Public visitors may **create** validated enquiries with initial status `New` only; reading, listing, updating, or deleting enquiries requires a verified administrator.
2. Public visitors may only read **published** / **visible** school content (`events.published == true`, `notices.published == true`, `gallery.published == true`, `testimonials.published == true`, `classes.isVisible == true`, `facilities.isVisible == true`, `teachers.isVisible == true`, `hero_banners.enabled == true`).
3. No unauthenticated or non-admin user may write to any school content collection or create/escalate records in `/admins/{uid}`.
4. Admin verification requires `request.auth != null && request.auth.token.email_verified == true` AND either matching a bootstrapped verified admin email (`kunal363kr@gmail.com` or `vikasmogadpalli@gmail.com`) or existing in `/admins/{request.auth.uid}`.
5. Every string field is strictly bounded in size, IDs match `^[a-zA-Z0-9_\-]+$` (<= 128 chars), arrays are size-capped, and strict `keys().hasAll` / `keys().hasOnly` checks reject shadow fields.

## 2. Adversarial Payloads ("Dirty Dozen")
1. **Unauthenticated read of admission enquiries** (`GET /admission_enquiries`) -> `PERMISSION_DENIED`.
2. **Signed-in non-admin list of admission enquiries** (`LIST /admission_enquiries`) -> `PERMISSION_DENIED`.
3. **Spoofed admin email with `email_verified: false`** (`WRITE /school_profile/main`) -> `PERMISSION_DENIED`.
4. **Shadow field injection on enquiry create** (`isAdmin: true`, `internalNotes: "approved"`) -> `PERMISSION_DENIED`.
5. **Status skipping on enquiry create** (`status: "Admitted"`) -> `PERMISSION_DENIED`.
6. **Invalid Enquiry ID format** (`enquiryId: "../../etc/passwd"`) -> `PERMISSION_DENIED`.
7. **Oversized message DoW attack** (`message: "A" * 50000`) -> `PERMISSION_DENIED`.
8. **Self-promotion in `/admins/{uid}`** (`CREATE /admins/attacker { role: "super_admin" }`) -> `PERMISSION_DENIED`.
9. **Unauthenticated write to events/notices** (`CREATE /events/fake`) -> `PERMISSION_DENIED`.
10. **Public list of draft events** (`LIST /events` without `published == true`) -> `PERMISSION_DENIED`.
11. **ID poisoning with >128 char document ID** (`CREATE /admission_enquiries/AAAA...`) -> `PERMISSION_DENIED`.
12. **Type poisoning on boolean field** (`published: "true"` string on notice) -> `PERMISSION_DENIED`.
