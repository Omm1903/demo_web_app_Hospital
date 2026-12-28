"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Activity, CalendarDays, ChartColumn, ClipboardList, CreditCard, FlaskConical, HelpCircle, LayoutDashboard, Menu, Package, PanelLeftClose, PanelLeftOpen, Settings, Smile, Users, UserRoundCog, X, type LucideIcon } from "lucide-react";
import { hospital, dentalHospital } from "@/config/hospital";
import { dentalDemoRoute } from "@/config/specialties";
import { dentalDentistTour, dentalHelpTopics, dentalOwnerTour, dentalReceptionistTour } from "@/config/demo-experience";
import { useDental } from "@/lib/dental-store";
import type { DentalRole } from "@/lib/dental-types";
import { Badge, Button, Card, Modal } from "@/components/ui/primitives";
import { AppearanceSettings, AppearanceTrigger, ColorModeToggle } from "@/components/appearance-settings";
import { useTheme } from "@/components/theme-provider";

export type DentalSection = "overview" | "patients" | "appointments" | "chart" | "consultations" | "treatments" | "chairs" | "lab" | "billing" | "inventory" | "staff" | "reports" | "settings";
export const dentalSections: { id: DentalSection; label: string; icon: LucideIcon }[] = [
  { id: "overview", label: "Dashboard", icon: LayoutDashboard }, { id: "patients", label: "Patients", icon: Users },
  { id: "appointments", label: "Appointments", icon: CalendarDays }, { id: "chart", label: "Dental Chart", icon: Smile },
  { id: "consultations", label: "Consultations", icon: ClipboardList }, { id: "treatments", label: "Treatment Plans", icon: Activity },
  { id: "chairs", label: "Chairs", icon: Smile }, { id: "lab", label: "Imaging & Lab", icon: FlaskConical },
  { id: "billing", label: "Billing", icon: CreditCard }, { id: "inventory", label: "Inventory", icon: Package },
  { id: "staff", label: "Dentists & Staff", icon: UserRoundCog }, { id: "reports", label: "Reports", icon: ChartColumn },
  { id: "settings", label: "Settings", icon: Settings }
];
const dentalSectionGroups: { label: string; sections: DentalSection[] }[] = [
  { label: "Clinic", sections: ["overview", "patients", "appointments"] },
  { label: "Clinical care", sections: ["chart", "consultations", "treatments", "chairs", "lab"] },
  { label: "Operations", sections: ["billing", "inventory", "staff", "reports", "settings"] }
];
export const dentalRoute = (section: DentalSection) => section === "overview" ? dentalDemoRoute : `${dentalDemoRoute}/${section}`;
const permissions: Record<DentalRole, DentalSection[]> = {
  "Clinic Owner": dentalSections.map(item => item.id),
  Dentist: ["overview", "patients", "appointments", "chart", "consultations", "treatments", "chairs", "lab", "inventory"],
  Receptionist: ["overview", "patients", "appointments", "chairs", "billing"],
  "Dental Assistant": ["overview", "patients", "appointments", "chairs", "lab", "inventory"],
  Accountant: ["overview", "billing", "inventory", "reports"]
};
export const dentalRoles = Object.keys(permissions) as DentalRole[];
export function canViewDental(role: DentalRole, section: DentalSection) { return permissions[role].includes(section); }
export function useDentalAction() {
  const [feedback, setFeedback] = useState("");
  const run = (action: () => void, success: string) => {
    try { action(); setFeedback(success); return true; }
    catch (error) { setFeedback(error instanceof Error ? error.message : "Could not save this demo record."); return false; }
  };
  return { feedback, setFeedback, run };
}
export function DentalNotice({ message }: { message: string }) { return message ? <p className="dental-feedback" role="status">{message}</p> : null; }

