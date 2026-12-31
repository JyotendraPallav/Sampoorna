import { PublicHomeClient } from "@/components/PublicHomeClient";
import { getPublicClinicData } from "@/lib/public-data";

export default async function HomePage() {
  const data = await getPublicClinicData();
  const { settings, doctors } = data;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "MedicalClinic",
    name: `${settings.clinic_name} ${settings.clinic_subtitle}`,
    description: settings.tagline,
    url: "https://sampoornacare.in",
    telephone: `+91-${settings.phone_primary}`,
    medicalSpecialty: ["Ophthalmology", "Dentistry"],
    priceRange: `INR ${settings.consultation_fee_inr}`,
    openingHours: "Mo-Su 11:00-17:00",
    address: {
      "@type": "PostalAddress",
      streetAddress: `${settings.address_line1}, ${settings.address_line2}, ${settings.address_line3}`,
      addressLocality: "Paliganj",
      addressRegion: "Bihar",
      postalCode: settings.pin_code || undefined,
      addressCountry: "IN",
    },
    physician: doctors.map((d) => ({
      "@type": "Physician",
      name: d.full_name,
      medicalSpecialty: d.specialty === "eye" ? "Ophthalmology" : "Dentistry",
      description: d.degrees,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PublicHomeClient data={data} />
    </>
  );
}
