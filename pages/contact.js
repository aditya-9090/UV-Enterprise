import Head from "next/head";
import { Mail, Phone, MapPin, MessageSquare, Navigation, ExternalLink } from "lucide-react";
import { motion } from "framer-motion";
import AmbientGlow from "@/components/AmbientGlow";
import PageHero from "@/components/PageHero";
import RFQSection from "@/components/RFQSection";
import TechTicker from "@/components/TechTicker";
import { useSiteSettings } from "@/lib/siteSettingsContext";
import {
  toGoogleMapsDirectionsUrl,
  toGoogleMapsEmbedUrl,
  isBareCoordsMapsEmbedUrl,
  toTelHref,
  toWhatsAppHref,
} from "@/lib/defaultSiteSettings";

export default function Contact() {
  const { settings } = useSiteSettings();
  const emailLines = [settings.emailPrimary, settings.emailSecondary].filter(Boolean);
  const directionsUrl = toGoogleMapsDirectionsUrl(settings.googleMapsUrl, settings.address);
  const preferredEmbedInput =
    settings.googleMapsEmbedUrl && !isBareCoordsMapsEmbedUrl(settings.googleMapsEmbedUrl)
      ? settings.googleMapsEmbedUrl
      : settings.googleMapsUrl || settings.googleMapsEmbedUrl;
  const mapEmbedUrl = toGoogleMapsEmbedUrl(preferredEmbedInput, settings.address);

  const contactItems = [
    {
      icon: <MapPin className="w-5 h-5 text-brand-500" />,
      title: "Office Location & Address",
      entries: [{ text: settings.address }],
      link: { href: directionsUrl, label: "Get Directions" },
    },
    {
      icon: <Phone className="w-4 h-4 text-brand-500" />,
      title: "Phone Number",
      entries: [{ text: `Mobile: ${settings.callPhone}`, href: toTelHref(settings.callPhone) }],
    },
    {
      icon: <Mail className="w-4 h-4 text-brand-500" />,
      title: "Email Address",
      entries: emailLines.map((addr) => ({ text: addr, href: `mailto:${addr}` })),
    },
    {
      icon: <MessageSquare className="w-4 h-4 text-leaf-600" />,
      title: "WhatsApp Chat",
      entries: [
        {
          text: `WhatsApp: ${settings.whatsappNumber}`,
          href: toWhatsAppHref(settings.whatsappNumber, settings.whatsappMessage),
          external: true,
        },
      ],
    },
  ];

  return (
    <>
      <Head>
        <title>Contact &amp; Request Custom Quotes | BRM Power Electricals Services</title>
        <meta
          name="description"
          content="Contact BRM Power Electricals Services in MIDC Waluj, Chhatrapati Sambhaji Nagar for MV Vacuum Contactors up to 24 kV, electrical panels, MSEDCL metering cubicles, and commissioning services."
        />
      </Head>

      <div className="relative flex flex-col items-center overflow-hidden bg-white min-h-[90vh]">
        {/* Reusable Ambient Glow */}
        <AmbientGlow />

        {/* Continuous Tech Ticker */}
        <TechTicker />

        {/* Reusable Page Hero */}
        <PageHero
          badge="Contact Channels"
          title={<>Request Product <span className="text-gradient">Quotation</span></>}
          description="Need MV Vacuum Contactors, PCC/MCC/APFC panels, MSEDCL metering cubicles, or testing &amp; maintenance services? Reach Gokul Patil &amp; our MIDC Waluj engineering team."
        />

        {/* Main Content */}
        <section className="w-full max-w-7xl mx-auto px-6 pb-28 relative z-10 flex flex-col gap-16">
          {/* Reusable RFQ Contact Section */}
          <RFQSection />

          {/* Office Information (Below) */}
          <div className="w-full border-t border-neutral-200 pt-16">
            <h2 className="text-2xl font-bold text-neutral-900 mb-8 text-center">Office Information</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {contactItems.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.08, ease: "easeOut" }}
                  className="glass-card rounded-xl p-5 flex flex-col gap-4 bg-white"
                >
                  <div
                    className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 ${i === 3 ? "bg-leaf-50 border-leaf-100" : "bg-brand-50 border-brand-100"
                      }`}
                  >
                    {item.icon}
                  </div>
                  <div>
                    <h4 className="text-neutral-800 font-bold text-sm mb-2">{item.title}</h4>
                    <div className="flex flex-col gap-1">
                      {item.entries.map((entry, j) =>
                        entry.href ? (
                          <a
                            key={j}
                            href={entry.href}
                            target={entry.external ? "_blank" : undefined}
                            rel={entry.external ? "noopener noreferrer" : undefined}
                            className="text-sm text-neutral-600 hover:text-brand-600 transition-colors leading-relaxed break-words"
                          >
                            {entry.text}
                          </a>
                        ) : (
                          <p key={j} className="text-sm text-neutral-600 leading-relaxed">
                            {entry.text}
                          </p>
                        )
                      )}
                    </div>
                    {item.link && (
                      <a
                        href={item.link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 hover:text-brand-700 hover:underline mt-3"
                      >
                        <Navigation className="w-3.5 h-3.5" />
                        <span>{item.link.label}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Embedded Plant Location Map */}
            <div className="mt-10 glass-card rounded-2xl overflow-hidden bg-white border border-neutral-200 shadow-sm">
              <div className="px-6 py-4 border-b border-neutral-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-brand-50 border border-brand-100 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4 text-brand-500" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-neutral-900">Plant Location & Directions</h3>
                    <p className="text-xs text-neutral-500 truncate">{settings.address}</p>
                  </div>
                </div>

                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold shadow-xs transition-colors shrink-0"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Get Directions</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              <div className="w-full h-72 md:h-80 bg-neutral-100">
                <iframe
                  title="BRM Power Plant Location Map"
                  src={mapEmbedUrl}
                  className="w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
