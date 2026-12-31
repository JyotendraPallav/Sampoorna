import { Suspense } from "react";
import { PatientsSearchClient } from "@/components/PatientsSearchClient";
import { PortalNav } from "@/components/PortalNav";
import { getPortalSession } from "@/lib/portal-auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Patient } from "@/lib/types";

async function PatientsContent() {
  const session = await getPortalSession();
  const supabase = await createServerSupabaseClient();

  let initialPatients: Patient[] = [];
  if (supabase) {
    const { data } = await supabase
      .from("patients")
      .select("*")
      .order("updated_at", { ascending: false })
      .limit(25);
    initialPatients = (data as Patient[] | null) ?? [];
  }

  return (
    <>
      <PortalNav profile={session.profile} />
      <main className="max-w-5xl mx-auto px-4 md:px-6 py-8">
        <PatientsSearchClient initialPatients={initialPatients} />
      </main>
    </>
  );
}

export default function PortalPatientsPage() {
  return (
    <div className="min-h-screen bg-surface">
      <Suspense
        fallback={
          <div className="p-8 text-sm text-on-surface-variant">
            Loading patients...
          </div>
        }
      >
        <PatientsContent />
      </Suspense>
    </div>
  );
}
