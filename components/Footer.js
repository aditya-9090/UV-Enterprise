import Link from "next/link";
import { Cpu, Linkedin, Twitter, Mail, Phone, MapPin } from "lucide-react";
import { usePathname } from "next/navigation";
import { useSiteSettings } from "@/lib/siteSettingsContext";
import { toTelHref } from "@/lib/defaultSiteSettings";

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const pathname = usePathname();
  const isContactPage = pathname === "/contact";
  const { settings } = useSiteSettings();

  const companyLinks = [
    { name: "About Us", href: "/about" },
    { name: "Products Catalogue", href: "/products" },
    { name: "Client Stories", href: "/clients" },
    { name: "Admin Portal", href: "/admin" },
    { name: "Contact & RFQ", href: "/contact" },
  ];

  return (
    <footer className="w-full bg-slate-50 border-t border-slate-200 pt-14 pb-8">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">
        {/* Company Bio */}
        <div className="flex flex-col gap-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
              <Cpu className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              UV <span className="text-gradient">Enterprise</span>
            </span>
          </Link>
          <p className="text-sm text-slate-600 leading-relaxed max-w-xs">
            ISO 9001:2015 certified manufacturer and trade partner of custom plastic bobbins, CRGO lamination steel sheets, and ferrite magnetic cores.
          </p>
          
          {!isContactPage && (settings.linkedinUrl || settings.twitterUrl) && (
            <div className="flex items-center gap-3 mt-1">
              {settings.linkedinUrl && (
                <a
                  href={settings.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full bg-white border border-slate-300 flex items-center justify-center text-slate-500 hover:text-blue-600 hover:border-blue-600 transition-all"
                >
                  <Linkedin className="w-3.5 h-3.5" />
                </a>
              )}
              {settings.twitterUrl && (
                <a
                  href={settings.twitterUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full bg-white border border-slate-300 flex items-center justify-center text-slate-500 hover:text-blue-600 hover:border-blue-600 transition-all"
                >
                  <Twitter className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          )}
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="text-xs font-bold tracking-wider uppercase text-slate-900 mb-4">
            Navigation
          </h3>
          <ul className="flex flex-col gap-2.5">
            {companyLinks.map((link) => (
              <li key={link.name}>
                <Link
                  href={link.href}
                  className="text-sm text-slate-600 hover:text-blue-600 transition-colors"
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact Info */}
        <div className="flex flex-col gap-3">
          <h3 className="text-xs font-bold tracking-wider uppercase text-slate-900">
            Sambhaji Nagar Plant
          </h3>
          <ul className="flex flex-col gap-3">
            <li className="flex items-start gap-2.5 text-sm text-slate-600">
              <MapPin className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span>{settings.address}</span>
            </li>
            <li className="flex items-center gap-2.5 text-sm text-slate-600">
              <Phone className="w-4 h-4 text-blue-600 shrink-0" />
              <a href={toTelHref(settings.callPhone)} className="hover:text-blue-600 transition-colors">
                {settings.callPhone}
              </a>
            </li>
            <li className="flex items-center gap-2.5 text-sm text-slate-600">
              <Mail className="w-4 h-4 text-blue-600 shrink-0" />
              <a href={`mailto:${settings.emailPrimary}`} className="hover:text-blue-600 transition-colors">
                {settings.emailPrimary}
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Copyright Strip */}
      <div className="max-w-7xl mx-auto px-6 border-t border-slate-200 pt-6 flex flex-col md:flex-row items-center justify-between gap-3">
        <p className="text-xs text-slate-500">
          &copy; {currentYear} UV Enterprise, Chhatrapati Sambhajinagar. All rights reserved.
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {["ISO 9001:2015 Certified", "GST Compliant", "MIDC Waluj Plant"].map((item) => (
            <span
              key={item}
              className="text-[11px] font-semibold text-slate-500 bg-white border border-slate-200 px-2.5 py-1 rounded-full"
            >
              {item}
            </span>
          ))}
        </div>
      </div>
    </footer>
  );
}
