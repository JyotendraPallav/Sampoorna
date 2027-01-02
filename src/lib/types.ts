import type { WeekdayKey } from "./schedule";

export type Specialty = "eye" | "dental";
export type UserRole = "doctor" | "staff";
export type AppointmentSession = "morning_11_2" | "afternoon_2_5" | "walk_in";
export type AppointmentSource = "web" | "walk_in" | "phone";
export type AppointmentStatus =
  | "requested"
  | "waiting"
  | "in_consultation"
  | "completed"
  | "cancelled"
  | "no_show";

export interface PrintMargins {
  pageSize: "A4" | "A5";
  topMm: number;
  rightMm: number;
  bottomMm: number;
  leftMm: number;
  includeLetterhead: boolean;
}

export interface DoctorProfile {
  id: string;
  full_name: string;
  role: UserRole;
  specialty: Specialty | null;
  degrees: string;
  plain_summary: string;
  registration_no: string;
  photo_url: string;
  print_margins: PrintMargins;
}

export interface SiteSettings {
  id: number;
  clinic_name: string;
  clinic_subtitle: string;
  tagline: string;
  consultation_fee_inr: number;
  opd_hours: string;
  open_days: WeekdayKey[];
  weekly_off: string;
  address_line1: string;
  address_line2: string;
  address_line3: string;
  pin_code: string;
  phone_primary: string;
  phone_secondary: string;
  whatsapp_primary: string;
  google_maps_url: string;
  instagram_url: string;
  facebook_url: string;
  youtube_url: string;
  notice_enabled: boolean;
  notice_text: string;
  notice_variant: "info" | "camp" | "holiday";
}

export interface ServiceItem {
  id: string;
  specialty: Specialty;
  title: string;
  description: string;
  fee_display: string;
  sort_order: number;
  is_active: boolean;
}

export interface ClinicUpdate {
  id: string;
  title: string;
  body: string;
  image_url: string;
  published_at: string;
  is_published: boolean;
}

export interface Patient {
  id: string;
  full_name: string;
  phone: string;
  age: number | null;
  sex: "M" | "F" | "Other" | null;
  address_note: string;
  created_at: string;
}

export interface Appointment {
  id: string;
  patient_id: string | null;
  name: string;
  phone: string;
  specialty: Specialty;
  preferred_date: string;
  session: AppointmentSession;
  source: AppointmentSource;
  status: AppointmentStatus;
  note: string;
  consent_given: boolean;
  created_at: string;
}

export interface MedicineItem {
  name: string;
  dose: string;
  timing: string;
  days: string;
}

export interface EyeRefraction {
  sph: string;
  cyl: string;
  axis: string;
  add: string;
}

export interface SpecialtyData {
  // Eye fields
  va_od?: string;
  va_os?: string;
  iop?: string;
  rx_od?: EyeRefraction;
  rx_os?: EyeRefraction;
  // Dental fields
  teeth?: string;
  procedure?: string;
  notes?: string;
}

export interface VisitAttachment {
  id: string;
  visit_id: string;
  storage_path: string;
  file_name: string;
  mime_type: string;
  uploaded_at: string;
  signed_url?: string;
}

export interface Visit {
  id: string;
  patient_id: string;
  appointment_id: string | null;
  doctor_id: string | null;
  specialty: Specialty;
  visit_date: string;
  complaint: string;
  diagnosis: string;
  medicines: MedicineItem[];
  advice: string;
  follow_up_date: string | null;
  specialty_data: SpecialtyData;
  created_at: string;
  updated_at: string;
  doctor?: Pick<DoctorProfile, "full_name" | "degrees" | "registration_no" | "specialty" | "print_margins"> | null;
  attachments?: VisitAttachment[];
}
