"use client";

import { useState } from "react";
import { Plus, Printer, Save, Trash2, Upload } from "lucide-react";
import {
  createClinicUpdate,
  createServiceItem,
  deleteClinicUpdate,
  deleteServiceItem,
  savePrintMargins,
  saveSiteSettings,
} from "@/app/actions/portal";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { WEEKDAYS, type WeekdayKey } from "@/lib/schedule";
import type {
  ClinicUpdate,
  DoctorProfile,
  PrintMargins,
  ServiceItem,
  SiteSettings,
  Specialty,
} from "@/lib/types";

export function PortalSettingsClient({
  initialSettings,
  initialServices,
  initialUpdates,
  profile,
}: {
  initialSettings: SiteSettings;
  initialServices: ServiceItem[];
  initialUpdates: ClinicUpdate[];
  profile: DoctorProfile;
}) {
  const [tab, setTab] = useState<"site" | "services" | "updates" | "print">(
    "site"
  );
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Site settings state
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [savingSite, setSavingSite] = useState(false);

  // Services state
  const [services, setServices] = useState<ServiceItem[]>(initialServices);
  const [newSvcSpec, setNewSvcSpec] = useState<Specialty>("eye");
  const [newSvcTitle, setNewSvcTitle] = useState("");
  const [newSvcDesc, setNewSvcDesc] = useState("");
  const [newSvcFee, setNewSvcFee] = useState("");

  // Updates / gallery state
  const [updates, setUpdates] = useState<ClinicUpdate[]>(initialUpdates);
  const [updTitle, setUpdTitle] = useState("");
  const [updBody, setUpdBody] = useState("");
  const [updImageUrl, setUpdImageUrl] = useState("");
  const [uploadingImg, setUploadingImg] = useState(false);

  // Print calibration & doctor bio state
  const [margins, setMargins] = useState<PrintMargins>(profile.print_margins);
  const [degrees, setDegrees] = useState(profile.degrees);
  const [plainSummary, setPlainSummary] = useState(profile.plain_summary);
  const [regNo, setRegNo] = useState(profile.registration_no);
  const [showCalibrationBox, setShowCalibrationBox] = useState(false);

  const handleSaveSite = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSite(true);
    setStatusMsg(null);
    const res = await saveSiteSettings({
      clinic_subtitle: settings.clinic_subtitle,
      tagline: settings.tagline,
      consultation_fee_inr: Number(settings.consultation_fee_inr) || 200,
      opd_hours: settings.opd_hours,
      open_days: settings.open_days ?? ["sun"],
      weekly_off: settings.weekly_off,
      address_line1: settings.address_line1,
      address_line2: settings.address_line2,
      address_line3: settings.address_line3,
      pin_code: settings.pin_code,
      phone_primary: settings.phone_primary,
      phone_secondary: settings.phone_secondary,
      whatsapp_primary: settings.whatsapp_primary,
      google_maps_url: settings.google_maps_url,
      instagram_url: settings.instagram_url,
      facebook_url: settings.facebook_url,
      youtube_url: settings.youtube_url,
      notice_enabled: settings.notice_enabled,
      notice_text: settings.notice_text,
      notice_variant: settings.notice_variant,
    });
    setSavingSite(false);
    setStatusMsg(res.message);
  };

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSvcTitle.trim()) return;
    const res = await createServiceItem({
      specialty: newSvcSpec,
      title: newSvcTitle,
      description: newSvcDesc,
      fee_display: newSvcFee,
    });
    setStatusMsg(res.message);
    if (res.ok) {
      setServices((prev) => [
        ...prev,
        {
          id: `temp-${Date.now()}`,
          specialty: newSvcSpec,
          title: newSvcTitle,
          description: newSvcDesc,
          fee_display: newSvcFee,
          sort_order: prev.length + 1,
          is_active: true,
        },
      ]);
      setNewSvcTitle("");
      setNewSvcDesc("");
      setNewSvcFee("");
    }
  };

  const handleDeleteService = async (id: string) => {
    await deleteServiceItem(id);
    setServices((prev) => prev.filter((s) => s.id !== id));
    setStatusMsg("Service removed from public website.");
  };

  const handlePhotoUpload = async (file: File) => {
    const supabase = createBrowserSupabaseClient();
    if (!supabase) return;
    setUploadingImg(true);
    const path = `gallery/${Date.now()}-${file.name.replace(/\s+/g, "-")}`;
    const { error } = await supabase.storage
      .from("public-media")
      .upload(path, file);
    if (!error) {
      const { data } = supabase.storage.from("public-media").getPublicUrl(path);
      setUpdImageUrl(data.publicUrl);
    } else {
      setStatusMsg(`Upload failed: ${error.message}`);
    }
    setUploadingImg(false);
  };

  const handleAddUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!updTitle.trim()) return;
    const res = await createClinicUpdate({
      title: updTitle,
      body: updBody,
      image_url: updImageUrl,
    });
    setStatusMsg(res.message);
    if (res.ok) {
      setUpdates((prev) => [
        {
          id: `temp-${Date.now()}`,
          title: updTitle,
          body: updBody,
          image_url: updImageUrl,
          published_at: new Date().toISOString().slice(0, 10),
          is_published: true,
        },
        ...prev,
      ]);
      setUpdTitle("");
      setUpdBody("");
      setUpdImageUrl("");
    }
  };

  const handleDeleteUpdate = async (id: string) => {
    await deleteClinicUpdate(id);
    setUpdates((prev) => prev.filter((u) => u.id !== id));
    setStatusMsg("Gallery update removed.");
  };

  const handleSaveMargins = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await savePrintMargins(margins, {
      degrees,
      plain_summary: plainSummary,
      registration_no: regNo,
    });
    setStatusMsg(res.message);
  };

  const triggerCalibrationPrint = () => {
    setShowCalibrationBox(true);
    setTimeout(() => {
      window.print();
    }, 150);
  };

  return (
    <div className="space-y-6">
      <div className="no-print space-y-4">
        <div>
          <h1 className="font-serif-brand text-2xl md:text-3xl font-semibold text-primary-deep">
            Website &amp; Prescription Settings
          </h1>
          <p className="text-xs md:text-sm text-on-surface-variant">
            Any website change saves directly and updates sampoornacare.in immediately — no code needed.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["site", "Clinic Info & Notice"],
              ["services", "Services"],
              ["updates", "Updates & Gallery"],
              ["print", "Rx Card Calibration"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
                tab === id
                  ? "bg-primary text-on-primary"
                  : "bg-surface-lowest text-on-surface-variant hover:text-primary"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {statusMsg && (
          <div className="rounded-2xl bg-primary-fixed/50 text-primary-deep px-4 py-3 text-xs font-semibold">
            {statusMsg}
          </div>
        )}
      </div>

      {/* TAB 1: SITE INFO & NOTICE */}
      {tab === "site" && (
        <form
          onSubmit={handleSaveSite}
          className="no-print rounded-3xl bg-surface-lowest p-6 ambient-emerald-shadow space-y-5 text-xs md:text-sm"
        >
          {/* Notice Banner */}
          <div className="rounded-2xl bg-surface-cream p-4 space-y-3">
            <label className="flex items-center gap-2.5 font-semibold text-secondary cursor-pointer">
              <input
                type="checkbox"
                checked={settings.notice_enabled}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, notice_enabled: e.target.checked }))
                }
                className="w-4 h-4 accent-secondary"
              />
              <span>Show Top Clinic Notice Banner (Holidays / Eye &amp; Dental Camps)</span>
            </label>
            <div className="grid sm:grid-cols-4 gap-3">
              <input
                type="text"
                value={settings.notice_text}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, notice_text: e.target.value }))
                }
                placeholder="e.g. Clinic closed on Holi (March 14)"
                className="sm:col-span-3 rounded-xl bg-surface-lowest px-3.5 py-2 border border-tertiary/25"
              />
              <select
                value={settings.notice_variant}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    notice_variant: e.target.value as "info" | "camp" | "holiday",
                  }))
                }
                className="rounded-xl bg-surface-lowest px-3 py-2 border border-tertiary/25"
              >
                <option value="camp">Camp (Green)</option>
                <option value="holiday">Holiday (Maroon)</option>
                <option value="info">General (Gold)</option>
              </select>
            </div>
          </div>

          {/* Open Days Picker (controls "Open Today" vs "Closed Today" pill automatically) */}
          <div className="rounded-2xl bg-surface-cream p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold text-primary-deep">
                Clinic Open Days (controls &ldquo;Open Today&rdquo; vs &ldquo;Closed Today&rdquo; automatically)
              </label>
              <span className="text-[11px] text-on-surface-variant">
                Tap days to toggle on/off
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {WEEKDAYS.map((day) => {
                const active = (settings.open_days ?? ["sun"]).includes(day.key);
                return (
                  <button
                    key={day.key}
                    type="button"
                    onClick={() =>
                      setSettings((s) => {
                        const current = s.open_days ?? ["sun"];
                        const next: WeekdayKey[] = active
                          ? current.filter((d) => d !== day.key)
                          : [...current, day.key];
                        return { ...s, open_days: next };
                      })
                    }
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                      active
                        ? "bg-primary text-on-primary border-primary"
                        : "bg-surface-lowest text-on-surface-variant border-tertiary/30 hover:border-primary"
                    }`}
                  >
                    {day.short}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">OPD Hours</label>
              <input
                type="text"
                value={settings.opd_hours}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, opd_hours: e.target.value }))
                }
                className="w-full rounded-xl bg-surface-cream px-3.5 py-2 border border-tertiary/25"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Consultation Fee (INR)
              </label>
              <input
                type="number"
                value={settings.consultation_fee_inr}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    consultation_fee_inr: Number(e.target.value),
                  }))
                }
                className="w-full rounded-xl bg-surface-cream px-3.5 py-2 border border-tertiary/25"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Weekly Off / Note</label>
              <input
                type="text"
                value={settings.weekly_off}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, weekly_off: e.target.value }))
                }
                className="w-full rounded-xl bg-surface-cream px-3.5 py-2 border border-tertiary/25"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Clinic Subtitle</label>
              <input
                type="text"
                value={settings.clinic_subtitle}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, clinic_subtitle: e.target.value }))
                }
                className="w-full rounded-xl bg-surface-cream px-3.5 py-2 border border-tertiary/25"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Primary Phone</label>
              <input
                type="text"
                value={settings.phone_primary}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, phone_primary: e.target.value }))
                }
                className="w-full rounded-xl bg-surface-cream px-3.5 py-2 border border-tertiary/25"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Secondary Phone</label>
              <input
                type="text"
                value={settings.phone_secondary}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, phone_secondary: e.target.value }))
                }
                className="w-full rounded-xl bg-surface-cream px-3.5 py-2 border border-tertiary/25"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                WhatsApp Number (with 91)
              </label>
              <input
                type="text"
                value={settings.whatsapp_primary}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, whatsapp_primary: e.target.value }))
                }
                className="w-full rounded-xl bg-surface-cream px-3.5 py-2 border border-tertiary/25"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">PIN Code</label>
              <input
                type="text"
                value={settings.pin_code}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, pin_code: e.target.value }))
                }
                placeholder="e.g. 801110"
                className="w-full rounded-xl bg-surface-cream px-3.5 py-2 border border-tertiary/25"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Google Maps URL</label>
              <input
                type="url"
                value={settings.google_maps_url}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, google_maps_url: e.target.value }))
                }
                className="w-full rounded-xl bg-surface-cream px-3.5 py-2 border border-tertiary/25"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Instagram URL</label>
              <input
                type="url"
                value={settings.instagram_url}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, instagram_url: e.target.value }))
                }
                placeholder="https://instagram.com/..."
                className="w-full rounded-xl bg-surface-cream px-3.5 py-2 border border-tertiary/25"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Facebook URL</label>
              <input
                type="url"
                value={settings.facebook_url}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, facebook_url: e.target.value }))
                }
                placeholder="https://facebook.com/..."
                className="w-full rounded-xl bg-surface-cream px-3.5 py-2 border border-tertiary/25"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">YouTube URL</label>
              <input
                type="url"
                value={settings.youtube_url}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, youtube_url: e.target.value }))
                }
                placeholder="https://youtube.com/..."
                className="w-full rounded-xl bg-surface-cream px-3.5 py-2 border border-tertiary/25"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingSite}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-on-primary text-xs font-semibold hover:bg-primary-hover"
          >
            <Save className="w-4 h-4" />
            {savingSite ? "Publishing..." : "Save & Publish to Website"}
          </button>
        </form>
      )}

      {/* TAB 2: SERVICES */}
      {tab === "services" && (
        <div className="no-print space-y-5">
          <form
            onSubmit={handleAddService}
            className="rounded-3xl bg-surface-lowest p-5 ambient-emerald-shadow space-y-3 text-xs"
          >
            <h2 className="font-serif-brand text-lg font-semibold text-primary-deep">
              Add Service
            </h2>
            <div className="grid sm:grid-cols-4 gap-3">
              <select
                value={newSvcSpec}
                onChange={(e) => setNewSvcSpec(e.target.value as Specialty)}
                className="rounded-xl bg-surface-cream px-3 py-2 border border-tertiary/25 font-semibold"
              >
                <option value="eye">Eye Care</option>
                <option value="dental">Dental Care</option>
              </select>
              <input
                type="text"
                required
                value={newSvcTitle}
                onChange={(e) => setNewSvcTitle(e.target.value)}
                placeholder="Service Title *"
                className="sm:col-span-2 rounded-xl bg-surface-cream px-3 py-2 border border-tertiary/25"
              />
              <input
                type="text"
                value={newSvcFee}
                onChange={(e) => setNewSvcFee(e.target.value)}
                placeholder="Fee text (optional)"
                className="rounded-xl bg-surface-cream px-3 py-2 border border-tertiary/25"
              />
            </div>
            <input
              type="text"
              value={newSvcDesc}
              onChange={(e) => setNewSvcDesc(e.target.value)}
              placeholder="Short patient-friendly description"
              className="w-full rounded-xl bg-surface-cream px-3 py-2 border border-tertiary/25"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-on-primary font-semibold"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Service
            </button>
          </form>

          <div className="rounded-3xl bg-surface-lowest ambient-emerald-shadow divide-y divide-surface-container text-xs">
            {services.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between gap-4 px-5 py-3.5"
              >
                <div>
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full font-semibold mr-2 ${
                      s.specialty === "eye"
                        ? "bg-primary-fixed/60 text-primary-deep"
                        : "bg-secondary-fixed/70 text-secondary"
                    }`}
                  >
                    {s.specialty}
                  </span>
                  <strong>{s.title}</strong>
                  {s.description && (
                    <p className="text-on-surface-variant mt-0.5">{s.description}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteService(s.id)}
                  className="text-on-surface-variant hover:text-secondary p-1"
                  aria-label="Delete service"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: UPDATES & GALLERY */}
      {tab === "updates" && (
        <div className="no-print space-y-5">
          <form
            onSubmit={handleAddUpdate}
            className="rounded-3xl bg-surface-lowest p-5 ambient-emerald-shadow space-y-3 text-xs"
          >
            <h2 className="font-serif-brand text-lg font-semibold text-primary-deep">
              Post Clinic Update / Photo
            </h2>
            <input
              type="text"
              required
              value={updTitle}
              onChange={(e) => setUpdTitle(e.target.value)}
              placeholder="Headline (e.g. Free Eye Camp This Sunday)"
              className="w-full rounded-xl bg-surface-cream px-3.5 py-2 border border-tertiary/25"
            />
            <textarea
              rows={2}
              value={updBody}
              onChange={(e) => setUpdBody(e.target.value)}
              placeholder="Short caption or details"
              className="w-full rounded-xl bg-surface-cream px-3.5 py-2 border border-tertiary/25"
            />
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-low text-primary font-semibold cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                {uploadingImg ? "Uploading..." : "Upload Photo"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handlePhotoUpload(f);
                  }}
                  className="hidden"
                />
              </label>
              <input
                type="text"
                value={updImageUrl}
                onChange={(e) => setUpdImageUrl(e.target.value)}
                placeholder="Or image URL (auto-filled after upload)"
                className="flex-1 min-w-52 rounded-xl bg-surface-cream px-3.5 py-2 border border-tertiary/25"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-primary text-on-primary font-semibold"
            >
              <Plus className="w-3.5 h-3.5" />
              Publish Update
            </button>
          </form>

          <div className="rounded-3xl bg-surface-lowest ambient-emerald-shadow divide-y divide-surface-container text-xs">
            {updates.map((u) => (
              <div
                key={u.id}
                className="flex items-center justify-between gap-4 px-5 py-3.5"
              >
                <div>
                  <strong>{u.title}</strong>
                  <p className="text-on-surface-variant">{u.body}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteUpdate(u.id)}
                  className="text-on-surface-variant hover:text-secondary p-1"
                  aria-label="Delete update"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: PRESCRIPTION CARD CALIBRATION */}
      {tab === "print" && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveMargins}
            className="no-print rounded-3xl bg-surface-lowest p-6 ambient-emerald-shadow space-y-5 text-xs md:text-sm"
          >
            <h2 className="font-serif-brand text-xl font-semibold text-primary-deep">
              Pre-Printed Card Margin Calibration ({profile.full_name})
            </h2>
            <p className="text-xs text-on-surface-variant">
              Adjust these millimeter offsets so the printed text lands cleanly inside your physical Sampoorna prescription card without overlapping pre-printed logos.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Paper Size</label>
                <select
                  value={margins.pageSize}
                  onChange={(e) =>
                    setMargins((m) => ({
                      ...m,
                      pageSize: e.target.value as "A4" | "A5",
                    }))
                  }
                  className="w-full rounded-xl bg-surface-cream px-3 py-2 border border-tertiary/25"
                >
                  <option value="A4">A4</option>
                  <option value="A5">A5</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Top (mm)</label>
                <input
                  type="number"
                  value={margins.topMm}
                  onChange={(e) =>
                    setMargins((m) => ({ ...m, topMm: Number(e.target.value) }))
                  }
                  className="w-full rounded-xl bg-surface-cream px-3 py-2 border border-tertiary/25"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Right (mm)</label>
                <input
                  type="number"
                  value={margins.rightMm}
                  onChange={(e) =>
                    setMargins((m) => ({ ...m, rightMm: Number(e.target.value) }))
                  }
                  className="w-full rounded-xl bg-surface-cream px-3 py-2 border border-tertiary/25"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Bottom (mm)</label>
                <input
                  type="number"
                  value={margins.bottomMm}
                  onChange={(e) =>
                    setMargins((m) => ({ ...m, bottomMm: Number(e.target.value) }))
                  }
                  className="w-full rounded-xl bg-surface-cream px-3 py-2 border border-tertiary/25"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Left (mm)</label>
                <input
                  type="number"
                  value={margins.leftMm}
                  onChange={(e) =>
                    setMargins((m) => ({ ...m, leftMm: Number(e.target.value) }))
                  }
                  className="w-full rounded-xl bg-surface-cream px-3 py-2 border border-tertiary/25"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={margins.includeLetterhead}
                onChange={(e) =>
                  setMargins((m) => ({
                    ...m,
                    includeLetterhead: e.target.checked,
                  }))
                }
                className="w-4 h-4 accent-primary"
              />
              <span>Default to Blank Paper (Include Letterhead) instead of Pre-Printed Card</span>
            </label>

            <div className="border-t border-tertiary/20 pt-4 grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Doctor Degrees</label>
                <input
                  type="text"
                  value={degrees}
                  onChange={(e) => setDegrees(e.target.value)}
                  className="w-full rounded-xl bg-surface-cream px-3.5 py-2 border border-tertiary/25"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Medical / Dental Reg. No.
                </label>
                <input
                  type="text"
                  value={regNo}
                  onChange={(e) => setRegNo(e.target.value)}
                  placeholder="Optional registration number"
                  className="w-full rounded-xl bg-surface-cream px-3.5 py-2 border border-tertiary/25"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">
                  Public Website Bio Line
                </label>
                <input
                  type="text"
                  value={plainSummary}
                  onChange={(e) => setPlainSummary(e.target.value)}
                  className="w-full rounded-xl bg-surface-cream px-3.5 py-2 border border-tertiary/25"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-on-primary text-xs font-semibold"
              >
                <Save className="w-4 h-4" />
                Save Calibration &amp; Profile
              </button>
              <button
                type="button"
                onClick={triggerCalibrationPrint}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-tertiary/60 bg-surface-cream text-primary text-xs font-semibold"
              >
                <Printer className="w-4 h-4" />
                Print Calibration Test Box
              </button>
            </div>
          </form>

          {/* Dashed Calibration Print Sheet (visible in print when triggered) */}
          {showCalibrationBox && (
            <div
              className="mx-auto bg-white border border-gray-300"
              style={{
                width: margins.pageSize === "A5" ? "148mm" : "210mm",
                height: margins.pageSize === "A5" ? "210mm" : "297mm",
                paddingTop: `${margins.topMm}mm`,
                paddingRight: `${margins.rightMm}mm`,
                paddingBottom: `${margins.bottomMm}mm`,
                paddingLeft: `${margins.leftMm}mm`,
              }}
            >
              <div className="w-full h-full border-2 border-dashed border-black p-4 flex flex-col justify-between text-xs">
                <div>
                  <strong>Sampoorna Calibration Test Box ({margins.pageSize})</strong>
                  <p className="mt-1">
                    Top: {margins.topMm}mm | Right: {margins.rightMm}mm | Bottom:{" "}
                    {margins.bottomMm}mm | Left: {margins.leftMm}mm
                  </p>
                  <p className="mt-2">
                    Hold this test sheet against your physical pre-printed card to confirm the dashed box stays cleanly inside the blank body area.
                  </p>
                </div>
                <div>Bottom Edge Boundary</div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
