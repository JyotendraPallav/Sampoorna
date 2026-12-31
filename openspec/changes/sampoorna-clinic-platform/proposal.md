# Proposal

## Why

Sampoorna is a newly opened dual-specialty clinic (**Eye & Dental Care**) in Paliganj, Patna (Bihar), run by Dr. Kundan Kumar (Ophthalmologist) and Dr. Susmita Suman (Dentist). As their first clinic with no existing software, they need an attractive, trustworthy public website connected to social platforms **and** a simple, self-managed internal portal where non-technical doctors can handle walk-in/requested appointments, review clinical patient history, and print prescriptions onto their physical pre-printed cards — all owned under one roof with zero per-doctor SaaS lock-in.

## What Changes

- **New public website (`sampoornacare.in`)** reflecting the Sampoorna brand (emerald green, warm gold, deep maroon, soft ivory), featuring both doctor profiles, Eye & Dental services, OPD hours (11:00 AM – 5:00 PM), location & map, social links, clinic updates/gallery, one-tap Call/WhatsApp actions, Open Graph WhatsApp link previews, local SEO metadata, and a plain-language Privacy Policy. English-first with i18n-ready structure (Hindi toggle wired in but hidden for v1).
- **New walk-in & appointment request workflow** allowing patients to submit a quick session-based request (preferred day + session + consent checkbox) or contact via Call/WhatsApp, while doctors add walk-ins in seconds into a live **Today's Queue**.
- **New clinical patient history portal (`/portal`)** with fast phone/name lookup, chronological visit timeline, follow-up tracking, optional report/photo attachments, browser draft auto-save with offline error banners, and progressive-disclosure visit entry (simple core form by default, collapsible **Advanced / Specialty Details** for Eye OD/OS refraction and Dental tooth/procedure notes).
- **New prescription printing flow** calibrated for **pre-printed physical prescription cards** (body-only output with adjustable top/bottom/side margin offsets), plus an optional full-letterhead toggle for blank paper.
- **New self-management & auth layer** with separate doctor logins (and a dormant `staff` role ready for a future receptionist), plus a no-code content editor for OPD hours, holiday/camp notices, services, gallery photos, and social links that refreshes the public site immediately without redeployment.
- **Deployment & operations baseline** targeting Vercel + Supabase (`ap-south-1` Mumbai), domain ownership under a dedicated Sampoorna Google account, Google Business Profile, uptime monitoring, and scheduled backups before live patient data.

## Capabilities

### New Capabilities
- `public-website`: Patient-facing marketing, doctor profiles, services, location, social links, clinic updates/gallery, SEO/WhatsApp link previews, privacy policy, and dormant Hindi i18n toggle.
- `appointment-queue`: Online appointment request submission with DPDP consent, Call/WhatsApp actions, walk-in entry, and live queue status tracking across Dental and Eye specialties.
- `patient-records`: Patient lookup, visit history timeline, auto-saved visit drafts with offline resilience, progressive-disclosure specialty clinical fields, follow-up dates, and report photo attachments.
- `prescription-printing`: Pre-printed prescription card layout with configurable margin calibration and optional blank-paper letterhead printing.
- `clinic-portal-admin`: Authentication, role-based access (`doctor` active, `staff` dormant), and no-code public site content editing with instant on-demand revalidation.

### Modified Capabilities
<!-- No existing specs exist yet in this greenfield repository. -->

## Impact

- **Application**: Replaces the starter Next.js 16 page with public routes (`/`, `/doctors`, `/services`, `/updates`, `/privacy`, `/book`) and authenticated portal routes (`/portal`, `/portal/queue`, `/portal/patients`, `/portal/patients/[id]`, `/portal/settings`).
- **Backend & Storage**: Introduces Supabase (Postgres in `ap-south-1`, Supabase Auth, Supabase Storage for doctor/gallery photos and optional patient report attachments).
- **Hosting & Domain**: Configured for deployment on Vercel with custom domain `sampoornacare.in`, HTTPS, on-demand cache revalidation, and scheduled backups.
- **Out of scope for v1**: Strict minute-by-minute time-slot booking, automated social media API syncing (IG/FB token feeds), online payment/GST billing, patient self-login accounts, and active Hindi translation toggle (structure only).
- **Pending minor copy confirmations**: Official subtitle wording ("Eye and Dental Care Clinic" vs. "Hospital"), weekly off day, medical/dental registration numbers, Paliganj PIN code, and existing social media profile URLs.