export function DentalFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname(); const router = useRouter();
  const theme = useTheme();
  const { data, actions } = useDental();
  const section = (pathname.split("/")[3] || "overview") as DentalSection;
  const [welcome, setWelcome] = useState(false);
  const [navigationOpen, setNavigationOpen] = useState(false);
  const [navigationCollapsed, setNavigationCollapsed] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [answerRoute, setAnswerRoute] = useState("");
  const [tour, setTour] = useState<{ mode: "dentist" | "owner" | "receptionist"; index: number } | null>(null);
  const steps = tour?.mode === "dentist" ? dentalDentistTour : tour?.mode === "receptionist" ? dentalReceptionistTour : dentalOwnerTour;
  const step = tour ? steps[tour.index] : null;
  useEffect(() => {
    const timer = window.setTimeout(() => { try { setWelcome(localStorage.getItem("enclecta-dental-welcome-v1") !== "seen"); } catch { setWelcome(true); } }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (!step || pathname !== step.route) return;
    const timer = window.setTimeout(() => document.querySelector(`[data-dental-tour="${step.target}"]`)?.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" }), 180);
    return () => window.clearTimeout(timer);
  }, [pathname, step]);
  useEffect(() => { const timer = window.setTimeout(() => setNavigationOpen(false), 0); return () => window.clearTimeout(timer); }, [pathname]);
  useEffect(() => { if (!navigationOpen) return; document.querySelector<HTMLButtonElement>(".dental-sidebar-close")?.focus(); const close = (event: KeyboardEvent) => { if (event.key === "Escape") { setNavigationOpen(false); document.querySelector<HTMLButtonElement>(".dental-menu-trigger")?.focus(); } }; window.addEventListener("keydown", close); return () => window.removeEventListener("keydown", close); }, [navigationOpen]);
  const closeNavigation = () => { setNavigationOpen(false); document.querySelector<HTMLButtonElement>(".dental-menu-trigger")?.focus(); };
  const dismissWelcome = () => { theme.restore(); setWelcome(false); try { localStorage.setItem("enclecta-dental-welcome-v1", "seen"); } catch { /* Storage may be unavailable. */ } };
  const startTour = (mode: "dentist" | "owner" | "receptionist") => { dismissWelcome(); setAssistantOpen(false); actions.role(mode === "dentist" ? "Dentist" : mode === "receptionist" ? "Receptionist" : "Clinic Owner"); setTour({ mode, index: 0 }); router.push((mode === "dentist" ? dentalDentistTour : mode === "receptionist" ? dentalReceptionistTour : dentalOwnerTour)[0].route); };
  const moveTour = (index: number) => { if (!tour) return; if (index >= steps.length) { setTour(null); return; } const next = Math.max(0, index); setTour({ ...tour, index: next }); router.push(steps[next].route); };
  const ask = (event: React.FormEvent) => { event.preventDefault(); const value = question.trim().toLowerCase(); if (!value) return; const topic = dentalHelpTopics.find(item => item.words.some(word => value.includes(word))); setAnswer(topic?.answer ?? "I can explain the available dental demo sections. Choose a section or start a guided journey."); setAnswerRoute(topic?.route ?? ""); setQuestion(""); };
  const allowed = canViewDental(data.role, section);
  return <div className={`dental-frame ${navigationCollapsed ? "dental-frame-collapsed" : ""}`}>
    {navigationOpen && <button type="button" className="dental-navigation-backdrop" aria-label="Close dental navigation" onClick={closeNavigation} />}
    <aside id="dental-navigation" className={`dental-sidebar ${navigationOpen ? "dental-sidebar-open" : ""}`} aria-label="Dental demo navigation"><div className="dental-sidebar-head"><Link href="/" className="dental-logo"><Image src={hospital.developerLogoPath!} alt="Enclecta Ventures LLP" width={1254} height={1254} unoptimized /><span>Enclecta Healthcare Solutions</span></Link><Button className="dental-sidebar-close" variant="ghost" size="icon" aria-label="Close dental navigation" onClick={closeNavigation}><X size={20}/></Button></div><div className="dental-clinic-label">{data.settings.logoPath && <Image className="hospital-logo" src={data.settings.logoPath} alt={`${data.settings.name} logo`} width={48} height={48} unoptimized/>}<strong>{data.settings.name}</strong><small>INTERACTIVE DENTAL DEMO</small></div><nav className="dental-nav">{dentalSectionGroups.map(group => { const items = dentalSections.filter(item => group.sections.includes(item.id) && canViewDental(data.role, item.id)); return items.length ? <div className="dental-nav-group" key={group.label}><span className="dental-nav-heading">{group.label}</span>{items.map(item => { const Icon = item.icon; return <Link key={item.id} href={dentalRoute(item.id)} title={item.label} onClick={closeNavigation} className={`dental-nav-link ${section === item.id ? "is-active" : ""}`} aria-current={section === item.id ? "page" : undefined}><Icon size={18} aria-hidden="true"/><span>{item.label}</span></Link>; })}</div> : null; })}</nav><p className="dental-sidebar-foot">{hospital.developerLabel}</p><Button className="dental-sidebar-collapse" variant="ghost" size="icon" aria-label={navigationCollapsed ? "Expand dental navigation" : "Collapse dental navigation"} onClick={() => setNavigationCollapsed(!navigationCollapsed)}>{navigationCollapsed ? <PanelLeftOpen size={19}/> : <PanelLeftClose size={19}/>}</Button></aside>
    <div className="dental-main"><header className="dental-topbar"><div><Button className="dental-menu-trigger" variant="ghost" size="icon" aria-label="Open dental navigation" aria-controls="dental-navigation" aria-expanded={navigationOpen} onClick={() => setNavigationOpen(true)}><Menu size={22}/></Button><strong>{data.settings.name}</strong><span><Badge tone="info">Interactive Demo</Badge></span></div><div className="dental-top-actions"><label className="dental-role-picker"><span>Demo role</span><select value={data.role} onChange={event => { const role = event.target.value as DentalRole; actions.role(role); if (!canViewDental(role, section)) router.push(dentalDemoRoute); }}>{dentalRoles.map(role => <option key={role}>{role}</option>)}</select></label><ColorModeToggle/><AppearanceTrigger label=""/><Link href="/" className="button-link-secondary">Specialties</Link></div></header>
      <p className="dental-demo-warning">{dentalHospital.demoNotice}</p>
      <main className="dental-content">{allowed ? children : <Card className="dental-card"><h1>Section unavailable for this demo role</h1><p>Choose a section shown in the navigation or switch roles.</p></Card>}</main>
    </div>
    <Button className="dental-help-trigger" onClick={() => setAssistantOpen(true)} aria-label="Open dental demo assistant"><HelpCircle size={20}/><span>Demo Assistant</span></Button>
    {tour && step && <aside className="dental-tour" aria-live="polite"><div><span>{tour.mode === "dentist" ? "Dental Workflow" : tour.mode === "receptionist" ? "Receptionist Journey" : "Hospital Owner Journey"} · {tour.index + 1} of {steps.length}</span><Button variant="ghost" size="icon" aria-label="Close tour" onClick={() => setTour(null)}><X size={18}/></Button></div><strong>{step.title}</strong><p>{step.description}</p><div className="dental-tour-actions"><Button variant="secondary" onClick={() => moveTour(tour.index - 1)} disabled={tour.index === 0}>Back</Button><Button onClick={() => moveTour(tour.index + 1)}>{tour.index === steps.length - 1 ? "Finish" : "Next"}</Button></div></aside>}
    <Modal open={welcome} onOpenChange={open => { if (!open) dismissWelcome(); }} title="Explore the dental demo" description="Choose a short guided journey or explore independently."><p className="dental-modal-note">All records are fictional. Please do not enter real patient information.</p><details className="appearance-welcome"><summary>Choose appearance</summary><AppearanceSettings compact/></details><div className="dental-modal-actions"><Button onClick={() => startTour("dentist")}>Explore as Doctor</Button><Button variant="secondary" onClick={() => startTour("owner")}>Explore as Hospital Owner</Button><Button variant="secondary" onClick={() => startTour("receptionist")}>Explore as Receptionist</Button><Button variant="secondary" onClick={() => startTour("dentist")}>Explore Dental Workflow</Button><Button variant="ghost" onClick={dismissWelcome}>Explore independently</Button></div></Modal>
    <Modal open={assistantOpen} onOpenChange={setAssistantOpen} title="Dental Demo Assistant" description="Ask about available demo workflows."><div className="dental-modal-actions"><Button variant="secondary" onClick={() => startTour("dentist")}>Doctor</Button><Button variant="secondary" onClick={() => startTour("owner")}>Hospital Owner</Button><Button variant="secondary" onClick={() => startTour("receptionist")}>Receptionist</Button><Button variant="secondary" onClick={() => startTour("dentist")}>Dental Workflow</Button></div><form className="dental-assistant-form" onSubmit={ask}><label htmlFor="dental-question">Your question</label><input id="dental-question" value={question} onChange={event => setQuestion(event.target.value)} placeholder="How do I record a procedure?"/><Button type="submit">Ask</Button></form>{answer && <div className="dental-answer" role="status"><p>{answer}</p>{answerRoute && <Button variant="secondary" onClick={() => { router.push(answerRoute); setAssistantOpen(false); }}>Open section</Button>}</div>}</Modal>
  </div>;
}
