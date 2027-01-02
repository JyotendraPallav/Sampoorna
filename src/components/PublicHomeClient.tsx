"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Clock,
  ExternalLink,
  Globe,
  HelpCircle,
  MapPin,
  MessageCircle,
  Phone,
  Play,
  Share2,
  ShieldCheck,
  Star,
} from "lucide-react";
import { t } from "@/lib/i18n";
import { formatOpenDaysLabel } from "@/lib/schedule";
import type { PublicClinicData } from "@/lib/public-data";
import type { Specialty } from "@/lib/types";
import { BookingSection } from "./BookingSection";
import { PublicHeader } from "./PublicHeader";
import { SectionDivider } from "./SectionDivider";
import { SpecialtyExplorer } from "./SpecialtyExplorer";

const SYMPTOM_CHIPS: Array<{
  label: string;
  specialty: Specialty;
  reason: string;
}> = [
  {
    label: "Blurry Vision / Glasses",
    specialty: "eye",
    reason: "Blurry Vision / Glasses Checkup",
  },
  {
    label: "Cataract Checkup",
    specialty: "eye",
    reason: "Cataract (Motiyabind) Evaluation",
  },
  {
    label: "Red / Watery Eye",
    specialty: "eye",
    reason: "Red / Watery / Painful Eye",
  },
  {
    label: "Tooth Pain / RCT",
    specialty: "dental",
    reason: "Tooth Pain / Root Canal Consultation",
  },
];

