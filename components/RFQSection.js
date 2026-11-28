import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { CheckCircle, AlertCircle, Send, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

export default function RFQSection() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    const productParam = router.query?.product;
    if (typeof productParam === "string" && productParam.trim()) {
      queueMicrotask(() => {
        setFormData((prev) =>
          prev.message.trim()
            ? prev
            : {
                ...prev,
                message: `Interested in: ${productParam.trim()}\nQuantity / Specifications: `,
              }
        );
      });
    }
  }, [router.query?.product]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();
      if (result.success) {
        setSubmitSuccess(true);
        setFormData({ name: "", email: "", phone: "", company: "", message: "" });
        setTimeout(() => setSubmitSuccess(false), 5000);
      } else {
        setSubmitError("Failed to submit inquiry: " + (result.error || "Unknown error"));
      }
    } catch (err) {
      setSubmitError("An error occurred: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const contactFields = [
    { id: "name", label: "Contact Person", type: "text", placeholder: "e.g. Anil Kumar" },
    { id: "email", label: "Official Email", type: "email", placeholder: "e.g. purchase@company.com" },
    { id: "phone", label: "Mobile / GST (Optional)", type: "text", placeholder: "e.g. +91 99887 76655" },
    { id: "company", label: "Company Name", type: "text", placeholder: "e.g. Apex Electricals Ltd", required: true },
  ];

  const qualityPoints = [
    "Response to specifications within 1 business day",
    "Custom plastic bobbin mold design studios",
    "BIS standard lamination and insulation supplies",
    "Active buffer stock planning for regular OEM clients",
  ];

  return (
    <section className="section-alt w-full py-14 md:py-20 relative z-10">
      <div className="max-w-7xl mx-auto px-4 md:px-6 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* Left Column: Guarantees & Technical Details (hidden on mobile, visible on desktop) */}
          <div className="hidden lg:flex lg:col-span-5 flex-col gap-6 animate-fade-in">
            <div className="hero-badge mb-2 inline-flex self-start">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Technical Specifications</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Partner with India&apos;s Precision Component Manufacturers
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              Submit your technical drawings, dimensions, or custom bobbin designs. Our engineering and manufacturing desk in Chhatrapati Sambhajinagar reviews all requests within 24 hours.
            </p>
            
            <div className="flex flex-col gap-3.5 mt-2">
              {qualityPoints.map((point, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle className="w-3.5 h-3.5 text-blue-600" />
                  </div>
                  <span className="text-slate-700 text-xs font-semibold">{point}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Form Container */}
          <div className="lg:col-span-7 w-full">
            <div className="lg:hidden text-center mb-6">
              <div className="hero-badge mb-3 inline-flex">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Request Quotation</span>
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                Partner with UV Enterprise
              </h2>
              <p className="text-xs text-slate-600 mt-1.5">
                Get technical pricing estimates within 24 hours.
              </p>
            </div>
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="glass-card rounded-2xl p-5 sm:p-6 md:p-8 bg-white shadow-md"
            >
              <h3 className="text-lg font-bold text-slate-900 mb-5">Submit Pricing Request</h3>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {contactFields.map((field) => (
                    <div key={field.id} className="flex flex-col gap-1">
                      <label htmlFor={field.id} className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                        {field.label}
                      </label>
                      <input
                        type={field.type}
                        id={field.id}
                        name={field.id}
                        required={field.required !== false && field.id !== "phone"}
                        value={formData[field.id]}
                        onChange={handleChange}
                        placeholder={field.placeholder}
                        className="form-input"
                      />
                    </div>
                  ))}
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="message" className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                    Specification Details
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    rows="3"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Specify dimensions (e.g., EI-33 pattern, stack thickness, SWG size, or blueprint requirements)..."
                    className="form-input resize-none text-xs"
                  />
                </div>

                {submitSuccess && (
                  <div className="flex items-center gap-3 bg-green-50 border border-green-200 text-green-700 px-3.5 py-3 rounded-xl text-xs">
                    <CheckCircle className="w-4 h-4 shrink-0" />
                    <span>Quote request logged! Our sales desk will email you detailed estimates within 24 hours.</span>
                  </div>
                )}

                {submitError && (
                  <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 px-3.5 py-3 rounded-xl text-xs">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{submitError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-sm disabled:opacity-50 disabled:pointer-events-none transition-all cursor-pointer text-xs mt-2"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                      <span>Submitting specifications...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Submit RFQ</span>
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
}
