import { Suspense } from "react";
import { PortalNav } from "@/components/PortalNav";
import { QueueClient } from "@/components/QueueClient";
import { getPortalSession } from "@/lib/portal-auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Appointment } from "@/lib/types";

async function QueueContent() {
  const session = await getPortalSession();
  const supabase = await createServerSupabaseClient();
  const today = new Date().toISOString().slice(0, 10);

  let initialAppointments: Appointment[] = [];
  if (supabase) {
    const { data } = await supabase
      .from("appointments")
      .select("*")
      .eq("preferred_date", today)
      .order("created_at", { ascending: true });
    initialAppointments = (data as Appointment[] | null) ?? [];
  }

  return (
    <>
      <PortalNav profile={session.profile} />
      <main className="max-w-6xl mx-auto px-4 md:px-6 py-8">
        <QueueClient
          initialAppointments={initialAppointments}
          initialDate={today}
          defaultSpecialty={session.profile.specialty ?? "all"}
        />
      </main>
    </>
  );
}

export default function PortalQueuePage() {
  return (
    <div className="min-h-screen bg-surface">
      <Suspense
        fallback={
          <div className="p-8 text-sm text-on-surface-variant">
            Loading Today&apos;s Queue...
          </div>
        }
      >
        <QueueContent />
      </Suspense>
    </div>
  );
}
