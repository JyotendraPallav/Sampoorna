"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { getPortalSession } from "@/lib/portal-auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { WeekdayKey } from "@/lib/schedule";
import type {
  AppointmentStatus,
  MedicineItem,
  PrintMargins,
  Specialty,
  SpecialtyData,
} from "@/lib/types";

function refreshPublicSite() {
  updateTag("site-content");
  revalidatePath("/");
  revalidatePath("/book");
  revalidatePath("/privacy");
}

export async function signInPortal(
  email: string,
  password: string
): Promise<{ ok: boolean; message: string }> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      ok: false,
      message:
        "Supabase environment variables are not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    };
  }

  const { error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error) {
    return { ok: false, message: error.message };
  }

  return { ok: true, message: "Signed in" };
}

export async function signOutPortal() {
  const supabase = await createServerSupabaseClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  redirect("/portal/login");
}

export async function addWalkInAppointment(input: {
  name: string;
  phone: string;
  age?: number | null;
  sex?: "M" | "F" | "Other" | null;
  specialty: Specialty;
  note?: string;
}): Promise<{ ok: boolean; message: string; patientId?: string }> {
  await getPortalSession();
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, message: "Supabase not configured." };

  const cleanPhone = input.phone.replace(/\D/g, "").slice(-10);
  const cleanName = input.name.trim();
  if (cleanName.length < 2 || cleanPhone.length < 10) {
    return { ok: false, message: "Valid name and 10-digit phone required." };
  }

  // Reuse existing patient by phone if present
  const { data: existingPatient } = await supabase
    .from("patients")
    .select("id")
    .eq("phone", cleanPhone)
    .maybeSingle();

  let patientId = existingPatient?.id as string | undefined;

  if (!patientId) {
    const { data: created, error: patErr } = await supabase
      .from("patients")
      .insert({
        full_name: cleanName,
        phone: cleanPhone,
        age: input.age ?? null,
        sex: input.sex ?? null,
      })
      .select("id")
      .single();

    if (patErr || !created) {
      return {
        ok: false,
        message: patErr?.message || "Could not create patient profile.",
      };
    }
    patientId = created.id as string;
  }

  const today = new Date().toISOString().slice(0, 10);
  const { error: apptErr } = await supabase.from("appointments").insert({
    patient_id: patientId,
    name: cleanName,
    phone: cleanPhone,
    specialty: input.specialty,
    preferred_date: today,
    session: "walk_in",
    source: "walk_in",
    status: "waiting",
    note: (input.note ?? "").trim(),
    consent_given: true,
  });

  if (apptErr) {
    return { ok: false, message: apptErr.message };
  }

  revalidatePath("/portal/queue");
  return { ok: true, message: "Walk-in added to queue.", patientId };
}

export async function updateAppointmentStatus(
  appointmentId: string,
  status: AppointmentStatus
): Promise<{ ok: boolean; message?: string }> {
  await getPortalSession();
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, message: "Supabase not configured." };

  const { error } = await supabase
    .from("appointments")
    .update({ status })
    .eq("id", appointmentId);

  if (error) return { ok: false, message: error.message };
  revalidatePath("/portal/queue");
  return { ok: true };
}

export async function ensurePatientForAppointment(
  appointmentId: string
): Promise<{ ok: boolean; patientId?: string; message?: string }> {
  await getPortalSession();
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, message: "Supabase not configured." };

  const { data: appt, error: fetchErr } = await supabase
    .from("appointments")
    .select("*")
    .eq("id", appointmentId)
    .single();

  if (fetchErr || !appt) {
    return { ok: false, message: "Appointment not found." };
  }

  if (appt.patient_id) {
    return { ok: true, patientId: appt.patient_id as string };
  }

  const cleanPhone = String(appt.phone).replace(/\D/g, "").slice(-10);
  const { data: existing } = await supabase
    .from("patients")
    .select("id")
    .eq("phone", cleanPhone)
    .maybeSingle();

  let patientId = existing?.id as string | undefined;

  if (!patientId) {
    const { data: created, error: createErr } = await supabase
      .from("patients")
      .insert({
        full_name: appt.name,
        phone: cleanPhone,
      })
      .select("id")
      .single();

    if (createErr || !created) {
      return {
        ok: false,
        message: createErr?.message || "Could not create patient profile.",
      };
    }
    patientId = created.id as string;
  }

  await supabase
    .from("appointments")
    .update({
      patient_id: patientId,
      status: appt.status === "requested" ? "in_consultation" : appt.status,
    })
    .eq("id", appointmentId);

  revalidatePath("/portal/queue");
  return { ok: true, patientId };
}

