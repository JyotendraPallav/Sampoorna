import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileText, Printer } from "lucide-react";
import { PortalNav } from "@/components/PortalNav";
import { VisitEntryForm } from "@/components/VisitEntryForm";
import { getPortalSession } from "@/lib/portal-auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Patient, Visit, VisitAttachment } from "@/lib/types";

async function PatientDetailContent({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ appointmentId?: string }>;
}) {
  const { id } = await params;
  const { appointmentId } = await searchParams;
  const session = await getPortalSession();
  const supabase = await createServerSupabaseClient();
  if (!supabase) notFound();

  const { data: patient } = await supabase
    .from("patients")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!patient) notFound();
  const typedPatient = patient as Patient;

  let visits: Visit[] = [];
  if (session.profile.role === "doctor") {
    const { data: visitRows } = await supabase
      .from("visits")
      .select(
        "*, doctor:profiles(full_name, degrees, registration_no, specialty, print_margins), attachments:visit_attachments(*)"
      )
      .eq("patient_id", id)
      .order("visit_date", { ascending: false })
      .order("created_at", { ascending: false });

    const rawVisits = (visitRows as Visit[] | null) ?? [];
    visits = await Promise.all(
      rawVisits.map(async (v) => {
        if (!v.attachments?.length) return v;
        const signedAttachments: VisitAttachment[] = await Promise.all(
          v.attachments.map(async (att) => {
            const { data } = await supabase.storage
              .from("visit-attachments")
              .createSignedUrl(att.storage_path, 3600);
            return { ...att, signed_url: data?.signedUrl };
          })
        );
        return { ...v, attachments: signedAttachments };
      })
    );
  }

  return (
    <>
      <PortalNav profile={session.profile} />
      <main className="max-w-5xl mx-auto px-4 md:px-6 py-8 space-y-6">
        <Link
          href="/portal/patients"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Patients
        </Link>

        {/* Patient Header */}
        <div className="rounded-3xl bg-surface-lowest p-5 md:p-6 ambient-emerald-shadow flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif-brand text-2xl font-semibold text-primary-deep">
              {typedPatient.full_name}
            </h1>
            <p className="text-xs md:text-sm text-on-surface-variant">
              Mobile: <strong>{typedPatient.phone}</strong>
              {typedPatient.age ? ` • ${typedPatient.age} yrs` : ""}
              {typedPatient.sex ? ` • ${typedPatient.sex}` : ""}
              {typedPatient.address_note ? ` • ${typedPatient.address_note}` : ""}
            </p>
          </div>
          <span className="px-3.5 py-1.5 rounded-full bg-surface-low text-xs font-semibold text-primary-deep">
            {visits.length} Past Visit{visits.length === 1 ? "" : "s"}
          </span>
        </div>

        {/* New Visit Form */}
        <VisitEntryForm
          patientId={typedPatient.id}
          appointmentId={appointmentId}
          defaultSpecialty={session.profile.specialty ?? "eye"}
          isDoctor={session.profile.role === "doctor"}
        />

        {/* Visit History Timeline */}
        <section className="space-y-4">
          <h2 className="font-serif-brand text-xl font-semibold text-primary-deep">
            Visit History Timeline
          </h2>
          {session.profile.role !== "doctor" ? (
            <div className="rounded-3xl bg-surface-lowest p-6 text-xs text-on-surface-variant">
              Clinical history is hidden for staff accounts.
            </div>
          ) : visits.length === 0 ? (
            <div className="rounded-3xl bg-surface-lowest p-6 text-sm text-on-surface-variant">
              No visits recorded yet for this patient.
            </div>
          ) : (
            <div className="space-y-4">
              {visits.map((v) => (
                <article
                  key={v.id}
                  className="rounded-3xl bg-surface-lowest p-5 md:p-6 ambient-emerald-shadow space-y-3 text-xs md:text-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-surface-container pb-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          v.specialty === "eye"
                            ? "bg-primary-fixed/60 text-primary-deep"
                            : "bg-secondary-fixed/70 text-secondary"
                        }`}
                      >
                        {v.specialty === "eye" ? "Eye" : "Dental"}
                      </span>
                      <span className="font-semibold text-on-surface">
                        {v.visit_date}
                      </span>
                      {v.doctor?.full_name && (
                        <span className="text-xs text-on-surface-variant">
                          by {v.doctor.full_name}
                        </span>
                      )}
                    </div>
                    <Link
                      href={`/portal/visits/${v.id}/print`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-low text-primary text-xs font-semibold hover:bg-primary hover:text-on-primary transition-colors"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      Print Rx
                    </Link>
                  </div>

                  {v.complaint && (
                    <p>
                      <strong>C/O:</strong> {v.complaint}
                    </p>
                  )}
                  {v.diagnosis && (
                    <p>
                      <strong>Diagnosis:</strong> {v.diagnosis}
                    </p>
                  )}
                  {v.medicines?.length > 0 && (
                    <div>
                      <strong>Rx:</strong>
                      <ul className="list-disc list-inside mt-1 space-y-0.5 text-xs">
                        {v.medicines.map((m, i) => (
                          <li key={i}>
                            <strong>{m.name}</strong>{" "}
                            {[m.dose, m.timing, m.days].filter(Boolean).join(" • ")}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {v.advice && (
                    <p>
                      <strong>Advice:</strong> {v.advice}
                    </p>
                  )}
                  {v.follow_up_date && (
                    <p className="text-xs font-semibold text-secondary">
                      Follow-up: {v.follow_up_date}
                    </p>
                  )}

                  {/* Specialty Data summary if present */}
                  {(v.specialty_data?.va_od ||
                    v.specialty_data?.va_os ||
                    v.specialty_data?.rx_od ||
                    v.specialty_data?.rx_os ||
                    v.specialty_data?.teeth ||
                    v.specialty_data?.procedure) && (
                    <div className="rounded-2xl bg-surface-cream px-4 py-2.5 text-xs space-y-1">
                      {v.specialty === "eye" ? (
                        <>
                          {(v.specialty_data.va_od || v.specialty_data.va_os || v.specialty_data.iop) && (
                            <div>
                              <strong>VA OD:</strong> {v.specialty_data.va_od || "-"} &bull;{" "}
                              <strong>OS:</strong> {v.specialty_data.va_os || "-"}
                              {v.specialty_data.iop ? ` • IOP: ${v.specialty_data.iop}` : ""}
                            </div>
                          )}
                          {v.specialty_data.rx_od && (
                            <div>
                              <strong>Rx OD:</strong> Sph {v.specialty_data.rx_od.sph || "-"} / Cyl{" "}
                              {v.specialty_data.rx_od.cyl || "-"} / Axis{" "}
                              {v.specialty_data.rx_od.axis || "-"} / Add{" "}
                              {v.specialty_data.rx_od.add || "-"}
                            </div>
                          )}
                          {v.specialty_data.rx_os && (
                            <div>
                              <strong>Rx OS:</strong> Sph {v.specialty_data.rx_os.sph || "-"} / Cyl{" "}
                              {v.specialty_data.rx_os.cyl || "-"} / Axis{" "}
                              {v.specialty_data.rx_os.axis || "-"} / Add{" "}
                              {v.specialty_data.rx_os.add || "-"}
                            </div>
                          )}
                        </>
                      ) : (
                        <div>
                          {v.specialty_data.teeth && (
                            <span>
                              <strong>Tooth:</strong> {v.specialty_data.teeth}{" "}
                            </span>
                          )}
                          {v.specialty_data.procedure && (
                            <span>
                              <strong>Procedure:</strong> {v.specialty_data.procedure}{" "}
                            </span>
                          )}
                          {v.specialty_data.notes && <span>({v.specialty_data.notes})</span>}
                        </div>
                      )}
                    </div>
                  )}

                  {v.attachments && v.attachments.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {v.attachments.map((att) => (
                        <a
                          key={att.id}
                          href={att.signed_url || "#"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-low text-xs font-semibold text-primary hover:underline"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          {att.file_name}
                        </a>
                      ))}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  );
}

export default function PatientDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ appointmentId?: string }>;
}) {
  return (
    <div className="min-h-screen bg-surface">
      <Suspense
        fallback={
          <div className="p-8 text-sm text-on-surface-variant">
            Loading patient record...
          </div>
        }
      >
        <PatientDetailContent params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
