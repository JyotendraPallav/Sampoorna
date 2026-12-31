import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PrescriptionPrintClient } from "@/components/PrescriptionPrintClient";
import { DEFAULT_PRINT_MARGINS, DEFAULT_SITE_SETTINGS } from "@/lib/clinic-defaults";
import { getPortalSession } from "@/lib/portal-auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Patient, SiteSettings, Visit } from "@/lib/types";

async function PrintVisitContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getPortalSession();
  if (session.profile.role !== "doctor") {
    notFound();
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) notFound();

  const { data: visitRow } = await supabase
    .from("visits")
    .select(
      "*, doctor:profiles(full_name, degrees, registration_no, specialty, print_margins)"
    )
    .eq("id", id)
    .maybeSingle();

  if (!visitRow) notFound();
  const visit = visitRow as Visit;

  const [{ data: patientRow }, { data: settingsRow }] = await Promise.all([
    supabase
      .from("patients")
      .select("*")
      .eq("id", visit.patient_id)
      .single(),
    supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
  ]);

  if (!patientRow) notFound();

  const margins =
    visit.doctor?.print_margins ??
    session.profile.print_margins ??
    DEFAULT_PRINT_MARGINS;

  return (
    <PrescriptionPrintClient
      visit={visit}
      patient={patientRow as Patient}
      margins={margins}
      settings={(settingsRow as SiteSettings | null) ?? DEFAULT_SITE_SETTINGS}
    />
  );
}

export default function PrintVisitPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-sm text-on-surface-variant">
          Preparing prescription print view...
        </div>
      }
    >
      <PrintVisitContent params={params} />
    </Suspense>
  );
}
