export const DEFAULT_SITE_SETTINGS = {
  brochureUrl: "",
  brochureName: "",
  callPhone: "+91 98500 43782",
  whatsappNumber: "+91 98500 43782",
  whatsappMessage: "Hi UV Enterprise, I'm visiting your website and would like to inquire about transformer components.",
  emailPrimary: "sales@uventerprise.co.in",
  emailSecondary: "info@uventerprise.co.in",
  address: "Plot No. X-82, MIDC Waluj, Industrial Area, Chhatrapati Sambhajinagar, Maharashtra 431136, India",
  linkedinUrl: "https://linkedin.com",
  twitterUrl: "https://twitter.com",
  googleMapsUrl: "",
  googleMapsEmbedUrl: "",
  pdf1Label: "Technical Datasheet",
  pdf2Label: "Specification Drawing",
  useGlobalPdfLabels: true,
  partnerLogos: [
    "V-Guard",
    "Luminous",
    "Havells",
    "Bajaj Electricals",
    "Microtek",
    "Exide",
  ],
  testimonials: [
    {
      quote:
        "UV Enterprise has been our go-to bobbin manufacturer for the last 6 years. Their dimensional accuracy on multi-pin terminal bobbins is absolute.",
      author: "Karan Sharma",
      role: "Production Lead at Servotronics India",
    },
    {
      quote:
        "The Mn-Zn ferrite cores we source from UV Enterprise meet consistent permeability specs across batches, drastically reducing stabilizer failures.",
      author: "Dr. Anil Menon",
      role: "Engineering Director, Power Solutions Division",
    },
    {
      quote:
        "Amit and Rajesh's team helped us design a custom 16-pin transformer bobbin. Tooling took just 3 weeks and has been running smoothly ever since.",
      author: "Ritu Goel",
      role: "Proprietor at Indo-Coils Electricals",
    },
  ],
  aboutStory: [
    "Established in 2008 in Chhatrapati Sambhajinagar, Maharashtra, UV Enterprise started as a trade partner for local winding shops, distributing copper wire and polyester insulation sheets. Recognizing a persistent shortage of quality plastic bobbins in exact specifications, we established our own precision plastic injection molding facility in 2014.",
    "Today, we serve transformer OEMs, SMPS manufacturers, and electrical repair units across India. By offering both in-house manufacturing for custom plastic bobbins and robust trading divisions for CRGO laminations, toroids, and ferrite cores, we serve as a one-stop-shop for coil-winding manufacturers.",
  ],
  aboutVisionQuote:
    "To be India's premier component partner for power magnetics, known for providing outstanding structural tolerance, high temperature-resistant bobbins, and dependable trade distribution.",
  aboutVisionAuthor: "Rajesh Patel, Managing Director",
  leadership: [
    {
      name: "Rajesh Patel",
      role: "Founder & Managing Director",
      bio: "Over 25 years of distribution experience in the Indian electrical component sector. Rajesh oversees corporate strategy and partner supply networks.",
      initials: "RP",
    },
    {
      name: "Amit Patel",
      role: "Head of Tooling & Production",
      bio: "Tool design specialist and engineer. Amit runs our mold designing studio and plastic injection machinery lines in Chhatrapati Sambhajinagar.",
      initials: "AP",
    },
  ],
  homeStats: [
    { value: "15+", label: "Years of Trust" },
    { value: "50M+", label: "Components Supplied" },
    { value: "1,200+", label: "Manufacturers Served" },
    { value: "ISO 9001", label: "Certified Operations" },
  ],
  tickerItems: [
    "ISO 9001:2015 CERTIFIED",
    "CRGO LAMINATION STEEL SHEETS",
    "CUSTOM PLASTIC BOBBINS",
    "FERRITE MAGNETIC CORES",
    "COPPER COIL WINDINGS",
    "MEDIUM VOLTAGE CONTACTORS",
    "HIGH VOLTAGE TRANSFORMER BUSHINGS",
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
  return `tel:${cleaned || "+919850043782"}`;
}

/**
 * Formats a phone string and message into a wa.me WhatsApp deep link.
 */
export function toWhatsAppHref(phone, message) {
  let digits = String(phone || DEFAULT_SITE_SETTINGS.whatsappNumber).replace(/[^0-9]/g, "");
  if (digits.length === 10) digits = `91${digits}`;
  const text = encodeURIComponent(message || DEFAULT_SITE_SETTINGS.whatsappMessage);
  return `https://wa.me/${digits || "919850043782"}?text=${text}`;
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
 * Extracts a safe iframe embed URL from either a raw URL or a pasted Google Maps <iframe> snippet.
 */
export function toGoogleMapsEmbedUrl(embedInput, address) {
  const raw = String(embedInput || "").trim();
  const srcMatch = raw.match(/src=["']([^"']+)["']/i);
  const candidate = srcMatch ? srcMatch[1].trim() : raw;
  if (/^https?:\/\//i.test(candidate)) return candidate;
  const query = encodeURIComponent(address || DEFAULT_SITE_SETTINGS.address);
  return `https://maps.google.com/maps?q=${query}&t=&z=14&ie=UTF8&iwloc=&output=embed`;
}
