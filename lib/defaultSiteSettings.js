export const DEFAULT_SITE_SETTINGS = {
  brochureUrl: "",
  brochureName: "",
  profileUrl: "",
  profileName: "",
  callPhone: "+91 8793522953",
  whatsappNumber: "+91 8793522953",
  whatsappMessage:
    "Hi BRM Power Electricals Services, I'm visiting your website and would like to inquire about MV/HV switchgear, panels, or services.",
  emailPrimary: "brm_power@rediffmail.com",
  emailSecondary: "",
  address:
    "Plot No. 114/B, Gut No. 67, Near HP Gas Godown, Wadgaon (Ko.), MIDC, Waluj, Chhatrapati Sambhaji Nagar (Aurangabad), Maharashtra - 431136",
  linkedinUrl: "https://linkedin.com",
  twitterUrl: "https://twitter.com",
  googleMapsUrl: "https://maps.app.goo.gl/RSPzT59nnby9XkuT6",
  googleMapsEmbedUrl:
    "https://maps.google.com/maps?q=BRM+Power+Electricals+Services&ll=19.8598998,75.2308855&z=16&output=embed",
  pdf1Label: "Technical Datasheet",
  pdf2Label: "Specification Drawing",
  useGlobalPdfLabels: true,
  partnerLogos: [
    "MSEDCL Approved Metering",
    "MV & HV Switchgears",
    "Transformer & Coil OEMs",
    "HT/LT APFC Contractors",
    "Industrial Plant Utilities",
    "Steel & Process Units",
  ],
  testimonials: [
    {
      quote:
        "BRM Power Electricals Services delivered our 24 kV MV Vacuum Contactors and replacement closing coils right on schedule with complete 50 kV AC High Pot test reports.",
      author: "Karan Sharma",
      role: "Maintenance Head, Industrial Switchgear Unit",
    },
    {
      quote:
        "Their LT/HT APFC panel erection, commissioning, and power & harmonic analysis resolved our plant power factor penalties reliably.",
      author: "Anil Deshmukh",
      role: "Electrical Engineer, MIDC Waluj",
    },
    {
      quote:
        "Dependable sourcing for MSEDCL approved metering cubicles, CTs, PTs, and circuit breaker spares with quick technical troubleshooting.",
      author: "Suresh Kulkarni",
      role: "Project Manager, Utility Contracting",
    },
  ],
  aboutStory: [
    "Established in December 2025 in Chhatrapati Sambhajinagar (Aurangabad), BRM Power Electricals Services is dedicated to providing reliable, high-quality solutions in the manufacturing, trading, and after-sales service of Medium Voltage (MV) and High Voltage (HV) switchgears.",
    "We are a leading manufacturer and supplier of MV Vacuum Contactors up to 24 kV, 1000 A, Closing & Tripping Coils, PCC/MCC/PLC Panels, HT/LT APFC Panels, Servo Controlled Voltage Stabilizers, Special Purpose Machines (SPM), and AC/DC Drive Panels—backed by MSEDCL approved Metering Cubicles, breaker spares, APFC erection & commissioning, and in-house testing up to 50 kV AC High Pot.",
  ],
  aboutVisionQuote:
    "To become a trusted leader in the electrical industry by delivering innovative, safe, and dependable electrical solutions that exceed customer expectations.",
  aboutVisionAuthor: "Gokul Patil — BRM Power Electricals Services",
  leadership: [
    {
      name: "Gokul Patil",
      role: "Partner & Primary Contact",
      bio: "Leads customer partnerships, MV & HV switchgear sales & services, vacuum contactor assembly, APFC commissioning, and after-sales electrical maintenance at BRM Power Electricals Services, MIDC Waluj.",
      initials: "GP",
    },
  ],
  homeStats: [
    { value: "24 kV", label: "MV Contactors (1000 A)" },
    { value: "50 kV", label: "AC High Pot Testing" },
    { value: "MSEDCL", label: "Approved Metering Cubicles" },
    { value: "24/7", label: "Quality Work | Reliable Service" },
  ],
  homeSlides: [],
  tickerItems: [
    "MV VACUUM CONTACTORS (UP TO 24 KV, 1000 A)",
    "CLOSING & TRIPPING COILS",
    "PCC / MCC / PLC & HT-LT APFC PANELS",
    "MSEDCL APPROVED METERING CUBICLES",
    "SERVO CONTROLLED VOLTAGE STABILIZERS",
    "AC & DC DRIVE PANELS • SPM",
    "50 KV AC HIGH POT & HARMONIC TESTING",
    "APFC ERECTION & MAINTENANCE SERVICES",
  ],
};

