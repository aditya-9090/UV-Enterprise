import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import {
  LayoutDashboard,
  Package,
  Inbox,
  Settings,
  ExternalLink,
  LogOut,
  Menu,
  X,
} from "lucide-react";

const NAV_ITEMS = [
  { id: "overview", href: "/admin", label: "Overview", shortLabel: "Overview", icon: LayoutDashboard },
  { id: "products", href: "/add-product", label: "Catalog Products", shortLabel: "Catalog", icon: Package },
  { id: "inquiries", href: "/inquiries", label: "Inquiries & Leads", shortLabel: "Leads", icon: Inbox },
  { id: "settings", href: "/site-settings", label: "Site Settings", shortLabel: "Settings", icon: Settings },
];

function SidebarContent({ active, counts, onCloseMobile, onLogout, isMobile = false }) {
  const getBadgeCount = (id) => {
    if (id === "products" && typeof counts.products === "number") return counts.products;
    if (id === "inquiries" && typeof counts.inquiries === "number") return counts.inquiries;
    return null;
  };

  return (
    <div className="flex flex-col h-full justify-between p-5">
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between gap-2 pb-5 mb-5 border-b border-neutral-800">
          <Link
            href="/admin"
            onClick={() => isMobile && onCloseMobile()}
            className="flex items-center gap-2.5"
          >
            <div className="w-10 h-10 rounded-xl bg-white p-1 flex items-center justify-center shadow-md shrink-0 overflow-hidden">
              <img
                src="/brm-power-logo.jpg"
                alt="BRM Power"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <span className="text-sm font-extrabold text-white tracking-tight block leading-tight">
                BRM Power
              </span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-leaf-400">
                Admin Workspace
              </span>
            </div>
          </Link>

          {isMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 cursor-pointer"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation Items */}
        <nav className="flex flex-col gap-1.5">
          {NAV_ITEMS.map(({ id, href, label, icon: Icon }) => {
            const isActive = active === id;
            const itemCount = getBadgeCount(id);

            return (
              <Link
                key={id}
                href={href}
                onClick={() => isMobile && onCloseMobile()}
                className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${isActive
                    ? "bg-brand-500 text-white shadow-md shadow-brand-500/25"
                    : "text-neutral-300 hover:text-white hover:bg-neutral-800/80"
                  }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{label}</span>
                </div>
                {itemCount !== null && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${isActive ? "bg-white/20 text-white" : "bg-neutral-800 text-neutral-300"
                      }`}
                  >
                    {itemCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Links */}
      <div className="pt-5 border-t border-neutral-800 flex flex-col gap-2">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-neutral-300 hover:text-white hover:bg-neutral-800/80 transition-colors"
        >
          <span>View Live Website</span>
          <ExternalLink className="w-3.5 h-3.5 text-neutral-400" />
        </Link>

        <button
          type="button"
          onClick={onLogout}
          className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-red-400 hover:text-red-300 hover:bg-red-950/50 transition-colors cursor-pointer text-left"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}

export default function AdminLayout({
  active,
  title,
  subtitle = "",
  badge = null,
  actions = null,
  counts = {},
  onLogout = null,
  children,
}) {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogoutClick = () => {
    if (onLogout) {
      onLogout();
      return;
    }
    sessionStorage.removeItem("admin_auth");
    router.push("/admin");
  };

  return (
    <>
      <div className="min-h-screen flex bg-neutral-50 text-neutral-900">
        {/* Desktop Left Sidebar */}
        <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 bg-[#1e1e1e] border-r border-neutral-800 z-30">
          <SidebarContent
            active={active}
            counts={counts}
            onCloseMobile={() => setMobileMenuOpen(false)}
            onLogout={handleLogoutClick}
          />
        </aside>

        {/* Main Workspace Area */}
        <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
          {/* Sticky Top Header */}
          <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-neutral-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  className="lg:hidden p-2 -ml-1 rounded-xl border border-neutral-200 text-neutral-600 hover:bg-neutral-50 cursor-pointer shrink-0"
                  aria-label="Open admin menu"
                >
                  <Menu className="w-5 h-5" />
                </button>

                <div className="min-w-0">
                  <div className="flex items-center gap-2.5">
                    <h1 className="text-base sm:text-xl font-extrabold text-neutral-900 tracking-tight truncate">
                      {title}
                    </h1>
                    {badge}
                  </div>
                  {subtitle && (
                    <p className="hidden sm:block text-xs text-neutral-500 truncate">
                      {subtitle}
                    </p>
                  )}
                </div>
              </div>

              {actions && (
                <div className="flex items-center gap-2 shrink-0">{actions}</div>
              )}
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-24 lg:pb-10">
            {children}
          </main>
        </div>
      </div>

      {/* Mobile Bottom Quick Nav */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-neutral-200 grid grid-cols-4 h-16">
        {NAV_ITEMS.map(({ id, href, shortLabel, icon: Icon }) => {
          const isActive = active === id;
          return (
            <Link
              key={id}
              href={href}
              className={`flex flex-col items-center justify-center gap-1 text-[11px] font-bold transition-colors ${isActive ? "text-brand-600" : "text-neutral-500 hover:text-neutral-900"
                }`}
            >
              <Icon className="w-4 h-4" />
              <span>{shortLabel}</span>
            </Link>
          );
        })}
      </nav>

      {/* Mobile Slide-Over Drawer (outside sticky header to avoid backdrop-filter containment) */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/50 backdrop-blur-xs z-40 lg:hidden"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 w-72 bg-[#1e1e1e] border-r border-neutral-800 z-50 transform transition-transform duration-300 ease-in-out lg:hidden ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
      >
        <SidebarContent
          active={active}
          counts={counts}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onLogout={handleLogoutClick}
          isMobile={true}
        />
      </aside>
    </>
  );
}
