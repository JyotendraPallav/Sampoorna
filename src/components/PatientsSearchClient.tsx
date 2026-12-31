"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, UserPlus } from "lucide-react";
import { createPatientRecord } from "@/app/actions/portal";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type { Patient } from "@/lib/types";

export function PatientsSearchClient({
  initialPatients,
}: {
  initialPatients: Patient[];
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [patients, setPatients] = useState<Patient[]>(initialPatients);
  const [searching, setSearching] = useState(false);

  const [showNew, setShowNew] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [age, setAge] = useState("");
  const [sex, setSex] = useState<"" | "M" | "F" | "Other">("");
  const [addressNote, setAddressNote] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  const runSearch = async (val: string) => {
    setQuery(val);
    const supabase = createBrowserSupabaseClient();
    if (!supabase) return;
    setSearching(true);
    const trimmed = val.trim();
    if (!trimmed) {
      const { data } = await supabase
        .from("patients")
        .select("*")
        .order("updated_at", { ascending: false })
        .limit(25);
      setPatients((data as Patient[] | null) ?? []);
      setSearching(false);
      return;
    }

    const digits = trimmed.replace(/\D/g, "");
    const { data } = await supabase
      .from("patients")
      .select("*")
      .or(
        digits.length >= 4
          ? `phone.ilike.%${digits}%,full_name.ilike.%${trimmed}%`
          : `full_name.ilike.%${trimmed}%`
      )
      .order("updated_at", { ascending: false })
      .limit(30);
    setPatients((data as Patient[] | null) ?? []);
    setSearching(false);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const res = await createPatientRecord({
      fullName,
      phone,
      age: age ? Number(age) : null,
      sex: sex || null,
      addressNote,
    });
    if (!res.ok || !res.patientId) {
      setMsg(res.message);
      return;
    }
    router.push(`/portal/patients/${res.patientId}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif-brand text-2xl md:text-3xl font-semibold text-primary-deep">
            Patient Directory &amp; History
          </h1>
          <p className="text-xs md:text-sm text-on-surface-variant">
            Search by 4+ digits of phone number or patient name to review past visits and prescriptions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowNew((v) => !v)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-primary text-on-primary text-xs font-semibold hover:bg-primary-hover self-start"
        >
          <UserPlus className="w-4 h-4" />
          New Patient
        </button>
      </div>

      {showNew && (
        <form
          onSubmit={handleCreate}
          className="rounded-3xl bg-surface-lowest p-5 ambient-emerald-shadow space-y-3 text-xs"
        >
          <h2 className="font-serif-brand text-lg font-semibold text-secondary">
            Register Patient
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Full Name *"
              className="rounded-2xl bg-surface-cream px-3.5 py-2.5 border border-tertiary/30"
            />
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="10-digit Mobile *"
              className="rounded-2xl bg-surface-cream px-3.5 py-2.5 border border-tertiary/30"
            />
            <input
              type="number"
              min={0}
              max={120}
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="Age"
              className="rounded-2xl bg-surface-cream px-3.5 py-2.5 border border-tertiary/30"
            />
            <select
              value={sex}
              onChange={(e) => setSex(e.target.value as "" | "M" | "F" | "Other")}
              className="rounded-2xl bg-surface-cream px-3.5 py-2.5 border border-tertiary/30"
            >
              <option value="">Sex</option>
              <option value="M">Male</option>
              <option value="F">Female</option>
              <option value="Other">Other</option>
            </select>
            <button
              type="submit"
              className="rounded-full bg-primary text-on-primary font-semibold px-4 py-2.5"
            >
              Open Record
            </button>
          </div>
          <input
            type="text"
            value={addressNote}
            onChange={(e) => setAddressNote(e.target.value)}
            placeholder="Village / Area note (optional)"
            className="w-full rounded-2xl bg-surface-cream px-3.5 py-2 border border-tertiary/30"
          />
          {msg && <p className="text-secondary font-semibold">{msg}</p>}
        </form>
      )}

      {/* Search bar */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant" />
        <input
          type="text"
          value={query}
          onChange={(e) => runSearch(e.target.value)}
          placeholder="Type phone number (e.g. 9876) or patient name..."
          className="w-full rounded-full bg-surface-lowest border border-tertiary/30 pl-11 pr-5 py-3 text-sm ambient-emerald-shadow focus:outline-none focus:ring-2 focus:ring-tertiary"
        />
      </div>

      {/* Results */}
      <div className="rounded-3xl bg-surface-lowest ambient-emerald-shadow divide-y divide-surface-container">
        {searching ? (
          <div className="p-6 text-xs text-on-surface-variant">Searching...</div>
        ) : patients.length === 0 ? (
          <div className="p-8 text-center text-sm text-on-surface-variant">
            No matching patients found.
          </div>
        ) : (
          patients.map((p) => (
            <Link
              key={p.id}
              href={`/portal/patients/${p.id}`}
              className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-surface-cream/60 transition-colors"
            >
              <div>
                <div className="font-semibold text-on-surface">
                  {p.full_name}{" "}
                  {(p.age || p.sex) && (
                    <span className="text-xs font-normal text-on-surface-variant">
                      ({[p.age ? `${p.age}y` : "", p.sex ?? ""].filter(Boolean).join(" ")})
                    </span>
                  )}
                </div>
                <div className="text-xs text-on-surface-variant">
                  {p.phone}
                  {p.address_note ? ` • ${p.address_note}` : ""}
                </div>
              </div>
              <span className="text-xs font-semibold text-primary px-3.5 py-1.5 rounded-full bg-surface-low">
                View History
              </span>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
