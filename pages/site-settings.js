import { useState, useEffect, useRef } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import {
  Save,
  CheckCircle,
  LogOut,
  Upload,
  FileText,
  ExternalLink,
  X,
  Plus,
  Trash2,
  Phone,
  Users,
  Building2,
  BarChart3,
} from "lucide-react";
import AdminTabs from "@/components/AdminTabs";
import { DEFAULT_SITE_SETTINGS, mergeSiteSettings } from "@/lib/defaultSiteSettings";
import { useSiteSettings } from "@/lib/siteSettingsContext";
import { getDocumentViewerUrl } from "@/lib/productsClient";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

function computeInitials(name) {
  return String(name || "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

export default function SiteSettingsPage() {
  const router = useRouter();
  const { setSettings } = useSiteSettings();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [form, setForm] = useState(DEFAULT_SITE_SETTINGS);
  const [activeTab, setActiveTab] = useState("brochure");
  const [newLogoName, setNewLogoName] = useState("");
  const [newTickerItem, setNewTickerItem] = useState("");
  const [brochureFile, setBrochureFile] = useState(null);
  const [brochurePreviewUrl, setBrochurePreviewUrl] = useState("");
  const [removeBrochure, setRemoveBrochure] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const blobUrlRef = useRef("");

  useEffect(() => {
    const auth = sessionStorage.getItem("admin_auth");
    if (auth !== "true") {
      router.push("/admin");
      return;
    }

    let ignore = false;
    queueMicrotask(() => {
      if (!ignore) setIsAuthenticated(true);
    });

    fetch("/api/settings")
      .then((res) => res.json())
      .then((json) => {
        if (!ignore && json.success && json.data) {
          setForm(mergeSiteSettings(json.data));
        }
      })
      .catch(() => {
        try {
          const cached = localStorage.getItem("uv_site_settings");
          if (!ignore && cached) setForm(mergeSiteSettings(JSON.parse(cached)));
        } catch {
          // ignore
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [router]);

  useEffect(() => {
    return () => {
      if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
    };
  }, []);

  const handleBrochurePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
    const nextBlob = URL.createObjectURL(file);
    blobUrlRef.current = nextBlob;
    setBrochureFile(file);
    setBrochurePreviewUrl(nextBlob);
    setRemoveBrochure(false);
  };

  const handleClearPickedBrochure = () => {
    const input = document.getElementById("brochureFile");
    if (input) input.value = "";
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = "";
    }
    setBrochureFile(null);
    setBrochurePreviewUrl("");
  };

  const handleAddPartnerLogo = () => {
    const trimmed = newLogoName.trim();
    if (!trimmed) return;
    setForm((prev) => ({
      ...prev,
      partnerLogos: [...(prev.partnerLogos || []), trimmed],
    }));
    setNewLogoName("");
  };

  const handleAddTickerItem = () => {
    const trimmed = newTickerItem.trim();
    if (!trimmed) return;
    setForm((prev) => ({
      ...prev,
      tickerItems: [...(prev.tickerItems || []), trimmed.toUpperCase()],
    }));
    setNewTickerItem("");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");
    setSaveSuccess(false);

    try {
      const cleanedLeadership = (form.leadership || [])
        .filter((m) => m.name.trim())
        .map((m) => ({
          ...m,
          initials: (m.initials || computeInitials(m.name)).slice(0, 3),
        }));

      const cleanedTestimonials = (form.testimonials || []).filter(
        (t) => t.quote.trim() && t.author.trim()
      );

      const cleanedStory = (form.aboutStory || []).map((p) => p.trim()).filter(Boolean);
      const cleanedLogos = (form.partnerLogos || []).map((l) => l.trim()).filter(Boolean);
      const cleanedStats = (form.homeStats || []).filter((s) => s.value.trim() && s.label.trim());
      const cleanedTicker = (form.tickerItems || []).map((t) => t.trim()).filter(Boolean);

      const normalizedPayload = {
        ...form,
        partnerLogos: cleanedLogos,
        testimonials: cleanedTestimonials,
        aboutStory: cleanedStory.length > 0 ? cleanedStory : DEFAULT_SITE_SETTINGS.aboutStory,
        leadership: cleanedLeadership,
        homeStats: cleanedStats.length > 0 ? cleanedStats : DEFAULT_SITE_SETTINGS.homeStats,
        tickerItems: cleanedTicker.length > 0 ? cleanedTicker : DEFAULT_SITE_SETTINGS.tickerItems,
      };

      let res;
      if (brochureFile) {
        const fd = new FormData();
        fd.append("brochure", brochureFile);
        fd.append("callPhone", normalizedPayload.callPhone);
        fd.append("whatsappNumber", normalizedPayload.whatsappNumber);
        fd.append("whatsappMessage", normalizedPayload.whatsappMessage);
        fd.append("emailPrimary", normalizedPayload.emailPrimary);
        fd.append("emailSecondary", normalizedPayload.emailSecondary);
        fd.append("address", normalizedPayload.address);
        fd.append("linkedinUrl", normalizedPayload.linkedinUrl);
        fd.append("twitterUrl", normalizedPayload.twitterUrl);
        fd.append("googleMapsUrl", normalizedPayload.googleMapsUrl);
        fd.append("googleMapsEmbedUrl", normalizedPayload.googleMapsEmbedUrl);
        fd.append("pdf1Label", normalizedPayload.pdf1Label);
        fd.append("pdf2Label", normalizedPayload.pdf2Label);
        fd.append("useGlobalPdfLabels", String(normalizedPayload.useGlobalPdfLabels));
        fd.append("aboutVisionQuote", normalizedPayload.aboutVisionQuote);
        fd.append("aboutVisionAuthor", normalizedPayload.aboutVisionAuthor);
        fd.append("partnerLogos", JSON.stringify(normalizedPayload.partnerLogos));
        fd.append("testimonials", JSON.stringify(normalizedPayload.testimonials));
        fd.append("aboutStory", JSON.stringify(normalizedPayload.aboutStory));
        fd.append("leadership", JSON.stringify(normalizedPayload.leadership));
        fd.append("homeStats", JSON.stringify(normalizedPayload.homeStats));
        fd.append("tickerItems", JSON.stringify(normalizedPayload.tickerItems));
        res = await fetch("/api/settings", { method: "PUT", body: fd });
      } else {
        res = await fetch("/api/settings", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...normalizedPayload, removeBrochure }),
        });
      }

      const json = await res.json();
      if (!json.success) {
        throw new Error(json.error || "Failed to save settings.");
      }

      const nextSettings = mergeSiteSettings(json.data);
      setForm(nextSettings);
      setSettings(nextSettings);
      localStorage.setItem("uv_site_settings", JSON.stringify(nextSettings));
      handleClearPickedBrochure();
      setRemoveBrochure(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("admin_auth");
    router.push("/admin");
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-white">
        <div className="w-10 h-10 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />
      </div>
    );
  }

  const activeBrochureUrl = brochureFile
    ? brochurePreviewUrl
    : !removeBrochure && form.brochureUrl
    ? getDocumentViewerUrl(form.brochureUrl, form.brochureName || "UV_Enterprise_Brochure.pdf")
    : "";
  const activeBrochureName = brochureFile
    ? brochureFile.name
    : !removeBrochure && form.brochureUrl
    ? form.brochureName || "Company Brochure (PDF)"
    : "";
  const isBrochureOversize = brochureFile && brochureFile.size > MAX_FILE_SIZE;

  return (
    <>
      <Head>
        <title>Site Settings | UV Enterprise Admin</title>
        <meta name="description" content="Configure brochure PDF, contact details, clients, testimonials, and company info." />
      </Head>

      <div className="relative flex flex-col items-center bg-slate-50/50 min-h-screen">
        {/* Header */}
        <section className="w-full bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-6 pt-12 pb-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <div>
                <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
                  Site <span className="text-gradient">Settings</span>
                </h1>
                <p className="text-slate-500 text-sm mt-1">
                  Manage your company brochure PDF, contact numbers, clients, testimonials, and About page details
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
                <button
                  type="submit"
                  form="site-settings-form"
                  disabled={loading || saving || isBrochureOversize}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-xs disabled:opacity-50 disabled:pointer-events-none transition-all cursor-pointer text-sm"
                >
                  {saving ? (
                    <>
                      <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-red-200 hover:bg-red-50 text-red-600 font-bold transition-all cursor-pointer text-sm"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            </div>

            <AdminTabs active="settings" />
          </div>
        </section>

        {/* Form Body */}
        <section className="w-full max-w-5xl mx-auto px-6 py-10 flex-1">
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="w-8 h-8 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />
            </div>
          ) : (
            <form id="site-settings-form" onSubmit={handleSave} className="flex flex-col gap-6">
              {/* Section Switcher Tabs */}
              <div className="flex flex-wrap items-center gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-xs">
                {[
                  { id: "brochure", label: "Brochure & PDFs", icon: FileText },
                  { id: "contact", label: "Contact & Maps", icon: Phone },
                  { id: "home", label: "Home Page", icon: BarChart3 },
                  { id: "clients", label: "Clients", icon: Users },
                  { id: "about", label: "About Us", icon: Building2 },
                ].map(({ id, label, icon: Icon }) => {
                  const isActive = activeTab === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setActiveTab(id)}
                      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        isActive
                          ? "bg-blue-600 text-white shadow-xs"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>

              {saveSuccess && (
                <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-sm font-medium">
                  <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>Site settings saved and live across your website!</span>
                </div>
              )}

              {errorMsg && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                  {errorMsg}
                </div>
              )}

              {/* TAB 1: Brochure & Product PDF Labels */}
              {activeTab === "brochure" && (
                <div className="flex flex-col gap-6">
                  <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-xs flex flex-col gap-4">
                <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
                  <Upload className="w-5 h-5 text-blue-600" />
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Home Page Brochure PDF</h2>
                    <p className="text-xs text-slate-500">
                      Replaces the &ldquo;Download Brochure&rdquo; button on the home page (stored in Cloudinary)
                    </p>
                  </div>
                </div>

                <input
                  type="file"
                  id="brochureFile"
                  accept=".pdf,application/pdf"
                  onChange={handleBrochurePick}
                  className="form-input py-2 file:mr-4 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />

                {activeBrochureName && (
                  <div
                    className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs ${
                      isBrochureOversize
                        ? "bg-red-50 border-red-200 text-red-700"
                        : "bg-slate-50 border-slate-200 text-slate-700"
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                      <span className="font-semibold truncate">{activeBrochureName}</span>
                      {isBrochureOversize && <span className="font-bold text-red-600">(Exceeds 10 MB limit)</span>}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {activeBrochureUrl && (
                        <a
                          href={activeBrochureUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-blue-600 text-blue-600 font-semibold"
                        >
                          <span>Open</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      {brochureFile ? (
                        <button
                          type="button"
                          onClick={handleClearPickedBrochure}
                          className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                          title="Cancel selected file"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setRemoveBrochure(true)}
                          className="px-2.5 py-1 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 font-semibold cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                )}
                  </div>

                  {/* Product Card PDF Labels */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-xs flex flex-col gap-4">
                    <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
                      <FileText className="w-5 h-5 text-blue-600" />
                      <div>
                        <h2 className="text-lg font-bold text-slate-900">Product Card PDF Button Labels</h2>
                        <p className="text-xs text-slate-500">
                          Controls the text shown on the two PDF download links on product cards instead of raw uploaded filenames
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                          PDF 1 Button Label
                        </label>
                        <input
                          type="text"
                          value={form.pdf1Label}
                          onChange={(e) => setForm((p) => ({ ...p, pdf1Label: e.target.value }))}
                          placeholder="Technical Datasheet"
                          className="form-input text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                          PDF 2 Button Label
                        </label>
                        <input
                          type="text"
                          value={form.pdf2Label}
                          onChange={(e) => setForm((p) => ({ ...p, pdf2Label: e.target.value }))}
                          placeholder="Specification Drawing"
                          className="form-input text-xs"
                        />
                      </div>
                    </div>

                    <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 cursor-pointer">
                      <div>
                        <span className="text-xs font-bold text-slate-800 block">
                          Use these global labels on all product cards
                        </span>
                        <span className="text-[11px] text-slate-500">
                          Overrides per-product uploaded filenames (e.g. raw .pdf names) everywhere
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        checked={form.useGlobalPdfLabels !== false}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, useGlobalPdfLabels: e.target.checked }))
                        }
                        className="w-4 h-4 accent-blue-600 rounded cursor-pointer shrink-0"
                      />
                    </label>
                  </div>
                </div>
              )}

              {/* TAB 2: Contact, WhatsApp & Social Links */}
              {activeTab === "contact" && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-xs flex flex-col gap-5">
                <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
                  <Phone className="w-5 h-5 text-blue-600" />
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Contact, WhatsApp & Social Links</h2>
                    <p className="text-xs text-slate-500">Updates the floating Call/WhatsApp buttons, Footer, and Contact page</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                      Call Phone Number
                    </label>
                    <input
                      type="text"
                      value={form.callPhone}
                      onChange={(e) => setForm((p) => ({ ...p, callPhone: e.target.value }))}
                      className="form-input"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                      WhatsApp Number
                    </label>
                    <input
                      type="text"
                      value={form.whatsappNumber}
                      onChange={(e) => setForm((p) => ({ ...p, whatsappNumber: e.target.value }))}
                      className="form-input"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                      Primary Email
                    </label>
                    <input
                      type="email"
                      value={form.emailPrimary}
                      onChange={(e) => setForm((p) => ({ ...p, emailPrimary: e.target.value }))}
                      className="form-input"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                      Secondary Email (Optional)
                    </label>
                    <input
                      type="email"
                      value={form.emailSecondary}
                      onChange={(e) => setForm((p) => ({ ...p, emailSecondary: e.target.value }))}
                      className="form-input"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                      LinkedIn URL (Optional)
                    </label>
                    <input
                      type="url"
                      value={form.linkedinUrl}
                      onChange={(e) => setForm((p) => ({ ...p, linkedinUrl: e.target.value }))}
                      placeholder="https://linkedin.com/company/..."
                      className="form-input"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                      Twitter / X URL (Optional)
                    </label>
                    <input
                      type="url"
                      value={form.twitterUrl}
                      onChange={(e) => setForm((p) => ({ ...p, twitterUrl: e.target.value }))}
                      placeholder="https://twitter.com/..."
                      className="form-input"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                    Default WhatsApp Greeting Message
                  </label>
                  <input
                    type="text"
                    value={form.whatsappMessage}
                    onChange={(e) => setForm((p) => ({ ...p, whatsappMessage: e.target.value }))}
                    className="form-input"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                    Office / Plant Address
                  </label>
                  <textarea
                    rows={2}
                    value={form.address}
                    onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                    className="form-input resize-none"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                      Google Maps Directions Link (Optional)
                    </label>
                    <input
                      type="url"
                      value={form.googleMapsUrl}
                      onChange={(e) => setForm((p) => ({ ...p, googleMapsUrl: e.target.value }))}
                      placeholder="https://maps.app.goo.gl/... (auto-generated from address if empty)"
                      className="form-input text-xs"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                      Google Maps Embed URL or &lt;iframe&gt; (Optional)
                    </label>
                    <input
                      type="text"
                      value={form.googleMapsEmbedUrl}
                      onChange={(e) => setForm((p) => ({ ...p, googleMapsEmbedUrl: e.target.value }))}
                      placeholder="Paste Google Maps embed URL or <iframe> (auto-uses address if empty)"
                      className="form-input text-xs"
                    />
                  </div>
                </div>
              </div>
              )}

              {/* TAB 4: Clients & Testimonials */}
              {activeTab === "clients" && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-xs flex flex-col gap-6">
                <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
                  <Users className="w-5 h-5 text-blue-600" />
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Clients & Testimonials</h2>
                    <p className="text-xs text-slate-500">Displayed on the Clients & Partners page</p>
                  </div>
                </div>

                {/* Partner Brands */}
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">
                    Partner Brands
                  </label>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {(form.partnerLogos || []).map((logo, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700"
                      >
                        <span>{logo}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setForm((p) => ({
                              ...p,
                              partnerLogos: p.partnerLogos.filter((_, i) => i !== idx),
                            }))
                          }
                          className="text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2 max-w-md">
                    <input
                      type="text"
                      value={newLogoName}
                      onChange={(e) => setNewLogoName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddPartnerLogo();
                        }
                      }}
                      placeholder="Add client / brand name..."
                      className="form-input py-2 text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleAddPartnerLogo}
                      className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 cursor-pointer shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>

                {/* Testimonials */}
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Client Testimonials
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((p) => ({
                          ...p,
                          testimonials: [...(p.testimonials || []), { quote: "", author: "", role: "" }],
                        }))
                      }
                      className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Testimonial</span>
                    </button>
                  </div>

                  {(form.testimonials || []).map((item, idx) => (
                    <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col gap-3">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-slate-500">Testimonial #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setForm((p) => ({
                              ...p,
                              testimonials: p.testimonials.filter((_, i) => i !== idx),
                            }))
                          }
                          className="text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        placeholder="Client quote..."
                        value={item.quote}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            testimonials: p.testimonials.map((t, i) =>
                              i === idx ? { ...t, quote: e.target.value } : t
                            ),
                          }))
                        }
                        className="form-input text-xs resize-none"
                      />
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <input
                          type="text"
                          placeholder="Client name"
                          value={item.author}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              testimonials: p.testimonials.map((t, i) =>
                                i === idx ? { ...t, author: e.target.value } : t
                              ),
                            }))
                          }
                          className="form-input text-xs"
                        />
                        <input
                          type="text"
                          placeholder="Role / Company"
                          value={item.role}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              testimonials: p.testimonials.map((t, i) =>
                                i === idx ? { ...t, role: e.target.value } : t
                              ),
                            }))
                          }
                          className="form-input text-xs"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              )}

              {/* TAB 5: About Story, Vision & Founders */}
              {activeTab === "about" && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-xs flex flex-col gap-5">
                <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
                  <Building2 className="w-5 h-5 text-blue-600" />
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">About Us: Story, Vision & Founders</h2>
                    <p className="text-xs text-slate-500">Displayed on the About Us page</p>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                    Growth Story Paragraphs (separate paragraphs with a blank line)
                  </label>
                  <textarea
                    rows={5}
                    value={(form.aboutStory || []).join("\n\n")}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        aboutStory: e.target.value.split(/\n\s*\n/),
                      }))
                    }
                    className="form-input text-xs leading-relaxed"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                      Vision Quote
                    </label>
                    <textarea
                      rows={3}
                      value={form.aboutVisionQuote}
                      onChange={(e) => setForm((p) => ({ ...p, aboutVisionQuote: e.target.value }))}
                      className="form-input text-xs resize-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                      Vision Author / Title
                    </label>
                    <input
                      type="text"
                      value={form.aboutVisionAuthor}
                      onChange={(e) => setForm((p) => ({ ...p, aboutVisionAuthor: e.target.value }))}
                      className="form-input text-xs"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Founders / Leadership
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((p) => ({
                          ...p,
                          leadership: [...(p.leadership || []), { name: "", role: "", bio: "", initials: "" }],
                        }))
                      }
                      className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Member</span>
                    </button>
                  </div>

                  {(form.leadership || []).map((member, idx) => (
                    <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col gap-3">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-slate-500">Leader #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setForm((p) => ({
                              ...p,
                              leadership: p.leadership.filter((_, i) => i !== idx),
                            }))
                          }
                          className="text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <input
                          type="text"
                          placeholder="Full Name"
                          value={member.name}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              leadership: p.leadership.map((m, i) =>
                                i === idx ? { ...m, name: e.target.value } : m
                              ),
                            }))
                          }
                          className="form-input text-xs"
                        />
                        <input
                          type="text"
                          placeholder="Role / Designation"
                          value={member.role}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              leadership: p.leadership.map((m, i) =>
                                i === idx ? { ...m, role: e.target.value } : m
                              ),
                            }))
                          }
                          className="form-input text-xs"
                        />
                        <input
                          type="text"
                          placeholder="Initials (e.g. RP)"
                          maxLength={3}
                          value={member.initials}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              leadership: p.leadership.map((m, i) =>
                                i === idx ? { ...m, initials: e.target.value.toUpperCase() } : m
                              ),
                            }))
                          }
                          className="form-input text-xs"
                        />
                      </div>
                      <textarea
                        rows={2}
                        placeholder="Short bio..."
                        value={member.bio}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            leadership: p.leadership.map((m, i) =>
                              i === idx ? { ...m, bio: e.target.value } : m
                            ),
                          }))
                        }
                        className="form-input text-xs resize-none"
                      />
                    </div>
                  ))}
                </div>
              </div>
              )}

              {/* TAB 3: Home Stats & Tech Ticker */}
              {activeTab === "home" && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-xs flex flex-col gap-6">
                <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
                  <BarChart3 className="w-5 h-5 text-blue-600" />
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Home Page Stats & Tech Ticker</h2>
                    <p className="text-xs text-slate-500">
                      Update the 4 highlight numbers on the home page and the scrolling certification/component ticker
                    </p>
                  </div>
                </div>

                {/* Home Stats */}
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Highlight Stat Cards
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((p) => ({
                          ...p,
                          homeStats: [...(p.homeStats || []), { value: "", label: "" }],
                        }))
                      }
                      className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Stat</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {(form.homeStats || []).map((stat, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center gap-2"
                      >
                        <div className="w-full sm:w-28 shrink-0">
                          <input
                            type="text"
                            placeholder="Value (e.g. 15+)"
                            value={stat.value}
                            onChange={(e) =>
                              setForm((p) => ({
                                ...p,
                                homeStats: p.homeStats.map((s, i) =>
                                  i === idx ? { ...s, value: e.target.value } : s
                                ),
                              }))
                            }
                            className="form-input text-xs font-bold"
                          />
                        </div>
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          <input
                            type="text"
                            placeholder="Label (e.g. Years of Trust)"
                            value={stat.label}
                            onChange={(e) =>
                              setForm((p) => ({
                                ...p,
                                homeStats: p.homeStats.map((s, i) =>
                                  i === idx ? { ...s, label: e.target.value } : s
                                ),
                              }))
                            }
                            className="form-input text-xs"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setForm((p) => ({
                                ...p,
                                homeStats: p.homeStats.filter((_, i) => i !== idx),
                              }))
                            }
                            className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer shrink-0"
                            title="Remove stat"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tech Ticker Items */}
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">
                    Scrolling Tech Ticker Items
                  </label>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {(form.tickerItems || []).map((item, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 border border-blue-200 text-xs font-bold text-blue-800"
                      >
                        <span>{item}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setForm((p) => ({
                              ...p,
                              tickerItems: p.tickerItems.filter((_, i) => i !== idx),
                            }))
                          }
                          className="text-blue-400 hover:text-red-600 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2 max-w-md">
                    <input
                      type="text"
                      value={newTickerItem}
                      onChange={(e) => setNewTickerItem(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddTickerItem();
                        }
                      }}
                      placeholder="Add certification or product highlight..."
                      className="form-input py-2 text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleAddTickerItem}
                      className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 cursor-pointer shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>
              </div>
              )}

              {/* Sticky Save Bar */}
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={saving || isBrochureOversize}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-sm disabled:opacity-50 disabled:pointer-events-none transition-all cursor-pointer text-sm"
                >
                  {saving ? (
                    <>
                      <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                      <span>Saving Settings...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>Save Site Settings</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </>
  );
}
