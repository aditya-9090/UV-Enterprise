import { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import {
  ShieldAlert,
  LogIn,
  Lock,
  Package,
  Inbox,
  LogOut,
  ArrowRight,
  Plus,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  Clock,
  Sparkles,
  LayoutDashboard,
  Copy,
  Check,
} from "lucide-react";
import fallbackProducts from "@/data/products.json";
import fallbackInquiries from "@/data/inquiries.json";

export default function AdminPortal() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Dashboard Stats
  const [productCount, setProductCount] = useState(fallbackProducts.length);
  const [inquiryCount, setInquiryCount] = useState(0);
  const [recentInquiries, setRecentInquiries] = useState([]);
  const [loadingStats, setLoadingStats] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  // Check authentication
  useEffect(() => {
    let ignore = false;
    const auth = sessionStorage.getItem("admin_auth");
    if (auth === "true") {
      queueMicrotask(() => {
        if (!ignore) {
          setIsAuthenticated(true);
        }
      });
    }

    return () => {
      ignore = true;
    };
  }, []);

  // Fetch dashboard stats when authenticated
  useEffect(() => {
    if (!isAuthenticated) return;

    let ignore = false;

    const loadStats = async () => {
      setLoadingStats(true);
      try {
        // 1. Fetch Products Count
        try {
          const prodRes = await fetch("/api/products");
          const prodJson = await prodRes.json();
          if (!ignore && prodJson.success && Array.isArray(prodJson.data) && prodJson.data.length > 0) {
            setProductCount(prodJson.data.length);
          } else if (!ignore) {
            const stored = localStorage.getItem("uv_custom_products");
            if (stored) {
              const parsed = JSON.parse(stored);
              setProductCount(parsed.length);
            } else {
              setProductCount(fallbackProducts.length);
            }
          }
        } catch {
          if (!ignore) {
            setProductCount(fallbackProducts.length);
          }
        }

        // 2. Fetch Inquiries Count
        try {
          const inqRes = await fetch("/api/contact");
          const inqJson = await inqRes.json();
          if (!ignore && inqJson.success && Array.isArray(inqJson.data) && inqJson.data.length > 0) {
            setInquiryCount(inqJson.data.length);
            setRecentInquiries(inqJson.data.slice(0, 3));
          } else if (!ignore) {
            const stored = localStorage.getItem("uv_custom_inquiries");
            if (stored) {
              const parsed = JSON.parse(stored);
              setInquiryCount(parsed.length);
              setRecentInquiries(parsed.slice(0, 3));
            } else {
              setInquiryCount(fallbackInquiries.length);
              setRecentInquiries(fallbackInquiries.slice(0, 3));
            }
          }
        } catch (err) {
          console.warn("Could not load inquiries count, using local/demo:", err);
          if (!ignore) {
            const stored = localStorage.getItem("uv_custom_inquiries");
            if (stored) {
              try {
                const parsed = JSON.parse(stored);
                setInquiryCount(parsed.length);
                setRecentInquiries(parsed.slice(0, 3));
              } catch {
                setInquiryCount(fallbackInquiries.length);
                setRecentInquiries(fallbackInquiries.slice(0, 3));
              }
            } else {
              setInquiryCount(fallbackInquiries.length);
              setRecentInquiries(fallbackInquiries.slice(0, 3));
            }
          }
        }
      } finally {
        if (!ignore) {
          setLoadingStats(false);
        }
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
      // Fallback local check if offline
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
    const textToCopy = `📋 LEAD INQUIRY - UV ENTERPRISE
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

  return (
    <>
      <Head>
        <title>{isAuthenticated ? "Admin Overview Dashboard | UV Enterprise" : "Admin Portal Login | UV Enterprise"}</title>
        <meta name="description" content="Secure administrative dashboard for UV Enterprise catalog and lead metrics." />
      </Head>

      {/* 1. LOGIN SCREEN (If not authenticated) */}
      {!isAuthenticated && (
        <div className="min-h-[85vh] flex items-center justify-center bg-slate-50 px-6 py-16 relative overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600/5 rounded-full blur-3xl pointer-events-none" />

          <div className="w-full max-w-md relative z-10">
            <div className="glass-card rounded-2xl p-8 md:p-10 bg-white border border-slate-200 shadow-sm">
              <div className="flex flex-col items-center mb-8 text-center">
                <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center mb-4 text-blue-600">
                  <Lock className="w-6 h-6" />
                </div>
                <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Admin Portal</h1>
                <p className="text-sm text-slate-500 mt-1">Authenticate to access the overview dashboard</p>
              </div>

              {error && (
                <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm mb-6">
                  <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleLogin} className="flex flex-col gap-5">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="username" className="text-xs font-bold text-slate-500 uppercase tracking-wider">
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
                  <label htmlFor="password" className="text-xs font-bold text-slate-500 uppercase tracking-wider">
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
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-sm disabled:opacity-50 disabled:pointer-events-none transition-all cursor-pointer mt-2"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <>
                      <LogIn className="w-4 h-4" />
                      <span>Login to Dashboard</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* 2. ADMIN DASHBOARD (When authenticated) */}
      {isAuthenticated && (
        <div className="relative flex flex-col items-center bg-slate-50/50 min-h-screen">
          {/* Header Section */}
          <section className="w-full bg-white border-b border-slate-200">
            <div className="max-w-7xl mx-auto px-6 pt-12 pb-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                <div>
                  <div className="flex items-center gap-3">
                    <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
                      Admin <span className="text-gradient">Dashboard</span>
                    </h1>
                    <span className="px-2.5 py-1 text-xs font-bold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      Live Portal
                    </span>
                  </div>
                  <p className="text-slate-500 text-sm mt-1">
                    Overview metrics, product catalog stats, and customer lead management
                  </p>
                </div>

                {/* Top Action Buttons */}
                <div className="flex items-center gap-3">
                  <Link
                    href="/"
                    target="_blank"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold transition-all cursor-pointer text-sm"
                  >
                    <span>View Website</span>
                    <ExternalLink className="w-4 h-4 text-slate-400" />
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-red-200 hover:bg-red-50 text-red-600 font-bold transition-all cursor-pointer text-sm"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </button>
                </div>
              </div>

              {/* Sub-Navigation Tabs */}
              <div className="flex items-center gap-2 mt-8 pt-4 border-t border-slate-100 overflow-x-auto">
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-blue-600 text-white shadow-sm"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Overview</span>
                </Link>

                <Link
                  href="/add-product"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                >
                  <Package className="w-4 h-4" />
                  <span>Catalog Products ({productCount})</span>
                </Link>

                <Link
                  href="/inquiries"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                >
                  <Inbox className="w-4 h-4" />
                  <span>Inquiries & Emails ({inquiryCount})</span>
                </Link>
              </div>
            </div>
          </section>

          {/* Main Dashboard Content */}
          <section className="w-full max-w-7xl mx-auto px-6 py-10 flex-1 flex flex-col gap-8">
            {/* 2 Core Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Stat Card 1: Total Products */}
              <div className="bg-white rounded-2xl border border-slate-200 p-7 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Catalog Inventory
                    </span>
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center">
                      <Package className="w-6 h-6" />
                    </div>
                  </div>

                  <div className="flex items-baseline gap-3 mb-2">
                    <span className="text-4xl font-extrabold text-slate-900 tracking-tight">
                      {loadingStats ? "..." : productCount}
                    </span>
                    <span className="text-sm font-semibold text-slate-500">
                      Total Products
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 leading-relaxed">
                    Active transformer components and power assemblies listed in public catalogue with technical PDF specifications.
                  </p>
                </div>

                <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between">
                  <Link
                    href="/add-product"
                    className="inline-flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-700 transition-colors group"
                  >
                    <span>Manage Products</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Link>

                  <Link
                    href="/add-product"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add New</span>
                  </Link>
                </div>
              </div>

              {/* Stat Card 2: Total Inquiries */}
              <div className="bg-white rounded-2xl border border-slate-200 p-7 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Leads & RFQ Submissions
                    </span>
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center">
                      <Inbox className="w-6 h-6" />
                    </div>
                  </div>

                  <div className="flex items-baseline gap-3 mb-2">
                    <span className="text-4xl font-extrabold text-slate-900 tracking-tight">
                      {loadingStats ? "..." : inquiryCount}
                    </span>
                    <span className="text-sm font-semibold text-slate-500">
                      Total Inquiries
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 leading-relaxed">
                    Quotes requested by potential buyers, client specifications, and contact form entries logged into database.
                  </p>
                </div>

                <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between">
                  <Link
                    href="/inquiries"
                    className="inline-flex items-center gap-2 text-sm font-bold text-emerald-600 hover:text-emerald-700 transition-colors group"
                  >
                    <span>View Inquiries & Emails</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Link>

                  <span className="text-xs font-medium text-slate-400">
                    MongoDB Lead Store
                  </span>
                </div>
              </div>
            </div>

            {/* Recent Leads Preview / Quick Actions */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-xs">
              <div className="flex items-center justify-between pb-5 border-b border-slate-100 mb-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Recent Customer Inquiries
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Latest submissions received from the website
                  </p>
                </div>

                <Link
                  href="/inquiries"
                  className="text-xs font-bold text-blue-600 hover:underline"
                >
                  View All ({inquiryCount})
                </Link>
              </div>

              {recentInquiries.length === 0 ? (
                <div className="text-center py-10 text-slate-400 text-xs italic bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
                  No inquiries received yet. When clients submit RFQ forms, they will show here.
                </div>
              ) : (
                <div className="flex flex-col divide-y divide-slate-100">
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
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-blue-50 text-blue-700 border-blue-200";

                    return (
                      <div key={inq._id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-bold text-slate-900">{inq.company}</span>
                            <span className="text-xs text-slate-500">• {inq.name}</span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusStyle}`}>
                              {statusLabel}
                            </span>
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
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                              copiedId === inq._id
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

                          <Link
                            href="/inquiries"
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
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
          </section>
        </div>
      )}
    </>
  );
}
