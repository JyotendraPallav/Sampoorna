"use server";

import { createPublicSupabaseClient } from "@/lib/supabase/server";
import type { AppointmentSession, Specialty } from "@/lib/types";

export interface AppointmentRequestResult {
  ok: boolean;
  message: string;
}

export async function submitAppointmentRequest(input: {
  name: string;
  phone: string;
  specialty: Specialty;
  preferredDate: string;
  session: AppointmentSession;
  note: string;
  consentGiven: boolean;
}): Promise<AppointmentRequestResult> {
  const name = input.name.trim();
  const phone = input.phone.replace(/\D/g, "");
  const note = input.note.trim();

  if (name.length < 2) {
    return { ok: false, message: "Please enter the patient's full name." };
  }
  if (phone.length < 10) {
    return {
      ok: false,
      message: "Please enter a valid 10-digit mobile number.",
    };
  }
  if (!input.consentGiven) {
    return {
      ok: false,
      message:
        "Please tick the privacy consent box so we can coordinate your visit.",
    };
  }

  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return {
      ok: false,
      message:
        "Online booking backend is not yet connected. Please tap Send via WhatsApp or call 7903742347.",
    };
  }

  const { error } = await supabase.from("appointments").insert({
    name,
    phone: phone.slice(-10),
    specialty: input.specialty,
    preferred_date: input.preferredDate || new Date().toISOString().slice(0, 10),
    session: input.session,
    source: "web",
    status: "requested",
    note,
    consent_given: true,
  });

  if (error) {
    return {
      ok: false,
      message:
        "Could not save your request right now. Please tap Send via WhatsApp or call 7903742347.",
    };
  }

  return {
    ok: true,
    message:
      "Request received! No online payment is needed — our clinic team will confirm by phone or WhatsApp shortly.",
  };
}
