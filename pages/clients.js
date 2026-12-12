import Head from "next/head";
import { Quote } from "lucide-react";
import { motion } from "framer-motion";
import AmbientGlow from "@/components/AmbientGlow";
import PageHero from "@/components/PageHero";
import TechTicker from "@/components/TechTicker";
import { useSiteSettings } from "@/lib/siteSettingsContext";

export default function Clients() {
  const { settings } = useSiteSettings();
  const partnerLogos = settings.partnerLogos || [];
  const testimonials = settings.testimonials || [];
  return (
    <>
      <Head>
        <title>Our Clients &amp; Sectors | BRM Power Electricals Services</title>
        <meta
          name="description"
          content="Trusted MV & HV switchgear manufacturing, supply, and commissioning partner for industrial plants, utilities, and electrical OEMs across Maharashtra & India."
        />
      </Head>

      <div className="relative flex flex-col items-center overflow-hidden bg-white min-h-[90vh]">
        {/* Reusable Ambient Glow */}
        <AmbientGlow />

        {/* Continuous Tech Ticker */}
        <TechTicker />

        {/* Reusable Page Hero */}
        <PageHero
          badge="Partnership & Trust"
          title={<>Industries &amp; <span className="text-gradient">Client Trust</span></>}
          description="Supporting industrial facilities, MSEDCL utility metering setups, panel builders, and transformer OEMs with tested MV/HV switchgears and responsive after-sales service."
        />

        {/* Partner Logos Grid */}
        <section className="w-full max-w-7xl mx-auto px-6 py-12 relative z-10 border-t border-neutral-200">
          <p className="text-center text-xs font-bold uppercase tracking-widest text-neutral-500 mb-12">
            Trusted Switchgear &amp; Service Partner Across Industrial Sectors
          </p>
          <div className="grid grid-cols-2 md:grid-cols-6 gap-4 sm:gap-6 items-center justify-items-center">
            {partnerLogos.map((logo, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="w-full text-center py-5 px-4 rounded-xl border border-neutral-200 bg-neutral-50 text-neutral-800 hover:border-brand-500 hover:bg-white hover:text-brand-600 transition-all duration-300 shadow-xs select-none"
              >
                <span className="font-extrabold text-base md:text-lg block">{logo}</span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 mt-0.5 block">
                  OEM Partner
                </span>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Testimonials Grid */}
        <section className="section-alt w-full py-20 relative z-10">
          <div className="max-w-7xl mx-auto px-6">
            <h2 className="text-2xl md:text-3xl font-extrabold text-neutral-900 mb-4 text-center">
              Client Feedback
            </h2>
            <p className="text-neutral-600 max-w-xl mx-auto text-sm text-center mb-14">
              Hear directly from production engineers and manufacturing supervisors.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {testimonials.map((t, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: i * 0.12, ease: "easeOut" }}
                  className="glass-card p-8 rounded-2xl flex flex-col justify-between bg-white relative"
                >
                  <div
                    className={`absolute -top-4 left-6 w-8 h-8 rounded-full border flex items-center justify-center ${i % 2 === 0
                      ? "bg-brand-50 border-brand-100"
                      : "bg-leaf-50 border-leaf-100"
                      }`}
                  >
                    <Quote className={`w-4 h-4 ${i % 2 === 0 ? "text-brand-500" : "text-leaf-600"}`} />
                  </div>
                  <p className="text-sm text-neutral-600 leading-relaxed italic mb-6 mt-2">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <div>
                    <h4 className="text-neutral-900 font-bold text-sm">{t.author}</h4>
                    <p className="text-xs text-neutral-500 mt-0.5">{t.role}</p>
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
