import { cacheLife, cacheTag } from "next/cache";
import {
  DEFAULT_CLINIC_UPDATES,
  DEFAULT_DOCTORS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
} from "./clinic-defaults";
import { createPublicSupabaseClient } from "./supabase/server";
import type {
  ClinicUpdate,
  DoctorProfile,
  ServiceItem,
  SiteSettings,
} from "./types";

export interface PublicClinicData {
  settings: SiteSettings;
  doctors: DoctorProfile[];
  services: ServiceItem[];
  updates: ClinicUpdate[];
}

export async function getPublicClinicData(): Promise<PublicClinicData> {
  "use cache";
  cacheTag("site-content");
  cacheLife("hours");

  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return {
      settings: DEFAULT_SITE_SETTINGS,
      doctors: DEFAULT_DOCTORS,
      services: DEFAULT_SERVICES,
      updates: DEFAULT_CLINIC_UPDATES,
    };
  }

  try {
    const [settingsRes, doctorsRes, servicesRes, updatesRes] = await Promise.all([
      supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
      supabase
        .from("profiles")
        .select(
          "id, full_name, role, specialty, degrees, plain_summary, registration_no, photo_url, print_margins"
        )
        .eq("role", "doctor")
        .in("specialty", ["eye", "dental"])
        .order("specialty", { ascending: false }),
      supabase
        .from("services")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true }),
      supabase
        .from("clinic_updates")
        .select("*")
        .eq("is_published", true)
        .order("published_at", { ascending: false })
        .limit(6),
    ]);

    return {
      settings: (settingsRes.data as SiteSettings | null) ?? DEFAULT_SITE_SETTINGS,
      doctors:
        doctorsRes.data && doctorsRes.data.length > 0
          ? (doctorsRes.data as DoctorProfile[])
          : DEFAULT_DOCTORS,
      services:
        servicesRes.data && servicesRes.data.length > 0
          ? (servicesRes.data as ServiceItem[])
          : DEFAULT_SERVICES,
      updates:
        updatesRes.data && updatesRes.data.length > 0
          ? (updatesRes.data as ClinicUpdate[])
          : DEFAULT_CLINIC_UPDATES,
    };
  } catch {
    return {
      settings: DEFAULT_SITE_SETTINGS,
      doctors: DEFAULT_DOCTORS,
      services: DEFAULT_SERVICES,
      updates: DEFAULT_CLINIC_UPDATES,
    };
  }
}
