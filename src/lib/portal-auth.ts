import { redirect } from "next/navigation";
import { DEFAULT_PRINT_MARGINS } from "./clinic-defaults";
import { isSupabaseConfigured } from "./supabase/env";
import { createServerSupabaseClient } from "./supabase/server";
import type { DoctorProfile } from "./types";

export interface PortalSession {
  userId: string;
  email: string;
  profile: DoctorProfile;
}

export async function getPortalSession(): Promise<PortalSession> {
  if (!isSupabaseConfigured()) {
    redirect("/portal/login?setup=1");
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    redirect("/portal/login?setup=1");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/portal/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  const resolvedProfile: DoctorProfile = profile
    ? ({
        ...(profile as DoctorProfile),
        print_margins:
          (profile as DoctorProfile).print_margins ?? DEFAULT_PRINT_MARGINS,
      } satisfies DoctorProfile)
    : {
        id: user.id,
        full_name: user.email?.split("@")[0] || "Sampoorna Doctor",
        role: "doctor",
        specialty: "eye",
        degrees: "",
        plain_summary: "",
        registration_no: "",
        photo_url: "",
        print_margins: DEFAULT_PRINT_MARGINS,
      };

  return {
    userId: user.id,
    email: user.email ?? "",
    profile: resolvedProfile,
  };
}