/**
 * Merges partial persisted site settings with safe default values.
 */
export function mergeSiteSettings(data) {
  if (!data || typeof data !== "object") {
    return { ...DEFAULT_SITE_SETTINGS };
  }

  return {
    brochureUrl: typeof data.brochureUrl === "string" ? data.brochureUrl : DEFAULT_SITE_SETTINGS.brochureUrl,
    brochureName: typeof data.brochureName === "string" ? data.brochureName : DEFAULT_SITE_SETTINGS.brochureName,
    profileUrl: typeof data.profileUrl === "string" ? data.profileUrl : DEFAULT_SITE_SETTINGS.profileUrl,
    profileName: typeof data.profileName === "string" ? data.profileName : DEFAULT_SITE_SETTINGS.profileName,
    callPhone: data.callPhone || DEFAULT_SITE_SETTINGS.callPhone,
    whatsappNumber: data.whatsappNumber || DEFAULT_SITE_SETTINGS.whatsappNumber,
    whatsappMessage: data.whatsappMessage || DEFAULT_SITE_SETTINGS.whatsappMessage,
    emailPrimary: data.emailPrimary || DEFAULT_SITE_SETTINGS.emailPrimary,
    emailSecondary: data.emailSecondary !== undefined ? data.emailSecondary : DEFAULT_SITE_SETTINGS.emailSecondary,
    address: data.address || DEFAULT_SITE_SETTINGS.address,
    linkedinUrl: data.linkedinUrl !== undefined ? data.linkedinUrl : DEFAULT_SITE_SETTINGS.linkedinUrl,
    twitterUrl: data.twitterUrl !== undefined ? data.twitterUrl : DEFAULT_SITE_SETTINGS.twitterUrl,
    googleMapsUrl:
      typeof data.googleMapsUrl === "string"
        ? data.googleMapsUrl
        : DEFAULT_SITE_SETTINGS.googleMapsUrl,
    googleMapsEmbedUrl:
      typeof data.googleMapsEmbedUrl === "string"
        ? data.googleMapsEmbedUrl
        : DEFAULT_SITE_SETTINGS.googleMapsEmbedUrl,
    pdf1Label: data.pdf1Label || DEFAULT_SITE_SETTINGS.pdf1Label,
    pdf2Label: data.pdf2Label || DEFAULT_SITE_SETTINGS.pdf2Label,
    useGlobalPdfLabels:
      typeof data.useGlobalPdfLabels === "boolean"
        ? data.useGlobalPdfLabels
        : DEFAULT_SITE_SETTINGS.useGlobalPdfLabels,
    partnerLogos: Array.isArray(data.partnerLogos) ? data.partnerLogos : DEFAULT_SITE_SETTINGS.partnerLogos,
    testimonials: Array.isArray(data.testimonials) ? data.testimonials : DEFAULT_SITE_SETTINGS.testimonials,
    aboutStory: Array.isArray(data.aboutStory) && data.aboutStory.length > 0 ? data.aboutStory : DEFAULT_SITE_SETTINGS.aboutStory,
    aboutVisionQuote: data.aboutVisionQuote || DEFAULT_SITE_SETTINGS.aboutVisionQuote,
    aboutVisionAuthor: data.aboutVisionAuthor || DEFAULT_SITE_SETTINGS.aboutVisionAuthor,
    leadership: Array.isArray(data.leadership) ? data.leadership : DEFAULT_SITE_SETTINGS.leadership,
    homeStats:
      Array.isArray(data.homeStats) && data.homeStats.length > 0
        ? data.homeStats
        : DEFAULT_SITE_SETTINGS.homeStats,
    homeSlides: Array.isArray(data.homeSlides)
      ? data.homeSlides.filter((s) => s && typeof s.url === "string" && s.url.trim())
      : DEFAULT_SITE_SETTINGS.homeSlides,
    tickerItems:
      Array.isArray(data.tickerItems) && data.tickerItems.length > 0
        ? data.tickerItems
        : DEFAULT_SITE_SETTINGS.tickerItems,
  };
}

