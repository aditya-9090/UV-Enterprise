import { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import {
  Mail,
  Phone,
  Building2,
  Calendar,
  Trash2,
  Search,
  LogOut,
  RefreshCw,
  MessageSquare,
  Package,
  LayoutDashboard,
  Inbox,
  User,
  ExternalLink,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Clock,
  Send,
  CheckCircle2,
  StickyNote,
} from "lucide-react";
import fallbackInquiries from "@/data/inquiries.json";

const STATUS_CONFIG = {
  new: {
    label: "New Lead",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
    dotClass: "bg-blue-500",
    icon: Clock,
  },
  quoted: {
    label: "Quotation Sent",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    dotClass: "bg-amber-500",
    icon: Send,
  },
  closed: {
    label: "Closed",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dotClass: "bg-emerald-500",
    icon: CheckCircle2,
  },
};

export default function InquiriesAdmin() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatusFilter, setSelectedStatusFilter] = useState("all");
  const [isDeleting, setIsDeleting] = useState(null);
  const [updatingStatusId, setUpdatingStatusId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [openStatusMenuId, setOpenStatusMenuId] = useState(null);
  const [editingRemarksId, setEditingRemarksId] = useState(null);
  const [remarksDraft, setRemarksDraft] = useState("");
  const [savingRemarksId, setSavingRemarksId] = useState(null);

  // Collapsible cards state (Set of expanded IDs)
  const [expandedIds, setExpandedIds] = useState(new Set());

  // Pagination state (10 items per page by default)
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest(".status-dropdown-wrapper")) {
        setOpenStatusMenuId(null);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  // Authentication & data fetching
  useEffect(() => {
    let ignore = false;
    const auth = sessionStorage.getItem("admin_auth");
    if (auth !== "true") {
      router.push("/admin");
      return;
    }

    queueMicrotask(() => {
      if (!ignore) {
        setIsAuthenticated(true);
      }
    });

    const loadData = async () => {
      try {
        const res = await fetch("/api/contact");
        const data = await res.json();
        if (!ignore && data.success && Array.isArray(data.data) && data.data.length > 0) {
          setInquiries(data.data);
          localStorage.setItem("uv_custom_inquiries", JSON.stringify(data.data));
          return;
        }
      } catch (err) {
        console.warn("Backend API not reachable, using fallback cache:", err);
      }

      if (!ignore) {
        try {
          const stored = localStorage.getItem("uv_custom_inquiries");
          if (stored) {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed) && parsed.length > 0) {
              setInquiries(parsed);
              return;
            }
          }
        } catch {
          // ignore parsing error
        }

        setInquiries(fallbackInquiries);
        localStorage.setItem("uv_custom_inquiries", JSON.stringify(fallbackInquiries));
      }
    };

    loadData().finally(() => {
      if (!ignore) setLoading(false);
    });

    return () => {
      ignore = true;
    };
  }, [router]);

  const fetchInquiries = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/contact");
      const data = await res.json();
      if (data.success && Array.isArray(data.data) && data.data.length > 0) {
        setInquiries(data.data);
        localStorage.setItem("uv_custom_inquiries", JSON.stringify(data.data));
      } else {
        const stored = localStorage.getItem("uv_custom_inquiries");
        setInquiries(stored ? JSON.parse(stored) : fallbackInquiries);
      }
    } catch (err) {
      console.warn("Fetch failed, relying on local state:", err);
      const stored = localStorage.getItem("uv_custom_inquiries");
      setInquiries(stored ? JSON.parse(stored) : fallbackInquiries);
    } finally {
      setLoading(false);
    }
  };

  // 1-Click Copy Lead Details to Clipboard
  const handleCopyLead = async (item) => {
    const dateStr = item.createdAt
      ? new Date(item.createdAt).toLocaleString("en-IN", {
          dateStyle: "medium",
          timeStyle: "short",
        })
      : "Recent";

    const statusLabel = STATUS_CONFIG[item.status || "new"]?.label || "New Lead";

    const textToCopy = `📋 LEAD INQUIRY - UV ENTERPRISE
🏢 Company: ${item.company || "N/A"}
👤 Contact Person: ${item.name || "N/A"}
📞 Phone: ${item.phone || "N/A"}
✉️ Email: ${item.email || "N/A"}
📅 Date: ${dateStr}
🏷️ Status: ${statusLabel}${item.remarks ? `\n📝 Internal Note: ${item.remarks}` : ""}

💬 Message / Requirement:
${item.message || "N/A"}`;

    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopiedId(item._id);
      setTimeout(() => {
        setCopiedId(null);
      }, 2000);
    } catch (err) {
      console.error("Failed to copy to clipboard:", err);
      alert("Could not copy to clipboard. Please copy manually.");
    }
  };

  // Status Change Handler (New -> Quotation Sent -> Closed)
  const handleStatusChange = async (id, newStatus) => {
    setUpdatingStatusId(id);

    // Optimistically update UI
    const updated = inquiries.map((item) =>
      item._id === id ? { ...item, status: newStatus } : item
    );
    setInquiries(updated);
    localStorage.setItem("uv_custom_inquiries", JSON.stringify(updated));

    // Update via backend API if real DB document
    if (id && !id.startsWith("inq-")) {
      try {
        const res = await fetch(`/api/contact/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: newStatus }),
        });
        const data = await res.json();
        if (!data.success) {
          console.warn("Failed to persist status on server:", data.error);
        }
      } catch (err) {
        console.warn("Server status update error:", err);
      }
    }

    setUpdatingStatusId(null);
  };

  // Internal Remarks Handlers
  const handleStartEditRemarks = (item) => {
    setEditingRemarksId(item._id);
    setRemarksDraft(item.remarks || "");
  };

  const handleSaveRemarks = async (id) => {
    setSavingRemarksId(id);
    const trimmed = remarksDraft.trim();

    // Optimistically update
    const updated = inquiries.map((item) =>
      item._id === id ? { ...item, remarks: trimmed } : item
    );
    setInquiries(updated);
    localStorage.setItem("uv_custom_inquiries", JSON.stringify(updated));

    // Save to API if real MongoDB id
    if (id && !id.startsWith("inq-")) {
      try {
        await fetch(`/api/contact/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ remarks: trimmed }),
        });
      } catch (err) {
        console.warn("Failed to save remarks to server:", err);
      }
    }

    setSavingRemarksId(null);
    setEditingRemarksId(null);
  };

  // Collapsible toggle helper
  const toggleExpand = (id) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Expand / Collapse All
  const handleToggleExpandAll = () => {
    if (expandedIds.size > 0) {
      setExpandedIds(new Set());
    } else {
      const allIds = new Set(inquiries.map((i) => i._id));
      setExpandedIds(allIds);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this customer inquiry?")) {
      return;
    }

    setIsDeleting(id);
    try {
      if (id && !id.startsWith("inq-")) {
        await fetch(`/api/contact/${id}`, {
          method: "DELETE",
        });
      }
      const updated = inquiries.filter((item) => item._id !== id);
      setInquiries(updated);
      localStorage.setItem("uv_custom_inquiries", JSON.stringify(updated));
    } catch (err) {
      alert("Error deleting inquiry: " + err.message);
    } finally {
      setIsDeleting(null);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("admin_auth");
    router.push("/admin");
  };

  // Status filter counts
  const counts = {
    all: inquiries.length,
    new: inquiries.filter((i) => !i.status || i.status === "new").length,
    quoted: inquiries.filter((i) => i.status === "quoted").length,
    closed: inquiries.filter((i) => i.status === "closed").length,
  };

  // Filter inquiries by search query and active status tab
  const filteredInquiries = inquiries.filter((inquiry) => {
    const currentStatus = inquiry.status || "new";
    if (selectedStatusFilter !== "all" && currentStatus !== selectedStatusFilter) {
      return false;
    }

    const query = searchQuery.toLowerCase();
    return (
      (inquiry.name && inquiry.name.toLowerCase().includes(query)) ||
      (inquiry.company && inquiry.company.toLowerCase().includes(query)) ||
      (inquiry.email && inquiry.email.toLowerCase().includes(query)) ||
      (inquiry.phone && inquiry.phone.toLowerCase().includes(query)) ||
      (inquiry.message && inquiry.message.toLowerCase().includes(query)) ||
      (inquiry.remarks && inquiry.remarks.toLowerCase().includes(query))
    );
  });

  // Pagination calculation
  const totalPages = Math.max(1, Math.ceil(filteredInquiries.length / pageSize));
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedInquiries = filteredInquiries.slice(startIndex, startIndex + pageSize);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      window.scrollTo({ top: 120, behavior: "smooth" });
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-white">
        <div className="w-10 h-10 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Client Inquiries & RFQ Leads | UV Enterprise Admin</title>
        <meta name="description" content="Manage and track customer inquiries, quotation pipeline, and specs." />
      </Head>

      <div className="relative flex flex-col items-center bg-slate-50/50 min-h-screen">
        {/* Header Section */}
        <section className="w-full bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-6 pt-12 pb-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <div>
                <div className="flex items-center gap-3">
                  <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
                    Customer <span className="text-gradient">Inquiries & Leads</span>
                  </h1>
                  <span className="px-2.5 py-1 text-xs font-bold rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                    {inquiries.length} Total
                  </span>
                </div>
                <p className="text-slate-500 text-sm mt-1">
                  Track RFQ messages, update quotation progress, manage internal remarks, and copy leads
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3">
                <button
                  onClick={fetchInquiries}
                  disabled={loading}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold transition-all cursor-pointer text-sm"
                  title="Refresh inquiries"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-blue-600" : ""}`} />
                  <span className="hidden sm:inline">Refresh</span>
                </button>

                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-red-200 hover:bg-red-50 text-red-600 font-bold transition-all cursor-pointer text-sm"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            </div>

            {/* Admin Sub-navigation Tabs */}
            <div className="flex items-center gap-2 mt-8 pt-4 border-t border-slate-100 overflow-x-auto">
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Overview</span>
              </Link>

              <Link
                href="/add-product"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              >
                <Package className="w-4 h-4" />
                <span>Catalog Products</span>
              </Link>

              <Link
                href="/inquiries"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-blue-600 text-white shadow-sm"
              >
                <Inbox className="w-4 h-4" />
                <span>Inquiries & Leads</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Content Section */}
        <section className="w-full max-w-7xl mx-auto px-6 py-8 flex-1">
          {/* Status Pipeline Filter Tabs & Search Bar */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            {/* Status Filter Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
              <button
                onClick={() => {
                  setSelectedStatusFilter("all");
                  setCurrentPage(1);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  selectedStatusFilter === "all"
                    ? "bg-slate-900 text-white shadow-xs"
                    : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
                }`}
              >
                All ({counts.all})
              </button>

              <button
                onClick={() => {
                  setSelectedStatusFilter("new");
                  setCurrentPage(1);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                  selectedStatusFilter === "new"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "bg-white text-blue-700 hover:bg-blue-50 border border-blue-200"
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-blue-400" />
                <span>New ({counts.new})</span>
              </button>

              <button
                onClick={() => {
                  setSelectedStatusFilter("quoted");
                  setCurrentPage(1);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                  selectedStatusFilter === "quoted"
                    ? "bg-amber-600 text-white shadow-xs"
                    : "bg-white text-amber-700 hover:bg-amber-50 border border-amber-200"
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <span>Quotation Sent ({counts.quoted})</span>
              </button>

              <button
                onClick={() => {
                  setSelectedStatusFilter("closed");
                  setCurrentPage(1);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                  selectedStatusFilter === "closed"
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "bg-white text-emerald-700 hover:bg-emerald-50 border border-emerald-200"
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>Closed ({counts.closed})</span>
              </button>
            </div>

            {/* Right Tools: Expand/Collapse All + Search Bar */}
            <div className="flex items-center gap-3 w-full md:w-auto">
              {filteredInquiries.length > 0 && (
                <button
                  type="button"
                  onClick={handleToggleExpandAll}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all cursor-pointer shrink-0"
                  title="Expand or collapse all cards"
                >
                  {expandedIds.size > 0 ? "Collapse All" : "Expand All"}
                </button>
              )}

              <div className="w-full md:w-80 relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                  <Search className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  placeholder="Search by company, name, email, notes..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full pl-9 pr-8 py-2 bg-white border border-slate-200 hover:border-slate-300 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 rounded-xl text-slate-800 text-xs shadow-xs transition-all focus:outline-none"
                />
                {searchQuery && (
                  <button
                    onClick={() => {
                      setSearchQuery("");
                      setCurrentPage(1);
                    }}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-[10px] font-semibold text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
              <div className="w-8 h-8 rounded-full border-4 border-blue-600 border-t-transparent animate-spin mb-4" />
              <p className="text-sm">Fetching inquiries...</p>
            </div>
          )}

          {/* Empty State */}
          {!loading && inquiries.length === 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-md mx-auto my-12 shadow-sm">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4">
                <Inbox className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-1">No Inquiries Yet</h3>
              <p className="text-slate-500 text-sm mb-6">
                When customers submit the Contact or RFQ form on the website, their details and messages will automatically appear here.
              </p>
              <Link
                href="/contact"
                target="_blank"
                className="inline-flex items-center gap-2 text-sm text-blue-600 font-semibold hover:underline"
              >
                <span>View Contact Us Page</span>
                <ExternalLink className="w-4 h-4" />
              </Link>
            </div>
          )}

          {/* Filtered Empty State */}
          {!loading && inquiries.length > 0 && filteredInquiries.length === 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center max-w-md mx-auto my-12 shadow-sm">
              <p className="text-slate-600 text-sm">
                No inquiries found matching your filters.
              </p>
              <button
                onClick={() => {
                  setSelectedStatusFilter("all");
                  setSearchQuery("");
                  setCurrentPage(1);
                }}
                className="mt-3 text-xs font-bold text-blue-600 hover:underline cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          )}

          {/* Inquiries List (Collapsible Cards) */}
          {!loading && paginatedInquiries.length > 0 && (
            <div className="flex flex-col gap-4">
              {paginatedInquiries.map((item) => {
                const dateString = item.createdAt
                  ? new Date(item.createdAt).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })
                  : "Date not recorded";

                const currentStatus = item.status || "new";
                const statusMeta = STATUS_CONFIG[currentStatus] || STATUS_CONFIG.new;
                const isCopied = copiedId === item._id;
                const isExpanded = expandedIds.has(item._id);

                return (
                  <div
                    key={item._id}
                    className={`relative bg-white rounded-2xl border border-slate-200 shadow-xs hover:border-slate-300 transition-all ${
                      openStatusMenuId === item._id ? "z-30" : ""
                    }`}
                  >
                    {/* Collapsible Card Header (Always Visible) */}
                    <div
                      onClick={() => toggleExpand(item._id)}
                      className={`p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer hover:bg-slate-50/60 transition-colors select-none ${
                        isExpanded ? "rounded-t-2xl" : "rounded-2xl"
                      }`}
                    >
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                          <Building2 className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-base font-bold text-slate-900 truncate">
                              {item.company}
                            </h3>
                            <span className="text-xs text-slate-500 font-medium">
                              • {item.name}
                            </span>
                          </div>

                          <div className="flex items-center gap-3 text-xs text-slate-400 mt-0.5">
                            <div className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5" />
                              <span>{dateString}</span>
                            </div>

                            {item.remarks && (
                              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                                <StickyNote className="w-3 h-3" />
                                <span className="max-w-[200px] truncate">{item.remarks}</span>
                              </span>
                            )}
                          </div>

                          {/* Quick 1-line preview when collapsed */}
                          {!isExpanded && (
                            <p className="text-xs text-slate-500 line-clamp-1 mt-1.5 font-normal">
                              {item.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Header Controls (Status, Delete, Chevron) */}
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="flex items-center gap-2 self-end md:self-center shrink-0"
                      >
                        {/* Custom Status Dropdown */}
                        <div className="relative inline-block status-dropdown-wrapper">
                          <button
                            type="button"
                            disabled={updatingStatusId === item._id}
                            onClick={() =>
                              setOpenStatusMenuId(
                                openStatusMenuId === item._id ? null : item._id
                              )
                            }
                            className={`inline-flex items-center gap-1.5 text-xs font-bold rounded-lg px-2.5 py-1.5 border transition-all cursor-pointer shadow-xs hover:brightness-95 ${statusMeta.badgeClass}`}
                            title="Click to change lead status"
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dotClass}`} />
                            <span>{statusMeta.label}</span>
                            <ChevronDown
                              className={`w-3.5 h-3.5 transition-transform duration-150 ${
                                openStatusMenuId === item._id ? "rotate-180" : ""
                              }`}
                            />
                          </button>

                          {/* Floating Custom Menu */}
                          {openStatusMenuId === item._id && (
                            <div className="absolute right-0 top-full mt-1.5 w-44 bg-white rounded-xl border border-slate-200 shadow-xl p-1 z-30 flex flex-col gap-0.5 animate-in fade-in duration-100">
                              <button
                                type="button"
                                onClick={() => {
                                  handleStatusChange(item._id, "new");
                                  setOpenStatusMenuId(null);
                                }}
                                className={`w-full flex items-center justify-between px-2.5 py-1.5 text-xs font-semibold rounded-lg text-left transition-colors cursor-pointer ${
                                  currentStatus === "new"
                                    ? "bg-blue-50 text-blue-700 font-bold"
                                    : "text-slate-700 hover:bg-slate-50"
                                }`}
                              >
                                <div className="flex items-center gap-2">
                                  <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
                                  <span>New Lead</span>
                                </div>
                                {currentStatus === "new" && (
                                  <Check className="w-3.5 h-3.5 text-blue-600" />
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  handleStatusChange(item._id, "quoted");
                                  setOpenStatusMenuId(null);
                                }}
                                className={`w-full flex items-center justify-between px-2.5 py-1.5 text-xs font-semibold rounded-lg text-left transition-colors cursor-pointer ${
                                  currentStatus === "quoted"
                                    ? "bg-amber-50 text-amber-700 font-bold"
                                    : "text-slate-700 hover:bg-slate-50"
                                }`}
                              >
                                <div className="flex items-center gap-2">
                                  <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                                  <span>Quotation Sent</span>
                                </div>
                                {currentStatus === "quoted" && (
                                  <Check className="w-3.5 h-3.5 text-amber-600" />
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  handleStatusChange(item._id, "closed");
                                  setOpenStatusMenuId(null);
                                }}
                                className={`w-full flex items-center justify-between px-2.5 py-1.5 text-xs font-semibold rounded-lg text-left transition-colors cursor-pointer ${
                                  currentStatus === "closed"
                                    ? "bg-emerald-50 text-emerald-700 font-bold"
                                    : "text-slate-700 hover:bg-slate-50"
                                }`}
                              >
                                <div className="flex items-center gap-2">
                                  <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                                  <span>Closed</span>
                                </div>
                                {currentStatus === "closed" && (
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                )}
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Delete Button */}
                        <button
                          onClick={() => handleDelete(item._id)}
                          disabled={isDeleting === item._id}
                          className="text-slate-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                          title="Delete this inquiry"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>

                        {/* Expand / Collapse Button */}
                        <button
                          type="button"
                          onClick={() => toggleExpand(item._id)}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors cursor-pointer"
                          title={isExpanded ? "Collapse inquiry" : "Expand inquiry"}
                        >
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Collapsible Details Body (Visible only when expanded) */}
                    {isExpanded && (
                      <div className="px-6 pb-6 pt-2 border-t border-slate-100 animate-in fade-in duration-150">
                        {/* Contact Person Details Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 py-4 text-xs">
                          <div className="flex items-center gap-2 text-slate-600">
                            <User className="w-4 h-4 text-slate-400 shrink-0" />
                            <span className="font-semibold text-slate-800">{item.name}</span>
                          </div>

                          {item.phone && (
                            <div className="flex items-center gap-2 text-slate-600">
                              <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                              <a
                                href={`tel:${item.phone}`}
                                className="text-blue-600 hover:underline font-mono"
                              >
                                {item.phone}
                              </a>
                            </div>
                          )}

                          <div className="flex items-center gap-2 text-slate-600 sm:col-span-2 md:col-span-1">
                            <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                            <a
                              href={`mailto:${item.email}?subject=Response to RFQ from UV Enterprise`}
                              className="text-blue-600 hover:underline font-mono truncate"
                            >
                              {item.email}
                            </a>
                          </div>
                        </div>

                        {/* Full Specifications / Inquiry Message */}
                        <div className="bg-slate-50/80 rounded-xl p-4 border border-slate-100">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                            <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
                            <span>Inquiry / Specifications</span>
                          </div>
                          <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                            {item.message}
                          </p>
                        </div>

                        {/* Internal Remarks Section */}
                        {editingRemarksId === item._id ? (
                          <div className="mt-4 bg-white rounded-xl p-3.5 border-2 border-blue-400 shadow-sm text-xs">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-1.5 font-bold text-slate-800">
                                <StickyNote className="w-3.5 h-3.5 text-blue-600" />
                                <span>Internal Follow-up Remark</span>
                              </div>
                              <span className="text-[10px] text-slate-400 font-medium">Admin eyes only</span>
                            </div>
                            <textarea
                              value={remarksDraft}
                              onChange={(e) => setRemarksDraft(e.target.value)}
                              placeholder="e.g., Quoted ₹45,000 on WhatsApp, customer requested 10 days delivery..."
                              rows={2}
                              className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:bg-white focus:border-blue-500 mb-2.5 resize-none leading-relaxed"
                              autoFocus
                            />
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingRemarksId(null)}
                                className="px-3 py-1 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                disabled={savingRemarksId === item._id}
                                onClick={() => handleSaveRemarks(item._id)}
                                className="px-3.5 py-1 rounded-lg text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 transition-colors cursor-pointer shadow-xs"
                              >
                                {savingRemarksId === item._id ? "Saving..." : "Save Note"}
                              </button>
                            </div>
                          </div>
                        ) : item.remarks ? (
                          <div className="mt-4 bg-amber-50/70 rounded-xl p-3 border border-amber-200/80 text-xs">
                            <div className="flex items-center justify-between mb-1">
                              <div className="flex items-center gap-1.5 font-bold text-amber-900">
                                <StickyNote className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                                <span>Internal Remark</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleStartEditRemarks(item)}
                                className="text-[11px] font-bold text-amber-800 hover:text-amber-950 hover:underline cursor-pointer"
                              >
                                Edit Note
                              </button>
                            </div>
                            <p className="text-amber-900 text-xs leading-relaxed font-sans">
                              {item.remarks}
                            </p>
                          </div>
                        ) : (
                          <div className="mt-3">
                            <button
                              type="button"
                              onClick={() => handleStartEditRemarks(item)}
                              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-blue-600 font-semibold py-1 px-2 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                            >
                              <StickyNote className="w-3.5 h-3.5 text-slate-400" />
                              <span>+ Add internal remark (quoted price, notes)</span>
                            </button>
                          </div>
                        )}

                        {/* Quick Action Footer */}
                        <div className="pt-5 mt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                          {/* Copy Lead Button */}
                          <button
                            type="button"
                            onClick={() => handleCopyLead(item)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                              isCopied
                                ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                                : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:border-slate-300 shadow-xs"
                            }`}
                            title="Copy lead details for WhatsApp or email"
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                                <span className="text-emerald-700">Copied!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5 text-slate-500" />
                                <span>Copy Details</span>
                              </>
                            )}
                          </button>

                          {/* Communication Actions */}
                          <div className="flex items-center gap-2">
                            {item.phone && (
                              <a
                                href={`https://wa.me/${item.phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                                  `Hello ${item.name}, thank you for contacting UV Enterprise regarding your inquiry.`
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors"
                              >
                                WhatsApp
                              </a>
                            )}

                            <a
                              href={`mailto:${item.email}?subject=Quotation from UV Enterprise&body=Hello ${encodeURIComponent(
                                item.name
                              )},%0D%0A%0D%0AThank you for contacting UV Enterprise regarding your inquiry.`}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-xs"
                            >
                              <Mail className="w-3.5 h-3.5" />
                              <span>Reply Email</span>
                            </a>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination Controls */}
          {!loading && filteredInquiries.length > pageSize && (
            <div className="mt-8 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
              <span className="text-xs text-slate-500 font-medium">
                Showing <strong className="text-slate-800">{startIndex + 1}</strong> to{" "}
                <strong className="text-slate-800">
                  {Math.min(startIndex + pageSize, filteredInquiries.length)}
                </strong>{" "}
                of <strong className="text-slate-800">{filteredInquiries.length}</strong> inquiries
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => handlePageChange(currentPage - 1)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                {/* Page Number Buttons */}
                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => handlePageChange(pageNum)}
                      className={`w-8 h-8 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        currentPage === pageNum
                          ? "bg-blue-600 text-white shadow-xs"
                          : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      {pageNum}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => handlePageChange(currentPage + 1)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
