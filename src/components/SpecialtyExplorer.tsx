"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2, Eye, Sparkles } from "lucide-react";
import type { ServiceItem, Specialty } from "@/lib/types";

interface SpecialtyExplorerProps {
  services: ServiceItem[];
  onSelectSpecialtyToBook?: (specialty: Specialty, reason?: string) => void;
}

export function SpecialtyExplorer({
  services,
  onSelectSpecialtyToBook,
}: SpecialtyExplorerProps) {
  const [active, setActive] = useState<Specialty>("eye");

  const eyeServices = services.filter((s) => s.specialty === "eye");
  const dentalServices = services.filter((s) => s.specialty === "dental");
  const shown = active === "eye" ? eyeServices : dentalServices;

  const isEye = active === "eye";

  return (
    <section id="specialties" className="scroll-mt-24 bg-surface-lowest py-14 md:py-20">
      <div className="max-w-6xl mx-auto px-4 md:px-8 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-block text-xs font-semibold uppercase tracking-widest text-tertiary-deep bg-tertiary-fixed/50 px-3.5 py-1 rounded-full">
            Two Specialties, One Caring Sanctuary
          </span>
          <h2 className="font-serif-brand text-3xl md:text-4xl font-semibold text-primary-deep">
            {isEye
              ? "Clear, Comfortable Sight for Every Generation"
              : "Healthy, Confident Smiles Without the Anxiety"}
          </h2>
          <p className="text-sm md:text-base text-on-surface-variant">
            Switch between Eye Care and Dental Care to explore what is available right here in Paliganj.
          </p>
        </div>

        {/* Pill Tab Switcher */}
        <div className="flex justify-center">
          <div className="inline-flex p-1.5 rounded-full bg-surface-container border border-tertiary/35 gap-1.5 shadow-xs">
            <button
              type="button"
              onClick={() => setActive("eye")}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all ${
                isEye
                  ? "bg-primary text-on-primary shadow-sm"
                  : "text-primary-deep hover:bg-surface-lowest"
              }`}
            >
              <Eye className="w-4 h-4" />
              Eye Care
            </button>
            <button
              type="button"
              onClick={() => setActive("dental")}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all ${
                !isEye
                  ? "bg-secondary text-on-secondary shadow-sm"
                  : "text-secondary hover:bg-surface-lowest"
              }`}
            >
              <Sparkles className="w-4 h-4" />
              Dental Care
            </button>
          </div>
        </div>

        {/* Open Editorial Blocks (Non-Boxy Stitch Style) */}
        <div className="grid md:grid-cols-3 gap-6 md:gap-8">
          {shown.map((item) => (
            <div
              key={item.id}
              className="rounded-3xl bg-gradient-to-b from-surface-cream to-surface-lowest p-7 ambient-emerald-shadow flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    isEye
                      ? "bg-primary-fixed/60 text-primary-deep"
                      : "bg-secondary-fixed/80 text-secondary"
                  }`}
                >
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <h3 className="font-serif-brand text-xl font-semibold text-on-surface">
                  {item.title}
                </h3>
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  {item.description}
                </p>
              </div>
              <div className="pt-2 flex items-center justify-between">
                {item.fee_display ? (
                  <span className="text-xs font-semibold text-tertiary-deep">
                    {item.fee_display}
                  </span>
                ) : (
                  <span className="text-xs font-medium text-on-surface-variant">
                    Specialist OPD
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onSelectSpecialtyToBook?.(active, item.title)}
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-full transition-colors ${
                    isEye
                      ? "bg-primary/10 text-primary hover:bg-primary hover:text-on-primary"
                      : "bg-secondary/10 text-secondary hover:bg-secondary hover:text-on-secondary"
                  }`}
                >
                  Request Visit
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
