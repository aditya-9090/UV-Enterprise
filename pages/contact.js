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
  toTelHref,
  toWhatsAppHref,
} from "@/lib/defaultSiteSettings";

export default function Contact() {
  const { settings } = useSiteSettings();
  const emailLines = [settings.emailPrimary, settings.emailSecondary].filter(Boolean);
  const directionsUrl = toGoogleMapsDirectionsUrl(settings.googleMapsUrl, settings.address);
  const mapEmbedUrl = toGoogleMapsEmbedUrl(settings.googleMapsEmbedUrl, settings.address);

  const contactItems = [
    {
      icon: <MapPin className="w-5 h-5 text-blue-600" />,
      title: "Office Location & Address",
      entries: [{ text: settings.address }],
      link: { href: directionsUrl, label: "Get Directions" },
    },
    {
      icon: <Phone className="w-4 h-4 text-blue-600" />,
      title: "Phone Number",
      entries: [{ text: `Mobile: ${settings.callPhone}`, href: toTelHref(settings.callPhone) }],
    },
    {
      icon: <Mail className="w-4 h-4 text-blue-600" />,
      title: "Email Address",
      entries: emailLines.map((addr) => ({ text: addr, href: `mailto:${addr}` })),
    },
    {
      icon: <MessageSquare className="w-4 h-4 text-blue-600" />,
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
        <title>Contact & Request Custom Quotes | UV Enterprise</title>
        <meta name="description" content="Get custom transformer component design and bulk pricing estimates. Contact our Chhatrapati Sambhajinagar office or submit your RFQ/specifications drawing sheet." />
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
          description="Need standard lamination sheets or custom bobbin molding? Submit your request and our Chhatrapati Sambhajinagar engineering team will get back to you within 24 hours."
        />

        {/* Main Content */}
        <section className="w-full max-w-7xl mx-auto px-6 pb-28 relative z-10 flex flex-col gap-16">
          {/* Reusable RFQ Contact Section */}
          <RFQSection />

          {/* Office Information (Below) */}
          <div className="w-full border-t border-slate-200 pt-16">
            <h2 className="text-2xl font-bold text-slate-900 mb-8 text-center">Office Information</h2>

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
                  <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
                    {item.icon}
                  </div>
                  <div>
                    <h4 className="text-slate-800 font-bold text-sm mb-2">{item.title}</h4>
                    <div className="flex flex-col gap-1">
                      {item.entries.map((entry, j) =>
                        entry.href ? (
                          <a
                            key={j}
                            href={entry.href}
                            target={entry.external ? "_blank" : undefined}
                            rel={entry.external ? "noopener noreferrer" : undefined}
                            className="text-sm text-slate-600 hover:text-blue-600 transition-colors leading-relaxed break-words"
                          >
                            {entry.text}
                          </a>
                        ) : (
                          <p key={j} className="text-sm text-slate-600 leading-relaxed">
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
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline mt-3"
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
            <div className="mt-10 glass-card rounded-2xl overflow-hidden bg-white border border-slate-200 shadow-sm">
              <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-slate-900">Plant Location & Directions</h3>
                    <p className="text-xs text-slate-500 truncate">{settings.address}</p>
                  </div>
                </div>

                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors shrink-0"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Get Directions</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              <div className="w-full h-72 md:h-80 bg-slate-100">
                <iframe
                  title="UV Enterprise Plant Location Map"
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
