# Setup & Deployment Guide — London Kids Preschool, Lohegaon

## Runtime Backend in This Environment
This applet runs live on **Firebase Firestore** (database `ai-studio-575e1c11-01fc-4d05-ac00-7c9c64aac628`), **Firebase Authentication** (Google Sign-In), **Firebase Storage**, and an **Express server** (`server.ts`) for server-side enquiry notification webhooks (`/api/notify-enquiry`).

*Note: Cloud SQL PostgreSQL provisioning hit the project's Developer Edition instance quota limit, so this live preview uses Firebase Firestore with hardened `firestore.rules`.*

## Authorized Admin Accounts
- Open `/admin` and sign in with Google using an authorized admin email (`kunal363kr@gmail.com` or `vikasmogadpalli@gmail.com`), or add additional verified Auth UIDs in the `admins` Firestore collection.
- Public admin registration is intentionally disabled.
- Inside `/admin` → **Overview**, click **Sync Initial School Defaults** once to store the confirmed school profile, 5 classes, and 5 facilities into Firestore.

## Optional Server-Side Enquiry Notifications
Configure in your hosting environment (never in frontend code):
- `ENQUIRY_WEBHOOK_URL` — HTTPS webhook endpoint (Zapier, Make, Resend relay, or Cloud Function) that forwards new admission enquiries and contact messages to email/WhatsApp.
- `ENQUIRY_WEBHOOK_SECRET` — Optional shared secret sent in the `X-Webhook-Secret` header.
- `SCHOOL_NOTIFICATION_EMAIL` — Defaults to `vikasmogadpalli@gmail.com`.

## Optional External Supabase PostgreSQL Deployment
If you want to deploy an external Supabase backend later, run the included SQL scripts in order inside your Supabase SQL Editor:
1. `supabase/schema.sql` — 17 tables with UUID PKs, constraints, indexes, and `updated_at` triggers.
2. `supabase/rls_policies.sql` — Row Level Security policies (published-only public read, private admission enquiries, admin-only writes).
3. `supabase/storage_buckets.sql` — All 7 storage buckets (`school-logo`, `school-banners`, `school-gallery`, `school-videos`, `event-images`, `notice-attachments`, `admission-brochures`) with admin-only upload rules.

Then create the first admin user in Supabase Auth and insert their UUID into `public.admin_profiles`.
