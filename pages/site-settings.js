import { useState, useEffect, useRef } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import {
  Save,
  CheckCircle,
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
  Images,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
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

function SiteDocumentCard({
  inputId,
  title,
  description,
  accept = ".pdf,application/pdf",
  pickedFile,
  activeUrl,
  activeName,
  isOversize,
  onPick,
  onClearPicked,
  onRemoveExisting,
}) {
  const isImage = Boolean(
    (pickedFile && String(pickedFile.type || "").startsWith("image/")) ||
      /\.(png|jpe?g|webp|gif|svg)(\?|$)/i.test(`${activeName || ""} ${activeUrl || ""}`)
  );

  return (
    <div className="bg-white rounded-2xl border border-neutral-200 p-6 md:p-8 shadow-xs flex flex-col gap-4">
      <div className="flex items-center gap-2.5 border-b border-neutral-100 pb-4">
        <Upload className="w-5 h-5 text-brand-500" />
        <div>
          <h2 className="text-lg font-bold text-neutral-900">{title}</h2>
          <p className="text-xs text-neutral-500">{description}</p>
        </div>
      </div>

      <input
        type="file"
        id={inputId}
        accept={accept}
        onChange={onPick}
        className="form-input py-2 file:mr-4 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100"
      />

      {activeName && (
        <div
          className={`flex flex-col gap-3 rounded-xl border px-3.5 py-3 text-xs ${
            isOversize
              ? "bg-red-50 border-red-200 text-red-700"
              : "bg-neutral-50 border-neutral-200 text-neutral-700"
          }`}
        >
          {isImage && activeUrl && (
            <div className="w-full max-h-48 rounded-lg border border-neutral-200 bg-white p-2 flex items-center justify-center overflow-hidden">
              <img
                src={activeUrl}
                alt={activeName}
                className="max-h-44 w-auto object-contain rounded"
              />
            </div>
          )}

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              {isImage ? (
                <Images className="w-4 h-4 text-brand-500 shrink-0" />
              ) : (
                <FileText className="w-4 h-4 text-brand-500 shrink-0" />
              )}
              <span className="font-semibold truncate">{activeName}</span>
              {isOversize && <span className="font-bold text-red-600">(Exceeds 10 MB limit)</span>}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {activeUrl && (
                <a
                  href={activeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-neutral-200 hover:border-brand-500 text-brand-600 font-semibold"
                >
                  <span>Open</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
              {pickedFile ? (
                <button
                  type="button"
                  onClick={onClearPicked}
                  className="p-1 text-neutral-400 hover:text-red-600 cursor-pointer"
                  title="Cancel selected file"
                >
                  <X className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onRemoveExisting}
                  className="px-2.5 py-1 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 font-semibold cursor-pointer"
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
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
  const [profileFile, setProfileFile] = useState(null);
  const [profilePreviewUrl, setProfilePreviewUrl] = useState("");
  const [removeProfile, setRemoveProfile] = useState(false);
  const [uploadingSlides, setUploadingSlides] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const blobUrlRef = useRef("");
  const profileBlobUrlRef = useRef("");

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
      if (profileBlobUrlRef.current) URL.revokeObjectURL(profileBlobUrlRef.current);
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

  const handleProfilePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (profileBlobUrlRef.current) URL.revokeObjectURL(profileBlobUrlRef.current);
    const nextBlob = URL.createObjectURL(file);
    profileBlobUrlRef.current = nextBlob;
    setProfileFile(file);
    setProfilePreviewUrl(nextBlob);
    setRemoveProfile(false);
  };

  const handleClearPickedProfile = () => {
    const input = document.getElementById("profileFile");
    if (input) input.value = "";
    if (profileBlobUrlRef.current) {
      URL.revokeObjectURL(profileBlobUrlRef.current);
      profileBlobUrlRef.current = "";
    }
    setProfileFile(null);
    setProfilePreviewUrl("");
  };

  const handleSlidesUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const oversized = files.find((f) => f.size > MAX_FILE_SIZE);
    if (oversized) {
      setErrorMsg(`Image "${oversized.name}" exceeds the 10 MB upload limit.`);
      e.target.value = "";
      return;
    }

    setUploadingSlides(true);
    setErrorMsg("");
    setSaveSuccess(false);

    try {
      const fd = new FormData();
      files.forEach((file) => fd.append("slides", file));

      const res = await fetch("/api/settings/slides", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!json.success) {
        throw new Error(json.error || "Failed to upload slide images.");
      }

      const uploadedList = Array.isArray(json.slides) ? json.slides : [];
      const nextSettings = json.data
        ? mergeSiteSettings(json.data)
        : mergeSiteSettings({
          ...form,
          homeSlides: [...(form.homeSlides || []), ...uploadedList],
        });

      setForm(nextSettings);
      setSettings(nextSettings);
      localStorage.setItem("uv_site_settings", JSON.stringify(nextSettings));
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setUploadingSlides(false);
      e.target.value = "";
    }
  };

  const handleMoveSlide = (index, direction) => {
    const targetIndex = index + direction;
    setForm((prev) => {
      const list = [...(prev.homeSlides || [])];
      if (targetIndex < 0 || targetIndex >= list.length) return prev;
      [list[index], list[targetIndex]] = [list[targetIndex], list[index]];
      return { ...prev, homeSlides: list };
    });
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
      const cleanedSlides = (form.homeSlides || [])
        .filter((s) => s && typeof s.url === "string" && s.url.trim())
        .map((s) => ({
          url: s.url.trim(),
          caption: (s.caption || "").trim(),
        }));
      const cleanedTicker = (form.tickerItems || []).map((t) => t.trim()).filter(Boolean);

      const normalizedPayload = {
        ...form,
        partnerLogos: cleanedLogos,
        testimonials: cleanedTestimonials,
        aboutStory: cleanedStory.length > 0 ? cleanedStory : DEFAULT_SITE_SETTINGS.aboutStory,
        leadership: cleanedLeadership,
        homeStats: cleanedStats.length > 0 ? cleanedStats : DEFAULT_SITE_SETTINGS.homeStats,
        homeSlides: cleanedSlides,
        tickerItems: cleanedTicker.length > 0 ? cleanedTicker : DEFAULT_SITE_SETTINGS.tickerItems,
      };

      let res;
      if (brochureFile || profileFile) {
        const fd = new FormData();
        if (brochureFile) fd.append("brochure", brochureFile);
        if (profileFile) fd.append("profile", profileFile);
        fd.append("removeBrochure", String(removeBrochure));
        fd.append("removeProfile", String(removeProfile));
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
        fd.append("homeSlides", JSON.stringify(normalizedPayload.homeSlides));
        fd.append("tickerItems", JSON.stringify(normalizedPayload.tickerItems));
        res = await fetch("/api/settings", { method: "PUT", body: fd });
      } else {
        res = await fetch("/api/settings", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...normalizedPayload, removeBrochure, removeProfile }),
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
      handleClearPickedProfile();
      setRemoveBrochure(false);
      setRemoveProfile(false);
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
        <div className="w-10 h-10 rounded-full border-4 border-brand-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  const activeBrochureUrl = brochureFile
    ? brochurePreviewUrl
    : !removeBrochure && form.brochureUrl
      ? getDocumentViewerUrl(form.brochureUrl, form.brochureName || "BRM_Power_Brochure.pdf")
      : "";
  const activeBrochureName = brochureFile
    ? brochureFile.name
    : !removeBrochure && form.brochureUrl
      ? form.brochureName || "Company Brochure (PDF)"
      : "";
  const isBrochureOversize = brochureFile && brochureFile.size > MAX_FILE_SIZE;

  const activeProfileUrl = profileFile
    ? profilePreviewUrl
    : !removeProfile && form.profileUrl
      ? getDocumentViewerUrl(form.profileUrl, form.profileName || "BRM_Power_Profile.pdf")
      : "";
  const activeProfileName = profileFile
    ? profileFile.name
    : !removeProfile && form.profileUrl
      ? form.profileName || "Company Profile (PDF)"
      : "";
  const isProfileOversize = profileFile && profileFile.size > MAX_FILE_SIZE;

  return (
    <>
      <Head>
        <title>Site Settings | BRM Power Admin</title>
        <meta name="description" content="Configure brochure PDF, company profile PDF, home page sliding gallery, contact details, clients, testimonials, and company info." />
      </Head>

      <AdminLayout
        active="settings"
        title="Site Settings"
        subtitle="Manage brochure & profile PDFs, home slider images, contact channels, maps, clients & About Us"
        onLogout={handleLogout}
        actions={
          <button
            type="submit"
            form="site-settings-form"
            disabled={loading || saving || uploadingSlides || isBrochureOversize || isProfileOversize}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold shadow-xs disabled:opacity-50 disabled:pointer-events-none transition-all cursor-pointer text-xs"
          >
            {saving ? (
              <>
                <div className="w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" />
                <span>Save Changes</span>
              </>
            )}
          </button>
        }
      >
        <div>
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="w-8 h-8 rounded-full border-4 border-brand-500 border-t-transparent animate-spin" />
            </div>
          ) : (
            <form
              id="site-settings-form"
              onSubmit={handleSave}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
            >
              {/* Left Vertical Sub-Nav on Desktop / Pill Bar on Mobile */}
              <div className="lg:col-span-3 lg:sticky lg:top-24 flex flex-wrap lg:flex-col gap-1.5 bg-white p-2.5 rounded-2xl border border-neutral-200 shadow-xs">
                {[
                  { id: "brochure", label: "Brochure & Profile", icon: FileText },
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
                      className={`inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer lg:w-full text-left ${isActive
                        ? "bg-brand-500 text-white shadow-xs"
                        : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
                        }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Right Content Panel */}
              <div className="lg:col-span-9 flex flex-col gap-6">
                {saveSuccess && (
                  <div className="flex items-center gap-3 bg-leaf-50 border border-leaf-200 text-leaf-800 px-4 py-3 rounded-xl text-sm font-medium">
                    <CheckCircle className="w-5 h-5 text-leaf-600 shrink-0" />
                    <span>Site settings saved and live across your website!</span>
                  </div>
                )}

                {errorMsg && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                    {errorMsg}
                  </div>
                )}

                {/* TAB 1: Brochure, Profile & Product PDF Labels */}
                {activeTab === "brochure" && (
                  <div className="flex flex-col gap-6">
                    <SiteDocumentCard
                      inputId="brochureFile"
                      title="Home Page Brochure PDF"
                      description='Replaces the "Download Brochure" button on the home page (stored in Cloudinary)'
                      pickedFile={brochureFile}
                      activeUrl={activeBrochureUrl}
                      activeName={activeBrochureName}
                      isOversize={isBrochureOversize}
                      onPick={handleBrochurePick}
                      onClearPicked={handleClearPickedBrochure}
                      onRemoveExisting={() => setRemoveBrochure(true)}
                    />

                    <SiteDocumentCard
                      inputId="profileFile"
                      title="Company Profile (PDF or Image)"
                      description='Replaces the "Download Profile" button on the home page — supports PDF or images such as JPG, PNG, WebP (stored in Cloudinary)'
                      accept="image/*,.pdf,application/pdf"
                      pickedFile={profileFile}
                      activeUrl={activeProfileUrl}
                      activeName={activeProfileName}
                      isOversize={isProfileOversize}
                      onPick={handleProfilePick}
                      onClearPicked={handleClearPickedProfile}
                      onRemoveExisting={() => setRemoveProfile(true)}
                    />

                    {/* Product Card PDF Labels */}
                    <div className="bg-white rounded-2xl border border-neutral-200 p-6 md:p-8 shadow-xs flex flex-col gap-4">
                      <div className="flex items-center gap-2.5 border-b border-neutral-100 pb-4">
                        <FileText className="w-5 h-5 text-brand-500" />
                        <div>
                          <h2 className="text-lg font-bold text-neutral-900">Product Card PDF Button Labels</h2>
                          <p className="text-xs text-neutral-500">
                            Controls the text shown on the two PDF download links on product cards instead of raw uploaded filenames
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider block mb-1.5">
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
                          <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider block mb-1.5">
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

                      <label className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-neutral-50/70 px-4 py-3 cursor-pointer">
                        <div>
                          <span className="text-xs font-bold text-neutral-800 block">
                            Use these global labels on all product cards
                          </span>
                          <span className="text-[11px] text-neutral-500">
                            Overrides per-product uploaded filenames (e.g. raw .pdf names) everywhere
                          </span>
                        </div>
                        <input
                          type="checkbox"
                          checked={form.useGlobalPdfLabels !== false}
                          onChange={(e) =>
                            setForm((p) => ({ ...p, useGlobalPdfLabels: e.target.checked }))
                          }
                          className="w-4 h-4 accent-brand-500 rounded cursor-pointer shrink-0"
                        />
                      </label>
                    </div>
                  </div>
                )}

                {/* TAB 2: Contact, WhatsApp & Social Links */}
                {activeTab === "contact" && (
                  <div className="bg-white rounded-2xl border border-neutral-200 p-6 md:p-8 shadow-xs flex flex-col gap-5">
                    <div className="flex items-center gap-2.5 border-b border-neutral-100 pb-4">
                      <Phone className="w-5 h-5 text-brand-500" />
                      <div>
                        <h2 className="text-lg font-bold text-neutral-900">Contact, WhatsApp & Social Links</h2>
                        <p className="text-xs text-neutral-500">Updates the floating Call/WhatsApp buttons, Footer, and Contact page</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider block mb-1.5">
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
                        <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider block mb-1.5">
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
                        <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider block mb-1.5">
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
                        <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider block mb-1.5">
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
                        <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider block mb-1.5">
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
                        <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider block mb-1.5">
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
                      <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider block mb-1.5">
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
                      <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider block mb-1.5">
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
                        <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider block mb-1.5">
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
                        <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider block mb-1.5">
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

                {/* TAB 3: Home Page (Continuous Sliding Images + Stats + Tech Ticker) */}
                {activeTab === "home" && (
                  <div className="flex flex-col gap-6">
                    {/* Home Page Continuous Sliding Images */}
                    <div className="bg-white rounded-2xl border border-neutral-200 p-6 md:p-8 shadow-xs flex flex-col gap-5">
                      <div className="flex items-center justify-between gap-3 border-b border-neutral-100 pb-4 flex-wrap">
                        <div className="flex items-center gap-2.5">
                          <Images className="w-5 h-5 text-brand-500" />
                          <div>
                            <h2 className="text-lg font-bold text-neutral-900">Home Page Sliding Images</h2>
                            <p className="text-xs text-neutral-500">
                              Upload images to continuously slide in the top showcase carousel on the Home page
                            </p>
                          </div>
                        </div>

                        <label
                          htmlFor="homeSlideFiles"
                          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white shadow-xs transition-all cursor-pointer ${uploadingSlides
                            ? "bg-neutral-400 pointer-events-none"
                            : "bg-brand-500 hover:bg-brand-600"
                            }`}
                        >
                          {uploadingSlides ? (
                            <>
                              <div className="w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                              <span>Uploading...</span>
                            </>
                          ) : (
                            <>
                              <Upload className="w-3.5 h-3.5" />
                              <span>Upload Images</span>
                            </>
                          )}
                        </label>
                        <input
                          id="homeSlideFiles"
                          type="file"
                          accept="image/*"
                          multiple
                          disabled={uploadingSlides}
                          onChange={handleSlidesUpload}
                          className="hidden"
                        />
                      </div>

                      {(form.homeSlides || []).length === 0 ? (
                        <div className="rounded-xl border border-dashed border-neutral-200 bg-neutral-50/70 py-10 px-4 text-center">
                          <Images className="w-8 h-8 text-neutral-300 mx-auto mb-2" />
                          <p className="text-xs font-semibold text-neutral-600">No sliding images uploaded yet</p>
                          <p className="text-[11px] text-neutral-400 mt-1">
                            Click &ldquo;Upload Images&rdquo; above to select one or more photos (JPG, PNG, WebP up to 10 MB each).
                          </p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                          {(form.homeSlides || []).map((slide, idx) => (
                            <div
                              key={`${idx}-${slide.url}`}
                              className="rounded-xl border border-neutral-200 bg-neutral-50/60 p-3 flex flex-col gap-2.5"
                            >
                              <div className="w-full h-32 rounded-lg overflow-hidden bg-white border border-neutral-200 relative">
                                <img
                                  src={slide.url}
                                  alt={slide.caption || `Slide ${idx + 1}`}
                                  className="w-full h-full object-cover"
                                />
                                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/65 text-white text-[10px] font-bold">
                                  #{idx + 1}
                                </span>
                              </div>

                              <input
                                type="text"
                                placeholder="Optional caption (e.g. Injection Molding Line)"
                                value={slide.caption || ""}
                                onChange={(e) =>
                                  setForm((p) => ({
                                    ...p,
                                    homeSlides: (p.homeSlides || []).map((s, i) =>
                                      i === idx ? { ...s, caption: e.target.value } : s
                                    ),
                                  }))
                                }
                                className="form-input py-1.5 text-xs"
                              />

                              <div className="flex items-center justify-between gap-2 pt-0.5">
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    disabled={idx === 0}
                                    onClick={() => handleMoveSlide(idx, -1)}
                                    className="p-1.5 rounded-lg border border-neutral-200 bg-white text-neutral-600 hover:border-brand-500 hover:text-brand-600 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                                    title="Move left"
                                  >
                                    <ArrowLeft className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={idx === (form.homeSlides || []).length - 1}
                                    onClick={() => handleMoveSlide(idx, 1)}
                                    className="p-1.5 rounded-lg border border-neutral-200 bg-white text-neutral-600 hover:border-brand-500 hover:text-brand-600 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                                    title="Move right"
                                  >
                                    <ArrowRight className="w-3.5 h-3.5" />
                                  </button>
                                </div>

                                <button
                                  type="button"
                                  onClick={() =>
                                    setForm((p) => ({
                                      ...p,
                                      homeSlides: (p.homeSlides || []).filter((_, i) => i !== idx),
                                    }))
                                  }
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 bg-white text-red-600 hover:bg-red-50 text-[11px] font-bold cursor-pointer"
                                  title="Remove slide"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  <span>Remove</span>
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {(form.homeSlides || []).length > 0 && (
                        <p className="text-[11px] text-neutral-500">
                          New uploads go live automatically. Click <strong>Save Changes</strong> after editing captions, reordering, or removing slides.
                        </p>
                      )}
                    </div>

                    {/* Home Page Stats & Tech Ticker */}
                    <div className="bg-white rounded-2xl border border-neutral-200 p-6 md:p-8 shadow-xs flex flex-col gap-6">
                      <div className="flex items-center gap-2.5 border-b border-neutral-100 pb-4">
                        <BarChart3 className="w-5 h-5 text-brand-500" />
                        <div>
                          <h2 className="text-lg font-bold text-neutral-900">Home Page Stats & Tech Ticker</h2>
                          <p className="text-xs text-neutral-500">
                            Update the 4 highlight numbers on the home page and the scrolling certification/component ticker
                          </p>
                        </div>
                      </div>

                      {/* Home Stats */}
                      <div className="flex flex-col gap-3">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">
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
                            className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:underline cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Stat</span>
                          </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {(form.homeStats || []).map((stat, idx) => (
                            <div
                              key={idx}
                              className="p-3.5 rounded-xl border border-neutral-200 bg-neutral-50/50 flex flex-col sm:flex-row sm:items-center gap-2"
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
                                  className="p-1.5 text-neutral-400 hover:text-red-600 cursor-pointer shrink-0"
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
                        <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider block mb-2">
                          Scrolling Tech Ticker Items
                        </label>
                        <div className="flex flex-wrap gap-2 mb-3">
                          {(form.tickerItems || []).map((item, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-50 border border-brand-200 text-xs font-bold text-brand-800"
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
                                className="text-brand-400 hover:text-red-600 cursor-pointer"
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
                            className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[#1e1e1e] text-white text-xs font-bold hover:bg-neutral-800 cursor-pointer shrink-0"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 4: Clients & Testimonials */}
                {activeTab === "clients" && (
                  <div className="bg-white rounded-2xl border border-neutral-200 p-6 md:p-8 shadow-xs flex flex-col gap-6">
                    <div className="flex items-center gap-2.5 border-b border-neutral-100 pb-4">
                      <Users className="w-5 h-5 text-brand-500" />
                      <div>
                        <h2 className="text-lg font-bold text-neutral-900">Clients & Testimonials</h2>
                        <p className="text-xs text-neutral-500">Displayed on the Clients & Partners page</p>
                      </div>
                    </div>

                    {/* Partner Brands */}
                    <div>
                      <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider block mb-2">
                        Partner Brands
                      </label>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {(form.partnerLogos || []).map((logo, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-50 border border-neutral-200 text-xs font-bold text-neutral-700"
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
                              className="text-neutral-400 hover:text-red-600 cursor-pointer"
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
                          className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[#1e1e1e] text-white text-xs font-bold hover:bg-neutral-800 cursor-pointer shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add</span>
                        </button>
                      </div>
                    </div>

                    {/* Testimonials */}
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">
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
                          className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:underline cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Testimonial</span>
                        </button>
                      </div>

                      {(form.testimonials || []).map((item, idx) => (
                        <div key={idx} className="p-4 rounded-xl border border-neutral-200 bg-neutral-50/50 flex flex-col gap-3">
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-bold text-neutral-500">Testimonial #{idx + 1}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setForm((p) => ({
                                  ...p,
                                  testimonials: p.testimonials.filter((_, i) => i !== idx),
                                }))
                              }
                              className="text-neutral-400 hover:text-red-600 cursor-pointer"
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
                  <div className="bg-white rounded-2xl border border-neutral-200 p-6 md:p-8 shadow-xs flex flex-col gap-5">
                    <div className="flex items-center gap-2.5 border-b border-neutral-100 pb-4">
                      <Building2 className="w-5 h-5 text-brand-500" />
                      <div>
                        <h2 className="text-lg font-bold text-neutral-900">About Us: Story, Vision & Founders</h2>
                        <p className="text-xs text-neutral-500">Displayed on the About Us page</p>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider block mb-1.5">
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
                        <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider block mb-1.5">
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
                        <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider block mb-1.5">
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
                        <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">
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
                          className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:underline cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Member</span>
                        </button>
                      </div>

                      {(form.leadership || []).map((member, idx) => (
                        <div key={idx} className="p-4 rounded-xl border border-neutral-200 bg-neutral-50/50 flex flex-col gap-3">
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-bold text-neutral-500">Leader #{idx + 1}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setForm((p) => ({
                                  ...p,
                                  leadership: p.leadership.filter((_, i) => i !== idx),
                                }))
                              }
                              className="text-neutral-400 hover:text-red-600 cursor-pointer"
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
                              placeholder="Role / Title"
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
                              value={member.initials}
                              onChange={(e) =>
                                setForm((p) => ({
                                  ...p,
                                  leadership: p.leadership.map((m, i) =>
                                    i === idx ? { ...m, initials: e.target.value } : m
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

                {/* Sticky Save Bar */}
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={saving || uploadingSlides || isBrochureOversize || isProfileOversize}
                    className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold shadow-sm disabled:opacity-50 disabled:pointer-events-none transition-all cursor-pointer text-sm"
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
              </div>
            </form>
          )}
        </div>
      </AdminLayout>
    </>
  );
}
