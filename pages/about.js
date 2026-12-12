import Head from "next/head";
import { Shield, Award, HeartHandshake, Lightbulb, Users, Wrench, Activity, Building2, Landmark } from "lucide-react";
import { motion } from "framer-motion";
import AmbientGlow from "@/components/AmbientGlow";
import PageHero from "@/components/PageHero";
import TechTicker from "@/components/TechTicker";
import { useSiteSettings } from "@/lib/siteSettingsContext";

export default function About() {
  const { settings } = useSiteSettings();
  const leadership = settings.leadership || [];
  const aboutStory = settings.aboutStory || [];

  const coreValues = [
    {
      icon: <Shield className="w-6 h-6 text-brand-500" />,
      title: "Safety",
      description: "We prioritize the safety of our employees, customers, and work environment across every panel & switchgear job.",
    },
    {
      icon: <Award className="w-6 h-6 text-leaf-600" />,
      title: "Professional Development",
      description: "We continuously enhance our engineering knowledge and testing skills to deliver dependable industrial solutions.",
    },
    {
      icon: <HeartHandshake className="w-6 h-6 text-brand-500" />,
      title: "Confidence",
      description: "We build lasting customer relationships through trust, integrity, transparent QA, and reliable service.",
    },
    {
      icon: <Lightbulb className="w-6 h-6 text-leaf-600" />,
      title: "Innovation",
      description: "We embrace practical engineering improvements and continuously upgrade our switchgear manufacturing & testing.",
    },
    {
      icon: <Users className="w-6 h-6 text-brand-500" />,
      title: "Community",
      description: "We believe in contributing positively to the industrial & local communities we serve in Chhatrapati Sambhajinagar.",
    },
  ];

  const capabilities = [
    {
      category: "Manufacturing",
      items: [
        "MV Vacuum Contactors (up to 24 kV, 1000 A)",
        "Closing & Tripping Coils for Vacuum Contactors",
        "Electrical Panels (PCC, MCC, PLC, HT/LT APFC Panels, Servo Controlled Voltage Stabilizers)",
        "Special Purpose Machines (SPM)",
        "DC & AC Drive Panels",
        "LT Distribution Boxes, Street Light Boxes & Electrical Boxes",
      ],
    },
    {
      category: "Supply & Trading",
      items: [
        "Spare parts for all makes of vacuum contactors",
        "MSEDCL approved Metering Cubicle",
        "Spare parts for LT/HT circuit breakers",
        "LT/HT APFC panels, CTs, PTs",
        "Electrical & Electronic materials supply",
      ],
    },
    {
      category: "Services",
      items: [
        "LT/HT APFC panel erection & commissioning",
        "Electrical troubleshooting & maintenance services",
        "Complete Electrical & Electronics Solutions",
      ],
    },
  ];

  const infrastructureList = [
    "Closing Coil manufacturing",
    "Vacuum Contactor assembly & setting",
    "Electrical wiring & busbar assembly",
    "Assembly unit & outside paint shop with pre-treatment plant",
    "Testing & Quality Control Unit",
  ];

  const testingEquipment = [
    "Power & Harmonic Analyzer",
    "Primary & Secondary Injection Test Setups",
    "AC High Pot (up to 50 kV)",
    "Contact Resistance Meter",
    "Megger",
    "Earth Tester & Advanced Instruments",
  ];

  const orgDetails = [
    ["Organization Name", "BRM Power Electricals Services"],
    ["Nature of Organization", "Partnership (Micro Enterprise)"],
    ["Business Activity", "MV & HV Switchgears Sales & Services, Transformer Spares"],
    ["MSME Registration No.", "UDYAM-MH-04-0308859"],
    ["PAN", "ABHFB1775D"],
    ["GST No.", "27ABHFB1775D1ZK"],
    ["Contact Person", "Gokul Patil"],
    ["Mobile", settings.callPhone || "+91 8793522953"],
    ["Email", settings.emailPrimary || "brm_power@rediffmail.com"],
    ["Work Address", settings.address],
  ];

  const bankDetails = [
    ["Account Title", "BRM Power Electricals Services"],
    ["Bank Name", "Axis Bank Ltd, MIDC Waluj Branch – 431136"],
    ["Account Type", "Current Account"],
    ["Account No.", "926020029268378"],
    ["IFSC Code", "UTIB0001213"],
  ];

  return (
    <>
      <Head>
        <title>About Us | BRM Power Electricals Services</title>
        <meta
          name="description"
          content="Learn about BRM Power Electricals Services in MIDC Waluj, Chhatrapati Sambhaji Nagar — MV & HV switchgears up to 24 kV 1000 A, panels, MSEDCL metering cubicles, 50 kV testing, and organization profile."
        />
      </Head>

      <div className="relative flex flex-col items-center overflow-hidden bg-white min-h-[90vh]">
        {/* Reusable Ambient Glow */}
        <AmbientGlow />

        {/* Continuous Tech Ticker */}
        <TechTicker />

        {/* Reusable Page Hero */}
        <PageHero
          badge="Company Profile"
          title={<>BRM Power Electricals Services <br /><span className="text-gradient">Quality Work | Reliable Service</span></>}
          description="Established in December 2025 in Chhatrapati Sambhajinagar (Aurangabad), dedicated to reliable MV & HV switchgear manufacturing, supply, and after-sales electrical services."
        />

        {/* Story / Mission & Vision Section */}
        <section className="section-alt w-full py-16 md:py-20 relative z-10">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="flex flex-col gap-5"
            >
              <h2 className="text-2xl md:text-3xl font-extrabold text-neutral-900 tracking-tight">
                About Our Company
              </h2>
              <div className="flex flex-wrap gap-2">
                {["Est. Dec 2025", "MIDC Waluj, Aurangabad", "MSME: UDYAM-MH-04-0308859", "GST: 27ABHFB1775D1ZK"].map((milestone) => (
                  <span
                    key={milestone}
                    className="px-3 py-1 rounded-full bg-white border border-brand-200 text-[11px] font-bold text-brand-700 shadow-2xs"
                  >
                    {milestone}
                  </span>
                ))}
              </div>
              {aboutStory.map((paragraph, idx) => (
                <p key={idx} className="text-neutral-600 leading-relaxed text-sm">
                  {paragraph}
                </p>
              ))}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="flex flex-col gap-5"
            >
              <div className="glass-card p-7 rounded-2xl flex flex-col gap-4 bg-white">
                <h3 className="text-lg font-bold text-neutral-900">Our Mission</h3>
                <p className="text-neutral-600 text-sm leading-relaxed">
                  Our mission is to provide the highest quality electrical products and services while maintaining the highest standards of safety, reliability, and customer satisfaction. We follow strict quality assurance and safety practices to ensure every project is completed efficiently and professionally.
                </p>
              </div>
              <div className="glass-card p-7 rounded-2xl flex flex-col gap-4 bg-white">
                <h3 className="text-lg font-bold text-neutral-900">Our Vision</h3>
                <blockquote className="border-l-4 border-brand-500 pl-4 italic text-neutral-700 text-sm leading-relaxed">
                  &ldquo;{settings.aboutVisionQuote}&rdquo;
                </blockquote>
                <p className="text-xs text-neutral-500 font-medium">
                  — {settings.aboutVisionAuthor}
                </p>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Manufacturing, Supply & Services Scope */}
        <section className="w-full max-w-7xl mx-auto px-6 py-16 md:py-20 relative z-10">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-extrabold text-neutral-900 mb-3">
              Manufacturing, Supply &amp; Services Scope
            </h2>
            <p className="text-neutral-600 max-w-2xl mx-auto text-sm">
              Comprehensive MV &amp; HV electrical solutions from custom panels and vacuum contactors to site commissioning.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {capabilities.map((cap, idx) => (
              <div key={cap.category} className="glass-card rounded-2xl p-6 bg-white flex flex-col gap-4">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${idx === 1 ? "bg-leaf-500" : "bg-brand-500"}`}
                  />
                  <h3 className="text-lg font-bold text-neutral-900">{cap.category}</h3>
                </div>
                <ul className="space-y-2.5 text-xs sm:text-sm text-neutral-600">
                  {cap.items.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="text-brand-500 font-bold mt-0.5">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Infrastructure & Testing Equipment */}
        <section className="section-alt w-full py-16 md:py-20 relative z-10">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="glass-card rounded-2xl p-7 bg-white flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-500">
                  <Wrench className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-neutral-900">In-House Infrastructure</h3>
                  <p className="text-xs text-neutral-500">MIDC Waluj manufacturing &amp; assembly setup</p>
                </div>
              </div>
              <ul className="space-y-2.5 text-sm text-neutral-600 mt-1">
                {infrastructureList.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="text-brand-500 font-bold">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="glass-card rounded-2xl p-7 bg-white flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-leaf-50 border border-leaf-100 flex items-center justify-center text-leaf-600">
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-neutral-900">Testing &amp; Quality Control Equipment</h3>
                  <p className="text-xs text-neutral-500">Verified electrical performance &amp; safety checks</p>
                </div>
              </div>
              <ul className="space-y-2.5 text-sm text-neutral-600 mt-1">
                {testingEquipment.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="text-leaf-600 font-bold">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Core Values Section */}
        <section className="w-full max-w-7xl mx-auto px-6 py-16 md:py-20 relative z-10">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-extrabold text-neutral-900 mb-3">
              Our Core Values
            </h2>
            <p className="text-neutral-600 max-w-xl mx-auto text-sm">
              Five principles guiding our engineering, customer partnerships, and workplace safety.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {coreValues.map((value, i) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.06, ease: "easeOut" }}
                className="glass-card p-6 rounded-xl flex flex-col gap-4 bg-white"
              >
                <div
                  className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${i % 2 === 0 ? "bg-brand-50 border-brand-100" : "bg-leaf-50 border-leaf-100"
                    }`}
                >
                  {value.icon}
                </div>
                <h3 className="text-base font-bold text-neutral-900">{value.title}</h3>
                <p className="text-xs text-neutral-600 leading-relaxed">
                  {value.description}
                </p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Organization & Bank Details (for Vendor Approval) */}
        <section className="section-alt w-full py-16 md:py-20 relative z-10">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="glass-card rounded-2xl p-7 bg-white">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-500">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-neutral-900">Organization Details</h3>
                  <p className="text-xs text-neutral-500">Registered Vendor &amp; Statutory Credentials</p>
                </div>
              </div>
              <dl className="divide-y divide-neutral-100 text-xs sm:text-sm">
                {orgDetails.map(([label, val]) => (
                  <div key={label} className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                    <dt className="font-semibold text-neutral-500 shrink-0">{label}</dt>
                    <dd className="text-neutral-900 font-medium sm:text-right">{val}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="flex flex-col gap-6">
              <div className="glass-card rounded-2xl p-7 bg-white">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 rounded-xl bg-leaf-50 border border-leaf-100 flex items-center justify-center text-leaf-600">
                    <Landmark className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-neutral-900">Banking Details</h3>
                    <p className="text-xs text-neutral-500">For vendor registration &amp; official payments</p>
                  </div>
                </div>
                <dl className="divide-y divide-neutral-100 text-xs sm:text-sm">
                  {bankDetails.map(([label, val]) => (
                    <div key={label} className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                      <dt className="font-semibold text-neutral-500 shrink-0">{label}</dt>
                      <dd className="text-neutral-900 font-medium sm:text-right">{val}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              {leadership.length > 0 && (
                <div className="grid grid-cols-1 gap-4">
                  {leadership.map((member, i) => (
                    <div
                      key={i}
                      className="glass-card p-6 rounded-2xl flex items-center gap-5 bg-white"
                    >
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-brand-500 to-leaf-500 flex items-center justify-center text-xl font-bold text-white shadow-sm shrink-0">
                        {member.initials}
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-neutral-900">{member.name}</h3>
                        <p className="text-xs font-semibold text-brand-600">{member.role}</p>
                        <p className="text-xs text-neutral-600 leading-relaxed mt-1.5">
                          {member.bio}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
