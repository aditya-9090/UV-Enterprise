import Link from "next/link";
import { Linkedin, Twitter, Mail, Phone, MapPin } from "lucide-react";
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
    <footer className="w-full bg-neutral-50 border-t border-neutral-200 pt-14 pb-8">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">
        {/* Company Bio */}
        <div className="flex flex-col gap-4">
          <Link href="/" className="inline-flex items-center gap-3 self-start">
            <div className="bg-white rounded-xl border border-neutral-200 px-2.5 py-1.5 shadow-2xs">
              <img
                src="/brm-power-logo.jpg"
                alt="BRM Power — Quality Work | Reliable Service"
                className="h-10 w-auto object-contain"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-base font-extrabold tracking-tight text-neutral-900">
                <span className="text-brand-500">BR</span>
                <span className="text-leaf-500">M</span> Power
              </span>
              <span className="text-[11px] font-semibold text-neutral-500">
                Quality Work | Reliable Service
              </span>
            </div>
          </Link>
          <p className="text-sm text-neutral-600 leading-relaxed max-w-xs">
            BRM Power Electricals Services — manufacturer, trader &amp; service provider of MV Vacuum Contactors up to 15 kV, electrical panels, MSEDCL metering cubicles, and transformer spares.
          </p>

          {!isContactPage && (settings.linkedinUrl || settings.twitterUrl) && (
            <div className="flex items-center gap-3 mt-1">
              {settings.linkedinUrl && (
                <a
                  href={settings.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full bg-white border border-neutral-300 flex items-center justify-center text-neutral-500 hover:text-brand-500 hover:border-brand-500 transition-all"
                >
                  <Linkedin className="w-3.5 h-3.5" />
                </a>
              )}
              {settings.twitterUrl && (
                <a
                  href={settings.twitterUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full bg-white border border-neutral-300 flex items-center justify-center text-neutral-500 hover:text-brand-500 hover:border-brand-500 transition-all"
                >
                  <Twitter className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          )}
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="text-xs font-bold tracking-wider uppercase text-neutral-900 mb-4">
            Navigation
          </h3>
          <ul className="flex flex-col gap-2.5">
            {companyLinks.map((link) => (
              <li key={link.name}>
                <Link
                  href={link.href}
                  className="text-sm text-neutral-600 hover:text-brand-500 transition-colors"
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact Info */}
        <div className="flex flex-col gap-3">
          <h3 className="text-xs font-bold tracking-wider uppercase text-neutral-900">
            Sambhaji Nagar Plant
          </h3>
          <ul className="flex flex-col gap-3">
            <li className="flex items-start gap-2.5 text-sm text-neutral-600">
              <MapPin className="w-4 h-4 text-brand-500 shrink-0 mt-0.5" />
              <span>{settings.address}</span>
            </li>
            <li className="flex items-center gap-2.5 text-sm text-neutral-600">
              <Phone className="w-4 h-4 text-brand-500 shrink-0" />
              <a href={toTelHref(settings.callPhone)} className="hover:text-brand-500 transition-colors">
                {settings.callPhone}
              </a>
            </li>
            <li className="flex items-center gap-2.5 text-sm text-neutral-600">
              <Mail className="w-4 h-4 text-leaf-600 shrink-0" />
              <a href={`mailto:${settings.emailPrimary}`} className="hover:text-brand-500 transition-colors">
                {settings.emailPrimary}
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Copyright Strip */}
      <div className="max-w-7xl mx-auto px-6 border-t border-neutral-200 pt-6 flex flex-col md:flex-row items-center justify-between gap-3">
        <p className="text-xs text-neutral-500">
          &copy; {currentYear} BRM Power Electricals Services, Chhatrapati Sambhaji Nagar. All rights reserved.
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {["MSME: UDYAM-MH-04-0308859", "GST: 27ABHFB1775D1ZK", "MIDC Waluj, Chhatrapati Sambhajinagar"].map((item) => (
            <span
              key={item}
              className="text-[11px] font-semibold text-neutral-500 bg-white border border-neutral-200 px-2.5 py-1 rounded-full"
            >
              {item}
            </span>
          ))}
        </div>
      </div>
    </footer>
  );
}
