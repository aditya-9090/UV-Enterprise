import Head from "next/head";
import { Quote } from "lucide-react";
import { motion } from "framer-motion";
import AmbientGlow from "@/components/AmbientGlow";
import PageHero from "@/components/PageHero";
import TechTicker from "@/components/TechTicker";

const testimonials = [
  {
    quote: "UV Enterprise has been our go-to bobbin manufacturer for the last 6 years. Their dimensional accuracy on multi-pin terminal bobbins is absolute.",
    author: "Karan Sharma",
    role: "Production Lead at Servotronics India",
  },
  {
    quote: "The Mn-Zn ferrite cores we source from UV Enterprise meet consistent permeability specs across batches, drastically reducing stabilizer failures.",
    author: "Dr. Anil Menon",
    role: "Engineering Director, Power Solutions Division",
  },
  {
    quote: "Amit and Rajesh's team helped us design a custom 16-pin transformer bobbin. Tooling took just 3 weeks and has been running smoothly ever since.",
    author: "Ritu Goel",
    role: "Proprietor at Indo-Coils Electricals",
  },
];

const partnerLogos = [
  "V-Guard", "Luminous", "Havells", "Bajaj Electricals", "Microtek", "Exide",
];

export default function Clients() {
  return (
    <>
      <Head>
        <title>Our Clients & Partners | UV Enterprise</title>
        <meta name="description" content="Trusted component partner for India's leading transformer manufacturers, SMPS OEM partners, and electrical brands." />
      </Head>

      <div className="relative flex flex-col items-center overflow-hidden bg-white min-h-[90vh]">
        {/* Reusable Ambient Glow */}
        <AmbientGlow />

        {/* Continuous Tech Ticker */}
        <TechTicker />

        {/* Reusable Page Hero */}
        <PageHero 
          badge="Partnership & Trust"
          title={<>Our Trusted <span className="text-gradient">Clients & Partners</span></>}
          description="Supplying precision electrical components to leading stabilizer manufacturers, SMPS OEMs, and heavy transformer coil winders across India."
        />

        {/* Partner Logos Grid */}
        <section className="w-full max-w-7xl mx-auto px-6 py-12 relative z-10 border-t border-slate-200">
          <p className="text-center text-xs font-bold uppercase tracking-widest text-slate-500 mb-12">
            Trusted Component Partner for Key Electrical Brands
          </p>
          <div className="grid grid-cols-2 md:grid-cols-6 gap-8 items-center justify-items-center">
            {partnerLogos.map((logo, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="w-full text-center py-6 px-4 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 font-extrabold text-base md:text-lg select-none hover:border-blue-600 hover:bg-white hover:text-blue-600 transition-all duration-300 shadow-sm"
              >
                {logo}
              </motion.div>
            ))}
          </div>
        </section>

        {/* Testimonials Grid */}
        <section className="section-alt w-full py-20 relative z-10">
          <div className="max-w-7xl mx-auto px-6">
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mb-4 text-center">
              Client Feedback
            </h2>
            <p className="text-slate-600 max-w-xl mx-auto text-sm text-center mb-14">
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
                  <div className="absolute -top-4 left-6 w-8 h-8 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center">
                    <Quote className="w-4 h-4 text-blue-600" />
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed italic mb-6 mt-2">
                    "{t.quote}"
                  </p>
                  <div>
                    <h4 className="text-slate-900 font-bold text-sm">{t.author}</h4>
                    <p className="text-xs text-slate-500 mt-0.5">{t.role}</p>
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
