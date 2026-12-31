import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BookingSection } from "@/components/BookingSection";
import { PublicHeader } from "@/components/PublicHeader";
import { getPublicClinicData } from "@/lib/public-data";

export const metadata = {
  title: "Book Appointment",
  description:
    "Request an Eye or Dental OPD session at Sampoorna Eye and Dental Care Clinic, Paliganj, Patna.",
};

export default async function BookPage() {
  const { settings } = await getPublicClinicData();

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <PublicHeader settings={settings} />
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-10 space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Home
        </Link>
        <BookingSection settings={settings} />
      </main>
    </div>
  );
}
