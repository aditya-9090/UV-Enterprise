import { motion } from "framer-motion";
import { useSiteSettings } from "@/lib/siteSettingsContext";
import { DEFAULT_SITE_SETTINGS } from "@/lib/defaultSiteSettings";

export default function TechTicker() {
  const { settings } = useSiteSettings();
  const capabilities =
    Array.isArray(settings.tickerItems) && settings.tickerItems.length > 0
      ? settings.tickerItems
      : DEFAULT_SITE_SETTINGS.tickerItems;

  return (
    <div className="w-full bg-blue-600 py-3.5 overflow-hidden whitespace-nowrap relative z-20 shadow-[inset_0_-2px_10px_rgba(0,0,0,0.06),inset_0_2px_10px_rgba(0,0,0,0.06)] border-y border-blue-700 select-none">
      <motion.div
        animate={{ x: ["0%", "-50%"] }}
        transition={{
          ease: "linear",
          duration: 25,
          repeat: Infinity
        }}
        className="inline-flex gap-12 text-xs font-extrabold tracking-widest text-white uppercase"
      >
        {[...Array(2)].map((_, outerIdx) => (
          <span key={outerIdx} className="inline-flex gap-12 items-center">
            {capabilities.map((item, idx) => (
              <span key={idx} className="inline-flex gap-12 items-center">
                <span>{item}</span>
                <span className="text-blue-300 font-normal opacity-70">•</span>
              </span>
            ))}
          </span>
        ))}
      </motion.div>
    </div>
  );
}
