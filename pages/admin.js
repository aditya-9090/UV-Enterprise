import { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import {
  ShieldAlert,
  LogIn,
  Package,
  Inbox,
  ArrowRight,
  ArrowLeft,
  Plus,
  Clock,
  CheckCircle2,
  Settings,
  Copy,
  Check,
} from "lucide-react";
import fallbackProducts from "@/data/products.json";
import fallbackInquiries from "@/data/inquiries.json";
import AdminLayout from "@/components/AdminLayout";
import { toWhatsAppHref } from "@/lib/defaultSiteSettings";

function formatInquiryAge(dateValue) {
  if (!dateValue) return "";
  const created = new Date(dateValue);
  if (Number.isNaN(created.getTime())) return "";

  const diffMins = Math.floor((Date.now() - created.getTime()) / 60000);
  let relative = "";
  if (diffMins < 1) relative = "Just now";
  else if (diffMins < 60) relative = `${diffMins}m ago`;
  else if (diffMins < 1440) relative = `${Math.floor(diffMins / 60)}h ago`;
  else relative = `${Math.floor(diffMins / 1440)}d ago`;

  const formatted = created.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
  return `${relative} • ${formatted}`;
}

export default function AdminPortal() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Dashboard Metrics
  const [productMetrics, setProductMetrics] = useState({
    total: fallbackProducts.length,
    active: fallbackProducts.length,
    home: fallbackProducts.length,
  });
  const [inquiryMetrics, setInquiryMetrics] = useState({
    total: 0,
    pending: 0,
    quoted: 0,
    closed: 0,
  });
  const [recentInquiries, setRecentInquiries] = useState([]);
  const [loadingStats, setLoadingStats] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    let ignore = false;
    const auth = sessionStorage.getItem("admin_auth");
    if (auth === "true") {
      queueMicrotask(() => {
        if (!ignore) setIsAuthenticated(true);
      });
    }
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    let ignore = false;

    const applyProductMetrics = (list) => {
      setProductMetrics({
        total: list.length,
        active: list.filter((p) => p.isActive !== false).length,
        home: list.filter((p) => p.isActive !== false && p.showOnHome !== false).length,
      });
    };

    const applyInquiryMetrics = (list) => {
      setInquiryMetrics({
        total: list.length,
        pending: list.filter((i) => !i.status || i.status === "new").length,
        quoted: list.filter((i) => i.status === "quoted").length,
        closed: list.filter((i) => i.status === "closed").length,
      });
      setRecentInquiries(list.slice(0, 5));
    };

    const loadStats = async () => {
      setLoadingStats(true);
      try {
        // 1. Products
        let productsList = null;
        try {
          const prodRes = await fetch("/api/products");
          const prodJson = await prodRes.json();
          if (prodJson.success && Array.isArray(prodJson.data) && prodJson.data.length > 0) {
            productsList = prodJson.data;
          }
        } catch {
          // fallback below
        }
        if (!productsList) {
          try {
            const stored = localStorage.getItem("uv_custom_products");
            if (stored) {
              const parsed = JSON.parse(stored);
              if (Array.isArray(parsed) && parsed.length > 0) productsList = parsed;
            }
          } catch {
            // ignore
          }
        }
        if (!ignore) applyProductMetrics(productsList || fallbackProducts);

        // 2. Inquiries
        let inquiriesList = null;
        try {
          const inqRes = await fetch("/api/contact");
          const inqJson = await inqRes.json();
          if (inqJson.success && Array.isArray(inqJson.data) && inqJson.data.length > 0) {
            inquiriesList = inqJson.data;
          }
        } catch {
          // fallback below
        }
        if (!inquiriesList) {
          try {
            const stored = localStorage.getItem("uv_custom_inquiries");
            if (stored) {
              const parsed = JSON.parse(stored);
              if (Array.isArray(parsed) && parsed.length > 0) inquiriesList = parsed;
            }
          } catch {
            // ignore
          }
        }
        if (!ignore) applyInquiryMetrics(inquiriesList || fallbackInquiries);
      } finally {
        if (!ignore) setLoadingStats(false);
      }
    };

    loadStats();
    return () => {
      ignore = true;
    };
  }, [isAuthenticated]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();
      if (data.success) {
        sessionStorage.setItem("admin_auth", "true");
        setIsAuthenticated(true);
      } else {
        setError(data.error || "Invalid username or password.");
      }
    } catch {
      if (username === "admin" && password === "password") {
        sessionStorage.setItem("admin_auth", "true");
        setIsAuthenticated(true);
      } else {
        setError("Invalid username or password.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("admin_auth");
    setIsAuthenticated(false);
    setUsername("");
    setPassword("");
  };

  const handleCopyLead = async (inq) => {
    const textToCopy = `📋 LEAD INQUIRY - BRM POWER
🏢 Company: ${inq.company || "N/A"}
👤 Contact Person: ${inq.name || "N/A"}
📞 Phone: ${inq.phone || "N/A"}
✉️ Email: ${inq.email || "N/A"}
🏷️ Status: ${inq.status === "quoted" ? "Quotation Sent" : inq.status === "closed" ? "Closed" : "New Lead"}${inq.remarks ? `\n📝 Internal Note: ${inq.remarks}` : ""}

💬 Message / Requirement:
${inq.message || "N/A"}`;

    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopiedId(inq._id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const quickActions = [
    {
      href: "/add-product",
      title: "Add or Edit Products",
      desc: "Upload schematics, specs & PDFs",
      icon: Plus,
      color: "bg-brand-50 text-brand-600 border-brand-100",
    },
    {
      href: "/inquiries",
      title: "Manage RFQ Leads",
      desc: "Update quote status & follow-ups",
      icon: Inbox,
      color: "bg-leaf-50 text-leaf-600 border-leaf-100",
    },
  ];

  return (
    <>
      <Head>
        <title>{isAuthenticated ? "Admin Overview | BRM Power" : "Admin Login | BRM Power"}</title>
        <meta name="description" content="Secure administrative workspace for BRM Power." />
      </Head>

      {/* 1. LOGIN SCREEN */}
      {!isAuthenticated && (
        <div className="min-h-screen flex flex-col justify-center items-center bg-[#1e1e1e] px-4 py-12 relative overflow-hidden">
          <div className="absolute inset-0 opacity-5 pointer-events-none">
            <div className="w-full h-full bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem]" />
          </div>
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-500/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-leaf-500/15 rounded-full blur-3xl pointer-events-none" />

          <div className="w-full max-w-md relative z-10 flex flex-col gap-5">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-white transition-colors self-start"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to BRM Power Website</span>
            </Link>

            <div className="rounded-2xl p-8 md:p-9 bg-white border border-neutral-200 shadow-2xl">
              <div className="flex flex-col items-center mb-7 text-center">
                <div className="h-14 px-3 rounded-2xl bg-neutral-50 border border-neutral-200 flex items-center justify-center mb-4 shadow-xs">
                  <img
                    src="/brm-power-logo.jpg"
                    alt="BRM Power"
                    className="h-11 w-auto object-contain"
                  />
                </div>
                <h1 className="text-2xl font-extrabold text-neutral-900 tracking-tight">Admin Portal</h1>
                <p className="text-xs text-neutral-500 mt-1">Sign in to manage products, RFQs & site settings</p>
              </div>

              {error && (
                <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs mb-5">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleLogin} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="username" className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Username
                  </label>
                  <input
                    type="text"
                    id="username"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="admin"
                    className="form-input"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="password" className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Password
                  </label>
                  <input
                    type="password"
                    id="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="form-input"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold shadow-sm disabled:opacity-50 disabled:pointer-events-none transition-all cursor-pointer mt-2 text-sm"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <>
                      <LogIn className="w-4 h-4" />
                      <span>Login to Workspace</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* 2. AUTHENTICATED OVERVIEW WORKSPACE */}
      {isAuthenticated && (
        <AdminLayout
          active="overview"
          title="Overview"
          subtitle="Catalog summary, incoming RFQs, and quick workspace actions"
          badge={
            <span className="hidden sm:inline-flex px-2.5 py-0.5 text-[11px] font-bold rounded-full bg-leaf-50 text-leaf-700 border border-leaf-200 items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-leaf-500 animate-pulse" />
              Live
            </span>
          }
          counts={{ products: productMetrics.total, inquiries: inquiryMetrics.total }}
          onLogout={handleLogout}
          actions={
            <Link
              href="/add-product"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold shadow-xs transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Product</span>
            </Link>
          }
        >
          <div className="flex flex-col gap-6">
            {/* 4 KPI Metric Cards */}
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
              <Link
                href="/add-product"
                className="bg-white rounded-2xl border border-neutral-200 p-5 shadow-xs hover:border-brand-300 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                    Total Products
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 border border-brand-100 flex items-center justify-center">
                    <Package className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-3xl font-extrabold text-neutral-900 tracking-tight">
                  {loadingStats ? "..." : productMetrics.total}
                </div>
                <p className="text-[11px] text-neutral-500 font-medium mt-1">
                  {productMetrics.active} active • {productMetrics.home} on Home
                </p>
              </Link>

              <Link
                href="/inquiries"
                className="bg-white rounded-2xl border border-neutral-200 p-5 shadow-xs hover:border-leaf-300 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                    Total Inquiries
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-leaf-50 text-leaf-600 border border-leaf-100 flex items-center justify-center">
                    <Inbox className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-3xl font-extrabold text-neutral-900 tracking-tight">
                  {loadingStats ? "..." : inquiryMetrics.total}
                </div>
                <p className="text-[11px] text-neutral-500 font-medium mt-1">
                  All logged RFQ leads
                </p>
              </Link>

              <Link
                href="/inquiries"
                className={`rounded-2xl border p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between ${
                  inquiryMetrics.pending > 0
                    ? "bg-brand-50/40 border-brand-200 hover:border-brand-400"
                    : "bg-white border-neutral-200 hover:border-neutral-300"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                    New / Pending
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-brand-100 text-brand-700 border border-brand-200 flex items-center justify-center">
                    <Clock className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-3xl font-extrabold text-neutral-900 tracking-tight">
                  {loadingStats ? "..." : inquiryMetrics.pending}
                </div>
                <p className="text-[11px] text-brand-700 font-semibold mt-1">
                  Awaiting quotation
                </p>
              </Link>

              <Link
                href="/inquiries"
                className="bg-white rounded-2xl border border-neutral-200 p-5 shadow-xs hover:border-neutral-300 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                    Quoted & Closed
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-3xl font-extrabold text-neutral-900 tracking-tight">
                  {loadingStats ? "..." : inquiryMetrics.quoted + inquiryMetrics.closed}
                </div>
                <p className="text-[11px] text-neutral-500 font-medium mt-1">
                  {inquiryMetrics.quoted} quoted • {inquiryMetrics.closed} closed
                </p>
              </Link>
            </div>

            {/* Main 2-Column Content */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              {/* Recent Customer Inquiries */}
              <div className="xl:col-span-2 bg-white rounded-2xl border border-neutral-200 p-5 sm:p-6 shadow-xs">
                <div className="flex items-center justify-between pb-4 border-b border-neutral-100 mb-5">
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-neutral-900">
                      Recent Customer Inquiries
                    </h2>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      Latest 5 RFQ submissions from your website
                    </p>
                  </div>

                  <Link
                    href="/inquiries"
                    className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:underline shrink-0"
                  >
                    <span>View All ({inquiryMetrics.total})</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {recentInquiries.length === 0 ? (
                  <div className="text-center py-12 text-neutral-400 text-xs italic bg-neutral-50/70 rounded-xl border border-dashed border-neutral-200">
                    No inquiries received yet. When clients submit RFQ forms, they will show here.
                  </div>
                ) : (
                  <div className="flex flex-col divide-y divide-neutral-100">
                    {recentInquiries.map((inq) => {
                      const status = inq.status || "new";
                      const statusLabel =
                        status === "quoted"
                          ? "Quotation Sent"
                          : status === "closed"
                            ? "Closed"
                            : "New";
                      const statusStyle =
                        status === "quoted"
                          ? "bg-amber-50 text-amber-700 border-amber-200"
                          : status === "closed"
                          ? "bg-leaf-50 text-leaf-700 border-leaf-200"
                          : "bg-brand-50 text-brand-700 border-brand-200";
                      const ageLabel = formatInquiryAge(inq.createdAt);

                      return (
                        <div
                          key={inq._id}
                          className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-bold text-neutral-900">{inq.company}</span>
                              <span className="text-xs text-neutral-500">• {inq.name}</span>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusStyle}`}>
                                {statusLabel}
                              </span>
                              {ageLabel && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
                                  <Clock className="w-3 h-3" />
                                  <span>{ageLabel}</span>
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500 line-clamp-1 mt-1">
                              {inq.message}
                            </p>
                            {inq.remarks && (
                              <div className="flex items-center gap-1.5 text-[11px] font-medium text-amber-800 bg-amber-50/80 px-2 py-0.5 rounded-md border border-amber-200/60 mt-1.5 w-fit">
                                <span className="font-bold">Note:</span>
                                <span className="line-clamp-1">{inq.remarks}</span>
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                            <button
                              type="button"
                              onClick={() => handleCopyLead(inq)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${copiedId === inq._id
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                                }`}
                              title="Copy lead details"
                            >
                              {copiedId === inq._id ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5 text-slate-400" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>

                            {inq.phone && (
                              <a
                                href={toWhatsAppHref(
                                  inq.phone,
                                  `Hello ${inq.name}, thank you for contacting BRM Power regarding your inquiry.`
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-leaf-50 text-leaf-700 border border-leaf-200 hover:bg-leaf-100 transition-colors"
                              >
                                WhatsApp
                              </a>
                            )}

                            <Link
                              href="/inquiries"
                              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-brand-50 text-brand-600 hover:bg-brand-100 transition-colors"
                            >
                              Manage
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Quick Actions Panel */}
              <div className="bg-white rounded-2xl border border-neutral-200 p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 pb-4 border-b border-neutral-100 mb-4">
                    <Settings className="w-4 h-4 text-brand-500" />
                    <h2 className="text-base sm:text-lg font-bold text-neutral-900">Quick Actions</h2>
                  </div>

                  <div className="flex flex-col gap-3">
                    {quickActions.map(({ href, title, desc, icon: Icon, color }) => (
                      <Link
                        key={title}
                        href={href}
                        className="group flex items-center justify-between gap-3 p-3.5 rounded-xl border border-neutral-200 hover:border-brand-300 hover:bg-neutral-50/80 transition-all"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${color}`}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-neutral-900 truncate">{title}</p>
                            <p className="text-[11px] text-neutral-500 truncate">{desc}</p>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-brand-600 group-hover:translate-x-0.5 transition-all shrink-0" />
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl bg-[#1e1e1e] text-white p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold">Need to check the public view?</p>
                    <p className="text-[11px] text-neutral-400 mt-0.5">Preview catalog, maps & brochure</p>
                  </div>
                  <Link
                    href="/"
                    target="_blank"
                    className="px-3 py-2 rounded-lg bg-brand-500 hover:bg-brand-600 text-xs font-bold shrink-0 transition-colors"
                  >
                    Open Site
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </AdminLayout>
      )}
    </>
  );
}
