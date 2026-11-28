import { useState, useEffect } from "react";
import Link from "next/link";
import Head from "next/head";
import { ArrowRight, Download, ShieldCheck, Wrench, Layers, Truck } from "lucide-react";
import { motion } from "framer-motion";
import AmbientGlow from "@/components/AmbientGlow";
import ProductCard from "@/components/ProductCard";
import RFQSection from "@/components/RFQSection";
import TechTicker from "@/components/TechTicker";
import { fetchProductsWithFallback, getDocumentViewerUrl } from "@/lib/productsClient";
import { useSiteSettings } from "@/lib/siteSettingsContext";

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

  return (
    <>
      <Head>
        <title>UV Enterprise | Transformer & Power Supply Components India</title>
        <meta name="description" content="UV Enterprise is India's trusted manufacturer and trade distributor of high-quality transformer bobbins, EI silicon laminations, ferrite cores, and copper wires." />
      </Head>

      <div className="relative flex flex-col items-center overflow-hidden bg-white">
        {/* Ambient background glow */}
        <AmbientGlow />

        {/* Continuous Tech Ticker */}
        <TechTicker />

        {/* Hero Section */}
        <section className="w-full bg-slate-900 relative z-10 pt-16 pb-16 md:pt-24 md:pb-24 overflow-hidden">
          {/* Blueprint background grid and plus signs */}
          <div className="absolute inset-0 opacity-5 pointer-events-none">
            <div className="w-full h-full bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem]" />
          </div>

          {/* Floating plus signs and crosshairs */}
          <motion.div
            animate={{
              y: [0, -15, 0],
              rotate: [0, 90, 0],
              opacity: [0.15, 0.35, 0.15]
            }}
            transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-12 left-12 text-slate-500 font-light text-2xl hidden md:block select-none"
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
            className="absolute bottom-16 right-16 text-slate-500 font-light text-3xl hidden md:block select-none"
          >
            +
          </motion.div>
          <motion.div
            animate={{
              x: [0, 15, 0],
              opacity: [0.12, 0.28, 0.12]
            }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-1/3 right-1/4 text-slate-500 font-light text-xl hidden md:block select-none"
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
            className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"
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
            className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"
          />
          
          <div className="max-w-7xl mx-auto px-6 flex flex-col items-center text-center relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/15 border border-blue-400/30 text-blue-200 text-xs font-bold tracking-wide mb-6"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
              <span>ISO 9001:2015 Certified • Chhatrapati Sambhajinagar</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="text-4xl md:text-6xl font-extrabold tracking-tight text-white max-w-4xl leading-[1.15] mb-6"
            >
              Precision-Engineered Components for{" "}
              <span className="text-gradient-light">Transformers & Power Supplies</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
              className="text-base md:text-lg text-slate-300 max-w-2xl leading-relaxed mb-8"
            >
              UV Enterprise is India&apos;s trusted manufacturer and trade distributor of high-quality transformer bobbins, EI silicon laminations, ferrite cores, and copper wires.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto"
            >
              <Link
                href="/contact"
                className="group w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full text-base font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
              >
                <span>Contact Us</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              {settings.brochureUrl ? (
                <a
                  href={getDocumentViewerUrl(settings.brochureUrl, settings.brochureName || "UV_Enterprise_Brochure.pdf")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full text-base font-semibold border border-slate-700 hover:border-slate-500 hover:bg-slate-800 text-white shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-slate-400 group-hover:text-white group-hover:scale-110 transition-all" />
                  <span>Download Brochure</span>
                </a>
              ) : (
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    // Fallback sample brochure when no custom brochure PDF is uploaded in Site Settings
                    const link = document.createElement("a");
                    link.href = "data:application/pdf;base64,JVBERi0xLjQKJSDi48ckNTQgMCBvYmoKPDwKL1R5cGUgL0NhdGFsb2cKL1BhZ2VzIDIgMCBSCj4+CmVuZG9iagoyIDAgb2JqCjw8Ci9UeXBlIC9QYWdlcwovS2lkcyBbIDMgMCBSIF0KL0NvdW50IDEKPj4KZW5kb2JqCjMgMCBvYmoKPDwKL1R5cGUgL1BhZ2UKL1BhcmVudCAyIDAgUgovTWVkaWFCb3ggWyAwIDAgNTk1IDg0MiBdCi9SZXNvdXJjZXMgPDwKL0ZvbnQgPDwKL0YxIDQgMCBSCj4+Cj4+Ci9Db250ZW50cyA1IDAgUgo+PgplbmRvYmoKNCAwIG9iago8PAovVHlwZSAvRm9udAovU3VidHlwZSAvVHlwZTEKL0Jhc2VGb250IC9IZWx2ZXRpY2EtQm9sZAo+PgplbmRvYmoKNSUgRG9jdW1lbnQgQ29udGVudAo1IDAgb2JqCjw8Ci9MZW5ndGggNzMKPj4Kc3RyZWFtCkJUCi9GMSAyNCBUZgoxMCAwIDAgMTAgNTAgNzAwIFRkCihVViBFbnRlcnByaXNlIFByb2R1Y3QgQ2F0YWxvZyBCcm9jaHVyZSkgVGoKRVQKZW5kc3RyZWFtCmVuZG9iagp4cmVmCjAgNgowMDAwMDAwMDAwIDY1NTM1IGYgCjAwMDAwMDAwMTUgMDAwMDAgbiAKMDAwMDAwMDA2OCAwMDAwMCBuIAowMDAwMDAwMTIxIDAwMDAwIGYgCjAwMDAwMDAyNjIgMDAwMDAgbiAKMDAwMDAwMDMyNSAwMDAwMCBuIAp0cmFpbGVyCjw8Ci9TaXplIDYKL1Jvb3QgMSAwIFIKPj4Kc3RhcnR4cmVmCjQ0OQolJUVPRgo=";
                    link.download = "UV_Enterprise_Product_Brochure.pdf";
                    link.click();
                  }}
                  className="group w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full text-base font-semibold border border-slate-700 hover:border-slate-500 hover:bg-slate-800 text-white shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-slate-400 group-hover:text-white group-hover:scale-110 transition-all" />
                  <span>Download Brochure</span>
                </a>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.55 }}
              className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-400 font-medium"
            >
              <span>In-House Injection Molding</span>
              <span className="hidden sm:inline text-slate-600">•</span>
              <span>Pan-India OEM Dispatch</span>
              <span className="hidden sm:inline text-slate-600">•</span>
              <span>24h Quotation Turnaround</span>
            </motion.div>
          </div>
        </section>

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
                <div className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-1.5 font-sans tracking-tight">
                  {stat.value}
                </div>
                <div className="text-xs md:text-sm text-slate-500 font-semibold tracking-wide">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Core Manufacturing & Trading Grid */}
        <section className="w-full max-w-7xl mx-auto px-6 py-16 md:py-20 relative z-10">
          <div className="text-center mb-12 md:mb-14">
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4">
              Our Core Manufacturing & Trading Portfolio
            </h2>
            <p className="text-slate-600 max-w-xl mx-auto text-sm">
              High-grade components manufactured and traded to support transformer assembly, power grids, and electrical distribution setups.
            </p>
          </div>

          {loading && products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-slate-400">
              <div className="w-8 h-8 rounded-full border-4 border-blue-600 border-t-transparent animate-spin mb-4" />
              <p className="text-sm">Loading product catalogue...</p>
            </div>
          ) : (
            <>
              {products.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                  {products.map((product, i) => (
                    <ProductCard key={product._id || product.id} product={product} index={i} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-slate-500 text-sm bg-slate-50 border border-dashed border-slate-200 rounded-2xl">
                  Explore our full range of transformer and power supply components in the catalog.
                </div>
              )}

              <div className="mt-12 flex justify-center">
                <Link
                  href="/products"
                  className="group inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-bold border-2 border-slate-300 hover:border-blue-600 hover:bg-blue-50 text-slate-800 hover:text-blue-600 shadow-xs transition-all duration-200"
                >
                  <span>View All Products</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </>
          )}
        </section>

        {/* Why Choose UV Enterprise Capabilities Strip */}
        <section className="w-full max-w-7xl mx-auto px-6 pb-16 md:pb-20 relative z-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: Wrench,
                title: "Custom Mold Tooling",
                desc: "Precision injection molding for standard and custom multi-pin bobbins.",
              },
              {
                icon: Layers,
                title: "Virgin Dielectric Grades",
                desc: "Nylon 66, PBT & glass-filled polymers built for high thermal ratings.",
              },
              {
                icon: ShieldCheck,
                title: "BIS & ISO Tested",
                desc: "Consistent permeability and thickness tolerances across every batch.",
              },
              {
                icon: Truck,
                title: "OEM Buffer Stock",
                desc: "Scheduled dispatches across India from our MIDC Waluj facility.",
              },
            ].map(({ icon: Icon, title, desc }, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 flex items-start gap-3.5"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{title}</h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Reusable RFQ Contact Form Section */}
        <RFQSection />
      </div>
    </>
  );
}
