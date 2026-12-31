import Image from "next/image";
import Link from "next/link";
import { MessageCircle, Phone } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { t } from "@/lib/i18n";

interface PublicHeaderProps {
  settings: SiteSettings;
}

export function PublicHeader({ settings }: PublicHeaderProps) {
  const whatsappUrl = `https://wa.me/${settings.whatsapp_primary}?text=${encodeURIComponent(
    "Namaste, I would like to book an appointment at Sampoorna Eye & Dental Care Clinic."
  )}`;

  const noticeColors =
    settings.notice_variant === "holiday"
      ? "bg-secondary text-on-secondary"
      : settings.notice_variant === "camp"
        ? "bg-primary text-on-primary"
        : "bg-tertiary-deep text-tertiary-fixed";

  return (
    <>
      {settings.notice_enabled && settings.notice_text.trim().length > 0 && (
        <div className={`${noticeColors} text-xs md:text-sm px-4 py-2 text-center font-medium`}>
          {settings.notice_text}
        </div>
      )}

      <header className="sticky top-0 z-40 bg-surface/95 backdrop-blur-md border-b border-tertiary/20">
        <div className="max-w-6xl mx-auto px-4 md:px-8 h-18 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 shrink-0">
            <div className="relative w-11 h-11 rounded-full overflow-hidden border-2 border-tertiary/60 bg-surface-cream shrink-0">
              <Image
                src="/images/sampoorna-emblem.png"
                alt="Sampoorna Eye and Dental Emblem"
                fill
                className="object-cover"
                sizes="44px"
                priority
              />
            </div>
            <div>
              <div className="font-serif-brand text-xl md:text-2xl font-bold text-primary leading-none">
                {settings.clinic_name}
              </div>
              <div className="text-[11px] uppercase tracking-wider font-semibold text-on-surface-variant whitespace-nowrap mt-0.5">
                {settings.clinic_subtitle}
              </div>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-on-surface-variant">
            <Link href="/#specialties" className="hover:text-primary transition-colors">
              {t("navSpecialties")}
            </Link>
            <Link href="/#doctors" className="hover:text-primary transition-colors">
              {t("navDoctors")}
            </Link>
            <Link href="/#updates" className="hover:text-primary transition-colors">
              {t("navUpdates")}
            </Link>
            <Link href="/#location" className="hover:text-primary transition-colors">
              {t("navLocation")}
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <span className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary-fixed/50 text-primary-deep">
              <span className="w-2 h-2 rounded-full bg-primary inline-block" />
              {t("openTodayLabel")} &bull; {settings.opd_hours}
            </span>
            <a
              href={`tel:${settings.phone_primary}`}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border border-tertiary/40 bg-surface-lowest text-primary hover:bg-surface-low transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
              {t("ctaCall")}
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-surface-low text-primary hover:bg-surface-container transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              {t("ctaWhatsapp")}
            </a>
            <Link
              href="/#book"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs md:text-sm font-semibold bg-primary text-on-primary hover:bg-primary-hover transition-colors shadow-sm whitespace-nowrap shrink-0"
            >
              {t("ctaBookVisit")}
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}
