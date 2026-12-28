import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { colorModeStorageKey, readColorMode, saveColorMode } from "../src/lib/color-mode";
import { clearThemePreference, contrastRatio, createThemePalette, defaultTheme, loadThemePreference, normalizeHex, saveThemePreference, themeCssVariables, themePresets, themeScopeForPath, themeStorageKey } from "../src/lib/theme";

test("every preset generates readable text, controls, focus and borders", () => {
  for (const preset of themePresets) {
    const palette = createThemePalette(preset.hex);
    for (const surface of [palette.primary, palette.primaryHover, palette.primaryPressed]) assert.ok(contrastRatio(surface, palette.primaryText) >= 4.5, `${preset.name} button text`);
    assert.ok(contrastRatio(palette.primaryInk, "#FFFFFF") >= 4.5, `${preset.name} accent text`);
    assert.ok(contrastRatio(palette.borderAccent, "#FFFFFF") >= 3, `${preset.name} active border`);
    assert.ok(contrastRatio(palette.focusRing, "#FFFFFF") >= 3, `${preset.name} focus ring`);
    assert.equal(themeCssVariables(palette)["--theme-chart"], palette.chartAccent);
  }
});

test("custom colours handle bright, dark and shorthand HEX without losing contrast", () => {
  assert.equal(normalizeHex("#abc"), "#AABBCC");
  assert.equal(normalizeHex("#12xyz9"), null);
  for (const colour of ["#FFFF00", "#FFFFFF", "#000000", "#F4A8BC", "#FF6B00", "#627587", "#1A8D37"]) {
    const palette = createThemePalette(colour);
    assert.ok(contrastRatio(palette.primary, palette.primaryText) >= 4.5, colour);
    assert.ok(contrastRatio(palette.primaryHover, palette.primaryText) >= 4.5, `${colour} hover`);
    assert.ok(contrastRatio(palette.primaryPressed, palette.primaryText) >= 4.5, `${colour} pressed`);
    assert.ok(contrastRatio(palette.primaryInk, "#FFFFFF") >= 4.5, `${colour} ink`);
    assert.ok(contrastRatio(palette.borderAccent, "#FFFFFF") >= 3, `${colour} border`);
  }
  assert.throws(() => createThemePalette("not-a-colour"), /valid HEX/);
});

test("theme choices persist separately by hospital and reset independently", () => {
  const values = new Map<string, string>();
  const storage = { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); }, removeItem: (key: string) => { values.delete(key); } };
  saveThemePreference(storage, "maternity", { id: "royal-purple", hex: "#714FA2" });
  saveThemePreference(storage, "dental", { id: "custom", hex: "#F4A8BC" });
  saveThemePreference(storage, "ivf", { id: "forest-green", hex: "#28764F" });
  assert.equal(loadThemePreference(storage, "maternity").id, "royal-purple");
  assert.equal(loadThemePreference(storage, "dental").hex, "#F4A8BC");
  assert.equal(loadThemePreference(storage, "ivf").id, "forest-green");
  assert.ok(JSON.parse(values.get(themeStorageKey("dental")) ?? "{}").palette.primary);
  clearThemePreference(storage, "dental");
  assert.deepEqual(loadThemePreference(storage, "dental"), defaultTheme);
  assert.equal(loadThemePreference(storage, "maternity").id, "royal-purple");
  values.set(themeStorageKey("maternity"), "invalid-json");
  assert.deepEqual(loadThemePreference(storage, "maternity"), defaultTheme);
});

test("direct specialty routes select the intended theme scope", () => {
  assert.equal(themeScopeForPath("/demo/gynaecology-maternity"), "maternity");
  assert.equal(themeScopeForPath("/modules/antenatal-care"), "maternity");
  assert.equal(themeScopeForPath("/demo/dental/chart"), "dental");
  assert.equal(themeScopeForPath("/demo/ivf-fertility/cycles"), "ivf");
  assert.equal(themeScopeForPath("/demo/orthopaedics"), "orthopaedics");
  assert.equal(themeScopeForPath("/demo/6venus/maternity"), "6venus");
});

test("light and dark mode use one global preference without changing demo accent themes", () => {
  const values = new Map<string, string>();
  const storage = { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); } };
  assert.equal(readColorMode(storage), "light");
  saveThemePreference(storage, "6venus", { id: "royal-purple", hex: "#714FA2" });
  saveColorMode(storage, "dark");
  assert.equal(values.get(colorModeStorageKey), "dark");
  assert.equal(readColorMode(storage), "dark");
  assert.equal(loadThemePreference(storage, "6venus").id, "royal-purple");
  saveColorMode(storage, "light");
  assert.equal(readColorMode(storage), "light");
  values.set(colorModeStorageKey, "unexpected");
  assert.equal(readColorMode(storage), "light");
});

test("shared light and dark text tokens remain readable on their card surfaces", () => {
  const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");
  const dark = css.match(/:root\[data-color-mode="dark"\] \{([^}]+)\}/)?.[1];
  assert.ok(dark);
  const token = (source: string, name: string) => {
    const value = source.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`))?.[1];
    assert.ok(value, `${name} token exists`);
    return value;
  };
  const light = css.slice(0, css.indexOf(":root[data-color-mode=\"dark\"]"));
  for (const background of [token(dark, "surface"), token(dark, "surface-muted")]) {
    assert.ok(contrastRatio(token(dark, "navy"), background) >= 7);
    assert.ok(contrastRatio(token(dark, "subtle"), background) >= 4.5);
  }
  for (const name of ["navy", "subtle", "muted"]) assert.ok(contrastRatio(token(light, name), token(light, "surface")) >= 4.5);
});
