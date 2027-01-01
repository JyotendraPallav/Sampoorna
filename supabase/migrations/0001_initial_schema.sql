-- Sampoorna Eye & Dental Care Clinic — Initial Schema
-- Target region: Supabase ap-south-1 (Mumbai)

create extension if not exists "pgcrypto";

-- 1. Staff & Doctor Profiles (linked 1:1 to auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null default 'doctor' check (role in ('doctor', 'staff')),
  specialty text check (specialty in ('eye', 'dental') or specialty is null),
  degrees text not null default '',
  plain_summary text not null default '',
  registration_no text not null default '',
  photo_url text not null default '',
  print_margins jsonb not null default '{
    "pageSize": "A4",
    "topMm": 45,
    "rightMm": 14,
    "bottomMm": 24,
    "leftMm": 14,
    "includeLetterhead": false
  }'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Single-row Clinic Site Settings (self-managed via /portal/settings)
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  clinic_name text not null default 'Sampoorna',
  clinic_subtitle text not null default 'Eye & Dental Care Clinic',
  tagline text not null default 'Clear Vision • Healthy Smiles • For a Brighter Tomorrow',
  consultation_fee_inr integer not null default 200,
  opd_hours text not null default '11:00 AM – 5:00 PM',
  weekly_off text not null default 'Open all days (confirm holiday notices above)',
  address_line1 text not null default '2nd Floor, Above Shree Bala Ji Seva Sadan',
  address_line2 text not null default 'Bandar Bagicha, Opp. Vehicle Pollution Testing Centre',
  address_line3 text not null default 'Pali-Arwal Main Road, Paliganj, Patna, Bihar',
  pin_code text not null default '',
  phone_primary text not null default '7903742347',
  phone_secondary text not null default '9163426881',
  whatsapp_primary text not null default '917903742347',
  google_maps_url text not null default 'https://maps.app.goo.gl/6BY8A2dDN3JDKSWU6?g_st=aw',
  instagram_url text not null default '',
  facebook_url text not null default '',
  youtube_url text not null default '',
  notice_enabled boolean not null default false,
  notice_text text not null default '',
  notice_variant text not null default 'info' check (notice_variant in ('info', 'camp', 'holiday')),
  updated_at timestamptz not null default now()
);

-- 3. Services (Eye & Dental)
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  specialty text not null check (specialty in ('eye', 'dental')),
  title text not null,
  description text not null default '',
  fee_display text not null default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 4. Clinic Updates & Photo Gallery
create table if not exists public.clinic_updates (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null default '',
  image_url text not null default '',
  published_at date not null default current_date,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

-- 5. Patients (Clinical Directory)
create table if not exists public.patients (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  age integer,
  sex text check (sex in ('M', 'F', 'Other') or sex is null),
  address_note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists idx_patients_phone_unique on public.patients (phone);
create index if not exists idx_patients_name_trgm_like on public.patients (lower(full_name));

-- 6. Appointments & Today's Queue
create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid references public.patients(id) on delete set null,
  name text not null,
  phone text not null,
  specialty text not null check (specialty in ('eye', 'dental')),
  preferred_date date not null default current_date,
  session text not null default 'morning_11_2' check (session in ('morning_11_2', 'afternoon_2_5', 'walk_in')),
  source text not null default 'web' check (source in ('web', 'walk_in', 'phone')),
  status text not null default 'requested' check (status in ('requested', 'waiting', 'in_consultation', 'completed', 'cancelled', 'no_show')),
  note text not null default '',
  consent_given boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_appointments_date_status on public.appointments (preferred_date, status);
create index if not exists idx_appointments_phone on public.appointments (phone);

-- 7. Clinical Visits & Prescriptions
create table if not exists public.visits (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  appointment_id uuid references public.appointments(id) on delete set null,
  doctor_id uuid references public.profiles(id) on delete set null,
  specialty text not null check (specialty in ('eye', 'dental')),
  visit_date date not null default current_date,
  complaint text not null default '',
  diagnosis text not null default '',
  medicines jsonb not null default '[]'::jsonb,
  advice text not null default '',
  follow_up_date date,
  specialty_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_visits_patient_date on public.visits (patient_id, visit_date desc, created_at desc);

-- 8. Private Visit Report / Photo Attachments
create table if not exists public.visit_attachments (
  id uuid primary key default gen_random_uuid(),
  visit_id uuid not null references public.visits(id) on delete cascade,
  storage_path text not null,
  file_name text not null,
  mime_type text not null default 'application/octet-stream',
  uploaded_at timestamptz not null default now()
);

create index if not exists idx_visit_attachments_visit on public.visit_attachments (visit_id);

-- Updated-at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at before update on public.site_settings for each row execute function public.set_updated_at();

drop trigger if exists trg_patients_updated_at on public.patients;
create trigger trg_patients_updated_at before update on public.patients for each row execute function public.set_updated_at();

drop trigger if exists trg_appointments_updated_at on public.appointments;
create trigger trg_appointments_updated_at before update on public.appointments for each row execute function public.set_updated_at();

drop trigger if exists trg_visits_updated_at on public.visits;
create trigger trg_visits_updated_at before update on public.visits for each row execute function public.set_updated_at();

-- Enable Supabase Realtime on appointments for Today's Queue live refresh
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.appointments;
  end if;
exception when duplicate_object then
  null;
end $$;