export function PublicHomeClient({ data }: { data: PublicClinicData }) {
  const { settings, doctors, services, updates } = data;
  const [selectedSpecialty, setSelectedSpecialty] = useState<Specialty>("eye");
  const [selectedReason, setSelectedReason] = useState<string>("");

  const jumpToBooking = (specialty: Specialty, reason?: string) => {
    setSelectedSpecialty(specialty);
    if (reason) setSelectedReason(reason);
    const el = document.getElementById("book");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  const whatsappUrl = `https://wa.me/${settings.whatsapp_primary}?text=${encodeURIComponent(
    "Namaste Sampoorna Clinic, I would like to enquire about an Eye or Dental consultation."
  )}`;

  const openDaysLabel = formatOpenDaysLabel(settings.open_days ?? ["sun"]);

  const fullAddress = [
    settings.address_line1,
    settings.address_line2,
    settings.address_line3,
    settings.pin_code ? `PIN: ${settings.pin_code}` : "",
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground pb-16 md:pb-0">
      <PublicHeader settings={settings} />

      {/* HERO SECTION */}
      <section className="relative bg-gradient-to-br from-surface via-surface-cream to-surface-low pt-10 pb-6 md:pt-16 md:pb-10">
        <div className="max-w-6xl mx-auto px-4 md:px-8 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex flex-wrap items-center gap-2 px-4 py-1.5 rounded-full bg-surface-lowest border border-tertiary/40 text-xs font-semibold text-tertiary-deep shadow-xs">
              <MapPin className="w-3.5 h-3.5 text-secondary" />
              <span>{t("heroBadge")}</span>
            </div>

            <div className="space-y-3">
              <p className="text-xs md:text-sm font-semibold tracking-wide text-secondary uppercase">
                {settings.tagline}
              </p>
              <h1 className="font-serif-brand text-3xl sm:text-4xl lg:text-5xl font-semibold text-primary-deep leading-[1.15] tracking-tight">
                {t("heroHeadline")}
              </h1>
              <p className="text-base md:text-lg text-on-surface-variant leading-relaxed max-w-2xl">
                {t("heroSubcopy")}
              </p>
            </div>

            {/* Symptom Quick-Select Chips */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                {t("symptomPrompt")}
              </p>
              <div className="flex flex-wrap gap-2">
                {SYMPTOM_CHIPS.map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => jumpToBooking(chip.specialty, chip.reason)}
                    className={`px-4 py-2 rounded-full text-xs md:text-sm font-semibold border transition-all ${
                      chip.specialty === "eye"
                        ? "bg-surface-lowest border-primary/25 text-primary hover:bg-primary hover:text-on-primary"
                        : "bg-surface-lowest border-secondary/25 text-secondary hover:bg-secondary hover:text-on-secondary"
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Primary Hero CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#book"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-semibold bg-primary text-on-primary hover:bg-primary-hover transition-colors shadow-sm"
              >
                {t("ctaBookVisit")}
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-semibold border border-tertiary/60 bg-surface-lowest text-primary hover:bg-surface-low transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Chat on WhatsApp ({settings.phone_primary})
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-on-surface-variant">
              <span className="inline-flex items-center gap-1.5 text-primary-deep">
                <ShieldCheck className="w-4 h-4 text-primary" />
                {t("noPrepaymentReassurance")} &#8377;{settings.consultation_fee_inr}
              </span>
              <span>
                &bull; OPD: {openDaysLabel} ({settings.opd_hours})
              </span>
            </div>
          </div>

          {/* Right Hero Visual: Clinic Board & Quick Highlights */}
          <div className="lg:col-span-5 space-y-4">
            <div className="relative rounded-[2.5rem] overflow-hidden ambient-emerald-shadow border border-tertiary/30 bg-surface-lowest">
              <div className="relative aspect-[3/2] w-full">
                <Image
                  src="/images/sampoorna-board.jpg"
                  alt="Sampoorna Eye and Dental Care Clinic signboard"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  priority
                />
              </div>
              <div className="px-5 py-4 bg-surface-lowest flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-secondary">
                    2nd Floor &bull; Pali-Arwal Main Road
                  </div>
                  <div className="text-xs text-on-surface-variant">
                    Shri Balaji Medicine Centre right downstairs
                  </div>
                </div>
                <a
                  href={`tel:${settings.phone_primary}`}
                  className="shrink-0 px-3.5 py-1.5 rounded-full bg-surface-low text-primary text-xs font-semibold hover:bg-primary hover:text-on-primary transition-colors"
                >
                  {settings.phone_primary}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <SectionDivider variant="wave-up" fill="#ffffff" bgClassName="bg-surface-low" />

      {/* SPECIALTY EXPLORER */}
      <SpecialtyExplorer
        services={services}
        onSelectSpecialtyToBook={jumpToBooking}
      />

      <SectionDivider variant="wave-up-alt" fill="#fcf9f2" bgClassName="bg-surface-lowest" />

      {/* MEET YOUR DOCTORS */}
      <section id="doctors" className="scroll-mt-24 py-14 md:py-20 bg-surface">
        <div className="max-w-6xl mx-auto px-4 md:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="inline-block text-xs font-semibold uppercase tracking-widest text-secondary bg-secondary-fixed/60 px-3.5 py-1 rounded-full">
              Experienced Specialists
            </span>
            <h2 className="font-serif-brand text-3xl md:text-4xl font-semibold text-primary-deep">
              {t("doctorsHeading")}
            </h2>
            <p className="text-sm md:text-base text-on-surface-variant">
              Personal, unhurried consultations by qualified specialists — with digital visit history and prescription records saved for every follow-up.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 md:gap-10">
            {doctors.map((doc, idx) => {
              const isEye = doc.specialty === "eye";
              return (
                <article
                  key={doc.id}
                  className="rounded-[2.5rem] bg-surface-lowest p-6 md:p-8 ambient-emerald-shadow flex flex-col sm:flex-row items-center sm:items-start gap-6"
                >
                  <div
                    className={`relative w-40 h-48 shrink-0 overflow-hidden border-2 border-tertiary/50 bg-surface-cream ${
                      idx % 2 === 0 ? "arch-frame" : "pebble-frame"
                    }`}
                  >
                    <Image
                      src={
                        doc.photo_url ||
                        (isEye
                          ? "/images/dr-kundan-kumar.jpg"
                          : "/images/dr-susmita-suman.jpg")
                      }
                      alt={doc.full_name}
                      fill
                      className="object-cover object-top"
                      sizes="160px"
                    />
                  </div>
                  <div className="space-y-3 text-center sm:text-left">
                    <span
                      className={`inline-block text-xs font-semibold px-3 py-1 rounded-full ${
                        isEye
                          ? "bg-primary-fixed/60 text-primary-deep"
                          : "bg-secondary-fixed/70 text-secondary"
                      }`}
                    >
                      {isEye ? "Eye Specialist" : "Dental Specialist"}
                    </span>
                    <div>
                      <h3 className="font-serif-brand text-2xl font-semibold text-secondary">
                        {doc.full_name}
                      </h3>
                      <p className="text-xs font-semibold text-primary mt-0.5">
                        {doc.degrees}
                      </p>
                      {doc.registration_no && (
                        <p className="text-[11px] text-on-surface-variant mt-0.5">
                          Reg. No: {doc.registration_no}
                        </p>
                      )}
                    </div>
                    <p className="text-sm text-on-surface-variant leading-relaxed">
                      {doc.plain_summary}
                    </p>
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          jumpToBooking(
                            isEye ? "eye" : "dental",
                            `Consultation with ${doc.full_name}`
                          )
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-full bg-surface-low text-primary hover:bg-primary hover:text-on-primary transition-colors"
                      >
                        <Calendar className="w-3.5 h-3.5" />
                        Book with {doc.full_name.split(" ").slice(0, 2).join(" ")}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <SectionDivider variant="wave-up" fill="#ffffff" bgClassName="bg-surface" />

      {/* CLINIC UPDATES, GALLERY & PATIENT REVIEWS */}
      <section id="updates" className="scroll-mt-24 py-14 md:py-20 bg-surface-lowest">
        <div className="max-w-6xl mx-auto px-4 md:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="inline-block text-xs font-semibold uppercase tracking-widest text-tertiary-deep bg-tertiary-fixed/50 px-3.5 py-1 rounded-full">
                Community & Facilities
              </span>
              <h2 className="font-serif-brand text-3xl md:text-4xl font-semibold text-primary-deep">
                {t("updatesHeading")}
              </h2>
            </div>
            <p className="text-sm text-on-surface-variant max-w-md">
              Announcements, eye & dental awareness camps, and snapshots from our Paliganj clinic.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {updates.map((u, idx) => (
              <div
                key={u.id}
                className="rounded-3xl bg-surface-cream p-5 space-y-4 ambient-emerald-shadow"
              >
                <div
                  className={`relative aspect-[4/3] w-full overflow-hidden bg-surface-low ${
                    idx === 1 ? "pebble-frame-alt" : "rounded-2xl"
                  }`}
                >
                  {u.image_url ? (
                    <Image
                      src={u.image_url}
                      alt={u.title}
                      fill
                      className="object-cover object-top"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-on-surface-variant">
                      Sampoorna Clinic Update
                    </div>
                  )}
                </div>
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold text-tertiary-deep">
                    {u.published_at}
                  </div>
                  <h3 className="font-serif-brand text-lg font-semibold text-on-surface">
                    {u.title}
                  </h3>
                  <p className="text-xs md:text-sm text-on-surface-variant leading-relaxed">
                    {u.body}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Patient Trust Strip */}
          <div className="rounded-3xl bg-surface-low px-6 py-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-tertiary-deep">
                <Star className="w-4 h-4 fill-tertiary text-tertiary" />
                Trusted Local Care in Paliganj
              </div>
              <p className="text-sm text-on-surface-variant">
                Every visit includes digital prescription tracking and clear follow-up dates — plus Shri Balaji Medicine Centre right on the ground floor.
              </p>
            </div>
            <a
              href={settings.google_maps_url}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-lowest text-xs font-semibold text-primary hover:bg-primary hover:text-on-primary transition-colors"
            >
              View on Google Maps
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>

      <SectionDivider variant="wave-up-alt" fill="#f6f3ec" bgClassName="bg-surface-lowest" />

      {/* BOOKING + LOCATION & FAQ */}
      <section id="book" className="scroll-mt-24 py-14 md:py-20 bg-surface-low">
        <div className="max-w-6xl mx-auto px-4 md:px-8 grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6">
            <BookingSection
              settings={settings}
              specialty={selectedSpecialty}
              onSpecialtyChange={setSelectedSpecialty}
              reason={selectedReason}
              onReasonChange={setSelectedReason}
            />
          </div>

          <div id="location" className="lg:col-span-6 scroll-mt-24 space-y-6">
            <div className="rounded-[2rem] bg-surface-lowest p-6 md:p-8 ambient-emerald-shadow space-y-5">
              <h3 className="font-serif-brand text-2xl font-semibold text-primary-deep">
                {t("locationHeading")}
              </h3>

              <div className="space-y-3 text-sm text-on-surface-variant">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-on-surface">
                      {settings.address_line1}
                    </p>
                    <p>{fullAddress}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-on-surface">
                      OPD Hours: {openDaysLabel} &bull; {settings.opd_hours}
                    </p>
                    <p className="text-xs">{settings.weekly_off}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <a
                    href={`tel:${settings.phone_primary}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-cream text-xs font-semibold text-primary hover:bg-primary hover:text-on-primary transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    {settings.phone_primary}
                  </a>
                  {settings.phone_secondary && (
                    <a
                      href={`tel:${settings.phone_secondary}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-cream text-xs font-semibold text-primary hover:bg-primary hover:text-on-primary transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      {settings.phone_secondary}
                    </a>
                  )}
                  <a
                    href={settings.google_maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-on-primary text-xs font-semibold hover:bg-primary-hover transition-colors"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    {t("getDirections")}
                  </a>
                </div>
              </div>

              {/* Quick Patient FAQ */}
              <div className="border-t border-tertiary/20 pt-4 space-y-3 text-xs md:text-sm">
                <div className="flex items-center gap-1.5 font-semibold text-secondary">
                  <HelpCircle className="w-4 h-4" />
                  Common Questions
                </div>
                <div>
                  <p className="font-semibold text-on-surface">
                    Do I need an advance booking or can I walk in?
                  </p>
                  <p className="text-on-surface-variant">
                    Walk-ins are welcome during OPD ({openDaysLabel}, {settings.opd_hours}). Submitting a request simply lets our team keep your turn ready. Consultation fee is &#8377;{settings.consultation_fee_inr}, paid directly at the clinic.
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-on-surface">
                    Are senior patients helped up to the 2nd floor?
                  </p>
                  <p className="text-on-surface-variant">
                    Yes — call{" "}
                    <a
                      href={`tel:${settings.phone_primary}`}
                      className="font-semibold underline text-primary"
                    >
                      {settings.phone_primary}
                    </a>{" "}
                    when you reach Shri Balaji Medicine Centre downstairs if an elder needs assistance.
                  </p>
                </div>
              </div>
            </div>

            {/* Social Links */}
            <div className="flex flex-wrap items-center gap-2.5">
              {settings.instagram_url && (
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-lowest text-xs font-semibold text-on-surface hover:text-primary"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  Instagram
                </a>
              )}
              {settings.facebook_url && (
                <a
                  href={settings.facebook_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-lowest text-xs font-semibold text-on-surface hover:text-primary"
                >
                  <Globe className="w-3.5 h-3.5" />
                  Facebook
                </a>
              )}
              {settings.youtube_url && (
                <a
                  href={settings.youtube_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-lowest text-xs font-semibold text-on-surface hover:text-primary"
                >
                  <Play className="w-3.5 h-3.5" />
                  YouTube
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-primary-deep text-surface-low py-8 px-4 md:px-8 text-xs">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <p className="font-serif-brand text-base font-semibold text-white">
              {settings.clinic_name} &mdash; {settings.clinic_subtitle}
            </p>
            <p className="opacity-80 mt-0.5">
              {settings.address_line1}, {settings.address_line3}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/book" className="hover:underline">
              Book Visit
            </Link>
            <Link href="/privacy" className="hover:underline">
              Privacy Policy
            </Link>
            <Link href="/portal" className="opacity-80 hover:opacity-100 hover:underline">
              Doctor Portal
            </Link>
          </div>
        </div>
      </footer>

      {/* MOBILE STICKY BOTTOM ACTION BAR */}
      <div className="fixed bottom-0 inset-x-0 z-50 md:hidden bg-surface-lowest/95 backdrop-blur-md border-t border-tertiary/30 px-4 py-2.5 grid grid-cols-2 gap-2.5">
        <a
          href={`tel:${settings.phone_primary}`}
          className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full border border-primary/30 bg-surface-cream text-primary text-xs font-semibold"
        >
          <Phone className="w-3.5 h-3.5" />
          Call Clinic
        </a>
        <a
          href="#book"
          className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full bg-primary text-on-primary text-xs font-semibold shadow-sm"
        >
          <Calendar className="w-3.5 h-3.5" />
          Book Visit
        </a>
      </div>
    </div>
  );
}
