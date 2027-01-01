"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Paperclip,
  Plus,
  Printer,
  Save,
  Trash2,
} from "lucide-react";
import {
  attachVisitReportRecord,
  saveClinicalVisit,
} from "@/app/actions/portal";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type {
  EyeRefraction,
  MedicineItem,
  Specialty,
  SpecialtyData,
} from "@/lib/types";

const EMPTY_RX: EyeRefraction = { sph: "", cyl: "", axis: "", add: "" };

interface DraftPayload {
  specialty: Specialty;
  visitDate: string;
  complaint: string;
  diagnosis: string;
  medicines: MedicineItem[];
  advice: string;
  followUpDate: string;
  specialtyData: SpecialtyData;
}

export function VisitEntryForm({
  patientId,
  appointmentId,
  defaultSpecialty,
  isDoctor,
}: {
  patientId: string;
  appointmentId?: string | null;
  defaultSpecialty: Specialty;
  isDoctor: boolean;
}) {
  const router = useRouter();
  const draftKey = `sampoorna:draft:${patientId}:new`;

  const [specialty, setSpecialty] = useState<Specialty>(defaultSpecialty);
  const [visitDate, setVisitDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [complaint, setComplaint] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [medicines, setMedicines] = useState<MedicineItem[]>([
    { name: "", dose: "", timing: "", days: "" },
  ]);
  const [advice, setAdvice] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Eye advanced state
  const [vaOd, setVaOd] = useState("");
  const [vaOs, setVaOs] = useState("");
  const [iop, setIop] = useState("");
  const [rxOd, setRxOd] = useState<EyeRefraction>(EMPTY_RX);
  const [rxOs, setRxOs] = useState<EyeRefraction>(EMPTY_RX);

  // Dental advanced state
  const [teeth, setTeeth] = useState("");
  const [procedure, setProcedure] = useState("");
  const [dentalNotes, setDentalNotes] = useState("");

  // Attachments & status
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [recoveredDraft, setRecoveredDraft] = useState(false);
  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  // Restore unsaved local draft asynchronously on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const raw = localStorage.getItem(draftKey);
        if (!raw) return;
        const parsed = JSON.parse(raw) as DraftPayload;
        if (
          parsed.complaint ||
          parsed.diagnosis ||
          parsed.advice ||
          parsed.medicines?.some((m) => m.name)
        ) {
          setSpecialty(parsed.specialty || defaultSpecialty);
          if (parsed.visitDate) setVisitDate(parsed.visitDate);
          setComplaint(parsed.complaint || "");
          setDiagnosis(parsed.diagnosis || "");
          if (parsed.medicines?.length) setMedicines(parsed.medicines);
          setAdvice(parsed.advice || "");
          setFollowUpDate(parsed.followUpDate || "");
          const sd = parsed.specialtyData || {};
          setVaOd(sd.va_od || "");
          setVaOs(sd.va_os || "");
          setIop(sd.iop || "");
          if (sd.rx_od) setRxOd(sd.rx_od);
          if (sd.rx_os) setRxOs(sd.rx_os);
          setTeeth(sd.teeth || "");
          setProcedure(sd.procedure || "");
          setDentalNotes(sd.notes || "");
          setRecoveredDraft(true);
        }
      } catch {
        // Ignore malformed draft
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [draftKey, defaultSpecialty]);

  // Debounced 300ms local draft auto-save
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const hasAnyInput =
          complaint.trim() ||
          diagnosis.trim() ||
          advice.trim() ||
          followUpDate ||
          vaOd ||
          vaOs ||
          iop ||
          teeth ||
          procedure ||
          dentalNotes ||
          medicines.some((m) => m.name.trim() || m.dose.trim() || m.timing.trim() || m.days.trim());
        if (!hasAnyInput) {
          localStorage.removeItem(draftKey);
          return;
        }
        const payload: DraftPayload = {
          specialty,
          visitDate,
          complaint,
          diagnosis,
          medicines,
          advice,
          followUpDate,
          specialtyData:
            specialty === "eye"
              ? { va_od: vaOd, va_os: vaOs, iop, rx_od: rxOd, rx_os: rxOs }
              : { teeth, procedure, notes: dentalNotes },
        };
        localStorage.setItem(draftKey, JSON.stringify(payload));
        setDraftSavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
      } catch {
        // Ignore quota errors
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [
    draftKey,
    specialty,
    visitDate,
    complaint,
    diagnosis,
    medicines,
    advice,
    followUpDate,
    vaOd,
    vaOs,
    iop,
    rxOd,
    rxOs,
    teeth,
    procedure,
    dentalNotes,
  ]);

  const updateMedicine = (
    idx: number,
    field: keyof MedicineItem,
    value: string
  ) => {
    setMedicines((prev) =>
      prev.map((m, i) => (i === idx ? { ...m, [field]: value } : m))
    );
  };

  const handleSave = async (andPrint: boolean) => {
    setSaving(true);
    setErrorBanner(null);

    const specialtyData: SpecialtyData =
      specialty === "eye"
        ? {
            ...(vaOd ? { va_od: vaOd } : {}),
            ...(vaOs ? { va_os: vaOs } : {}),
            ...(iop ? { iop } : {}),
            ...(rxOd.sph || rxOd.cyl || rxOd.axis || rxOd.add ? { rx_od: rxOd } : {}),
            ...(rxOs.sph || rxOs.cyl || rxOs.axis || rxOs.add ? { rx_os: rxOs } : {}),
          }
        : {
            ...(teeth ? { teeth } : {}),
            ...(procedure ? { procedure } : {}),
            ...(dentalNotes ? { notes: dentalNotes } : {}),
          };

    try {
      const res = await saveClinicalVisit({
        patientId,
        appointmentId,
        specialty,
        visitDate,
        complaint,
        diagnosis,
        medicines,
        advice,
        followUpDate: followUpDate || null,
        specialtyData,
      });

      if (!res.ok || !res.visitId) {
        setErrorBanner(
          `${res.message} Your typed notes remain safely preserved in your browser draft.`
        );
        setSaving(false);
        return;
      }

      // Optional attachment upload to private visit-attachments bucket
      if (pendingFile) {
        const supabase = createBrowserSupabaseClient();
        if (supabase) {
          const path = `${patientId}/${res.visitId}/${Date.now()}-${pendingFile.name}`;
          const { error: upErr } = await supabase.storage
            .from("visit-attachments")
            .upload(path, pendingFile);
          if (!upErr) {
            await attachVisitReportRecord({
              visitId: res.visitId,
              patientId,
              storagePath: path,
              fileName: pendingFile.name,
              mimeType: pendingFile.type || "application/octet-stream",
            });
          }
        }
      }

      // Reset form and clear local draft before navigating so returning via <Activity> starts fresh
      setComplaint("");
      setDiagnosis("");
      setMedicines([{ name: "", dose: "", timing: "", days: "" }]);
      setAdvice("");
      setFollowUpDate("");
      setVaOd("");
      setVaOs("");
      setIop("");
      setRxOd(EMPTY_RX);
      setRxOs(EMPTY_RX);
      setTeeth("");
      setProcedure("");
      setDentalNotes("");
      setPendingFile(null);
      localStorage.removeItem(draftKey);
      setRecoveredDraft(false);
      setDraftSavedAt(null);
      setSaving(false);

      if (andPrint) {
        router.push(`/portal/visits/${res.visitId}/print`);
      } else {
        router.refresh();
      }
    } catch {
      setErrorBanner(
        "Network connection interrupted while saving. Your notes are safely preserved locally — please retry when online."
      );
      setSaving(false);
    }
  };

  if (!isDoctor) {
    return (
      <div className="rounded-3xl bg-surface-lowest p-6 text-sm text-on-surface-variant">
        Clinical visit entry and prescription writing are restricted to doctor accounts.
      </div>
    );
  }

  return (
    <div className="rounded-3xl bg-surface-lowest p-5 md:p-7 ambient-emerald-shadow space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif-brand text-xl font-semibold text-primary-deep">
            New Visit &amp; Prescription
          </h2>
          <p className="text-[11px] text-primary font-medium">
            {draftSavedAt
              ? `Auto-saved locally at ${draftSavedAt} (safe if Wi-Fi drops)`
              : "Local draft auto-save active"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="date"
            value={visitDate}
            onChange={(e) => setVisitDate(e.target.value)}
            className="rounded-full bg-surface-cream border border-tertiary/30 px-3 py-1.5 text-xs font-semibold"
          />
          <select
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value as Specialty)}
            className="rounded-full bg-surface-cream border border-tertiary/30 px-3 py-1.5 text-xs font-semibold"
          >
            <option value="eye">Eye (Dr. Kundan)</option>
            <option value="dental">Dental (Dr. Susmita)</option>
          </select>
        </div>
      </div>

      {recoveredDraft && (
        <div className="rounded-2xl bg-tertiary-fixed/50 text-tertiary-deep px-4 py-2.5 text-xs flex items-center justify-between gap-2">
          <span>
            <strong>Draft recovered:</strong> Unsaved notes from your previous session were restored.
          </span>
          <button
            type="button"
            onClick={() => {
              localStorage.removeItem(draftKey);
              setRecoveredDraft(false);
              setComplaint("");
              setDiagnosis("");
              setMedicines([{ name: "", dose: "", timing: "", days: "" }]);
              setAdvice("");
            }}
            className="underline font-semibold shrink-0"
          >
            Discard Draft
          </button>
        </div>
      )}

      {errorBanner && (
        <div
          role="alert"
          className="rounded-2xl bg-secondary-fixed/80 text-secondary px-4 py-3 text-xs font-medium flex items-start gap-2"
        >
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorBanner}</span>
        </div>
      )}

      {/* Default Simple Core Fields */}
      <div className="space-y-4 text-xs md:text-sm">
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">
              Chief Complaint
            </label>
            <input
              type="text"
              value={complaint}
              onChange={(e) => setComplaint(e.target.value)}
              placeholder="e.g. Blurred distance vision / Tooth pain in lower molar"
              className="w-full rounded-2xl bg-surface-cream px-4 py-2.5 border border-tertiary/25"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">
              Diagnosis / Clinical Notes
            </label>
            <input
              type="text"
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
              placeholder="e.g. Refractive error / Irreversible pulpitis"
              className="w-full rounded-2xl bg-surface-cream px-4 py-2.5 border border-tertiary/25"
            />
          </div>
        </div>

        {/* Medicines List */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-on-surface-variant">
              Medicines / Eye Drops (Rx)
            </label>
            <button
              type="button"
              onClick={() =>
                setMedicines((prev) => [
                  ...prev,
                  { name: "", dose: "", timing: "", days: "" },
                ])
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Medicine
            </button>
          </div>
          <div className="space-y-2">
            {medicines.map((med, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  value={med.name}
                  onChange={(e) => updateMedicine(idx, "name", e.target.value)}
                  placeholder="Medicine / Drop name"
                  className="col-span-12 sm:col-span-5 rounded-xl bg-surface-cream px-3 py-2 text-xs border border-tertiary/25"
                />
                <input
                  type="text"
                  value={med.dose}
                  onChange={(e) => updateMedicine(idx, "dose", e.target.value)}
                  placeholder="Dose (1-0-1)"
                  className="col-span-4 sm:col-span-2 rounded-xl bg-surface-cream px-3 py-2 text-xs border border-tertiary/25"
                />
                <input
                  type="text"
                  value={med.timing}
                  onChange={(e) => updateMedicine(idx, "timing", e.target.value)}
                  placeholder="Timing (After food)"
                  className="col-span-4 sm:col-span-2 rounded-xl bg-surface-cream px-3 py-2 text-xs border border-tertiary/25"
                />
                <input
                  type="text"
                  value={med.days}
                  onChange={(e) => updateMedicine(idx, "days", e.target.value)}
                  placeholder="Days (5d)"
                  className="col-span-3 sm:col-span-2 rounded-xl bg-surface-cream px-3 py-2 text-xs border border-tertiary/25"
                />
                <button
                  type="button"
                  onClick={() =>
                    setMedicines((prev) =>
                      prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev
                    )
                  }
                  aria-label="Remove medicine"
                  className="col-span-1 text-on-surface-variant hover:text-secondary flex justify-center"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">
              Advice
            </label>
            <input
              type="text"
              value={advice}
              onChange={(e) => setAdvice(e.target.value)}
              placeholder="e.g. Wear glasses regularly / Warm saline gargle"
              className="w-full rounded-2xl bg-surface-cream px-4 py-2.5 border border-tertiary/25"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">
              Next Follow-up
            </label>
            <input
              type="date"
              value={followUpDate}
              onChange={(e) => setFollowUpDate(e.target.value)}
              className="w-full rounded-2xl bg-surface-cream px-4 py-2.5 border border-tertiary/25"
            />
          </div>
        </div>

        {/* Progressive Disclosure: Collapsed by default */}
        <div className="border-t border-tertiary/20 pt-3">
          <button
            type="button"
            onClick={() => setShowAdvanced((v) => !v)}
            className="w-full flex items-center justify-between px-4 py-2.5 rounded-2xl bg-surface-low text-xs font-semibold text-secondary hover:bg-surface-container transition-colors"
          >
            <span>
              {showAdvanced ? "Hide" : "+ Show"} Advanced / Specialty Details (
              {specialty === "eye"
                ? "Eye VA & Spectacle Rx"
                : "Tooth # & Dental Procedure"}
              )
            </span>
            {showAdvanced ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>

          {showAdvanced && (
            <div className="mt-3 rounded-2xl border border-dashed border-tertiary/50 bg-surface-cream/60 p-4 space-y-3 text-xs">
              {specialty === "eye" ? (
                <>
                  <div className="grid grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      value={vaOd}
                      onChange={(e) => setVaOd(e.target.value)}
                      placeholder="VA Right (OD) e.g. 6/18"
                      className="rounded-xl bg-surface-lowest px-3 py-2 border border-tertiary/25"
                    />
                    <input
                      type="text"
                      value={vaOs}
                      onChange={(e) => setVaOs(e.target.value)}
                      placeholder="VA Left (OS) e.g. 6/12"
                      className="rounded-xl bg-surface-lowest px-3 py-2 border border-tertiary/25"
                    />
                    <input
                      type="text"
                      value={iop}
                      onChange={(e) => setIop(e.target.value)}
                      placeholder="IOP (mmHg)"
                      className="rounded-xl bg-surface-lowest px-3 py-2 border border-tertiary/25"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <div className="font-semibold text-primary-deep">
                      Spectacle Prescription (OD / OS)
                    </div>
                    <div className="grid grid-cols-5 gap-1.5 items-center text-center">
                      <span />
                      <span className="font-semibold text-on-surface-variant">Sph</span>
                      <span className="font-semibold text-on-surface-variant">Cyl</span>
                      <span className="font-semibold text-on-surface-variant">Axis</span>
                      <span className="font-semibold text-on-surface-variant">Add</span>

                      <span className="font-bold text-primary">OD</span>
                      {(["sph", "cyl", "axis", "add"] as const).map((k) => (
                        <input
                          key={`od-${k}`}
                          type="text"
                          value={rxOd[k]}
                          onChange={(e) =>
                            setRxOd((prev) => ({ ...prev, [k]: e.target.value }))
                          }
                          className="rounded-lg bg-surface-lowest px-2 py-1.5 border border-tertiary/25 text-center"
                        />
                      ))}

                      <span className="font-bold text-primary">OS</span>
                      {(["sph", "cyl", "axis", "add"] as const).map((k) => (
                        <input
                          key={`os-${k}`}
                          type="text"
                          value={rxOs[k]}
                          onChange={(e) =>
                            setRxOs((prev) => ({ ...prev, [k]: e.target.value }))
                          }
                          className="rounded-lg bg-surface-lowest px-2 py-1.5 border border-tertiary/25 text-center"
                        />
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <div className="space-y-2.5">
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={teeth}
                      onChange={(e) => setTeeth(e.target.value)}
                      placeholder="Tooth # (e.g. #36, #46)"
                      className="rounded-xl bg-surface-lowest px-3 py-2 border border-tertiary/25"
                    />
                    <input
                      type="text"
                      value={procedure}
                      onChange={(e) => setProcedure(e.target.value)}
                      placeholder="Procedure (e.g. RCT sitting 1, Scaling)"
                      className="rounded-xl bg-surface-lowest px-3 py-2 border border-tertiary/25"
                    />
                  </div>
                  <input
                    type="text"
                    value={dentalNotes}
                    onChange={(e) => setDentalNotes(e.target.value)}
                    placeholder="Additional dental notes"
                    className="w-full rounded-xl bg-surface-lowest px-3 py-2 border border-tertiary/25"
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Optional Attachment */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-on-surface-variant cursor-pointer">
            <Paperclip className="w-4 h-4 text-primary" />
            <span>
              {pendingFile
                ? `Attached: ${pendingFile.name}`
                : "Attach outside report / photo (optional)"}
            </span>
            <input
              type="file"
              accept="image/*,application/pdf"
              onChange={(e) => setPendingFile(e.target.files?.[0] ?? null)}
              className="hidden"
            />
          </label>
        </div>

        <div className="grid sm:grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave(false)}
            className="inline-flex items-center justify-center gap-2 py-3 px-5 rounded-full border border-primary/35 bg-surface-cream text-primary font-semibold hover:bg-surface-low"
          >
            <Save className="w-4 h-4" />
            {saving ? "Saving..." : "Save Visit"}
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave(true)}
            className="inline-flex items-center justify-center gap-2 py-3 px-5 rounded-full bg-primary text-on-primary font-semibold hover:bg-primary-hover shadow-sm"
          >
            <Printer className="w-4 h-4" />
            {saving ? "Saving..." : "Save & Print Prescription"}
          </button>
        </div>
      </div>
    </div>
  );
}
