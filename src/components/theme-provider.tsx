"use client";

import { createContext, useContext, useLayoutEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { readColorMode, saveColorMode, type ColorMode } from "@/lib/color-mode";
import { clearThemePreference, createThemePalette, defaultTheme, loadThemePreference, resolveTheme, saveThemePreference, themeCssVariables, themeScopeForPath, type ThemePalette, type ThemeScope, type ThemeSelection } from "@/lib/theme";

type ThemeContextValue = {
  scope: ThemeScope; selected: ThemeSelection; displayed: ThemeSelection; palette: ThemePalette; mode: ColorMode;
  preview: (selection: ThemeSelection) => void; apply: (selection: ThemeSelection) => void; reset: () => void; restore: () => void;
  toggleMode: () => void;
};
const ThemeContext = createContext<ThemeContextValue | null>(null);
const applyPalette = (palette: ThemePalette, scope: ThemeScope) => {
  const root = document.documentElement;
  for (const [key, value] of Object.entries(themeCssVariables(palette))) root.style.setProperty(key, value);
  root.dataset.themeScope = scope;
};
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const scope = themeScopeForPath(pathname);
  const [mode, setMode] = useState<ColorMode>("light");
  const [active, setActive] = useState<{ scope: ThemeScope; selected: ThemeSelection; displayed: ThemeSelection }>({ scope: "maternity", selected: defaultTheme, displayed: defaultTheme });
  const selected = active.scope === scope ? active.selected : defaultTheme;
  const displayed = active.scope === scope ? active.displayed : defaultTheme;
  const palette = createThemePalette(displayed.hex);
  useLayoutEffect(() => {
    let saved = defaultTheme;
    let savedMode: ColorMode = "light";
    try { saved = loadThemePreference(localStorage, scope); } catch { /* Use recommended default. */ }
    savedMode = readColorMode(localStorage);
    document.documentElement.dataset.colorMode = savedMode;
    applyPalette(createThemePalette(saved.hex), scope);
    const timer = window.setTimeout(() => {
      setActive({ scope, selected: saved, displayed: saved });
      setMode(savedMode);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [scope, pathname]);
  const preview = (value: ThemeSelection) => { const next = resolveTheme(value); applyPalette(createThemePalette(next.hex), scope); setActive(current => ({ scope, selected: current.scope === scope ? current.selected : defaultTheme, displayed: next })); };
  const apply = (value: ThemeSelection) => { const next = resolveTheme(value); const nextPalette = createThemePalette(next.hex); applyPalette(nextPalette, scope); try { saveThemePreference(localStorage, scope, next); } catch { /* Theme remains active for this visit. */ } setActive({ scope, selected: next, displayed: next }); };
  const reset = () => { applyPalette(createThemePalette(defaultTheme.hex), scope); try { clearThemePreference(localStorage, scope); } catch { /* Theme remains active for this visit. */ } setActive({ scope, selected: defaultTheme, displayed: defaultTheme }); };
  const restore = () => { applyPalette(createThemePalette(selected.hex), scope); setActive({ scope, selected, displayed: selected }); };
  const toggleMode = () => { const next: ColorMode = mode === "light" ? "dark" : "light"; document.documentElement.dataset.colorMode = next; try { saveColorMode(localStorage, next); } catch { /* Mode remains active for this visit. */ } setMode(next); };
  return <ThemeContext.Provider value={{ scope, selected, displayed, palette, mode, preview, apply, reset, restore, toggleMode }}>{children}</ThemeContext.Provider>;
}
export function useTheme() { const value = useContext(ThemeContext); if (!value) throw new Error("ThemeProvider is missing"); return value; }
