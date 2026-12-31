import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { getPublicClinicData } from "@/lib/public-data";

export const metadata = {
  title: "Privacy Policy",
  description:
    "Plain-language privacy policy for Sampoorna Eye and Dental Care Clinic.",
};

export default async function PrivacyPage() {
  const { settings } = await getPublicClinicData();

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <PublicHeader settings={settings} />
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-10 space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Home
        </Link>

        <article className="rounded-[2rem] bg-surface-lowest p-6 md:p-10 ambient-emerald-shadow space-y-5 text-sm text-on-surface-variant leading-relaxed">
          <h1 className="font-serif-brand text-3xl font-semibold text-primary-deep">
            Privacy Policy
          </h1>
          <p>
            <strong>Sampoorna Eye &amp; Dental Care Clinic</strong> (&ldquo;we&rdquo;, &ldquo;our&rdquo;) respects your privacy and handles patient details responsibly in line with Indian data protection principles.
          </p>

          <section className="space-y-2">
            <h2 className="font-serif-brand text-xl font-semibold text-on-surface">
              1. Information We Collect
            </h2>
            <p>
              When you submit an appointment request or visit the clinic, we collect your name, phone number, preferred specialty/session, and clinical consultation notes or prescriptions prepared by your doctor.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif-brand text-xl font-semibold text-on-surface">
              2. How Your Information Is Used &amp; Protected
            </h2>
            <p>
              Your contact details are used solely to coordinate appointments and follow-up reminders. Clinical visit histories, prescriptions, and uploaded reports are stored in encrypted databases accessible only to authenticated Sampoorna doctors. We never sell or share your information for marketing.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif-brand text-xl font-semibold text-on-surface">
              3. Correction or Removal Requests
            </h2>
            <p>
              You may ask to review, update, or remove your contact or appointment request details anytime by calling{" "}
              <a
                href={`tel:${settings.phone_primary}`}
                className="font-semibold underline text-primary"
              >
                {settings.phone_primary}
              </a>{" "}
              or visiting the clinic at {settings.address_line1}, {settings.address_line3}.
            </p>
          </section>
        </article>
      </main>
    </div>
  );
}
