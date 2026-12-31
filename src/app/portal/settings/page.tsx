import { Suspense } from "react";
import { PortalNav } from "@/components/PortalNav";
import { PortalSettingsClient } from "@/components/PortalSettingsClient";
import { DEFAULT_SITE_SETTINGS } from "@/lib/clinic-defaults";
import { getPortalSession } from "@/lib/portal-auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { ClinicUpdate, ServiceItem, SiteSettings } from "@/lib/types";

async function SettingsContent() {
  const session = await getPortalSession();
  const supabase = await createServerSupabaseClient();

  let settings: SiteSettings = DEFAULT_SITE_SETTINGS;
  let services: ServiceItem[] = [];
  let updates: ClinicUpdate[] = [];

  if (supabase) {
    const [settingsRes, servicesRes, updatesRes] = await Promise.all([
      supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
      supabase.from("services").select("*").order("sort_order", { ascending: true }),
      supabase
        .from("clinic_updates")
        .select("*")
        .order("published_at", { ascending: false }),
    ]);
    settings = (settingsRes.data as SiteSettings | null) ?? DEFAULT_SITE_SETTINGS;
    services = (servicesRes.data as ServiceItem[] | null) ?? [];
    updates = (updatesRes.data as ClinicUpdate[] | null) ?? [];
  }

  return (
    <>
      <PortalNav profile={session.profile} />
      <main className="max-w-5xl mx-auto px-4 md:px-6 py-8">
        <PortalSettingsClient
          initialSettings={settings}
          initialServices={services}
          initialUpdates={updates}
          profile={session.profile}
        />
      </main>
    </>
  );
}

export default function PortalSettingsPage() {
  return (
    <div className="min-h-screen bg-surface">
      <Suspense
        fallback={
          <div className="p-8 text-sm text-on-surface-variant">
            Loading settings...
          </div>
        }
      >
        <SettingsContent />
      </Suspense>
    </div>
  );
}
