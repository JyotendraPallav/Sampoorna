-- Sampoorna RLS Policies & Storage Buckets
-- Enforces:
--   * Public read-only for site_settings, active services, published clinic_updates, doctor profiles
--   * Public insert-only for appointments requiring consent_given = true
--   * Full clinical access for authenticated role = 'doctor'
--   * Dormant role = 'staff' can manage queue + public site content, DENIED clinical visits/attachments

create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

alter table public.profiles enable row level security;
alter table public.site_settings enable row level security;
alter table public.services enable row level security;
alter table public.clinic_updates enable row level security;
alter table public.patients enable row level security;
alter table public.appointments enable row level security;
alter table public.visits enable row level security;
alter table public.visit_attachments enable row level security;

-- PROFILES
drop policy if exists "Public can view doctor profiles" on public.profiles;
create policy "Public can view doctor profiles"
  on public.profiles for select
  using (role = 'doctor');

drop policy if exists "Portal users can read own profile" on public.profiles;
create policy "Portal users can read own profile"
  on public.profiles for select to authenticated
  using (id = auth.uid() or public.current_user_role() = 'doctor');

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- SITE SETTINGS
drop policy if exists "Public can view site settings" on public.site_settings;
create policy "Public can view site settings"
  on public.site_settings for select
  using (true);

drop policy if exists "Portal staff and doctors can update site settings" on public.site_settings;
create policy "Portal staff and doctors can update site settings"
  on public.site_settings for all to authenticated
  using (public.current_user_role() in ('doctor', 'staff'))
  with check (public.current_user_role() in ('doctor', 'staff'));

-- SERVICES
drop policy if exists "Public can view active services" on public.services;
create policy "Public can view active services"
  on public.services for select
  using (is_active = true or public.current_user_role() in ('doctor', 'staff'));

drop policy if exists "Portal staff and doctors can manage services" on public.services;
create policy "Portal staff and doctors can manage services"
  on public.services for all to authenticated
  using (public.current_user_role() in ('doctor', 'staff'))
  with check (public.current_user_role() in ('doctor', 'staff'));

-- CLINIC UPDATES
drop policy if exists "Public can view published clinic updates" on public.clinic_updates;
create policy "Public can view published clinic updates"
  on public.clinic_updates for select
  using (is_published = true or public.current_user_role() in ('doctor', 'staff'));

drop policy if exists "Portal staff and doctors can manage clinic updates" on public.clinic_updates;
create policy "Portal staff and doctors can manage clinic updates"
  on public.clinic_updates for all to authenticated
  using (public.current_user_role() in ('doctor', 'staff'))
  with check (public.current_user_role() in ('doctor', 'staff'));

-- PATIENTS (directory accessible to doctor & staff for walk-in lookup; clinical visits restricted to doctor)
drop policy if exists "Portal users can manage patients" on public.patients;
create policy "Portal users can manage patients"
  on public.patients for all to authenticated
  using (public.current_user_role() in ('doctor', 'staff'))
  with check (public.current_user_role() in ('doctor', 'staff'));

-- APPOINTMENTS
drop policy if exists "Public can request appointment with consent" on public.appointments;
create policy "Public can request appointment with consent"
  on public.appointments for insert to anon, authenticated
  with check (
    consent_given = true
    and source = 'web'
    and status = 'requested'
  );

drop policy if exists "Portal users can manage appointments" on public.appointments;
create policy "Portal users can manage appointments"
  on public.appointments for all to authenticated
  using (public.current_user_role() in ('doctor', 'staff'))
  with check (public.current_user_role() in ('doctor', 'staff'));

-- VISITS (DOCTORS ONLY — staff explicitly denied)
drop policy if exists "Doctors only can manage visits" on public.visits;
create policy "Doctors only can manage visits"
  on public.visits for all to authenticated
  using (public.current_user_role() = 'doctor')
  with check (public.current_user_role() = 'doctor');

-- VISIT ATTACHMENTS (DOCTORS ONLY — staff explicitly denied)
drop policy if exists "Doctors only can manage visit attachments" on public.visit_attachments;
create policy "Doctors only can manage visit attachments"
  on public.visit_attachments for all to authenticated
  using (public.current_user_role() = 'doctor')
  with check (public.current_user_role() = 'doctor');

-- STORAGE BUCKETS
insert into storage.buckets (id, name, public)
values ('public-media', 'public-media', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('visit-attachments', 'visit-attachments', false)
on conflict (id) do nothing;

-- Storage policies for public-media
drop policy if exists "Public read public-media" on storage.objects;
create policy "Public read public-media"
  on storage.objects for select
  using (bucket_id = 'public-media');

drop policy if exists "Portal users manage public-media" on storage.objects;
create policy "Portal users manage public-media"
  on storage.objects for all to authenticated
  using (bucket_id = 'public-media' and public.current_user_role() in ('doctor', 'staff'))
  with check (bucket_id = 'public-media' and public.current_user_role() in ('doctor', 'staff'));

-- Storage policies for private visit-attachments (doctors only)
drop policy if exists "Doctors only read visit-attachments" on storage.objects;
create policy "Doctors only read visit-attachments"
  on storage.objects for select to authenticated
  using (bucket_id = 'visit-attachments' and public.current_user_role() = 'doctor');

drop policy if exists "Doctors only write visit-attachments" on storage.objects;
create policy "Doctors only write visit-attachments"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'visit-attachments' and public.current_user_role() = 'doctor');

drop policy if exists "Doctors only delete visit-attachments" on storage.objects;
create policy "Doctors only delete visit-attachments"
  on storage.objects for delete to authenticated
  using (bucket_id = 'visit-attachments' and public.current_user_role() = 'doctor');
