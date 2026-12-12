import { useSiteSettings } from "@/lib/siteSettingsContext";

export default function HomeSlider({ variant = "dark" }) {
  const { settings } = useSiteSettings();
  const slides = Array.isArray(settings.homeSlides)
    ? settings.homeSlides.filter((s) => s && typeof s.url === "string" && s.url.trim())
    : [];

  if (slides.length === 0) return null;

  // Repeat pattern enough times so a single half-track fills even wide desktop screens seamlessly
  const repeatCount = Math.max(1, Math.ceil(6 / slides.length));
  const baseTrack = [];
  for (let r = 0; r < repeatCount; r++) {
    baseTrack.push(...slides);
  }
  const marqueeItems = [...baseTrack, ...baseTrack];
  const durationSeconds = Math.max(20, baseTrack.length * 4.5);

  const isDark = variant === "dark";

  return (
    <div
      aria-label="BRM Power Showcase Gallery"
      className={
        isDark
          ? "w-full pt-6 pb-2 relative z-10 overflow-hidden"
          : "w-full bg-white py-6 md:py-8 relative z-10 overflow-hidden border-b border-neutral-100"
      }
    >
      <div className="max-w-7xl mx-auto px-6 mb-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-brand-500" />
            <span className="w-2 h-2 rounded-full bg-leaf-500" />
          </span>
          <h2
            className={`text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.18em] ${
              isDark ? "text-neutral-300" : "text-neutral-700"
            }`}
          >
            Manufacturing &amp; Product Showcase
          </h2>
        </div>
        <span
          className={`hidden sm:inline-block text-[11px] font-semibold ${
            isDark ? "text-neutral-400" : "text-neutral-400"
          }`}
        >
          {slides.length} {slides.length === 1 ? "Highlight" : "Highlights"}
        </span>
      </div>

      <div className="brm-marquee-wrapper relative w-full overflow-hidden">
        {/* Soft horizontal edge fades matching container surface */}
        <div
          className={`pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-24 bg-gradient-to-r ${
            isDark ? "from-[#1e1e1e]" : "from-white"
          } to-transparent z-10`}
        />
        <div
          className={`pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-24 bg-gradient-to-l ${
            isDark ? "from-[#1e1e1e]" : "from-white"
          } to-transparent z-10`}
        />

        <div
          className="brm-marquee-track gap-3.5 sm:gap-5 px-2"
          style={{ animationDuration: `${durationSeconds}s` }}
        >
          {marqueeItems.map((slide, idx) => (
            <div
              key={`${idx}-${slide.url}`}
              className={`w-[260px] sm:w-[310px] md:w-[350px] h-40 sm:h-48 md:h-56 shrink-0 rounded-2xl overflow-hidden relative group p-1.5 flex items-center justify-center ${
                isDark
                  ? "bg-white border border-white/15 shadow-lg"
                  : "bg-neutral-50 border border-neutral-200 shadow-sm"
              }`}
            >
              <img
                src={slide.url}
                alt={slide.caption || `BRM Power showcase image ${(idx % slides.length) + 1}`}
                className="w-full h-full object-contain rounded-xl group-hover:scale-[1.03] transition-transform duration-500 select-none"
                loading="eager"
              />
              {slide.caption && (
                <div className="absolute inset-x-2 bottom-2 flex justify-center pointer-events-none">
                  <p className="px-3 py-1 rounded-full bg-neutral-900/85 backdrop-blur-xs text-[11px] font-semibold text-white truncate max-w-full shadow-sm">
                    {slide.caption}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
