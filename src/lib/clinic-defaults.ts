import type {
  ClinicUpdate,
  DoctorProfile,
  PrintMargins,
  ServiceItem,
  SiteSettings,
} from "./types";

export const DEFAULT_PRINT_MARGINS: PrintMargins = {
  pageSize: "A4",
  topMm: 45,
  rightMm: 14,
  bottomMm: 24,
  leftMm: 14,
  includeLetterhead: false,
};

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: 1,
  clinic_name: "Sampoorna",
  clinic_subtitle: "Eye & Dental Care Clinic",
  tagline: "Clear Vision • Healthy Smiles • For a Brighter Tomorrow",
  consultation_fee_inr: 200,
  opd_hours: "11:00 AM – 5:00 PM",
  open_days: ["sun"],
  weekly_off: "Currently open on Sundays only",
  address_line1: "2nd Floor, Above Shree Bala Ji Seva Sadan",
  address_line2: "Bandar Bagicha, Opposite Vehicle Pollution Testing Centre",
  address_line3: "Pali-Arwal Main Road, Paliganj, Patna, Bihar",
  pin_code: "",
  phone_primary: "7903742347",
  phone_secondary: "9163426881",
  whatsapp_primary: "917903742347",
  google_maps_url: "https://maps.app.goo.gl/6BY8A2dDN3JDKSWU6?g_st=aw",
  instagram_url: "",
  facebook_url: "",
  youtube_url: "",
  notice_enabled: false,
  notice_text: "",
  notice_variant: "info",
};

export const DEFAULT_DOCTORS: DoctorProfile[] = [
  {
    id: "default-kundan",
    full_name: "Dr. Kundan Kumar",
    role: "doctor",
    specialty: "eye",
    degrees: "MBBS (CNMC Kolkata), DOMS (RIO, Kolkata)",
    plain_summary:
      "Trained at Calcutta National Medical College & Regional Institute of Ophthalmology, Kolkata.",
    registration_no: "",
    photo_url: "/images/dr-kundan-kumar.jpg",
    print_margins: DEFAULT_PRINT_MARGINS,
  },
  {
    id: "default-susmita",
    full_name: "Dr. Susmita Suman",
    role: "doctor",
    specialty: "dental",
    degrees: "BDS, MDS (RGUHS)",
    plain_summary:
      "Master of Dental Surgery specialist for painless root canals, restorations & family dentistry.",
    registration_no: "",
    photo_url: "/images/dr-susmita-suman.jpg",
    print_margins: DEFAULT_PRINT_MARGINS,
  },
];

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: "eye-1",
    specialty: "eye",
    title: "Comprehensive Vision Checks & Refraction",
    description:
      "Accurate computerized vision checkup and spectacle power testing for children, adults, and seniors.",
    fee_display: "",
    sort_order: 1,
    is_active: true,
  },
  {
    id: "eye-2",
    specialty: "eye",
    title: "Cataract (Motiyabind) Evaluation & Guidance",
    description:
      "Early lens screening, clear surgical counselling, and post-operative follow-up close to home.",
    fee_display: "",
    sort_order: 2,
    is_active: true,
  },
  {
    id: "eye-3",
    specialty: "eye",
    title: "Retinal, Glaucoma & Red-Eye Care",
    description:
      "Diabetic eye screening, eye pressure evaluation, allergy, infection, and foreign-body care.",
    fee_display: "",
    sort_order: 3,
    is_active: true,
  },
  {
    id: "dental-1",
    specialty: "dental",
    title: "Painless Root Canal Treatment & Fillings",
    description:
      "Tooth-saving RCT and natural tooth-colored fillings performed gently with modern instruments.",
    fee_display: "",
    sort_order: 4,
    is_active: true,
  },
  {
    id: "dental-2",
    specialty: "dental",
    title: "Ultrasonic Scaling & Gum Care",
    description:
      "Gentle tartar removal, bleeding-gum treatment, and preventive oral hygiene guidance.",
    fee_display: "",
    sort_order: 5,
    is_active: true,
  },
  {
    id: "dental-3",
    specialty: "dental",
    title: "Crowns, Extractions & Pediatric Dentistry",
    description:
      "Protective caps, comfortable extractions, and calm dental checkups for children and families.",
    fee_display: "",
    sort_order: 6,
    is_active: true,
  },
];

export const DEFAULT_CLINIC_UPDATES: ClinicUpdate[] = [
  {
    id: "update-1",
    title: "Sampoorna Now Open in Paliganj",
    body: "Dual-specialty Eye & Dental consultations available 11:00 AM to 5:00 PM above Shree Bala Ji Seva Sadan.",
    image_url: "/images/sampoorna-board.jpg",
    published_at: "2026-12-27",
    is_published: true,
  },
  {
    id: "update-2",
    title: "Eye Screening & Vision Care",
    body: "Comprehensive vision, cataract, and diabetic eye evaluations without travelling out of Paliganj.",
    image_url: "/images/dr-kundan-kumar.jpg",
    published_at: "2026-12-27",
    is_published: true,
  },
  {
    id: "update-3",
    title: "Family & Pediatric Dental Care",
    body: "Gentle dental consultations, RCT, scaling, and preventive care by Dr. Susmita Suman.",
    image_url: "/images/dr-susmita-suman.jpg",
    published_at: "2026-12-27",
    is_published: true,
  },
];
