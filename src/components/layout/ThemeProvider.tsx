"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  DEFAULT_PREFERENCES,
  getVaultDb,
  type PacingMode,
  type SanctumTheme,
  type UserPreferencesRecord,
} from "@/lib/client-db";

interface ThemeContextValue {
  prefs: UserPreferencesRecord;
  hydrated: boolean;
  setTheme: (theme: SanctumTheme) => void;
  setFontSize: (size: number) => void;
  setLineHeight: (lh: number) => void;
  setPacingMode: (mode: PacingMode) => void;
  setSoundEnabled: (enabled: boolean) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  prefs: DEFAULT_PREFERENCES,
  hydrated: false,
  setTheme: () => {},
  setFontSize: () => {},
  setLineHeight: () => {},
  setPacingMode: () => {},
  setSoundEnabled: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [prefs, setPrefs] = useState<UserPreferencesRecord>(DEFAULT_PREFERENCES);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const cachedTheme = window.localStorage.getItem("sanctum-theme") as SanctumTheme | null;
        if (cachedTheme && active) {
          document.documentElement.setAttribute("data-theme", cachedTheme);
        }
        const db = getVaultDb();
        const stored = await db.userPreferences.get("default");
        if (stored && active) {
          setPrefs(stored);
          document.documentElement.setAttribute("data-theme", stored.theme);
          window.localStorage.setItem("sanctum-theme", stored.theme);
        } else if (active) {
          await db.userPreferences.put(DEFAULT_PREFERENCES);
          document.documentElement.setAttribute("data-theme", DEFAULT_PREFERENCES.theme);
        }
      } catch {
        // Fallback silently if IndexedDB unavailable
      } finally {
        if (active) setHydrated(true);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  const updatePref = useCallback(
    (patch: Partial<UserPreferencesRecord>) => {
      setPrefs((prev) => {
        const next: UserPreferencesRecord = { ...prev, ...patch, id: "default" };
        if (patch.theme) {
          document.documentElement.setAttribute("data-theme", patch.theme);
          try {
            window.localStorage.setItem("sanctum-theme", patch.theme);
          } catch {
            // ignore
          }
        }
        void getVaultDb()
          .userPreferences.put(next)
          .catch(() => {});
        return next;
      });
    },
    []
  );

  return (
    <ThemeContext.Provider
      value={{
        prefs,
        hydrated,
        setTheme: (theme) => updatePref({ theme }),
        setFontSize: (fontSize) => updatePref({ fontSize }),
        setLineHeight: (lineHeight) => updatePref({ lineHeight }),
        setPacingMode: (pacingMode) => updatePref({ pacingMode }),
        setSoundEnabled: (soundEnabled) => updatePref({ soundEnabled }),
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useSanctumPreferences() {
  return useContext(ThemeContext);
}
