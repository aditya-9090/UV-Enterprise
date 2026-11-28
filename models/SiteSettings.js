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

const SiteSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: "main", unique: true },
    brochureUrl: { type: String, default: "" },
    brochureName: { type: String, default: "" },
    callPhone: { type: String, default: "+91 98500 43782" },
    whatsappNumber: { type: String, default: "+91 98500 43782" },
    whatsappMessage: {
      type: String,
      default: "Hi UV Enterprise, I'm visiting your website and would like to inquire about transformer components.",
    },
    emailPrimary: { type: String, default: "sales@uventerprise.co.in" },
    emailSecondary: { type: String, default: "info@uventerprise.co.in" },
    address: {
      type: String,
      default: "Plot No. X-82, MIDC Waluj, Industrial Area, Chhatrapati Sambhajinagar, Maharashtra 431136, India",
    },
    linkedinUrl: { type: String, default: "https://linkedin.com" },
    twitterUrl: { type: String, default: "https://twitter.com" },
    googleMapsUrl: { type: String, default: "" },
    googleMapsEmbedUrl: { type: String, default: "" },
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
    tickerItems: { type: [String], default: [] },
  },
  { timestamps: true }
);

if (process.env.NODE_ENV !== "production" && mongoose.models.SiteSettings) {
  mongoose.deleteModel("SiteSettings");
}

export default mongoose.models.SiteSettings || mongoose.model("SiteSettings", SiteSettingsSchema);
