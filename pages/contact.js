import Head from "next/head";
import { Mail, Phone, MapPin, MessageSquare } from "lucide-react";
import { motion } from "framer-motion";
import AmbientGlow from "@/components/AmbientGlow";
import PageHero from "@/components/PageHero";
import RFQSection from "@/components/RFQSection";
import TechTicker from "@/components/TechTicker";
import { useSiteSettings } from "@/lib/siteSettingsContext";

export default function Contact() {
  const { settings } = useSiteSettings();
  const emailLines = [settings.emailPrimary, settings.emailSecondary].filter(Boolean);

  const contactItems = [
    {
      icon: <MapPin className="w-5 h-5 text-blue-600" />,
      title: "Office Location & Address",
      lines: [settings.address],
    },
    {
      icon: <Phone className="w-4 h-4 text-blue-600" />,
      title: "Phone Number",
      lines: [`Mobile: ${settings.callPhone}`],
    },
    {
      icon: <Mail className="w-4 h-4 text-blue-600" />,
      title: "Email Address",
      lines: emailLines,
    },
    {
      icon: <MessageSquare className="w-4 h-4 text-blue-600" />,
      title: "WhatsApp Chat",
      lines: [`WhatsApp: ${settings.whatsappNumber}`],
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
                    {item.lines.map((line, j) => (
                      <p key={j} className="text-sm text-slate-600 leading-relaxed">{line}</p>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
