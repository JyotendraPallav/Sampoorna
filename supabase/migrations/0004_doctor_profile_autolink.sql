-- Automatically attach pre-configured doctor & support profiles when invited/registered in Supabase Auth
create or replace function public.handle_sampoorna_doctor_signup()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if lower(new.email) = 'kundan729kumar@gmail.com' then
    insert into public.profiles (
      id, full_name, role, specialty, degrees, plain_summary, photo_url
    ) values (
      new.id,
      'Dr. Kundan Kumar',
      'doctor',
      'eye',
      'MBBS (CNMC Kolkata), DOMS (RIO, Kolkata)',
      'Trained at Calcutta National Medical College & Regional Institute of Ophthalmology, Kolkata.',
      '/images/dr-kundan-kumar.jpg'
    )
    on conflict (id) do update set
      full_name = excluded.full_name,
      role = 'doctor',
      specialty = 'eye',
      degrees = excluded.degrees,
      plain_summary = excluded.plain_summary,
      photo_url = excluded.photo_url;
  elsif lower(new.email) = 'sush.jolly@gmail.com' then
    insert into public.profiles (
      id, full_name, role, specialty, degrees, plain_summary, photo_url
    ) values (
      new.id,
      'Dr. Susmita Suman',
      'doctor',
      'dental',
      'BDS, MDS (RGUHS)',
      'Master of Dental Surgery specialist for painless root canals, restorations & family dentistry.',
      '/images/dr-susmita-suman.jpg'
    )
    on conflict (id) do update set
      full_name = excluded.full_name,
      role = 'doctor',
      specialty = 'dental',
      degrees = excluded.degrees,
      plain_summary = excluded.plain_summary,
      photo_url = excluded.photo_url;
  elsif lower(new.email) = 'jyotendra@gmail.com' then
    insert into public.profiles (
      id, full_name, role, specialty, degrees, plain_summary, photo_url
    ) values (
      new.id,
      'Jyotendra (Clinic Support)',
      'doctor',
      null,
      '',
      '',
      ''
    )
    on conflict (id) do update set
      full_name = excluded.full_name,
      role = 'doctor',
      specialty = null;
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_sampoorna on auth.users;
create trigger on_auth_user_created_sampoorna
  after insert on auth.users
  for each row execute function public.handle_sampoorna_doctor_signup();