export async function createPatientRecord(input: {
  fullName: string;
  phone: string;
  age?: number | null;
  sex?: "M" | "F" | "Other" | null;
  addressNote?: string;
}): Promise<{ ok: boolean; patientId?: string; message: string }> {
  await getPortalSession();
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, message: "Supabase not configured." };

  const cleanPhone = input.phone.replace(/\D/g, "").slice(-10);
  const cleanName = input.fullName.trim();
  if (cleanName.length < 2 || cleanPhone.length < 10) {
    return { ok: false, message: "Valid name and 10-digit phone required." };
  }

  const { data: existing } = await supabase
    .from("patients")
    .select("id")
    .eq("phone", cleanPhone)
    .maybeSingle();

  if (existing?.id) {
    return {
      ok: true,
      patientId: existing.id as string,
      message: "Existing patient profile found for this phone number.",
    };
  }

  const { data: created, error } = await supabase
    .from("patients")
    .insert({
      full_name: cleanName,
      phone: cleanPhone,
      age: input.age ?? null,
      sex: input.sex ?? null,
      address_note: (input.addressNote ?? "").trim(),
    })
    .select("id")
    .single();

  if (error || !created) {
    return { ok: false, message: error?.message || "Failed to save patient." };
  }

  revalidatePath("/portal/patients");
  return { ok: true, patientId: created.id as string, message: "Patient created." };
}

export async function saveClinicalVisit(input: {
  patientId: string;
  appointmentId?: string | null;
  specialty: Specialty;
  visitDate: string;
  complaint: string;
  diagnosis: string;
  medicines: MedicineItem[];
  advice: string;
  followUpDate?: string | null;
  specialtyData: SpecialtyData;
}): Promise<{ ok: boolean; visitId?: string; message: string }> {
  const session = await getPortalSession();
  if (session.profile.role !== "doctor") {
    return {
      ok: false,
      message: "Only doctor accounts can record clinical visits and prescriptions.",
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, message: "Supabase not configured." };

  const cleanMedicines = input.medicines.filter(
    (m) => m.name.trim().length > 0
  );

  const { data: created, error } = await supabase
    .from("visits")
    .insert({
      patient_id: input.patientId,
      appointment_id: input.appointmentId || null,
      doctor_id: session.userId,
      specialty: input.specialty,
      visit_date: input.visitDate || new Date().toISOString().slice(0, 10),
      complaint: input.complaint.trim(),
      diagnosis: input.diagnosis.trim(),
      medicines: cleanMedicines,
      advice: input.advice.trim(),
      follow_up_date: input.followUpDate || null,
      specialty_data: input.specialtyData,
    })
    .select("id")
    .single();

  if (error || !created) {
    return {
      ok: false,
      message: error?.message || "Could not save visit. Your local draft is safe.",
    };
  }

  if (input.appointmentId) {
    await supabase
      .from("appointments")
      .update({ status: "completed", patient_id: input.patientId })
      .eq("id", input.appointmentId);
  }

  revalidatePath(`/portal/patients/${input.patientId}`);
  revalidatePath("/portal/queue");
  return {
    ok: true,
    visitId: created.id as string,
    message: "Visit saved successfully.",
  };
}

export async function attachVisitReportRecord(input: {
  visitId: string;
  patientId: string;
  storagePath: string;
  fileName: string;
  mimeType: string;
}): Promise<{ ok: boolean; message?: string }> {
  const session = await getPortalSession();
  if (session.profile.role !== "doctor") {
    return { ok: false, message: "Doctors only." };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, message: "Supabase not configured." };

  const { error } = await supabase.from("visit_attachments").insert({
    visit_id: input.visitId,
    storage_path: input.storagePath,
    file_name: input.fileName,
    mime_type: input.mimeType,
  });

  if (error) return { ok: false, message: error.message };
  revalidatePath(`/portal/patients/${input.patientId}`);
  return { ok: true };
}

export async function saveSiteSettings(input: {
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
}): Promise<{ ok: boolean; message: string }> {
  await getPortalSession();
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, message: "Supabase not configured." };

  const { error } = await supabase
    .from("site_settings")
    .update(input)
    .eq("id", 1);

  if (error) return { ok: false, message: error.message };

  refreshPublicSite();
  revalidatePath("/portal/settings");
  return {
    ok: true,
    message: "Clinic settings saved and published live to sampoornacare.in!",
  };
}

