import { useState, useEffect } from "react";
import Link from "next/link";
import Head from "next/head";
import {
  ArrowRight,
  Download,
  ShieldCheck,
  Wrench,
  Layers,
  Truck,
  Quote,
  MapPin,
  Phone,
  Mail,
  MessageSquare,
  Navigation,
  ExternalLink,
  Building2,
} from "lucide-react";
import { motion } from "framer-motion";
import AmbientGlow from "@/components/AmbientGlow";
import ProductCard from "@/components/ProductCard";
import RFQSection from "@/components/RFQSection";
import TechTicker from "@/components/TechTicker";
import HomeSlider from "@/components/HomeSlider";
import { fetchProductsWithFallback, getDocumentViewerUrl } from "@/lib/productsClient";
import { useSiteSettings } from "@/lib/siteSettingsContext";
import {
  toGoogleMapsDirectionsUrl,
  toGoogleMapsEmbedUrl,
  isBareCoordsMapsEmbedUrl,
  toTelHref,
  toWhatsAppHref,
} from "@/lib/defaultSiteSettings";

export default function Home() {
  const { settings } = useSiteSettings();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    fetchProductsWithFallback()
      .then((data) => {
        if (!ignore) {
          setProducts(
            data.filter((product) => product.isActive !== false && product.showOnHome !== false)
          );
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  const stats = settings.homeStats || [];
  const aboutStory = settings.aboutStory || [];
  const partnerLogos = settings.partnerLogos || [];
  const testimonials = settings.testimonials || [];
  const directionsUrl = toGoogleMapsDirectionsUrl(settings.googleMapsUrl, settings.address);
  const preferredEmbedInput =
    settings.googleMapsEmbedUrl && !isBareCoordsMapsEmbedUrl(settings.googleMapsEmbedUrl)
      ? settings.googleMapsEmbedUrl
      : settings.googleMapsUrl || settings.googleMapsEmbedUrl;
  const mapEmbedUrl = toGoogleMapsEmbedUrl(preferredEmbedInput, settings.address);

  return (
    <>
      <Head>
        <title>BRM Power Electricals Services | MV &amp; HV Switchgears, Panels &amp; Transformer Spares</title>
        <meta
          name="description"
          content="BRM Power Electricals Services (MIDC Waluj, Chhatrapati Sambhaji Nagar) — manufacturing, trading & after-sales service of MV Vacuum Contactors up to 15 kV 1000 A, PCC/MCC/APFC panels, MSEDCL metering cubicles & 50 kV testing."
        />
      </Head>

      <div className="relative flex flex-col items-center overflow-hidden bg-white">
        {/* Ambient background glow */}
        <AmbientGlow />

        {/* Hero Section with Integrated Continuous Showcase Slider */}
        <section className="w-full bg-[#1e1e1e] relative z-10 pt-10 pb-8 md:pt-14 md:pb-10 overflow-hidden">
          {/* Blueprint background grid and plus signs */}
          <div className="absolute inset-0 opacity-5 pointer-events-none">
            <div className="w-full h-full bg-[linear-gradient(to_right,#e5e5e5_1px,transparent_1px),linear-gradient(to_bottom,#e5e5e5_1px,transparent_1px)] bg-[size:4rem_4rem]" />
          </div>

          {/* Floating plus signs and crosshairs */}
          <motion.div
            animate={{
              y: [0, -15, 0],
              rotate: [0, 90, 0],
              opacity: [0.15, 0.35, 0.15]
            }}
            transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-12 left-12 text-brand-400 font-light text-2xl hidden md:block select-none"
          >
            +
          </motion.div>
          <motion.div
            animate={{
              y: [0, 20, 0],
              rotate: [0, -90, 0],
              opacity: [0.2, 0.4, 0.2]
            }}
            transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
            className="absolute bottom-16 right-16 text-leaf-400 font-light text-3xl hidden md:block select-none"
          >
            +
          </motion.div>
          <motion.div
            animate={{
              x: [0, 15, 0],
              opacity: [0.12, 0.28, 0.12]
            }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-1/3 right-1/4 text-neutral-500 font-light text-xl hidden md:block select-none"
          >
            ⌖
          </motion.div>

          <motion.div
            animate={{
              scale: [1, 1.15, 0.95, 1],
              x: [0, 40, -30, 0],
              y: [0, -30, 40, 0]
            }}
            transition={{
              duration: 12,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute top-0 left-1/4 w-96 h-96 bg-brand-500/15 rounded-full blur-3xl pointer-events-none"
          />
          <motion.div
            animate={{
              scale: [1, 0.9, 1.1, 1],
              x: [0, -40, 30, 0],
              y: [0, 40, -30, 0]
            }}
            transition={{
              duration: 15,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="absolute bottom-0 right-1/4 w-96 h-96 bg-leaf-500/15 rounded-full blur-3xl pointer-events-none"
          />

          <div className="max-w-7xl mx-auto px-5 sm:px-6 flex flex-col items-center text-center relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-500/15 border border-brand-400/35 text-brand-200 text-[11px] sm:text-xs font-bold tracking-wide mb-4 sm:mb-5"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-leaf-400 shrink-0" />
              <span>MSME: UDYAM-MH-04-0308859 • Quality Work | Reliable Service</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="text-3xl sm:text-4xl md:text-5xl lg:text-[3.25rem] font-extrabold tracking-tight text-white max-w-4xl leading-[1.14] mb-4"
            >
              BRM Power Electricals Services{" "}
              <span className="text-gradient-light">MV &amp; HV Switchgear Solutions</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
              className="text-sm sm:text-base md:text-lg text-neutral-300 max-w-2xl leading-relaxed mb-6"
            >
              Manufacturing, supply &amp; after-sales service of MV Vacuum Contactors up to 15 kV, 1000 A, PCC/MCC/PLC &amp; APFC Panels, MSEDCL approved Metering Cubicles, and transformer spares.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
              className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 w-full sm:w-auto"
            >
              <Link
                href="/contact"
                className="group w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full text-sm sm:text-base font-semibold bg-brand-500 hover:bg-brand-600 text-white shadow-md shadow-brand-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
              >
                <span>Contact Us</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              {[
                {
                  url: settings.brochureUrl,
                  name: settings.brochureName || "BRM_Power_Brochure.pdf",
                  fallbackName: "BRM_Power_Product_Brochure.pdf",
                  label: "Download Brochure",
                  fallbackPdfBase64:
                    "data:application/pdf;base64,JVBERi0xLjQKMSAwIG9iago8PAovVHlwZSAvQ2F0YWxvZwovUGFnZXMgMiAwIFIKPj4KZW5kb2JqCjIgMCBvYmoKPDwKL1R5cGUgL1BhZ2VzCi9LaWRzIFsgMyAwIFIgXQovQ291bnQgMQo+PgplbmRvYmoKMyAwIG9iago8PAovVHlwZSAvUGFnZQovUGFyZW50IDIgMCBSCi9NZWRpYUJveCBbIDAgMCA1OTUgODQyIF0KL1Jlc291cmNlcyA8PAovRm9udCA8PAovRjEgNCAwIFIKPj4KPj4KL0NvbnRlbnRzIDUgMCBSCj4+CmVuZG9iago0IDAgb2JqCjw8Ci9UeXBlIC9Gb250Ci9TdWJ0eXBlIC9UeXBlMQovQmFzZUZvbnQgL0hlbHZldGljYS1Cb2xkCj4+CmVuZG9iago1IDAgb2JqCjw8Ci9MZW5ndGggNjgKPj4Kc3RyZWFtCkJUCi9GMSAyMCBUZgo1MCA3NTAgVGQKKEJSTSBQb3dlciAtIFByb2R1Y3QgQ2F0YWxvZyBCcm9jaHVyZSkgVGoKRVQKZW5kc3RyZWFtCmVuZG9iagp4cmVmCjAgNgowMDAwMDAwMDAwIDY1NTM1IGYgCjAwMDAwMDAwMDkgMDAwMDAgbiAKMDAwMDAwMDA1OCAwMDAwMCBuIAowMDAwMDAwMTE3IDAwMDAwIG4gCjAwMDAwMDAyNDUgMDAwMDAgbiAKMDAwMDAwMDMyMCAwMDAwMCBuIAp0cmFpbGVyCjw8Ci9TaXplIDYKL1Jvb3QgMSAwIFIKPj4Kc3RhcnR4cmVmCjQzNwolJUVPRgo=",
                },
                {
                  url: settings.profileUrl,
                  name: settings.profileName || "BRM_Power_Profile.pdf",
                  fallbackName: "BRM_Power_Company_Profile.pdf",
                  label: "Download Profile",
                  fallbackPdfBase64:
                    "data:application/pdf;base64,JVBERi0xLjQKMSAwIG9iago8PAovVHlwZSAvQ2F0YWxvZwovUGFnZXMgMiAwIFIKPj4KZW5kb2JqCjIgMCBvYmoKPDwKL1R5cGUgL1BhZ2VzCi9LaWRzIFsgMyAwIFIgXQovQ291bnQgMQo+PgplbmRvYmoKMyAwIG9iago8PAovVHlwZSAvUGFnZQovUGFyZW50IDIgMCBSCi9NZWRpYUJveCBbIDAgMCA1OTUgODQyIF0KL1Jlc291cmNlcyA8PAovRm9udCA8PAovRjEgNCAwIFIKPj4KPj4KL0NvbnRlbnRzIDUgMCBSCj4+CmVuZG9iago0IDAgb2JqCjw8Ci9UeXBlIC9Gb250Ci9TdWJ0eXBlIC9UeXBlMQovQmFzZUZvbnQgL0hlbHZldGljYS1Cb2xkCj4+CmVuZG9iago1IDAgb2JqCjw8Ci9MZW5ndGggNTkKPj4Kc3RyZWFtCkJUCi9GMSAyMCBUZgo1MCA3NTAgVGQKKEJSTSBQb3dlciAtIENvbXBhbnkgUHJvZmlsZSkgVGoKRVQKZW5kc3RyZWFtCmVuZG9iagp4cmVmCjAgNgowMDAwMDAwMDAwIDY1NTM1IGYgCjAwMDAwMDAwMDkgMDAwMDAgbiAKMDAwMDAwMDA1OCAwMDAwMCBuIAowMDAwMDAwMTE3IDAwMDAwIG4gCjAwMDAwMDAyNDUgMDAwMDAgbiAKMDAwMDAwMDMyMCAwMDAwMCBuIAp0cmFpbGVyCjw8Ci9TaXplIDYKL1Jvb3QgMSAwIFIKPj4Kc3RhcnR4cmVmCjQyOAolJUVPRgo=",
                },
              ].map((doc) =>
                doc.url ? (
                  <a
                    key={doc.label}
                    href={getDocumentViewerUrl(doc.url, doc.name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm sm:text-base font-semibold border border-neutral-600 hover:border-leaf-400 hover:bg-neutral-800 text-white shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-leaf-400 group-hover:text-white group-hover:scale-110 transition-all" />
                    <span>{doc.label}</span>
                  </a>
                ) : (
                  <a
                    key={doc.label}
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      const link = document.createElement("a");
                      link.href = doc.fallbackPdfBase64;
                      link.download = doc.fallbackName;
                      link.click();
                    }}
                    className="group w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm sm:text-base font-semibold border border-neutral-600 hover:border-leaf-400 hover:bg-neutral-800 text-white shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-leaf-400 group-hover:text-white group-hover:scale-110 transition-all" />
                    <span>{doc.label}</span>
                  </a>
                )
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.55 }}
              className="mt-5 mb-2 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-[11px] sm:text-xs text-neutral-400 font-medium"
            >
              <span>MV Contactors up to 15 kV, 1000 A</span>
              <span className="hidden sm:inline text-neutral-600">•</span>
              <span>PCC, MCC, PLC &amp; APFC Panels</span>
              <span className="hidden sm:inline text-neutral-600">•</span>
              <span>50 kV AC High Pot &amp; QC Testing</span>
            </motion.div>
          </div>

          {/* Integrated Continuous Sliding Showcase inside Hero */}
          <HomeSlider variant="dark" />
        </section>

        {/* Continuous Tech Ticker Ribbon */}
        <TechTicker />

        {/* Stats Banner */}
        <section className="section-alt w-full py-12 md:py-16 relative z-10">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1, ease: "easeOut" }}
                className="stat-box"
              >
                <div className="text-3xl md:text-4xl font-extrabold text-neutral-900 mb-1.5 font-sans tracking-tight">
                  {stat.value}
                </div>
                <div className="text-xs md:text-sm text-neutral-500 font-semibold tracking-wide">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Core Manufacturing & Trading Grid */}
        <section className="w-full max-w-7xl mx-auto px-6 py-16 md:py-20 relative z-10">
          <div className="text-center mb-12 md:mb-14">
            <h2 className="text-3xl md:text-4xl font-extrabold text-neutral-900 mb-4">
              Manufacturing, Supply &amp; Services Portfolio
            </h2>
            <p className="text-neutral-600 max-w-2xl mx-auto text-sm">
              Engineered MV &amp; HV switchgear solutions, electrical control panels, MSEDCL approved metering cubicles, and transformer spares from our MIDC Waluj facility.
            </p>
          </div>

          {loading && products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-neutral-400">
              <div className="w-8 h-8 rounded-full border-4 border-brand-500 border-t-transparent animate-spin mb-4" />
              <p className="text-sm">Loading product catalogue...</p>
            </div>
          ) : (
            <>
              {products.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
                  {products.map((product, i) => (
                    <ProductCard key={product._id || product.id} product={product} index={i} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-neutral-500 text-sm bg-neutral-50 border border-dashed border-neutral-200 rounded-2xl">
                  Explore our MV Vacuum Contactors, Coils, Electrical Panels, and Switchgear Spares in the catalog.
                </div>
              )}

              <div className="mt-12 flex justify-center">
                <Link
                  href="/products"
                  className="group inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-bold border-2 border-neutral-300 hover:border-brand-500 hover:bg-brand-50 text-neutral-800 hover:text-brand-600 shadow-xs transition-all duration-200"
                >
                  <span>View All Products</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </>
          )}
        </section>

        {/* Capabilities Strip */}
        <section className="w-full max-w-7xl mx-auto px-6 pb-16 md:pb-20 relative z-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: Wrench,
                title: "In-House Manufacturing",
                desc: "MV Vacuum Contactors up to 15 kV 1000 A, Closing/Tripping Coils, PCC/MCC/PLC/APFC Panels, SPM & AC/DC Drives.",
              },
              {
                icon: Truck,
                title: "Supply & Trading",
                desc: "All-make vacuum contactor spares, MSEDCL approved Metering Cubicles, LT/HT breaker spares, CTs & PTs.",
              },
              {
                icon: Layers,
                title: "Erection & Maintenance",
                desc: "LT/HT APFC panel erection & commissioning, electrical troubleshooting, and complete industrial maintenance.",
              },
              {
                icon: ShieldCheck,
                title: "50 kV Testing & QC",
                desc: "Power & Harmonic Analyzer, Primary/Secondary Injection Setups, AC High Pot (50 kV), Contact Resistance, Megger & Earth Tester.",
              },
            ].map(({ icon: Icon, title, desc }, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-neutral-200 bg-neutral-50/70 p-5 flex items-start gap-3.5"
              >
                <div
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${idx % 2 === 0
                    ? "bg-brand-50 border-brand-100 text-brand-500"
                    : "bg-leaf-50 border-leaf-100 text-leaf-600"
                    }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-neutral-900">{title}</h3>
                  <p className="text-xs text-neutral-500 mt-1 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* About Us Snapshot Section */}
        <section className="section-alt w-full py-16 md:py-20 relative z-10 border-t border-neutral-100">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="lg:col-span-7 flex flex-col gap-4"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 border border-brand-200 text-brand-700 text-xs font-bold self-start">
                <Building2 className="w-3.5 h-3.5" />
                <span>About BRM Power Electricals Services</span>
              </div>
              <h2 className="text-2xl md:text-3xl font-extrabold text-neutral-900 tracking-tight">
                Reliable MV &amp; HV Switchgear Manufacturing &amp; Services
              </h2>
              <div className="flex flex-wrap gap-2">
                {["Est. Dec 2025", "MIDC Waluj", "MSME: UDYAM-MH-04-0308859", "GST: 27ABHFB1775D1ZK"].map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-full bg-white border border-neutral-200 text-[11px] font-bold text-neutral-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              {aboutStory.slice(0, 2).map((para, idx) => (
                <p key={idx} className="text-sm text-neutral-600 leading-relaxed">
                  {para}
                </p>
              ))}
              <div className="pt-2">
                <Link
                  href="/about"
                  className="group inline-flex items-center gap-2 text-sm font-bold text-brand-600 hover:text-brand-700"
                >
                  <span>Read Full Company &amp; Infrastructure Profile</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
              className="lg:col-span-5 flex flex-col gap-4"
            >
              <div className="glass-card rounded-2xl p-6 bg-white border border-neutral-200 shadow-xs">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-neutral-400 mb-2">
                  Our Vision
                </h3>
                <blockquote className="border-l-4 border-brand-500 pl-4 italic text-neutral-700 text-sm leading-relaxed">
                  &ldquo;{settings.aboutVisionQuote}&rdquo;
                </blockquote>
                <p className="text-xs text-neutral-500 font-semibold mt-3">
                  — {settings.aboutVisionAuthor}
                </p>
              </div>
              <div className="glass-card rounded-2xl p-5 bg-white border border-neutral-200 shadow-xs grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-neutral-400 font-semibold block">In-House Facilities</span>
                  <span className="text-neutral-900 font-bold mt-0.5 block">
                    Coils, Contactor Assembly &amp; Paint Shop
                  </span>
                </div>
                <div>
                  <span className="text-neutral-400 font-semibold block">Contact Person</span>
                  <span className="text-neutral-900 font-bold mt-0.5 block">
                    Gokul Patil ({settings.callPhone})
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Clients & Industries Showcase Section */}
        {(partnerLogos.length > 0 || testimonials.length > 0) && (
          <section className="w-full max-w-7xl mx-auto px-6 py-16 md:py-20 relative z-10">
            <div className="text-center mb-12">
              <p className="text-xs font-extrabold uppercase tracking-widest text-brand-600 mb-2">
                Partnership &amp; Trust
              </p>
              <h2 className="text-2xl md:text-3xl font-extrabold text-neutral-900 mb-3">
                Industries We Serve &amp; Client Feedback
              </h2>
              <p className="text-neutral-600 max-w-2xl mx-auto text-sm">
                Supporting utility contractors, transformer OEMs, and industrial plants with tested MV/HV switchgear and dependable servicing.
              </p>
            </div>

            {partnerLogos.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-12">
                {partnerLogos.map((sector, idx) => (
                  <div
                    key={idx}
                    className="text-center py-4 px-3 rounded-xl border border-neutral-200 bg-neutral-50 hover:bg-white hover:border-brand-500 transition-colors"
                  >
                    <span className="font-bold text-xs sm:text-sm text-neutral-800 block leading-snug">
                      {sector}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {testimonials.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {testimonials.slice(0, 3).map((item, idx) => (
                  <div
                    key={idx}
                    className="glass-card rounded-2xl p-6 bg-white border border-neutral-200 flex flex-col justify-between relative shadow-xs"
                  >
                    <div
                      className={`w-8 h-8 rounded-full border flex items-center justify-center mb-4 ${
                        idx % 2 === 0
                          ? "bg-brand-50 border-brand-100 text-brand-500"
                          : "bg-leaf-50 border-leaf-100 text-leaf-600"
                      }`}
                    >
                      <Quote className="w-4 h-4" />
                    </div>
                    <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed italic mb-5">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                    <div>
                      <h3 className="text-sm font-bold text-neutral-900">{item.author}</h3>
                      <p className="text-xs text-neutral-500">{item.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-10 flex justify-center">
              <Link
                href="/clients"
                className="group inline-flex items-center gap-2 text-sm font-bold text-brand-600 hover:text-brand-700"
              >
                <span>View All Client Stories &amp; Sectors</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </section>
        )}

        {/* Reusable RFQ Contact Form Section */}
        <RFQSection />

        {/* Direct Contact & Plant Location Map at End */}
        <section className="w-full max-w-7xl mx-auto px-6 py-16 md:py-20 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-brand-600 mb-2">
                Visit or Reach Us Directly
              </p>
              <h2 className="text-2xl md:text-3xl font-extrabold text-neutral-900">
                Contact &amp; Works Location
              </h2>
            </div>
            <Link
              href="/contact"
              className="group inline-flex items-center gap-1.5 text-sm font-bold text-brand-600 hover:text-brand-700 shrink-0"
            >
              <span>Open Full Contact Page</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
              <div className="glass-card rounded-2xl p-5 bg-white border border-neutral-200 flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-500 shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-neutral-900 mb-1">Works Address</h3>
                  <p className="text-xs text-neutral-600 leading-relaxed">{settings.address}</p>
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:underline mt-2"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Get Directions</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              <div className="glass-card rounded-2xl p-5 bg-white border border-neutral-200 flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-500 shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-neutral-900 mb-1">Phone &amp; Contact Person</h3>
                  <a
                    href={toTelHref(settings.callPhone)}
                    className="text-xs sm:text-sm font-semibold text-neutral-700 hover:text-brand-600 block"
                  >
                    Gokul Patil: {settings.callPhone}
                  </a>
                </div>
              </div>

              <div className="glass-card rounded-2xl p-5 bg-white border border-neutral-200 flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-500 shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-neutral-900 mb-1">Official Email</h3>
                  <a
                    href={`mailto:${settings.emailPrimary}`}
                    className="text-xs sm:text-sm font-semibold text-neutral-700 hover:text-brand-600 break-all block"
                  >
                    {settings.emailPrimary}
                  </a>
                </div>
              </div>

              <div className="glass-card rounded-2xl p-5 bg-white border border-neutral-200 flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-leaf-50 border border-leaf-100 flex items-center justify-center text-leaf-600 shrink-0">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-neutral-900 mb-1">WhatsApp Support</h3>
                  <a
                    href={toWhatsAppHref(settings.whatsappNumber, settings.whatsappMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs sm:text-sm font-semibold text-leaf-700 hover:underline block"
                  >
                    Chat on WhatsApp ({settings.whatsappNumber})
                  </a>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 glass-card rounded-2xl overflow-hidden bg-white border border-neutral-200 flex flex-col min-h-[340px]">
              <iframe
                title="BRM Power Electricals Services Map"
                src={mapEmbedUrl}
                className="w-full h-full min-h-[340px] border-0 flex-1"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
