"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarCheck,
  ExternalLink,
  LogOut,
  Settings,
  Users,
} from "lucide-react";
import { signOutPortal } from "@/app/actions/portal";
import type { DoctorProfile } from "@/lib/types";

export function PortalNav({ profile }: { profile: DoctorProfile }) {
  const pathname = usePathname();

  const navLinks = [
    { href: "/portal/queue", label: "Today's Queue", icon: CalendarCheck },
    { href: "/portal/patients", label: "Patients", icon: Users },
    { href: "/portal/settings", label: "Site & Print", icon: Settings },
  ];

  return (
    <header className="no-print bg-primary text-on-primary border-b border-tertiary/30">
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href="/portal/queue" className="font-serif-brand text-xl font-bold">
            Sampoorna Portal
          </Link>
          <span className="text-[11px] font-semibold bg-white/15 px-3 py-1 rounded-full">
            {profile.full_name}
            {profile.specialty ? ` (${profile.specialty === "eye" ? "Eye" : "Dental"})` : ""}
          </span>
        </div>

        <nav className="flex flex-wrap items-center gap-1.5">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  active
                    ? "bg-white text-primary-deep"
                    : "text-white/85 hover:bg-white/15"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </Link>
            );
          })}

          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold text-tertiary-fixed hover:bg-white/10"
          >
            Public Site
            <ExternalLink className="w-3 h-3" />
          </Link>

          <form action={signOutPortal}>
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-secondary text-on-secondary hover:opacity-90"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </form>
        </nav>
      </div>
    </header>
  );
}
