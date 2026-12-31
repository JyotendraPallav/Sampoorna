"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { CheckCircle2, MessageCircle, Phone } from "lucide-react";
import { submitAppointmentRequest } from "@/app/actions/public";
import type { AppointmentSession, SiteSettings, Specialty } from "@/lib/types";
import { t } from "@/lib/i18n";

const subscribeNoop = () => () => {};

function useClientTodayIso() {
  return useSyncExternalStore(
    subscribeNoop,
    () => new Date().toISOString().slice(0, 10),
    () => ""
  );
}

interface BookingSectionProps {
  settings: SiteSettings;
  specialty?: Specialty;
  onSpecialtyChange?: (s: Specialty) => void;
  reason?: string;
  onReasonChange?: (r: string) => void;
}

export function BookingSection({
  settings,
  specialty: controlledSpecialty,
  onSpecialtyChange,
  reason: controlledReason,
  onReasonChange,
}: BookingSectionProps) {
  const clientToday = useClientTodayIso();
  const [localSpecialty, setLocalSpecialty] = useState<Specialty>("eye");
  const [session, setSession] = useState<AppointmentSession>("morning_11_2");
  const [preferredDate, setPreferredDate] = useState<string>("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [localNote, setLocalNote] = useState("");
  const [consentGiven, setConsentGiven] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const specialty = controlledSpecialty ?? localSpecialty;
  const setSpecialty = (s: Specialty) => {
    setLocalSpecialty(s);
    onSpecialtyChange?.(s);
  };

  const note = controlledReason ?? localNote;
  const setNote = (val: string) => {
    setLocalNote(val);
    onReasonChange?.(val);
  };

  const effectiveDate = preferredDate || clientToday;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    const res = await submitAppointmentRequest({
      name,
      phone,
      specialty,
      preferredDate: effectiveDate,
      session,
      note,
      consentGiven,
    });
    setFeedback(res);
    setSubmitting(false);
    if (res.ok) {
      setName("");
      setPhone("");
      setNote("");
    }
  };

  const whatsappPrefillUrl = `https://wa.me/${settings.whatsapp_primary}?text=${encodeURIComponent(
    `Namaste Sampoorna Clinic, I would like to book an ${
      specialty === "eye" ? "Eye (Dr. Kundan Kumar)" : "Dental (Dr. Susmita Suman)"
    } consultation.${note ? ` Reason: ${note}.` : ""}${
      name ? ` Patient: ${name}.` : ""
    }`
  )}`;

  return (
    <div className="rounded-[2rem] bg-surface-lowest p-6 md:p-8 ambient-emerald-shadow space-y-5">
      <div className="space-y-1.5">
        <h3 className="font-serif-brand text-2xl font-semibold text-primary-deep">
          {t("bookingHeading")}
        </h3>
        <p className="text-sm text-on-surface-variant">{t("bookingSubcopy")}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Specialty Pills */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setSpecialty("eye")}
            className={`py-2.5 px-4 rounded-full text-xs md:text-sm font-semibold transition-all ${
              specialty === "eye"
                ? "bg-primary text-on-primary shadow-sm"
                : "bg-surface-low text-on-surface-variant hover:text-primary"
            }`}
          >
            Eye (Dr. Kundan)
          </button>
          <button
            type="button"
            onClick={() => setSpecialty("dental")}
            className={`py-2.5 px-4 rounded-full text-xs md:text-sm font-semibold transition-all ${
              specialty === "dental"
                ? "bg-secondary text-on-secondary shadow-sm"
                : "bg-surface-low text-on-surface-variant hover:text-secondary"
            }`}
          >
            Dental (Dr. Susmita)
          </button>
        </div>

        {/* Date & Session */}
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">
              Preferred Date
            </label>
            <input
              type="date"
              value={effectiveDate}
              min={clientToday || undefined}
              onChange={(e) => setPreferredDate(e.target.value)}
              className="w-full rounded-2xl bg-surface-cream px-4 py-2.5 text-sm border border-tertiary/25 focus:outline-none focus:ring-2 focus:ring-tertiary"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">
              Preferred Session
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSession("morning_11_2")}
                className={`py-2.5 px-2.5 rounded-2xl text-xs font-semibold border transition-colors ${
                  session === "morning_11_2"
                    ? "bg-primary/10 border-primary text-primary-deep"
                    : "bg-surface-cream border-tertiary/25 text-on-surface-variant"
                }`}
              >
                Morning (11–2)
              </button>
              <button
                type="button"
                onClick={() => setSession("afternoon_2_5")}
                className={`py-2.5 px-2.5 rounded-2xl text-xs font-semibold border transition-colors ${
                  session === "afternoon_2_5"
                    ? "bg-primary/10 border-primary text-primary-deep"
                    : "bg-surface-cream border-tertiary/25 text-on-surface-variant"
                }`}
              >
                Afternoon (2–5)
              </button>
            </div>
          </div>
        </div>

        {/* Patient Name & Mobile */}
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">
              Patient Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ramesh Kumar"
              className="w-full rounded-2xl bg-surface-cream px-4 py-2.5 text-sm border border-tertiary/25 focus:outline-none focus:ring-2 focus:ring-tertiary"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">
              10-digit Mobile Number *
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 9876543210"
              className="w-full rounded-2xl bg-surface-cream px-4 py-2.5 text-sm border border-tertiary/25 focus:outline-none focus:ring-2 focus:ring-tertiary"
            />
          </div>
        </div>

        {/* Reason / Note */}
        <div>
          <label className="block text-xs font-semibold text-on-surface-variant mb-1">
            Reason for Visit (Optional)
          </label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Glasses checkup, cataract screening, tooth pain"
            className="w-full rounded-2xl bg-surface-cream px-4 py-2.5 text-sm border border-tertiary/25 focus:outline-none focus:ring-2 focus:ring-tertiary"
          />
        </div>

        {/* Required DPDP Consent */}
        <label className="flex items-start gap-2.5 text-xs text-on-surface-variant cursor-pointer select-none">
          <input
            type="checkbox"
            checked={consentGiven}
            onChange={(e) => setConsentGiven(e.target.checked)}
            className="mt-0.5 w-4 h-4 rounded accent-primary shrink-0"
          />
          <span>
            {t("consentLabel")}{" "}
            <Link
              href="/privacy"
              className="underline font-semibold text-primary hover:text-primary-hover"
            >
              {t("privacyLinkLabel")}
            </Link>
            .
          </span>
        </label>

        {feedback && (
          <div
            role="status"
            className={`rounded-2xl px-4 py-3 text-xs md:text-sm font-medium ${
              feedback.ok
                ? "bg-primary-fixed/50 text-primary-deep"
                : "bg-secondary-fixed/70 text-secondary"
            }`}
          >
            {feedback.message}
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-3 pt-1">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 py-3 px-5 rounded-full text-sm font-semibold bg-primary text-on-primary hover:bg-primary-hover transition-colors disabled:opacity-60 shadow-sm"
          >
            <CheckCircle2 className="w-4 h-4" />
            {submitting ? "Sending..." : t("submitRequest")}
          </button>
          <a
            href={whatsappPrefillUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 py-3 px-5 rounded-full text-sm font-semibold border border-tertiary/60 bg-surface-cream text-primary hover:bg-surface-low transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            {t("sendViaWhatsapp")}
          </a>
        </div>

        <p className="text-[11px] text-center text-on-surface-variant">
          No online advance required &bull; Consultation Fee: &#8377;{settings.consultation_fee_inr} at clinic &bull; Or call{" "}
          <a href={`tel:${settings.phone_primary}`} className="font-semibold underline text-primary">
            <Phone className="w-3 h-3 inline mr-0.5" />
            {settings.phone_primary}
          </a>
        </p>
      </form>
    </div>
  );
}
