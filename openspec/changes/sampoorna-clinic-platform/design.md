# Design

## Context

Sampoorna is a greenfield Next.js 16 (App Router) + React 19 + Tailwind v4 project with no backend, auth, or database configured yet. See `proposal.md` for motivation and scope.

Constraints shaping the design:
- **Location & connectivity**: Paliganj, Patna (rural Bihar) — mobile-first, lightweight bundles, WhatsApp-centric contact, and offline draft safety for flaky Wi-Fi.
- **Users**: Two doctors (**Dr. Kundan Kumar**, Ophthalmology; **Dr. Susmita Suman**, Dentistry) with non-technical workflows, plus a future optional receptionist role.
- **Brand & visual design system (Stitch `Sampoorna Editorial Care` — project `5645623685335039887`)**:
  - **Style**: Organic Editorial Minimalism — generous whitespace, sweeping curved SVG section dividers, soft arch/pebble portrait frames, pill-shaped buttons/chips (`rounded-full`), and tonal layering without boxy borders.
  - **Typography**: `Source Serif 4` (headlines/display) + `Plus Jakarta Sans` (body/labels).
  - **Primary**: Emerald / Forest Green (`#0E4F33` / `#146642`; dark primary `#003720`)
  - **Secondary / Accent**: Deep Maroon (`#6E1D24` / `#9D4045`) and Antique Gold (`#C49A3A`)
  - **Surface**: Soft Warm Ivory (`#FCF9F2`, `#FAF7F0`, `#F6F3EC`) and crisp White (`#FFFFFF`)
  - **Tagline**: *Clear Vision • Healthy Smiles • For a Brighter Tomorrow*
- **Domain**: `sampoornacare.in`
- **Confirmed contact, fee & hours**: `7903742347` (primary WhatsApp/call), `9163426881`, OPD `11:00 AM – 5:00 PM` (split into `Morning (11 AM – 2 PM)` and `Afternoon (2 PM – 5 PM)` booking sessions), **OPD Consultation Fee: ₹200** (no online prepayment; walk-ins welcome), **2nd Floor, Above Shree Bala Ji Seva Sadan, Bandar Bagicha, Opposite Vehicle Pollution Testing Centre, Pali Arval Main Road, Paliganj, Patna, Bihar**.

## Goals / Non-Goals

**Goals:**
- Single Next.js repository serving both the public website and the authenticated `/portal` clinic workspace.
- Fast, calm, progressive-disclosure UI that a non-technical doctor can operate between patients in under a minute.
- Instant public content updates (on-demand revalidation) without code redeployment.
- Accurate print alignment for Sampoorna's physical pre-printed prescription cards.
- Clean DPDP-aligned baseline (login-protected patient data, RLS isolation, consent checkbox, plain-language `/privacy`, encrypted storage, backups).

**Non-Goals:**
- Strict minute-by-minute time-slot calendars (walk-in + session request model only).
- Automated Instagram/Facebook API feed syncing (manual gallery uploads + social profile links instead).
- Online payment gateway, GST billing, or ABDM/EHR integrations in v1.
- Patient-facing login accounts.

## Decisions

### 1. Stack & Hosting: Next.js 16 on Vercel + Supabase (`ap-south-1` Mumbai)
- **Why**: Zero-config Git deployment, automatic HTTPS, fast CDN + Mumbai database latency for Bihar, built-in Postgres + Auth + Storage + Realtime + Row-Level Security (RLS).
- **Alternatives considered**: Dedicated Indian clinic SaaS (rejected — owner wants custom control, tailored dual-specialty UX, zero per-doctor SaaS lock-in, and is willing to support operations). Separate headless CMS (unnecessary extra dashboard for a non-technical doctor).
- **Free-tier gotcha**: Supabase free projects pause after 7 days of inactivity and lack automated daily backups. Plan to develop/test on free tier and **enable scheduled encrypted backups or upgrade to Supabase Pro before storing live patient records**.

