import Link from "next/link";
import { LayoutDashboard, Package, Inbox, Settings } from "lucide-react";

/**
 * Shared sub-navigation bar for all Admin Portal pages.
 */
export default function AdminTabs({ active, productCount = null, inquiryCount = null }) {
  const tabs = [
    { id: "overview", href: "/admin", label: "Overview", icon: LayoutDashboard },
    {
      id: "products",
      href: "/add-product",
      label: productCount !== null ? `Catalog Products (${productCount})` : "Catalog Products",
      icon: Package,
    },
    {
      id: "inquiries",
      href: "/inquiries",
      label: inquiryCount !== null ? `Inquiries & Leads (${inquiryCount})` : "Inquiries & Leads",
      icon: Inbox,
    },
    { id: "settings", href: "/site-settings", label: "Site Settings", icon: Settings },
  ];

  return (
    <div className="flex items-center gap-2 mt-8 pt-4 border-t border-slate-100 overflow-x-auto">
      {tabs.map(({ id, href, label, icon: Icon }) => {
        const isActive = active === id;
        return (
          <Link
            key={id}
            href={href}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors ${
              isActive
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{label}</span>
          </Link>
        );
      })}
    </div>
  );
}
