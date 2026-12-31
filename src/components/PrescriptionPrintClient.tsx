"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";
import type { Patient, PrintMargins, SiteSettings, Visit } from "@/lib/types";

export function PrescriptionPrintClient({
  visit,
  patient,
  margins,
  settings,
}: {
  visit: Visit;
  patient: Patient;
  margins: PrintMargins;
  settings: SiteSettings;
}) {
  const [includeLetterhead, setIncludeLetterhead] = useState(
    margins.includeLetterhead
  );

  const sd = visit.specialty_data || {};
  const hasEyeSpecs = Boolean(
    sd.va_od || sd.va_os || sd.iop || sd.rx_od || sd.rx_os
  );
  const hasDentalSpecs = Boolean(sd.teeth || sd.procedure || sd.notes);

  return (
    <div className="min-h-screen bg-surface-low py-6 px-4 print:bg-white print:p-0">
      <style>{`
        @page {
          size: ${margins.pageSize};
          margin: 0;
        }
      `}</style>

      {/* Non-print toolbar */}
      <div className="no-print max-w-3xl mx-auto mb-5 rounded-3xl bg-surface-lowest px-5 py-3.5 ambient-emerald-shadow flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/portal/patients/${patient.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Patient Record
        </Link>

        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-on-surface cursor-pointer">
            <input
              type="checkbox"
              checked={includeLetterhead}
              onChange={(e) => setIncludeLetterhead(e.target.checked)}
              className="w-4 h-4 accent-primary"
            />
            <span>Blank Paper (Include Letterhead)</span>
          </label>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-on-primary text-xs font-semibold hover:bg-primary-hover shadow-sm"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Prescription
          </button>
        </div>
      </div>

      {/* Printable Sheet */}
      <div
        className="mx-auto bg-white text-black shadow-md print:shadow-none flex flex-col justify-between"
        style={{
          width: margins.pageSize === "A5" ? "148mm" : "210mm",
          minHeight: margins.pageSize === "A5" ? "210mm" : "297mm",
          paddingTop: includeLetterhead ? "14mm" : `${margins.topMm}mm`,
          paddingRight: `${margins.rightMm}mm`,
          paddingBottom: includeLetterhead ? "14mm" : `${margins.bottomMm}mm`,
          paddingLeft: `${margins.leftMm}mm`,
        }}
      >
        <div>
          {/* Optional Full Letterhead (only when toggled ON for blank paper) */}
          {includeLetterhead ? (
            <header className="border-b-2 border-[#C49A3A] pb-3 mb-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="relative w-12 h-12 rounded-full overflow-hidden border border-[#C49A3A]">
                  <Image
                    src="/images/sampoorna-emblem.png"
                    alt="Sampoorna Logo"
                    fill
                    className="object-cover"
                    sizes="48px"
                  />
                </div>
                <div>
                  <div className="font-serif-brand text-2xl font-bold text-[#0E4F33] leading-none">
                    {settings.clinic_name}
                  </div>
                  <div className="text-[10px] uppercase tracking-wider font-semibold text-[#404942] mt-1">
                    {settings.clinic_subtitle}
                  </div>
                </div>
              </div>
              {visit.doctor && (
                <div className="text-right text-xs">
                  <div className="font-bold text-[#6E1D24]">
                    {visit.doctor.full_name}
                  </div>
                  <div className="text-[11px]">{visit.doctor.degrees}</div>
                  {visit.doctor.registration_no && (
                    <div className="text-[10px] text-gray-600">
                      Reg: {visit.doctor.registration_no}
                    </div>
                  )}
                </div>
              )}
            </header>
          ) : (
            <div className="no-print mb-3 rounded-lg border border-dashed border-[#C49A3A] bg-[#FAF7F0] px-3 py-1.5 text-[11px] text-[#594100] text-center">
              Pre-Printed Card Mode &bull; Margins: Top {margins.topMm}mm / Left {margins.leftMm}mm / Right {margins.rightMm}mm / Bottom {margins.bottomMm}mm (adjust in Site &amp; Print Settings)
            </div>
          )}

          {/* Patient Metadata Row */}
          <div className="border-b border-gray-300 pb-2 mb-4 flex flex-wrap justify-between gap-2 text-xs">
            <div>
              <strong>Patient:</strong> {patient.full_name}
              {(patient.age || patient.sex) && (
                <span>
                  {" "}
                  ({[patient.age ? `${patient.age}y` : "", patient.sex ?? ""].filter(Boolean).join("/")})
                </span>
              )}
              {" • "}
              <strong>Ph:</strong> {patient.phone}
            </div>
            <div>
              <strong>Date:</strong> {visit.visit_date}
            </div>
          </div>

          {/* Core Clinical Body */}
          <div className="space-y-3 text-xs leading-relaxed">
            {visit.complaint && (
              <p>
                <strong>Chief Complaint:</strong> {visit.complaint}
              </p>
            )}
            {visit.diagnosis && (
              <p>
                <strong>Diagnosis:</strong> {visit.diagnosis}
              </p>
            )}

            {/* Specialty block if filled */}
            {visit.specialty === "eye" && hasEyeSpecs && (
              <div className="border border-gray-300 rounded p-2.5 space-y-1.5 text-[11px]">
                {(sd.va_od || sd.va_os || sd.iop) && (
                  <div>
                    <strong>VA OD:</strong> {sd.va_od || "-"} &nbsp;|&nbsp;{" "}
                    <strong>OS:</strong> {sd.va_os || "-"}
                    {sd.iop ? `  |  IOP: ${sd.iop}` : ""}
                  </div>
                )}
                {(sd.rx_od || sd.rx_os) && (
                  <table className="w-full text-center border-collapse border border-gray-300 text-[11px]">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="border border-gray-300 py-0.5">Eye</th>
                        <th className="border border-gray-300 py-0.5">Sph</th>
                        <th className="border border-gray-300 py-0.5">Cyl</th>
                        <th className="border border-gray-300 py-0.5">Axis</th>
                        <th className="border border-gray-300 py-0.5">Add</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sd.rx_od && (
                        <tr>
                          <td className="border border-gray-300 font-semibold">OD (R)</td>
                          <td className="border border-gray-300">{sd.rx_od.sph || "-"}</td>
                          <td className="border border-gray-300">{sd.rx_od.cyl || "-"}</td>
                          <td className="border border-gray-300">{sd.rx_od.axis || "-"}</td>
                          <td className="border border-gray-300">{sd.rx_od.add || "-"}</td>
                        </tr>
                      )}
                      {sd.rx_os && (
                        <tr>
                          <td className="border border-gray-300 font-semibold">OS (L)</td>
                          <td className="border border-gray-300">{sd.rx_os.sph || "-"}</td>
                          <td className="border border-gray-300">{sd.rx_os.cyl || "-"}</td>
                          <td className="border border-gray-300">{sd.rx_os.axis || "-"}</td>
                          <td className="border border-gray-300">{sd.rx_os.add || "-"}</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {visit.specialty === "dental" && hasDentalSpecs && (
              <div className="border border-gray-300 rounded p-2.5 text-[11px]">
                {sd.teeth && (
                  <span>
                    <strong>Tooth #:</strong> {sd.teeth} &nbsp;|&nbsp;{" "}
                  </span>
                )}
                {sd.procedure && (
                  <span>
                    <strong>Procedure:</strong> {sd.procedure}
                  </span>
                )}
                {sd.notes && <div className="mt-0.5">{sd.notes}</div>}
              </div>
            )}

            {/* Rx Medicines */}
            {visit.medicines && visit.medicines.length > 0 && (
              <div className="pt-2">
                <div className="font-serif-brand text-lg font-bold text-[#0E4F33] mb-1.5">
                  Rx
                </div>
                <ol className="list-decimal list-inside space-y-1.5">
                  {visit.medicines.map((m, idx) => (
                    <li key={idx}>
                      <span className="font-semibold">{m.name}</span>
                      {(m.dose || m.timing || m.days) && (
                        <span className="text-gray-700">
                          {" "}
                          &mdash; {[m.dose, m.timing, m.days].filter(Boolean).join(" • ")}
                        </span>
                      )}
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {visit.advice && (
              <p className="pt-2">
                <strong>Advice:</strong> {visit.advice}
              </p>
            )}
            {visit.follow_up_date && (
              <p className="pt-1 font-semibold">
                Next Follow-up: {visit.follow_up_date}
              </p>
            )}
          </div>
        </div>

        {/* Footer only in Blank Paper / Letterhead mode */}
        {includeLetterhead && (
          <footer className="border-t border-gray-300 pt-2 mt-6 text-[10px] text-gray-600 text-center">
            {settings.address_line1}, {settings.address_line2}, {settings.address_line3} &bull; OPD: {settings.opd_hours} &bull; Ph: {settings.phone_primary} / {settings.phone_secondary}
          </footer>
        )}
      </div>
    </div>
  );
}