### 2. Progressive-Disclosure Data Model (Supabase Postgres)
Core tables (all with RLS enabled):
- `profiles`: `id` (auth user), `full_name`, `role` (`'doctor' | 'staff'`), `specialty` (`'eye' | 'dental' | null`), `degrees`, `registration_no`, `photo_url`, `print_margins` (`jsonb`: `{ pageSize, topMm, rightMm, bottomMm, leftMm, includeLetterhead }`)
- `site_settings`: single-row config for clinic name/subtitle, tagline, consultation fee (`200` INR default), address, phones, primary WhatsApp, OPD hours, weekly off, social links, active notice banner (`enabled`, `text`, `variant`)
- `services`: `id`, `specialty` (`'eye' | 'dental'`), `title`, `description`, `fee_display` (optional), `sort_order`, `is_active`
- `clinic_updates`: `id`, `title`, `body`, `image_url`, `published_at`, `is_published`
- `patients`: `id`, `full_name`, `phone` (indexed for fast lookup), `age`, `sex`, `address_note`, `created_at`
- `appointments`: `id`, `patient_id` (nullable for unlinked web requests), `name`, `phone`, `specialty`, `preferred_date`, `session` (`'morning_11_2' | 'afternoon_2_5' | 'walk_in'`), `source` (`'web' | 'walk_in' | 'phone'`), `status` (`'requested' | 'waiting' | 'in_consultation' | 'completed' | 'cancelled' | 'no_show'`), `note` (supports pre-filled symptom chip text), `consent_given`, `created_at`
- `visits`: `id`, `patient_id`, `doctor_id`, `specialty`, `visit_date`, `complaint`, `diagnosis`, `medicines` (`jsonb[]`: `{ name, dose, timing, days }`), `advice`, `follow_up_date`, `specialty_data` (`jsonb` — Eye: `{ va_od, va_os, rx_od: {sph, cyl, axis, add}, rx_os: {sph, cyl, axis, add}, iop }`; Dental: `{ teeth, procedure, notes }`), `created_at`, `updated_at`
- `visit_attachments`: `id`, `visit_id`, `storage_path` (private bucket), `file_name`, `mime_type`, `uploaded_at`

### 3. Pre-Printed Prescription Card Calibration
- Dedicated print route (`/portal/visits/[id]/print`) using CSS `@page` + `@media print`.
- Default mode: **Pre-Printed Card (Body Only)** — omits logo, doctor header, and clinic footer, and positions the printable body inside the doctor's saved `topMm / rightMm / bottomMm / leftMm` offsets.
- Includes a **Print Calibration Test Box** button in `/portal/settings` that prints a dashed border rectangle on scrap paper so either doctor can dial in alignment once in 2 minutes.
- Includes a quick **Include Full Letterhead** toggle for blank A4/A5 fallback.

### 4. Three Levels of "Refresh"
1. **Public site content**: Server Actions/Route Handlers updating `site_settings`, `services`, or `clinic_updates` call `revalidatePath()` / `revalidateTag()` immediately — zero rebuild/redeploy required.
2. **Doctor queue**: `/portal/queue` subscribes to Supabase Realtime on `appointments` (with a lightweight polling fallback every 30s if WebSockets drop on rural mobile networks).
3. **Code updates**: GitHub push -> Vercel atomic deploy with one-click rollback.

### 5. Local Draft Auto-Save & Offline Safety
- Visit entry form mirrors state to `localStorage` keyed by `sampoorna:draft:<patientId>:<visitId|new>` on a short debounce (300ms).
- Failed saves keep all form state intact, show a clear retry banner, and clear the local draft only after a confirmed `200` save response from Supabase.

### 6. Dormant Hindi i18n Structure
- Store UI labels in a lightweight `src/lib/i18n.ts` dictionary (`en` complete, `hi` placeholder keys ready).
- Keep the language toggle component gated behind a feature flag (`ENABLE_HINDI_TOGGLE = false`) so v1 ships cleanly in English and Hindi can be switched on later without refactoring components.

## Risks / Trade-offs

- **Supabase free-tier pause & no backups** → Develop on free tier; require a scheduled backup job (or Pro tier upgrade) before entering real patient records.
- **Misaligned pre-printed cards across printers** → Store margin offsets per doctor/profile and provide a dashed-border test print page.
- **Rural internet drops during consultation** → `localStorage` draft auto-save + explicit retry banner + polling fallback for queue updates.
- **Public access to sensitive patient uploads** → Store `visit_attachments` in a **private** Supabase Storage bucket served only via short-lived signed URLs for authenticated `role = 'doctor'` users.
- **Domain/account lock-in** → Register `sampoornacare.in`, Vercel, Supabase, and Google Business Profile under a dedicated Sampoorna Gmail account owned by the doctors, with the developer added as collaborator.

## Migration Plan

1. Set up dedicated Sampoorna Gmail, Supabase project (`ap-south-1`), and Vercel project linked to the GitHub repo.
2. Apply SQL migrations and RLS policies; seed initial doctor profiles, services, and `site_settings` with confirmed logo/photos.
3. Point `sampoornacare.in` DNS to Vercel with auto-renew enabled; verify SSL, Open Graph previews on WhatsApp, and Google Business Profile link.
4. Run a physical test print calibration with both doctors' pre-printed prescription cards before go-live.
5. Enable automated backups (or upgrade Supabase plan) and configure a free uptime monitor (e.g., UptimeRobot) alerting the developer/clinic email.

## Open Questions

- Confirm official subtitle wording: **Eye and Dental Care Clinic** (digital logo artwork) vs. **Eye and Dental Hospital** (exterior night signboard).
- Weekly off day, medical/dental registration numbers, Paliganj PIN code, and any existing social media URLs (can all be updated directly inside `/portal/settings` after launch).