export async function createServiceItem(input: {
  specialty: Specialty;
  title: string;
  description: string;
  fee_display: string;
}): Promise<{ ok: boolean; message: string }> {
  await getPortalSession();
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, message: "Supabase not configured." };

  const { error } = await supabase.from("services").insert({
    specialty: input.specialty,
    title: input.title.trim(),
    description: input.description.trim(),
    fee_display: input.fee_display.trim(),
    is_active: true,
  });

  if (error) return { ok: false, message: error.message };
  refreshPublicSite();
  revalidatePath("/portal/settings");
  return { ok: true, message: "Service added." };
}

export async function deleteServiceItem(
  id: string
): Promise<{ ok: boolean; message?: string }> {
  await getPortalSession();
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, message: "Supabase not configured." };

  const { error } = await supabase.from("services").delete().eq("id", id);
  if (error) return { ok: false, message: error.message };
  refreshPublicSite();
  revalidatePath("/portal/settings");
  return { ok: true };
}

export async function createClinicUpdate(input: {
  title: string;
  body: string;
  image_url: string;
}): Promise<{ ok: boolean; message: string }> {
  await getPortalSession();
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, message: "Supabase not configured." };

  const { error } = await supabase.from("clinic_updates").insert({
    title: input.title.trim(),
    body: input.body.trim(),
    image_url: input.image_url.trim(),
    is_published: true,
  });

  if (error) return { ok: false, message: error.message };
  refreshPublicSite();
  revalidatePath("/portal/settings");
  return { ok: true, message: "Update published to website." };
}

export async function deleteClinicUpdate(
  id: string
): Promise<{ ok: boolean; message?: string }> {
  await getPortalSession();
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, message: "Supabase not configured." };

  const { error } = await supabase.from("clinic_updates").delete().eq("id", id);
  if (error) return { ok: false, message: error.message };
  refreshPublicSite();
  revalidatePath("/portal/settings");
  return { ok: true };
}

export async function savePrintMargins(
  margins: PrintMargins,
  doctorDetails?: {
    degrees: string;
    plain_summary: string;
    registration_no: string;
  }
): Promise<{ ok: boolean; message: string }> {
  const session = await getPortalSession();
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, message: "Supabase not configured." };

  const updatePayload: Record<string, unknown> = { print_margins: margins };
  if (doctorDetails) {
    updatePayload.degrees = doctorDetails.degrees.trim();
    updatePayload.plain_summary = doctorDetails.plain_summary.trim();
    updatePayload.registration_no = doctorDetails.registration_no.trim();
  }

  const { error } = await supabase
    .from("profiles")
    .update(updatePayload)
    .eq("id", session.userId);

  if (error) return { ok: false, message: error.message };

  refreshPublicSite();
  revalidatePath("/portal/settings");
  return { ok: true, message: "Print calibration & doctor profile saved." };
}
