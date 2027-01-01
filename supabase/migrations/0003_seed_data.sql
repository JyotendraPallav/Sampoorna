-- Sampoorna Initial Seed Data
-- Run after creating auth users for Dr. Kundan Kumar & Dr. Susmita Suman in Supabase Auth.

insert into public.site_settings (
  id,
  clinic_name,
  clinic_subtitle,
  tagline,
  consultation_fee_inr,
  opd_hours,
  weekly_off,
  address_line1,
  address_line2,
  address_line3,
  phone_primary,
  phone_secondary,
  whatsapp_primary,
  google_maps_url
) values (
  1,
  'Sampoorna',
  'Eye & Dental Care Clinic',
  'Clear Vision • Healthy Smiles • For a Brighter Tomorrow',
  200,
  '11:00 AM – 5:00 PM',
  'Open all days (check notice banner for holidays)',
  '2nd Floor, Above Shree Bala Ji Seva Sadan',
  'Bandar Bagicha, Opposite Vehicle Pollution Testing Centre',
  'Pali-Arwal Main Road, Paliganj, Patna, Bihar',
  '7903742347',
  '9163426881',
  '917903742347',
  'https://maps.app.goo.gl/6BY8A2dDN3JDKSWU6?g_st=aw'
)
on conflict (id) do update set
  consultation_fee_inr = excluded.consultation_fee_inr,
  opd_hours = excluded.opd_hours,
  google_maps_url = excluded.google_maps_url;

-- Seed initial Eye & Dental services only if empty
insert into public.services (specialty, title, description, sort_order)
select * from (values
  ('eye', 'Comprehensive Vision Checks & Refraction', 'Accurate computerized vision checkup and spectacle power testing for children, adults, and seniors.', 1),
  ('eye', 'Cataract (Motiyabind) Evaluation & Guidance', 'Early lens screening, clear surgical counselling, and post-operative follow-up close to home.', 2),
  ('eye', 'Retinal, Glaucoma & Red-Eye Care', 'Diabetic eye screening, eye pressure evaluation, allergy, infection, and foreign-body care.', 3),
  ('dental', 'Painless Root Canal Treatment & Fillings', 'Tooth-saving RCT and natural tooth-colored fillings performed gently with modern instruments.', 4),
  ('dental', 'Ultrasonic Scaling & Gum Care', 'Gentle tartar removal, bleeding-gum treatment, and preventive oral hygiene guidance.', 5),
  ('dental', 'Crowns, Extractions & Pediatric Dentistry', 'Protective caps, comfortable extractions, and calm dental checkups for children and families.', 6)
) as v(specialty, title, description, sort_order)
where not exists (select 1 from public.services);

-- Seed sample Clinic Updates if empty
insert into public.clinic_updates (title, body, image_url, is_published)
select * from (values
  ('Sampoorna Now Open in Paliganj', 'Dual-specialty Eye & Dental consultations available 11:00 AM to 5:00 PM above Shree Bala Ji Seva Sadan.', '/images/sampoorna-board.jpg', true),
  ('Eye Screening & Vision Care', 'Comprehensive vision, cataract, and diabetic eye evaluations without travelling out of Paliganj.', '/images/dr-kundan-kumar.jpg', true),
  ('Family & Pediatric Dental Care', 'Gentle dental consultations, RCT, scaling, and preventive care by Dr. Susmita Suman.', '/images/dr-susmita-suman.jpg', true)
) as u(title, body, image_url, is_published)
where not exists (select 1 from public.clinic_updates);

-- Helper snippet to link auth users to doctor profiles after inviting them in Supabase Auth:
-- insert into public.profiles (id, full_name, role, specialty, degrees, plain_summary, photo_url) values
--   ('<KUNDAN_AUTH_UUID>', 'Dr. Kundan Kumar', 'doctor', 'eye', 'MBBS (CNMC Kolkata), DOMS (RIO, Kolkata)', 'Trained at Calcutta National Medical College & Regional Institute of Ophthalmology, Kolkata.', '/images/dr-kundan-kumar.jpg'),
--   ('<SUSMITA_AUTH_UUID>', 'Dr. Susmita Suman', 'doctor', 'dental', 'BDS, MDS (RGUHS)', 'Master of Dental Surgery specialist for painless root canals, restorations & family dentistry.', '/images/dr-susmita-suman.jpg');
