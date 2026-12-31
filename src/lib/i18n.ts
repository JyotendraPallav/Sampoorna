export type Locale = "en" | "hi";

/**
 * Dormant feature flag for v1: keep Hindi translation keys scaffolded while
 * hiding the public language toggle until content review is complete.
 */
export const ENABLE_HINDI_TOGGLE = false;

export const DEFAULT_LOCALE: Locale = "en";

export const dictionaries = {
  en: {
    brandName: "Sampoorna",
    brandSubtitle: "Eye & Dental Care Clinic",
    tagline: "Clear Vision • Healthy Smiles • For a Brighter Tomorrow",
    openTodayLabel: "Open Today",
    navSpecialties: "Specialties",
    navDoctors: "Doctors",
    navUpdates: "Updates",
    navLocation: "Location",
    ctaBookVisit: "Book a Visit",
    ctaCall: "Call",
    ctaWhatsapp: "WhatsApp",
    heroBadge: "Paliganj, Patna • Above Shree Bala Ji Seva Sadan",
    heroHeadline:
      "Specialist Eye & Dental Care in Paliganj — Without Travelling to Patna",
    heroSubcopy:
      "From blurry vision, glasses checkups, and cataract evaluation to painless root canals — trusted specialist treatment right on Pali-Arwal Main Road.",
    symptomPrompt: "What brings you in today? (Tap to pre-fill booking)",
    noPrepaymentReassurance:
      "No online payment required • Walk-ins welcome • Consultation Fee:",
    doctorsHeading: "Meet Your Doctors",
    bookingHeading: "Request Your Clinic Session",
    bookingSubcopy:
      "No account needed. Our clinic team confirms by phone or WhatsApp — pay directly at the clinic.",
    consentLabel:
      "I agree to Sampoorna storing my contact details to coordinate this clinic appointment.",
    privacyLinkLabel: "Privacy Policy",
    submitRequest: "Confirm Appointment Request",
    sendViaWhatsapp: "Send via WhatsApp",
    updatesHeading: "Clinic Updates & Gallery",
    locationHeading: "Location, Hours & Common Questions",
    getDirections: "Get Directions",
  },
  hi: {
    brandName: "संपूर्णा",
    brandSubtitle: "आई एंड डेंटल केयर क्लिनिक",
    tagline: "स्पष्ट दृष्टि • स्वस्थ मुस्कान • बेहतर कल के लिए",
    openTodayLabel: "आज खुला है",
    navSpecialties: "विशेषज्ञता",
    navDoctors: "डॉक्टर",
    navUpdates: "अपडेट",
    navLocation: "पता",
    ctaBookVisit: "अपॉइंटमेंट बुक करें",
    ctaCall: "कॉल करें",
    ctaWhatsapp: "व्हाट्सएप",
    heroBadge: "पालीगंज, पटना • श्री बालाजी सेवा सदन के ऊपर",
    heroHeadline: "पालीगंज में विशेषज्ञ नेत्र और दंत चिकित्सा — अब पटना जाए बिना",
    heroSubcopy:
      "धुंधली दृष्टि, चश्मे की जांच और मोतियाबिंद परामर्श से लेकर दर्दरहित रूट कैनाल तक — पाली-अरवल मेन रोड पर भरोसेमंद इलाज।",
    symptomPrompt: "आज किस समस्या के लिए आना चाहते हैं?",
    noPrepaymentReassurance:
      "ऑनलाइन भुगतान की आवश्यकता नहीं • वॉक-इन उपलब्ध • परामर्श शुल्क:",
    doctorsHeading: "हमारे विशेषज्ञ डॉक्टर",
    bookingHeading: "अपॉइंटमेंट अनुरोध भेजें",
    bookingSubcopy:
      "किसी लॉगिन की जरूरत नहीं। क्लिनिक से फोन या व्हाट्सएप द्वारा पुष्टि की जाएगी।",
    consentLabel:
      "मैं अपॉइंटमेंट समन्वय के लिए अपना संपर्क विवरण सुरक्षित रखने की सहमति देता/देती हूं।",
    privacyLinkLabel: "गोपनीयता नीति",
    submitRequest: "अपॉइंटमेंट अनुरोध भेजें",
    sendViaWhatsapp: "व्हाट्सएप से भेजें",
    updatesHeading: "क्लिनिक अपडेट और गैलरी",
    locationHeading: "पता, समय और सामान्य प्रश्न",
    getDirections: "दिशा-निर्देश देखें",
  },
} as const;

export type TranslationKey = keyof (typeof dictionaries)["en"];

export function getTranslations(locale: Locale = DEFAULT_LOCALE) {
  return dictionaries[locale] ?? dictionaries[DEFAULT_LOCALE];
}

export function t(key: TranslationKey, locale: Locale = DEFAULT_LOCALE): string {
  return dictionaries[locale]?.[key] ?? dictionaries.en[key];
}
