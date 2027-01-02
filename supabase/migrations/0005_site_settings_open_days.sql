alter table public.site_settings
add column if not exists open_days text[] not null default array['sun']::text[];

update public.site_settings
set open_days = array['sun']::text[],
    weekly_off = 'Currently open on Sundays only'
where id = 1;
