import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { Phone } from "lucide-react";
import { motion } from "framer-motion";
import { useSiteSettings } from "@/lib/siteSettingsContext";
import { toTelHref, toWhatsAppHref } from "@/lib/defaultSiteSettings";

export default function FloatingContact() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const { settings } = useSiteSettings();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  // Exclude rendering on admin dashboard and login pages
  const isExcludedPage = ["/admin", "/add-product", "/inquiries", "/site-settings"].includes(router.pathname);
  if (isExcludedPage) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3.5 print:hidden">
      {/* Phone Call Button */}
      <motion.a
        href={toTelHref(settings.callPhone)}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.1 }}
        whileHover={{ scale: 1.1, y: -2 }}
        whileTap={{ scale: 0.95 }}
        className="w-12 h-12 rounded-full bg-brand-500 hover:bg-brand-600 text-white flex items-center justify-center shadow-lg hover:shadow-xl transition-all cursor-pointer relative group border border-brand-400"
        aria-label="Call Us"
      >
        <Phone className="w-5 h-5" />
        <span className="absolute right-14 bg-neutral-900 text-white text-[11px] font-bold py-1.5 px-3 rounded-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 shadow-md whitespace-nowrap">
          Call Us
        </span>
      </motion.a>

      {/* WhatsApp Button */}
      <motion.a
        href={toWhatsAppHref(settings.whatsappNumber, settings.whatsappMessage)}
        target="_blank"
        rel="noopener noreferrer"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        whileHover={{ scale: 1.1, y: -2 }}
        whileTap={{ scale: 0.95 }}
        className="w-12 h-12 rounded-full bg-leaf-500 hover:bg-leaf-600 text-white flex items-center justify-center shadow-lg hover:shadow-xl transition-all cursor-pointer relative group border border-leaf-400"
        aria-label="Chat on WhatsApp"
      >
        <svg
          viewBox="0 0 24 24"
          className="w-6 h-6 fill-current"
        >
          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.63-1.023-5.101-2.885-6.965C16.528 2.008 14.07 1.012 11.998 1.012c-5.443 0-9.87 4.372-9.874 9.802-.001 1.762.485 3.48 1.408 4.981L2.44 20.485l4.207-1.331zm10.742-5.467c-.29-.145-1.716-.848-1.976-.942-.26-.096-.45-.144-.64.145-.19.288-.737.942-.903 1.13-.166.19-.332.213-.622.068-1.579-.79-2.735-1.364-3.829-3.235-.29-.497.29-.461.83-1.543.09-.18.045-.337-.02-.481-.065-.145-.64-1.54-.877-2.11-.23-.556-.464-.48-.64-.489-.165-.008-.355-.01-.545-.01-.19 0-.5.07-.76.364-.26.288-1 .978-1 2.387s1.02 2.766 1.16 2.955c.14.19 2.01 3.067 4.87 4.305.68.295 1.21.47 1.62.6.685.217 1.307.186 1.8.113.55-.082 1.716-.7 1.96-1.375.24-.674.24-1.25.17-1.375-.07-.124-.26-.19-.55-.335z" />
        </svg>
        <span className="absolute right-14 bg-neutral-900 text-white text-[11px] font-bold py-1.5 px-3 rounded-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 shadow-md whitespace-nowrap">
          WhatsApp Us
        </span>
      </motion.a>
    </div>
  );
}
