"use client";

import { useEffect, useState } from "react";
import { Check, Moon, Palette, RotateCcw, Sun } from "lucide-react";
import { Button } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/primitives";
import { useTheme } from "@/components/theme-provider";
import { createThemePalette, defaultTheme, normalizeHex, themePresets, type ThemeSelection } from "@/lib/theme";

export function AppearanceSettings({ compact = false, onApplied }: { compact?: boolean; onApplied?: () => void }) {
  const theme = useTheme();
  const [draft, setDraft] = useState<ThemeSelection>(theme.selected);
  const [hexInput, setHexInput] = useState(theme.selected.hex);
  const [notice, setNotice] = useState("");
  useEffect(() => { const timer = window.setTimeout(() => { setDraft(theme.selected); setHexInput(theme.selected.hex); }, 0); return () => window.clearTimeout(timer); }, [theme.scope, theme.selected]);
  const choose = (selection: ThemeSelection) => { setDraft(selection); setHexInput(selection.hex); setNotice(""); theme.preview(selection); };
  const customHex = normalizeHex(hexInput);
  const previewPalette = createThemePalette(customHex ?? normalizeHex(draft.hex) ?? theme.selected.hex);
  const chooseHex = (value: string) => { setHexInput(value); setDraft({ id: "custom", hex: value }); setNotice(""); const normalized = normalizeHex(value); if (normalized) theme.preview({ id: "custom", hex: normalized }); };
  const apply = () => { const normalized = normalizeHex(hexInput); if (!normalized) { setNotice("Enter a valid HEX colour such as #168B89."); return; } const value = draft.id === "custom" ? { id: "custom" as const, hex: normalized } : draft; theme.apply(value); setDraft(value); setNotice(`${themePresets.find(item => item.id === value.id)?.name ?? "Custom colour"} applied to this demo.`); onApplied?.(); };
  const reset = () => { theme.reset(); setDraft(defaultTheme); setHexInput(defaultTheme.hex); setNotice("Medical Teal restored for this demo."); };
  return <section className={`appearance-settings ${compact ? "appearance-compact" : ""}`} aria-label="Appearance settings">
    <div className="appearance-intro"><span className="appearance-icon"><Palette size={20} aria-hidden="true"/></span><div><h2>Appearance</h2><p>Choose a coordinated colour for this hospital demo. Your preview updates immediately.</p></div></div>
    <div className="appearance-mode"><div><strong>Display mode</strong><span>Shared across all demos</span></div><ColorModeToggle showLabel/></div>
    <div className="appearance-swatches" role="group" aria-label="Theme presets">{themePresets.map(item => { const active = draft.id === item.id; return <button type="button" key={item.id} className={`appearance-swatch ${active ? "is-selected" : ""}`} aria-pressed={active} onClick={() => choose({ id: item.id, hex: item.hex })}><span className="appearance-swatch-sample" style={{ background: item.hex }} aria-hidden="true"><i/><b/></span><span className="appearance-swatch-copy"><strong>{item.name}</strong><small>{item.description}</small></span>{active && <Check size={18} aria-hidden="true"/>}</button>; })}</div>
    <div className="appearance-custom"><label><span>Custom colour</span><input type="color" value={customHex ?? defaultTheme.hex} onChange={event => chooseHex(event.target.value)} aria-label="Pick a custom colour"/></label><label><span>HEX colour</span><input value={hexInput} onChange={event => chooseHex(event.target.value)} placeholder="#168B89" spellCheck={false} maxLength={7} aria-invalid={!customHex} aria-describedby="appearance-hex-hint"/></label><p id="appearance-hex-hint">Enter a six digit HEX value. Text and controls adjust for contrast.</p></div>
    <div className="appearance-preview" aria-label="Live dashboard preview"><div className="appearance-preview-nav"><span className="appearance-preview-mark" style={{ background: previewPalette.primary, color: previewPalette.primaryText }}>A</span><strong>Hospital dashboard</strong><span className="appearance-preview-active" style={{ background: previewPalette.selectedBackground, color: previewPalette.primaryInk }}>Overview</span></div><div className="appearance-preview-body"><div><small>TODAY&apos;S ACTIVITY</small><strong>Visits</strong><span>Appointments and care tasks</span></div><div><small>CARE WORKSPACE</small><strong>Records</strong><span>Staff recorded updates</span></div></div><div className="appearance-preview-footer"><span style={{ background: previewPalette.primary }}/><span style={{ background: previewPalette.lightAccent }}/><span style={{ background: previewPalette.softBackground }}/><small>Live preview</small></div></div>
    <div className="appearance-actions"><Button type="button" onClick={apply} disabled={!customHex}>Apply Theme</Button><Button type="button" variant="secondary" onClick={reset}><RotateCcw size={16}/>Reset to Default</Button>{theme.displayed.hex !== theme.selected.hex && <Button type="button" variant="ghost" onClick={() => { theme.restore(); setDraft(theme.selected); setHexInput(theme.selected.hex); setNotice("Preview cancelled."); }}>Cancel preview</Button>}</div>
    {notice && <p className="appearance-notice" role="status">{notice}</p>}
  </section>;
}

export function ColorModeToggle({ showLabel = false }: { showLabel?: boolean }) {
  const theme = useTheme();
  const dark = theme.mode === "dark";
  return <Button className="color-mode-toggle" type="button" variant="secondary" size={showLabel ? "default" : "icon"} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} aria-pressed={dark} title={dark ? "Switch to light mode" : "Switch to dark mode"} onClick={theme.toggleMode}>{dark ? <Sun size={18} aria-hidden="true"/> : <Moon size={18} aria-hidden="true"/>}{showLabel && <span>{dark ? "Light mode" : "Dark mode"}</span>}</Button>;
}

export function AppearanceTrigger({ label = "Appearance" }: { label?: string }) {
  const [open, setOpen] = useState(false);
  const theme = useTheme();
  return <><Button className="appearance-trigger" type="button" variant="secondary" onClick={() => setOpen(true)} aria-label="Open appearance settings"><Palette size={17}/>{label}</Button><Modal open={open} onOpenChange={value => { setOpen(value); if (!value) theme.restore(); }} title="Appearance Settings" description="Preview a colour, then apply it to this demo."><AppearanceSettings compact onApplied={() => setOpen(false)}/></Modal></>;
}
