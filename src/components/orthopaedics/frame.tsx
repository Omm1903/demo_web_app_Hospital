"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Activity, CalendarDays, ClipboardList, CreditCard, HelpCircle, LayoutDashboard, Menu, PanelLeftClose, PanelLeftOpen, PersonStanding, Users, X, type LucideIcon } from "lucide-react";
import { hospital, orthopaedicsHospital } from "@/config/hospital";
import { orthopaedicsDemoRoute } from "@/config/specialties";
import { orthopaedicsHelpTopics, orthopaedicsTours } from "@/config/demo-experience";
import { useOrthopaedics } from "@/lib/orthopaedics-store";
import type { OrthopaedicsRole } from "@/lib/orthopaedics-types";
import { Badge, Button, Modal } from "@/components/ui/primitives";
import { AppearanceSettings, AppearanceTrigger, ColorModeToggle } from "@/components/appearance-settings";
import { useTheme } from "@/components/theme-provider";

export type OrthopaedicsSection = "overview" | "patients" | "appointments" | "consultations" | "procedures" | "recovery" | "billing";
type TourMode = keyof typeof orthopaedicsTours;
const sections: { id: OrthopaedicsSection; label: string; icon: LucideIcon; group: string }[] = [
  { id: "overview", label: "Dashboard", icon: LayoutDashboard, group: "Clinic" },
  { id: "patients", label: "Patients", icon: Users, group: "Clinic" },
  { id: "appointments", label: "Appointments", icon: CalendarDays, group: "Clinic" },
  { id: "consultations", label: "Consultations", icon: ClipboardList, group: "Clinical care" },
  { id: "procedures", label: "Procedures", icon: Activity, group: "Clinical care" },
  { id: "recovery", label: "Recovery plans", icon: PersonStanding, group: "Clinical care" },
  { id: "billing", label: "Billing", icon: CreditCard, group: "Operations" }
];
const permissions: Record<OrthopaedicsRole, OrthopaedicsSection[]> = {
  "Clinic Owner": sections.map(item => item.id),
  "Orthopaedic Surgeon": ["overview", "patients", "appointments", "consultations", "procedures", "recovery"],
  Receptionist: ["overview", "patients", "appointments", "billing"],
  Accountant: ["overview", "billing"]
};
const roles = Object.keys(permissions) as OrthopaedicsRole[];
const tourKey = "enclecta-orthopaedics-tour-v1";
const welcomeKey = "enclecta-orthopaedics-welcome-v1";
export const orthopaedicsRoute = (section: OrthopaedicsSection) => section === "overview" ? orthopaedicsDemoRoute : `${orthopaedicsDemoRoute}/${section}`;
export const canViewOrthopaedics = (role: OrthopaedicsRole, section: OrthopaedicsSection) => permissions[role].includes(section);

