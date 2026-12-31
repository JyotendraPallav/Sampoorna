import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Source_Serif_4 } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://sampoornacare.in";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Sampoorna Eye & Dental Care Clinic | Paliganj, Patna",
    template: "%s | Sampoorna Eye & Dental Care",
  },
  description:
    "Specialist Eye (Dr. Kundan Kumar, MBBS, DOMS RIO Kolkata) & Dental (Dr. Susmita Suman, BDS, MDS) care in Paliganj, Patna. OPD 11 AM - 5 PM, Consultation Fee Rs. 200.",
  keywords: [
    "Sampoorna Eye and Dental Care Clinic",
    "Eye specialist Paliganj Patna",
    "Dentist Paliganj Patna",
    "Dr Kundan Kumar ophthalmologist",
    "Dr Susmita Suman dentist",
    "Cataract checkup Paliganj",
    "Root canal Paliganj",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "Sampoorna Eye & Dental Care Clinic",
    title: "Sampoorna Eye & Dental Care Clinic | Paliganj, Patna",
    description:
      "Clear Vision, Healthy Smiles — Specialist Eye & Dental care on Pali-Arwal Main Road, Paliganj. OPD 11 AM - 5 PM. Walk-ins welcome.",
    images: [
      {
        url: "/images/sampoorna-board.jpg",
        width: 1024,
        height: 683,
        alt: "Sampoorna Eye and Dental Care Clinic — Dr. Kundan Kumar & Dr. Susmita Suman",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sampoorna Eye & Dental Care Clinic | Paliganj, Patna",
    description:
      "Specialist Eye & Dental Care in Paliganj, Patna. OPD 11 AM - 5 PM. Consultation Rs. 200.",
    images: ["/images/sampoorna-board.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#0E4F33",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${sourceSerif.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
