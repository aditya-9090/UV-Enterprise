import Head from "next/head";
import { Target, Award, Shield, Milestone } from "lucide-react";
import { motion } from "framer-motion";
import AmbientGlow from "@/components/AmbientGlow";
import PageHero from "@/components/PageHero";
import TechTicker from "@/components/TechTicker";

export default function About() {
  const values = [
    {
      icon: <Award className="w-6 h-6 text-blue-600" />,
      title: "Dimensional Tolerance",
      description: "Our injection molding tools operate with micrometric precision, ensuring bobbins fit winding spindles flawlessly.",
    },
    {
      icon: <Target className="w-6 h-6 text-blue-600" />,
      title: "High Dielectric Ratings",
      description: "We use only virgin materials (Nylon 66, PBT, Glass-filled) to satisfy high thermal and insulation benchmarks.",
    },
    {
      icon: <Shield className="w-6 h-6 text-blue-600" />,
      title: "Indian Standards Compliance",
      description: "Our magnetic laminations and copper wires satisfy BIS requirements and standard IS transformer testing practices.",
    },
    {
      icon: <Milestone className="w-6 h-6 text-blue-600" />,
      title: "Agile Production & Trading",
      description: "We buffer structural safety stock for core customers, shielding electrical OEMs from volatile raw material cycles.",
    },
  ];

  const leadership = [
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
  ];

  return (
    <>
      <Head>
        <title>About Us | UV Enterprise</title>
        <meta name="description" content="Learn about the journey, values, manufacturing standards, and management of UV Enterprise, Chhatrapati Sambhajinagar." />
      </Head>

      <div className="relative flex flex-col items-center overflow-hidden bg-white min-h-[90vh]">
        {/* Reusable Ambient Glow */}
        <AmbientGlow />

        {/* Continuous Tech Ticker */}
        <TechTicker />

        {/* Reusable Page Hero */}
        <PageHero 
          badge="Our Journey"
          title={<>Powering Transformer Builders <br /><span className="text-gradient">With Precision Parts</span></>}
          description="From a small tooling trading firm to a trusted multi-component manufacturer and trade distributor, UV Enterprise is an industry benchmark in electrical supplies."
        />

        {/* Story / Mission Section */}
        <section className="section-alt w-full py-20 relative z-10">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="flex flex-col gap-6"
            >
              <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
                Our Growth Story
              </h2>
              <p className="text-slate-600 leading-relaxed text-sm">
                Established in 2008 in Chhatrapati Sambhajinagar, Maharashtra, UV Enterprise started as a trade partner for local winding shops, distributing copper wire and polyester insulation sheets. Recognizing a persistent shortage of quality plastic bobbins in exact specifications, we established our own precision plastic injection molding facility in 2014.
              </p>
              <p className="text-slate-600 leading-relaxed text-sm">
                Today, we serve transformer OEMs, SMPS manufacturers, and electrical repair units across India. By offering both in-house manufacturing for custom plastic bobbins and robust trading divisions for CRGO laminations, toroids, and ferrite cores, we serve as a one-stop-shop for coil-winding manufacturers.
              </p>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="glass-card p-8 rounded-2xl flex flex-col gap-6 bg-white"
            >
              <h3 className="text-xl font-bold text-slate-900">Our Vision</h3>
              <blockquote className="border-l-4 border-blue-600 pl-4 italic text-slate-700 text-sm leading-relaxed">
                "To be India's premier component partner for power magnetics, known for providing outstanding structural tolerance, high temperature-resistant bobbins, and dependable trade distribution."
              </blockquote>
              <p className="text-xs text-slate-500">
                — Rajesh Patel, Managing Director
              </p>
            </motion.div>
          </div>
        </section>

        {/* Core Values Section */}
        <section className="w-full max-w-7xl mx-auto px-6 py-24 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mb-4">
              Our Core Quality Principles
            </h2>
            <p className="text-slate-600 max-w-xl mx-auto text-sm">
              These manufacturing values underpin our output for electrical OEMs daily.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 35 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.08, ease: "easeOut" }}
                className="glass-card p-6 rounded-xl flex flex-col gap-5 bg-white"
              >
                <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
                  {value.icon}
                </div>
                <h3 className="text-base font-bold text-slate-900">{value.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {value.description}
                </p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Leadership Section */}
        <section className="section-alt w-full py-24 relative z-10">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mb-4">
                Our Founders
              </h2>
              <p className="text-slate-600 max-w-xl mx-auto text-sm">
                Driving engineering excellence and supply reliability for electrical component trading.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {leadership.map((member, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: i * 0.12, ease: "easeOut" }}
                  className="glass-card p-8 rounded-2xl flex flex-col gap-5 text-center items-center bg-white"
                >
                  <div className="w-20 h-20 rounded-full bg-blue-600 flex items-center justify-center text-2xl font-bold text-white shadow-md mb-2">
                    {member.initials}
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">{member.name}</h3>
                  <p className="text-sm font-semibold text-blue-600">{member.role}</p>
                  <p className="text-xs text-slate-600 leading-relaxed max-w-xs mt-1">
                    {member.bio}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