export function OrthopaedicsFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname(); const router = useRouter();
  const theme = useTheme();
  const { data, actions } = useOrthopaedics();
  const section = (pathname.split("/")[3] || "overview") as OrthopaedicsSection;
  const [navigationOpen, setNavigationOpen] = useState(false);
  const [navigationCollapsed, setNavigationCollapsed] = useState(false);
  const [welcome, setWelcome] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [answerRoute, setAnswerRoute] = useState("");
  const [tour, setTour] = useState<{ mode: TourMode; index: number } | null>(null);
  const [pausedTour, setPausedTour] = useState<{ mode: TourMode; index: number } | null>(null);
  const step = tour && orthopaedicsTours[tour.mode][tour.index];
  const visible = sections.filter(item => canViewOrthopaedics(data.role, item.id));
  const allowed = canViewOrthopaedics(data.role, section);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        setWelcome(localStorage.getItem(welcomeKey) !== "seen");
        const stored: unknown = JSON.parse(localStorage.getItem(tourKey) || "null");
        if (typeof stored === "object" && stored !== null && "mode" in stored && "index" in stored && typeof stored.mode === "string" && stored.mode in orthopaedicsTours && typeof stored.index === "number" && stored.index >= 0 && stored.index < orthopaedicsTours[stored.mode as TourMode].length) setPausedTour(stored as { mode: TourMode; index: number });
      } catch { setWelcome(true); }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  useEffect(() => { const timer = window.setTimeout(() => setNavigationOpen(false), 0); return () => window.clearTimeout(timer); }, [pathname]);
  useEffect(() => {
    if (!navigationOpen) return;
    document.querySelector<HTMLButtonElement>(".ortho-sidebar-close")?.focus();
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") { setNavigationOpen(false); document.querySelector<HTMLButtonElement>(".ortho-menu-trigger")?.focus(); } };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [navigationOpen]);
  useEffect(() => {
    if (!step || pathname !== step.route) return;
    const timer = window.setTimeout(() => document.querySelector(`[data-ortho-tour="${step.target}"]`)?.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" }), 150);
    return () => window.clearTimeout(timer);
  }, [pathname, step]);
  const closeNavigation = () => { setNavigationOpen(false); document.querySelector<HTMLButtonElement>(".ortho-menu-trigger")?.focus(); };
  const dismissWelcome = () => { theme.restore(); setWelcome(false); try { localStorage.setItem(welcomeKey, "seen"); } catch { /* Browser storage may be unavailable. */ } };
  const startTour = (mode: TourMode) => {
    dismissWelcome(); setAssistantOpen(false); setPausedTour(null);
    actions.role(mode === "doctor" ? "Orthopaedic Surgeon" : mode === "receptionist" ? "Receptionist" : "Clinic Owner");
    setTour({ mode, index: 0 });
    try { localStorage.setItem(tourKey, JSON.stringify({ mode, index: 0 })); } catch { /* Tour still works in memory. */ }
    router.push(orthopaedicsTours[mode][0].route);
  };
  const moveTour = (index: number) => {
    if (!tour) return;
    if (index >= orthopaedicsTours[tour.mode].length) { setTour(null); setPausedTour(null); try { localStorage.removeItem(tourKey); } catch { /* Ignore. */ } return; }
    const next = { ...tour, index: Math.max(0, index) }; setTour(next);
    try { localStorage.setItem(tourKey, JSON.stringify(next)); } catch { /* Ignore. */ }
    router.push(orthopaedicsTours[next.mode][next.index].route);
  };
  const pauseTour = () => { setPausedTour(tour); setTour(null); };
  const resumeTour = () => { if (!pausedTour) return; setTour(pausedTour); router.push(orthopaedicsTours[pausedTour.mode][pausedTour.index].route); setPausedTour(null); };
  const ask = (event: React.FormEvent) => {
    event.preventDefault(); const value = question.trim().toLowerCase(); if (!value) return;
    const topic = orthopaedicsHelpTopics.find(item => item.words.some(word => value.includes(word)));
    setAnswer(topic?.answer ?? "I can explain the available orthopaedics demo screens. Choose a section or start a guided journey.");
    setAnswerRoute(topic?.route ?? ""); setQuestion("");
  };
  return <div className={`dental-frame ortho-frame ${navigationCollapsed ? "dental-frame-collapsed" : ""}`}>
    {navigationOpen && <button className="dental-navigation-backdrop" aria-label="Close orthopaedics navigation" onClick={closeNavigation}/>}
    <aside id="ortho-navigation" className={`dental-sidebar ${navigationOpen ? "dental-sidebar-open" : ""}`} aria-label="Orthopaedics demo navigation">
      <div className="dental-sidebar-head"><Link href="/" className="dental-logo"><Image src={hospital.developerLogoPath!} alt="Enclecta Ventures LLP" width={1254} height={1254} unoptimized/><span>Enclecta Healthcare Solutions</span></Link><Button className="dental-sidebar-close ortho-sidebar-close" variant="ghost" size="icon" aria-label="Close orthopaedics navigation" onClick={closeNavigation}><X size={20}/></Button></div>
      <div className="dental-clinic-label"><strong>{orthopaedicsHospital.name}</strong><small>ORTHOPAEDICS DEMO</small></div>
      <nav className="dental-nav">{["Clinic", "Clinical care", "Operations"].map(group => { const items = visible.filter(item => item.group === group); return items.length ? <div className="dental-nav-group" key={group}><span className="dental-nav-heading">{group}</span>{items.map(item => { const Icon = item.icon; return <Link key={item.id} href={orthopaedicsRoute(item.id)} title={item.label} aria-current={section === item.id ? "page" : undefined} className={`dental-nav-link ${section === item.id ? "is-active" : ""}`} onClick={closeNavigation}><Icon size={18}/><span>{item.label}</span></Link>; })}</div> : null; })}</nav>
      <p className="dental-sidebar-foot">{hospital.developerLabel}</p><Button className="dental-sidebar-collapse" variant="ghost" size="icon" aria-label={navigationCollapsed ? "Expand navigation" : "Collapse navigation"} onClick={() => setNavigationCollapsed(!navigationCollapsed)}>{navigationCollapsed ? <PanelLeftOpen size={19}/> : <PanelLeftClose size={19}/>}</Button>
    </aside>
    <div className="dental-main"><header className="dental-topbar"><div><Button className="dental-menu-trigger ortho-menu-trigger" variant="ghost" size="icon" aria-label="Open orthopaedics navigation" aria-controls="ortho-navigation" aria-expanded={navigationOpen} onClick={() => setNavigationOpen(true)}><Menu size={22}/></Button><strong>{orthopaedicsHospital.name}</strong><span><Badge tone="info">Interactive Demo</Badge></span></div><div className="dental-top-actions"><label className="dental-role-picker"><span>Demo role</span><select value={data.role} onChange={event => { const role = event.target.value as OrthopaedicsRole; actions.role(role); if (!canViewOrthopaedics(role, section)) router.push(orthopaedicsDemoRoute); }}>{roles.map(role => <option key={role}>{role}</option>)}</select></label><ColorModeToggle/><AppearanceTrigger label=""/><Link href="/" className="button-link-secondary">Specialties</Link></div></header>
      <p className="dental-demo-warning">{orthopaedicsHospital.demoNotice}</p>
      <main className="dental-content">{allowed ? children : <div className="dental-card rounded-2xl border bg-white"><h1>Section unavailable for this demo role</h1><p>Choose a section in the navigation or switch roles.</p></div>}</main>
    </div>
    {pausedTour && !tour && <Button className="ortho-resume" variant="secondary" onClick={resumeTour}>Resume tour</Button>}
    <Button className="dental-help-trigger" onClick={() => setAssistantOpen(true)} aria-label="Open orthopaedics demo assistant"><HelpCircle size={20}/><span>Demo Assistant</span></Button>
    {tour && step && <aside className="dental-tour ortho-tour" aria-live="polite"><div><span>{tour.mode === "doctor" ? "Doctor" : tour.mode === "owner" ? "Owner" : "Receptionist"} journey · {tour.index + 1} of {orthopaedicsTours[tour.mode].length}</span><Button variant="ghost" size="icon" aria-label="Pause tour" onClick={pauseTour}><X size={18}/></Button></div><strong>{step.title}</strong><p>{step.description}</p>{pathname !== step.route && <Button variant="secondary" onClick={() => router.push(step.route)}>Open screen</Button>}<div className="dental-tour-actions"><Button variant="secondary" disabled={tour.index === 0} onClick={() => moveTour(tour.index - 1)}>Back</Button><Button onClick={() => moveTour(tour.index + 1)}>{tour.index === orthopaedicsTours[tour.mode].length - 1 ? "Finish" : "Next"}</Button></div></aside>}
    <Modal open={welcome} onOpenChange={open => { if (!open) dismissWelcome(); }} title="Explore the orthopaedics demo" description="Choose a short guided journey or explore independently."><p className="dental-modal-note">All records are fictional. Do not enter real patient information.</p><details className="appearance-welcome"><summary>Choose appearance</summary><AppearanceSettings compact/></details><div className="dental-modal-actions"><Button onClick={() => startTour("doctor")}>Explore as Doctor</Button><Button variant="secondary" onClick={() => startTour("owner")}>Explore as Clinic Owner</Button><Button variant="secondary" onClick={() => startTour("receptionist")}>Explore as Receptionist</Button><Button variant="ghost" onClick={dismissWelcome}>Explore independently</Button></div></Modal>
    <Modal open={assistantOpen} onOpenChange={setAssistantOpen} title="Orthopaedics Demo Assistant" description="Ask about the implemented demo workflows."><div className="dental-modal-actions"><Button variant="secondary" onClick={() => startTour("doctor")}>Doctor journey</Button><Button variant="secondary" onClick={() => startTour("owner")}>Owner journey</Button><Button variant="secondary" onClick={() => startTour("receptionist")}>Receptionist journey</Button>{pausedTour && <Button variant="secondary" onClick={() => { setAssistantOpen(false); resumeTour(); }}>Resume tour</Button>}</div><form className="dental-assistant-form" onSubmit={ask}><label htmlFor="ortho-question">Your question</label><input id="ortho-question" value={question} onChange={event => setQuestion(event.target.value)} placeholder="How do I book a visit?"/><Button type="submit">Ask</Button></form>{answer && <div className="dental-answer" role="status"><p>{answer}</p>{answerRoute && <Button variant="secondary" onClick={() => { router.push(answerRoute); setAssistantOpen(false); }}>Open section</Button>}</div>}{data.role === "Clinic Owner" && <Button variant="ghost" onClick={() => { setAssistantOpen(false); setResetOpen(true); }}>Reset orthopaedics demo data</Button>}</Modal>
    <Modal open={resetOpen} onOpenChange={setResetOpen} title="Reset orthopaedics demo data?" description="This replaces changes made in this browser with the original fictional orthopaedics records."><div className="dental-actions"><Button variant="secondary" onClick={() => setResetOpen(false)}>Keep changes</Button><Button variant="danger" onClick={() => { actions.reset(); setResetOpen(false); }}>Reset demo</Button></div></Modal>
  </div>;
}
