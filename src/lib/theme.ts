export type ThemeScope = "maternity" | "ivf" | "dental" | "orthopaedics" | "6venus";
export type ThemeId = "medical-teal" | "ocean-blue" | "royal-purple" | "forest-green" | "rose-pink" | "midnight-navy" | "warm-copper" | "custom";
export type ThemeSelection = { id: ThemeId; hex: string };
export type ThemePalette = {
  primary: string; primaryHover: string; primaryPressed: string; primaryText: string; primaryInk: string;
  lightAccent: string; softBackground: string; selectedBackground: string; borderAccent: string; focusRing: string; chartAccent: string; chartSecondary: string;
};
export const themePresets: { id: Exclude<ThemeId, "custom">; name: string; hex: string; description: string }[] = [
  { id: "medical-teal", name: "Medical Teal", hex: "#168B89", description: "Recommended healthcare default" },
  { id: "ocean-blue", name: "Ocean Blue", hex: "#276DA8", description: "Calm and clear" },
  { id: "royal-purple", name: "Royal Purple", hex: "#714FA2", description: "Refined and distinct" },
  { id: "forest-green", name: "Forest Green", hex: "#28764F", description: "Grounded and natural" },
  { id: "rose-pink", name: "Rose Pink", hex: "#AD567B", description: "Warm and welcoming" },
  { id: "midnight-navy", name: "Midnight Navy", hex: "#173B54", description: "Focused and formal" },
  { id: "warm-copper", name: "Warm Copper", hex: "#9B633C", description: "Comfortable and confident" }
];
export const defaultTheme: ThemeSelection = { id: "medical-teal", hex: "#168B89" };
export const themeStorageKey = (scope: ThemeScope) => `enclecta-theme-${scope}-v1`;
export function loadThemePreference(storage: Pick<Storage, "getItem">, scope: ThemeScope): ThemeSelection {
  try { const raw = storage.getItem(themeStorageKey(scope)); return raw ? resolveTheme(JSON.parse(raw)) : defaultTheme; } catch { return defaultTheme; }
}
export function saveThemePreference(storage: Pick<Storage, "setItem">, scope: ThemeScope, value: ThemeSelection) {
  const selected = resolveTheme(value);
  storage.setItem(themeStorageKey(scope), JSON.stringify({ ...selected, palette: createThemePalette(selected.hex) }));
}
export function clearThemePreference(storage: Pick<Storage, "removeItem">, scope: ThemeScope) { storage.removeItem(themeStorageKey(scope)); }
export function themeScopeForPath(pathname: string): ThemeScope {
  if (pathname.startsWith("/demo/6venus")) return "6venus";
  if (pathname.startsWith("/demo/dental")) return "dental";
  if (pathname.startsWith("/demo/ivf-fertility")) return "ivf";
  if (pathname.startsWith("/demo/orthopaedics")) return "orthopaedics";
  return "maternity";
}
export function normalizeHex(input: string): string | null {
  const value = input.trim();
  if (/^#[0-9a-f]{6}$/i.test(value)) return value.toUpperCase();
  if (/^#[0-9a-f]{3}$/i.test(value)) return `#${[...value.slice(1)].map(char => char + char).join("")}`.toUpperCase();
  return null;
}
type RGB = [number, number, number];
const rgb = (hex: string): RGB => [1, 3, 5].map(index => Number.parseInt(hex.slice(index, index + 2), 16)) as RGB;
const toHex = (value: RGB) => `#${value.map(channel => Math.round(channel).toString(16).padStart(2, "0")).join("")}`.toUpperCase();
const mix = (a: string, b: string, shareB: number) => toHex(rgb(a).map((channel, index) => channel * (1 - shareB) + rgb(b)[index] * shareB) as RGB);
const luminance = (hex: string) => { const [red, green, blue] = rgb(hex).map(value => { const fraction = value / 255; return fraction <= 0.04045 ? fraction / 12.92 : ((fraction + 0.055) / 1.055) ** 2.4; }); return red * 0.2126 + green * 0.7152 + blue * 0.0722; };
export const contrastRatio = (a: string, b: string) => { const first = luminance(a); const second = luminance(b); return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05); };
const readableInk = (hex: string) => { let candidate = hex; for (let step = 0; step < 30 && contrastRatio(candidate, "#FFFFFF") < 4.5; step++) candidate = mix(candidate, "#000000", 0.055); return candidate; };
const readableBorder = (ink: string) => { let candidate = mix(ink, "#FFFFFF", 0.52); for (let step = 0; step < 20 && contrastRatio(candidate, "#FFFFFF") < 3; step++) candidate = mix(candidate, ink, 0.1); return candidate; };
export function createThemePalette(input: string): ThemePalette {
  const hex = normalizeHex(input);
  if (!hex) throw new Error("Enter a valid HEX colour such as #168B89.");
  let primary = hex;
  let hover = mix(primary, "#000000", 0.13);
  let pressed = mix(primary, "#000000", 0.24);
  const navy = "#173B54";
  const canUseNavy = [primary, hover, pressed].every(value => contrastRatio(value, navy) >= 4.5);
  const canUseWhite = contrastRatio(primary, "#FFFFFF") >= 4.5;
  if (!canUseNavy && !canUseWhite) { primary = readableInk(primary); hover = mix(primary, "#000000", 0.13); pressed = mix(primary, "#000000", 0.24); }
  const primaryText = contrastRatio(primary, "#FFFFFF") >= 4.5 ? "#FFFFFF" : navy;
  const primaryInk = readableInk(primary);
  return {
    primary, primaryHover: hover, primaryPressed: pressed, primaryText, primaryInk,
    lightAccent: mix(primary, "#FFFFFF", 0.76), softBackground: mix(primary, "#FFFFFF", 0.92),
    selectedBackground: mix(primary, "#FFFFFF", 0.84), borderAccent: readableBorder(primaryInk),
    focusRing: primaryInk, chartAccent: primaryInk, chartSecondary: mix(primaryInk, "#D6A3B6", 0.55)
  };
}
export function resolveTheme(value: unknown): ThemeSelection {
  if (!value || typeof value !== "object") return defaultTheme;
  const record = value as Partial<ThemeSelection>;
  const hex = typeof record.hex === "string" ? normalizeHex(record.hex) : null;
  if (!hex) return defaultTheme;
  const preset = themePresets.find(item => item.id === record.id && item.hex === hex);
  return preset ? { id: preset.id, hex } : { id: "custom", hex };
}
export const themeCssVariables = (palette: ThemePalette): Record<string, string> => ({
  "--theme-primary": palette.primary, "--theme-primary-hover": palette.primaryHover, "--theme-primary-pressed": palette.primaryPressed,
  "--theme-primary-text": palette.primaryText, "--theme-primary-ink": palette.primaryInk, "--theme-light-accent": palette.lightAccent,
  "--theme-soft": palette.softBackground, "--theme-selected": palette.selectedBackground, "--theme-border": palette.borderAccent,
  "--theme-focus": palette.focusRing, "--theme-chart": palette.chartAccent, "--theme-chart-secondary": palette.chartSecondary,
  "--teal": palette.primary, "--mint": palette.softBackground
});
