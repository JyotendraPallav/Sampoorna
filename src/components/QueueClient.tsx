"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, RefreshCw, Search, UserPlus } from "lucide-react";
import {
  addWalkInAppointment,
  ensurePatientForAppointment,
  updateAppointmentStatus,
} from "@/app/actions/portal";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type {
  Appointment,
  AppointmentStatus,
  Specialty,
} from "@/lib/types";

const STATUS_LABELS: Record<AppointmentStatus, string> = {
  requested: "Web Request",
  waiting: "Waiting",
  in_consultation: "In Consult",
  completed: "Completed",
  cancelled: "Cancelled",
  no_show: "No Show",
};

const STATUS_CLASSES: Record<AppointmentStatus, string> = {
  requested: "bg-tertiary-fixed/70 text-tertiary-deep",
  waiting: "bg-amber-100 text-amber-900",
  in_consultation: "bg-blue-100 text-blue-900",
  completed: "bg-primary-fixed/70 text-primary-deep",
  cancelled: "bg-surface-high text-on-surface-variant",
  no_show: "bg-secondary-fixed/70 text-secondary",
};

export function QueueClient({
  initialAppointments,
  initialDate,
  defaultSpecialty,
}: {
  initialAppointments: Appointment[];
  initialDate: string;
  defaultSpecialty: "all" | Specialty;
}) {
  const router = useRouter();
  const [appointments, setAppointments] =
    useState<Appointment[]>(initialAppointments);
  const [selectedDate, setSelectedDate] = useState(initialDate);
  const [specialtyFilter, setSpecialtyFilter] = useState<"all" | Specialty>(
    defaultSpecialty
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [showWalkIn, setShowWalkIn] = useState(false);
  const [walkInName, setWalkInName] = useState("");
  const [walkInPhone, setWalkInPhone] = useState("");
  const [walkInAge, setWalkInAge] = useState("");
  const [walkInSex, setWalkInSex] = useState<"" | "M" | "F" | "Other">("");
  const [walkInSpecialty, setWalkInSpecialty] = useState<Specialty>(
    defaultSpecialty === "all" ? "eye" : defaultSpecialty
  );
  const [walkInNote, setWalkInNote] = useState("");
  const [walkInMessage, setWalkInMessage] = useState<string | null>(null);
  const [savingWalkIn, setSavingWalkIn] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchQueue = useCallback(async (dateStr: string) => {
    const supabase = createBrowserSupabaseClient();
    if (!supabase) return;
    setRefreshing(true);
    const { data } = await supabase
      .from("appointments")
      .select("*")
      .eq("preferred_date", dateStr)
      .order("created_at", { ascending: true });
    if (data) {
      setAppointments(data as Appointment[]);
    }
    setRefreshing(false);
  }, []);

  useEffect(() => {
    const supabase = createBrowserSupabaseClient();
    if (!supabase) return;
    let cancelled = false;

    const loadQueue = () => {
      supabase
        .from("appointments")
        .select("*")
        .eq("preferred_date", selectedDate)
        .order("created_at", { ascending: true })
        .then(({ data }) => {
          if (!cancelled && data) {
            setAppointments(data as Appointment[]);
          }
        });
    };

    loadQueue();

    const channel = supabase
      .channel("sampoorna-queue-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "appointments" },
        () => {
          loadQueue();
        }
      )
      .subscribe();

    const interval = setInterval(loadQueue, 30000);

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
      clearInterval(interval);
    };
  }, [selectedDate]);

  const handleStatusChange = async (
    id: string,
    newStatus: AppointmentStatus
  ) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: newStatus } : a))
    );
    await updateAppointmentStatus(id, newStatus);
  };

  const handleOpenRecord = async (appt: Appointment) => {
    if (appt.patient_id) {
      router.push(`/portal/patients/${appt.patient_id}?appointmentId=${appt.id}`);
      return;
    }
    const res = await ensurePatientForAppointment(appt.id);
    if (res.ok && res.patientId) {
      router.push(`/portal/patients/${res.patientId}?appointmentId=${appt.id}`);
    }
  };

  const handleAddWalkIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingWalkIn(true);
    setWalkInMessage(null);
    const res = await addWalkInAppointment({
      name: walkInName,
      phone: walkInPhone,
      age: walkInAge ? Number(walkInAge) : null,
      sex: walkInSex || null,
      specialty: walkInSpecialty,
      note: walkInNote,
    });
    setSavingWalkIn(false);
    if (!res.ok) {
      setWalkInMessage(res.message);
      return;
    }
    setWalkInName("");
    setWalkInPhone("");
    setWalkInAge("");
    setWalkInSex("");
    setWalkInNote("");
    setShowWalkIn(false);
    await fetchQueue(selectedDate);
  };

  const filtered = appointments.filter((a) => {
    if (specialtyFilter !== "all" && a.specialty !== specialtyFilter) {
      return false;
    }
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      return (
        a.name.toLowerCase().includes(q) || a.phone.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="font-serif-brand text-2xl md:text-3xl font-semibold text-primary-deep">
            Today&apos;s Queue
          </h1>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold bg-primary-fixed/60 text-primary-deep px-3 py-1 rounded-full">
            <span className="w-2 h-2 rounded-full bg-primary" />
            Live Auto-Refresh
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="rounded-full bg-surface-lowest border border-tertiary/30 px-3.5 py-2 text-xs font-semibold"
          />

          <div className="inline-flex rounded-full bg-surface-lowest border border-tertiary/30 p-1">
            {(["all", "eye", "dental"] as const).map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => setSpecialtyFilter(sp)}
                className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                  specialtyFilter === sp
                    ? "bg-primary text-on-primary"
                    : "text-on-surface-variant"
                }`}
              >
                {sp}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter name / phone"
              className="rounded-full bg-surface-lowest border border-tertiary/30 pl-8 pr-3.5 py-2 text-xs w-44"
            />
          </div>

          <button
            type="button"
            onClick={() => fetchQueue(selectedDate)}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-full bg-surface-lowest border border-tertiary/30 text-xs font-semibold text-primary hover:bg-surface-low"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => setShowWalkIn(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-secondary text-on-secondary text-xs font-semibold hover:opacity-95 shadow-sm"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Add Walk-in
          </button>
        </div>
      </div>

      {/* Walk-in Quick Entry Panel */}
      {showWalkIn && (
        <form
          onSubmit={handleAddWalkIn}
          className="rounded-3xl bg-surface-lowest p-5 md:p-6 ambient-emerald-shadow border border-tertiary/30 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-serif-brand text-lg font-semibold text-secondary">
              Fast Walk-in Entry
            </h2>
            <button
              type="button"
              onClick={() => setShowWalkIn(false)}
              className="text-xs font-semibold text-on-surface-variant hover:text-on-surface"
            >
              Close
            </button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs">
            <input
              type="text"
              required
              value={walkInName}
              onChange={(e) => setWalkInName(e.target.value)}
              placeholder="Patient Name *"
              className="lg:col-span-2 rounded-2xl bg-surface-cream px-3.5 py-2.5 border border-tertiary/30"
            />
            <input
              type="tel"
              required
              value={walkInPhone}
              onChange={(e) => setWalkInPhone(e.target.value)}
              placeholder="10-digit Mobile *"
              className="rounded-2xl bg-surface-cream px-3.5 py-2.5 border border-tertiary/30"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={0}
                max={120}
                value={walkInAge}
                onChange={(e) => setWalkInAge(e.target.value)}
                placeholder="Age"
                className="rounded-2xl bg-surface-cream px-3 py-2.5 border border-tertiary/30"
              />
              <select
                value={walkInSex}
                onChange={(e) =>
                  setWalkInSex(e.target.value as "" | "M" | "F" | "Other")
                }
                className="rounded-2xl bg-surface-cream px-2.5 py-2.5 border border-tertiary/30"
              >
                <option value="">Sex</option>
                <option value="M">M</option>
                <option value="F">F</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <select
              value={walkInSpecialty}
              onChange={(e) => setWalkInSpecialty(e.target.value as Specialty)}
              className="rounded-2xl bg-surface-cream px-3 py-2.5 border border-tertiary/30 font-semibold"
            >
              <option value="eye">Eye (Dr. Kundan)</option>
              <option value="dental">Dental (Dr. Susmita)</option>
            </select>
            <button
              type="submit"
              disabled={savingWalkIn}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-primary text-on-primary font-semibold px-4 py-2.5 hover:bg-primary-hover"
            >
              <Plus className="w-4 h-4" />
              {savingWalkIn ? "Adding..." : "Add to Queue"}
            </button>
          </div>
          <input
            type="text"
            value={walkInNote}
            onChange={(e) => setWalkInNote(e.target.value)}
            placeholder="Brief note (optional)"
            className="w-full rounded-2xl bg-surface-cream px-3.5 py-2 text-xs border border-tertiary/30"
          />
          {walkInMessage && (
            <p className="text-xs font-semibold text-secondary">{walkInMessage}</p>
          )}
        </form>
      )}

      {/* Queue Table */}
      <div className="rounded-3xl bg-surface-lowest ambient-emerald-shadow overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-on-surface-variant space-y-2">
            <p className="font-semibold text-on-surface">
              No appointments for {selectedDate} matching your filter.
            </p>
            <p className="text-xs">
              Web requests from sampoornacare.in appear here automatically, or click{" "}
              <strong>Add Walk-in</strong> above.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs md:text-sm">
              <thead className="bg-surface-low text-on-surface-variant text-xs">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Patient</th>
                  <th className="px-4 py-3.5 font-semibold">Specialty</th>
                  <th className="px-4 py-3.5 font-semibold">Session / Note</th>
                  <th className="px-4 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold text-right">Record</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container">
                {filtered.map((appt) => (
                  <tr key={appt.id} className="hover:bg-surface-cream/60">
                    <td className="px-5 py-4">
                      <div className="font-semibold text-on-surface">
                        {appt.name}
                      </div>
                      <div className="text-xs text-on-surface-variant">
                        {appt.phone} &bull;{" "}
                        {appt.source === "walk_in" ? "Walk-in" : "Web Request"}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          appt.specialty === "eye"
                            ? "bg-primary-fixed/60 text-primary-deep"
                            : "bg-secondary-fixed/70 text-secondary"
                        }`}
                      >
                        {appt.specialty === "eye" ? "Eye" : "Dental"}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-xs text-on-surface-variant max-w-xs">
                      <div className="font-medium text-on-surface">
                        {appt.session === "morning_11_2"
                          ? "Morning (11–2)"
                          : appt.session === "afternoon_2_5"
                            ? "Afternoon (2–5)"
                            : "Walk-in"}
                      </div>
                      {appt.note && <div className="truncate">{appt.note}</div>}
                    </td>
                    <td className="px-4 py-4">
                      <select
                        value={appt.status}
                        onChange={(e) =>
                          handleStatusChange(
                            appt.id,
                            e.target.value as AppointmentStatus
                          )
                        }
                        className={`rounded-full px-3 py-1 text-xs font-semibold border-0 cursor-pointer ${STATUS_CLASSES[appt.status]}`}
                      >
                        {(Object.keys(STATUS_LABELS) as AppointmentStatus[]).map(
                          (st) => (
                            <option key={st} value={st}>
                              {STATUS_LABELS[st]}
                            </option>
                          )
                        )}
                      </select>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleOpenRecord(appt)}
                        className="px-3.5 py-1.5 rounded-full bg-primary text-on-primary text-xs font-semibold hover:bg-primary-hover"
                      >
                        Open Record
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
