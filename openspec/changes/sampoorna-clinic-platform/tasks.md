# Tasks

## 1. Foundation & Brand Assets

- [x] 1.1 Copy the clinic logo artwork and both doctor portraits into `public/images/`, load `Source Serif 4` and `Plus Jakarta Sans` via `next/font/google`, and configure the Stitch `Sampoorna Editorial Care` CSS tokens (`#0E4F33`, `#146642`, `#6E1D24`, `#C49A3A`, `#FCF9F2`, `#FAF7F0`) and curved SVG section dividers; verify assets and fonts load locally via `npm run dev`
- [x] 1.2 Add `@supabase/supabase-js`, `@supabase/ssr`, and icon dependencies (`lucide-react`), plus `.env.example` documenting required Supabase and site URL vars; verify `npm run build` passes without missing package errors
- [x] 1.3 Create the dormant i18n dictionary `src/lib/i18n.ts` (`en` complete, `hi` keys scaffolded, `ENABLE_HINDI_TOGGLE = false`) and verify English text resolves cleanly

## 2. Database Schema, Auth & Role Isolation

- [x] 2.1 Write Supabase SQL migration covering `profiles`, `site_settings`, `services`, `clinic_updates`, `patients`, `appointments`, `visits`, and `visit_attachments`, plus indexes on `patients(phone)` and `appointments(preferred_date, status)`; verify migration runs cleanly on the `ap-south-1` Supabase project
- [x] 2.2 Add Row-Level Security (RLS) policies enforcing public read-only access for site content, public insert-only for appointment requests (requiring `consent_given = true`), full clinical access for `role = 'doctor'`, and clinical denial for dormant `role = 'staff'`; verify access boundaries with test queries for anon, `staff`, and `doctor`
- [x] 2.3 Configure Supabase Storage buckets (`public-media` for gallery/photos, private `visit-attachments` for patient reports) with signed-URL access helper; verify unauthenticated reads to `visit-attachments` are denied
- [x] 2.4 Seed initial `site_settings` (OPD `11:00 AM – 5:00 PM`, consultation fee `200` INR), Eye and Dental `services`, and doctor profiles for Dr. Kundan Kumar (`MBBS (CNMC Kolkata), DOMS (RIO, Kolkata)`) and Dr. Susmita Suman (`BDS, MDS (RGUHS)`); verify records appear in Supabase

## 3. Public Website (`sampoornacare.in`)

- [x] 3.1 Build responsive mobile-first Stitch layout (`Sampoorna Editorial Care` organic flow, curved SVG dividers, pill buttons), header with `Open Today • 11:00 AM – 5:00 PM` pill, optional active notice banner, footer, and mobile sticky bottom Call/Book bar (`7903742347`, `9163426881`); verify zero horizontal overflow at 360px and desktop widths
- [x] 3.2 Implement `/` following the refined Stitch Desktop & Mobile layout: editorial hero with symptom quick-select chips, Eye/Dental specialty explorer, arch/pebble doctor cards with uploaded portraits and plain-English bios, ₹200 consultation fee & walk-in reassurance, Clinic Updates / Gallery & Google Reviews slots, social links, and Location + 2nd-floor accessibility FAQ; verify all sections render from Supabase data
- [x] 3.3 Implement inline `#book` section on `/` and `/book` route (specialty, `Morning 11–2` / `Afternoon 2–5` session pills, pre-filled reason from symptom chips, name, phone, required DPDP consent checkbox, plus pre-filled `Send via WhatsApp` button) and `/privacy` plain-language privacy policy; verify unchecked consent blocks submission and valid submission inserts into `appointments`
- [x] 3.4 Add Open Graph metadata, preview card image, `sitemap.xml`, `robots.txt`, and local medical clinic JSON-LD schema; verify tags in page HTML for clean WhatsApp link previews

## 4. Clinic Portal — Auth, Queue & Patient History

- [x] 4.1 Implement `/portal/login` and Next.js auth middleware redirecting unauthenticated requests away from `/portal/*`; verify signed-out requests to `/portal/queue` redirect to login
- [x] 4.2 Build `/portal/queue` showing Today's Queue (web requests + fast walk-in modal reusing existing patients by phone), date/specialty filters, status transitions, and Supabase Realtime updates with 30s polling fallback; verify a new web request appears automatically without manual refresh
- [x] 4.3 Build `/portal/patients` phone/name search and `/portal/patients/[id]` chronological visit history timeline showing Eye/Dental tags, follow-up dates, attached reports, and print buttons; verify partial phone lookup returns matching patients
- [x] 4.4 Build the visit entry form with default core fields (complaint, diagnosis, medicines list, advice, follow-up), collapsible **Advanced / Specialty Details** (Eye OD/OS VA & spectacle Rx; Dental teeth & procedure), private report upload, and `localStorage` debounced draft auto-save with offline retry banner; verify reloading mid-entry recovers the draft and simulated save failure preserves input

## 5. Prescription Printing & Self-Management CMS

- [x] 5.1 Build `/portal/visits/[id]/print` defaulting to **Pre-Printed Card (Body Only)** with doctor-configured millimeter margin offsets and an optional **Include Full Letterhead** toggle; verify print preview omits duplicate letterhead by default and includes it when toggled
- [x] 5.2 Build `/portal/settings` with no-code forms for OPD hours, notice banner, services, gallery photo uploads, social links, and per-doctor print margin calibration + **Print Calibration Test Box** button; verify saving any content change calls `revalidatePath()` and updates `/` immediately without redeploy

## 6. Deployment, Domain & Day-2 Operations

- [ ] 6.1 Create/verify dedicated Sampoorna Gmail account holding domain, Vercel, Supabase (`ap-south-1`), and Google Business Profile ownership, with developer added as collaborator; verify login access
- [ ] 6.2 Deploy to Vercel, configure environment variables, point `sampoornacare.in` DNS with auto-renew enabled, and confirm HTTPS + WhatsApp link preview + live Google Business Profile link
- [ ] 6.3 Run physical test-print alignment calibration on both doctors' pre-printed prescription cards and lock final margin offsets in `/portal/settings`
- [ ] 6.4 Configure automated database backup schedule (or upgrade Supabase plan prior to live patient intake) and a free uptime monitor alerting the Sampoorna email; verify test alert and backup output

## 7. End-to-End Integration Check

- [ ] 7.1 Walk through the full clinic loop end-to-end (publish notice → submit web booking with consent → see live queue update → convert/complete visit with Eye/Dental advanced fields → reload-recover draft test → print pre-printed Rx card → unpublish notice and confirm instant refresh) and confirm `npm run lint` and `npm run build` succeed cleanly

## Workflow follow-up

- Archive `sampoorna-clinic-platform` once implementation and physical card calibration are reviewed and accepted.
