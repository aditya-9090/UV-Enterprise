import mongoose from "mongoose";

const TestimonialSchema = new mongoose.Schema(
  {
    quote: { type: String, required: true, trim: true },
    author: { type: String, required: true, trim: true },
    role: { type: String, default: "", trim: true },
  },
  { _id: false }
);

const LeadershipSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    role: { type: String, default: "", trim: true },
    bio: { type: String, default: "", trim: true },
    initials: { type: String, default: "", trim: true },
  },
  { _id: false }
);

const HomeStatSchema = new mongoose.Schema(
  {
    value: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const HomeSlideSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    caption: { type: String, default: "", trim: true },
  },
  { _id: false }
);

const SiteSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: "main", unique: true },
    brochureUrl: { type: String, default: "" },
    brochureName: { type: String, default: "" },
    profileUrl: { type: String, default: "" },
    profileName: { type: String, default: "" },
    callPhone: { type: String, default: "+91 8793522953" },
    whatsappNumber: { type: String, default: "+91 8793522953" },
    whatsappMessage: {
      type: String,
      default:
        "Hi BRM Power Electricals Services, I'm visiting your website and would like to inquire about MV/HV switchgear, panels, or services.",
    },
    emailPrimary: { type: String, default: "brm_power@rediffmail.com" },
    emailSecondary: { type: String, default: "" },
    address: {
      type: String,
      default:
        "Plot No. 114/B, Gut No. 67, Near HP Gas Godown, Wadgaon (Ko.), MIDC, Waluj, Chhatrapati Sambhaji Nagar (Aurangabad), Maharashtra - 431136",
    },
    linkedinUrl: { type: String, default: "https://linkedin.com" },
    twitterUrl: { type: String, default: "https://twitter.com" },
    googleMapsUrl: { type: String, default: "https://maps.app.goo.gl/RSPzT59nnby9XkuT6" },
    googleMapsEmbedUrl: {
      type: String,
      default:
        "https://maps.google.com/maps?q=BRM+Power+Electricals+Services&ll=19.8598998,75.2308855&z=16&output=embed",
    },
    pdf1Label: { type: String, default: "Technical Datasheet" },
    pdf2Label: { type: String, default: "Specification Drawing" },
    useGlobalPdfLabels: { type: Boolean, default: true },
    partnerLogos: { type: [String], default: [] },
    testimonials: { type: [TestimonialSchema], default: [] },
    aboutStory: { type: [String], default: [] },
    aboutVisionQuote: { type: String, default: "" },
    aboutVisionAuthor: { type: String, default: "" },
    leadership: { type: [LeadershipSchema], default: [] },
    homeStats: { type: [HomeStatSchema], default: [] },
    homeSlides: { type: [HomeSlideSchema], default: [] },
    tickerItems: { type: [String], default: [] },
  },
  { timestamps: true }
);

if (process.env.NODE_ENV !== "production" && mongoose.models.SiteSettings) {
  mongoose.deleteModel("SiteSettings");
}

export default mongoose.models.SiteSettings || mongoose.model("SiteSettings", SiteSettingsSchema);
