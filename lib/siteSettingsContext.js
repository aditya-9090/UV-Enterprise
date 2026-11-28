import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { DEFAULT_SITE_SETTINGS, mergeSiteSettings } from "./defaultSiteSettings";

const SiteSettingsContext = createContext({
  settings: DEFAULT_SITE_SETTINGS,
  setSettings: () => {},
  refreshSettings: async () => {},
});

export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SITE_SETTINGS);

  const refreshSettings = useCallback(async () => {
    try {
      const res = await fetch("/api/settings");
      const json = await res.json();
      if (json.success && json.data) {
        if (json.fallback && typeof window !== "undefined") {
          const cached = localStorage.getItem("uv_site_settings");
          if (cached) {
            setSettings(mergeSiteSettings(JSON.parse(cached)));
            return;
          }
        }
        const merged = mergeSiteSettings(json.data);
        setSettings(merged);
        if (typeof window !== "undefined" && !json.fallback) {
          localStorage.setItem("uv_site_settings", JSON.stringify(merged));
        }
        return;
      }
    } catch {
      // Fall back to localStorage or defaults below
    }

    if (typeof window !== "undefined") {
      try {
        const cached = localStorage.getItem("uv_site_settings");
        if (cached) {
          setSettings(mergeSiteSettings(JSON.parse(cached)));
        }
      } catch {
        // ignore parse errors
      }
    }
  }, []);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      if (!ignore) {
        await refreshSettings();
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, [refreshSettings]);

  return (
    <SiteSettingsContext.Provider value={{ settings, setSettings, refreshSettings }}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}