/**
 * Formats a phone string into a tel: URI (preserving leading + if present).
 */
export function toTelHref(phone) {
  const cleaned = String(phone || DEFAULT_SITE_SETTINGS.callPhone).replace(/[^0-9+]/g, "");
  return `tel:${cleaned || "+918793522953"}`;
}

/**
 * Formats a phone string and message into a wa.me WhatsApp deep link.
 */
export function toWhatsAppHref(phone, message) {
  let digits = String(phone || DEFAULT_SITE_SETTINGS.whatsappNumber).replace(/[^0-9]/g, "");
  if (digits.length === 10) digits = `91${digits}`;
  const text = encodeURIComponent(message || DEFAULT_SITE_SETTINGS.whatsappMessage);
  return `https://wa.me/${digits || "918793522953"}?text=${text}`;
}

/**
 * Returns a safe Google Maps directions URL, falling back to an address query link.
 */
export function toGoogleMapsDirectionsUrl(mapsUrl, address) {
  const trimmed = String(mapsUrl || "").trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const query = encodeURIComponent(address || DEFAULT_SITE_SETTINGS.address);
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

/**
 * Returns true if an embed URL only queries raw lat,lng coordinates without a business name.
 */
export function isBareCoordsMapsEmbedUrl(url) {
  return /[?&]q=-?\d+(?:\.\d+)?(?:\s*,\s*|%2C)-?\d+(?:\.\d+)?(?:&|$)/i.test(String(url || ""));
}

/**
 * Extracts and normalizes an iframe-safe Google Maps embed URL from a raw URL,
 * share link, or pasted <iframe> snippet so browsers never hit X-Frame-Options blocks
 * and the pin marker + "Open in Maps" highlight stay focused on the business listing.
 */
export function toGoogleMapsEmbedUrl(embedInput, address) {
  const raw = String(embedInput || "").trim();
  const srcMatch = raw.match(/src=["']([^"']+)["']/i);
  const candidate = srcMatch ? srcMatch[1].trim() : raw;

  if (/^https?:\/\//i.test(candidate)) {
    const isAlreadyEmbed =
      /\/maps\/embed/i.test(candidate) ||
      /\/maps\/d\/embed/i.test(candidate) ||
      /[?&]output=embed\b/i.test(candidate);
    if (isAlreadyEmbed) {
      // Strip empty &iwloc= if present so Google Maps shows the pin info card
      return candidate.replace(/&iwloc=(?=&|$)/i, "");
    }

    // Non-Google iframe sources can pass through unchanged
    if (!/(google\.|goo\.gl|g\.page)/i.test(candidate)) {
      return candidate;
    }

    // Extract both place name and exact coordinates when available so Google shows the pin & business highlight
    const placeMatch = candidate.match(/\/maps\/place\/([^/?#]+)/i);
    const placeName = placeMatch && placeMatch[1] ? decodeURIComponent(placeMatch[1].replace(/\+/g, " ")) : "";
    const preciseCoords = candidate.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
    const atCoords = candidate.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
    const coords = preciseCoords || atCoords;

    if (placeName && coords) {
      return `https://maps.google.com/maps?q=${encodeURIComponent(placeName)}&ll=${coords[1]},${coords[2]}&z=16&output=embed`;
    }
    if (placeName) {
      return `https://maps.google.com/maps?q=${encodeURIComponent(placeName)}&z=16&output=embed`;
    }
    if (coords) {
      return `https://maps.google.com/maps?q=${coords[1]},${coords[2]}&z=16&output=embed`;
    }

    const queryMatch = candidate.match(/[?&](?:q|query)=([^&]+)/i);
    if (queryMatch && queryMatch[1]) {
      const q = decodeURIComponent(queryMatch[1].replace(/\+/g, " "));
      return `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=16&output=embed`;
    }
  }

  const query = encodeURIComponent(address || DEFAULT_SITE_SETTINGS.address);
  return `https://maps.google.com/maps?q=${query}&z=16&output=embed`;
}
