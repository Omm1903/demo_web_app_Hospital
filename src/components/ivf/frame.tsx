"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { CalendarDays, CreditCard, FlaskConical, HelpCircle, LayoutDashboard, Menu, PanelLeftClose, PanelLeftOpen, Settings, Stethoscope, Users, X, type LucideIcon } from "lucide-react";
import { hospital, ivfHospital } from "@/config/hospital";
import { ivfDemoRoute } from "@/config/specialties";
import { ivfHelpTopics, ivfTours } from "@/config/demo-experience";
import { useIvf } from "@/lib/ivf-store";
import type { IvfRole } from "@/lib/ivf-types";
import { Badge, Button, Card, Modal } from "@/components/ui/primitives";
import { AppearanceSettings, AppearanceTrigger, ColorModeToggle } from "@/components/appearance-settings";
import { useTheme } from "@/components/theme-provider";

export type IvfSection = "overview" | "patients" | "appointments" | "cycles" | "embryology" | "procedures" | "billing" | "settings";
type TourMode = keyof typeof ivfTours;
const sections: { id: IvfSection; label: string; icon: LucideIcon; group: string }[] = [
  { id: "overview", label: "Dashboard", icon: LayoutDashboard, group: "Centre" },
  { id: "patients", label: "Patients", icon: Users, group: "Centre" },
  { id: "appointments", label: "Appointments", icon: CalendarDays, group: "Centre" },
  { id: "cycles", label: "IVF cycles", icon: Stethoscope, group: "Clinical records" },
  { id: "embryology", label: "Embryology", icon: FlaskConical, group: "Clinical records" },
  { id: "procedures", label: "Procedures", icon: Stethoscope, group: "Clinical records" },
  { id: "billing", label: "Billing", icon: CreditCard, group: "Operations" },
  { id: "settings", label: "Settings", icon: Settings, group: "Operations" }
];
const permissions: Record<IvfRole, IvfSection[]> = {
  "Clinic Owner": sections.map(item => item.id),
  "Fertility Specialist": ["overview", "patients", "appointments", "cycles", "embryology", "procedures", "settings"],
  Embryologist: ["overview", "patients", "cycles", "embryology", "procedures"],
  Receptionist: ["overview", "patients", "appointments", "billing"],
  Accountant: ["overview", "billing"]
};
export const ivfRoute = (section: IvfSection) => section === "overview" ? ivfDemoRoute : `${ivfDemoRoute}/${section}`;
export const canViewIvf = (role: IvfRole, section: IvfSection) => permissions[role].includes(section);
export function useIvfAction() { const [feedback, setFeedback] = useState(""); const run = (action: () => void, success: string) => { try { action(); setFeedback(success); return true; } catch (error) { setFeedback(error instanceof Error ? error.message : "Could not save the demo record."); return false; } }; return { feedback, run, setFeedback }; }
export function IvfNotice({ message }: { message: string }) { return message ? <p className="dental-feedback" role="status">{message}</p> : null; }

export function IvfFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname(); const router = useRouter();
  const theme = useTheme();
  const { data, actions } = useIvf();
  const section = (pathname.split("/")[3] || "overview") as IvfSection;
  const [navigationOpen, setNavigationOpen] = useState(false);
  const [navigationCollapsed, setNavigationCollapsed] = useState(false);
  const [welcome, setWelcome] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [question, setQuestion] = useState(""); const [answer, setAnswer] = useState(""); const [answerRoute, setAnswerRoute] = useState("");
  const [tour, setTour] = useState<{ mode: TourMode; index: number } | null>(null);
  const step = tour ? ivfTours[tour.mode][tour.index] : null;
  const allowed = canViewIvf(data.role, section);
  useEffect(() => { const timer = window.setTimeout(() => { try { setWelcome(localStorage.getItem("enclecta-ivf-welcome-v1") !== "seen"); } catch { setWelcome(true); } }, 0); return () => window.clearTimeout(timer); }, []);
  useEffect(() => { const timer = window.setTimeout(() => setNavigationOpen(false), 0); return () => window.clearTimeout(timer); }, [pathname]);
  useEffect(() => { if (!navigationOpen) return; document.querySelector<HTMLButtonElement>(".ivf-sidebar-close")?.focus(); const close = (event: KeyboardEvent) => { if (event.key === "Escape") setNavigationOpen(false); }; window.addEventListener("keydown", close); return () => window.removeEventListener("keydown", close); }, [navigationOpen]);
  useEffect(() => { if (!step || pathname !== step.route) return; const timer = window.setTimeout(() => { const target = document.querySelector(`[data-ivf-tour="${step.target}"]`); target?.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" }); target?.classList.add("ivf-tour-target"); }, 150); return () => { window.clearTimeout(timer); document.querySelectorAll(".ivf-tour-target").forEach(item => item.classList.remove("ivf-tour-target")); }; }, [pathname, step]);
  const dismissWelcome = () => { theme.restore(); setWelcome(false); try { localStorage.setItem("enclecta-ivf-welcome-v1", "seen"); } catch { /* Storage unavailable. */ } };
  const startTour = (mode: TourMode) => { dismissWelcome(); setAssistantOpen(false); actions.role(mode === "owner" ? "Clinic Owner" : mode === "receptionist" ? "Receptionist" : "Fertility Specialist"); setTour({ mode, index: 0 }); router.push(ivfTours[mode][0].route); };
  const moveTour = (index: number) => { if (!tour) return; if (index >= ivfTours[tour.mode].length) { setTour(null); return; } const next = Math.max(0, index); setTour({ ...tour, index: next }); router.push(ivfTours[tour.mode][next].route); };
  const ask = (event: React.FormEvent) => { event.preventDefault(); const value = question.trim().toLowerCase(); if (!value) return; const topic = ivfHelpTopics.find(item => item.words.some(word => value.includes(word))); setAnswer(topic?.answer ?? "I can explain the available IVF demo workflows. Choose a section or guided journey."); setAnswerRoute(topic?.route ?? ""); setQuestion(""); };
  return <div className={`dental-frame ivf-frame ${navigationCollapsed ? "dental-frame-collapsed" : ""}`}>
    {navigationOpen && <button type="button" className="dental-navigation-backdrop" aria-label="Close IVF navigation" onClick={() => setNavigationOpen(false)}/>}
    <aside id="ivf-navigation" className={`dental-sidebar ${navigationOpen ? "dental-sidebar-open" : ""}`} aria-label="IVF demo navigation"><div className="dental-sidebar-head"><Link href="/" className="dental-logo"><Image src={hospital.developerLogoPath!} alt="Enclecta Ventures LLP" width={1254} height={1254} unoptimized/><span>Enclecta Healthcare Solutions</span></Link><Button className="dental-sidebar-close ivf-sidebar-close" variant="ghost" size="icon" aria-label="Close navigation" onClick={() => setNavigationOpen(false)}><X size={20}/></Button></div><div className="dental-clinic-label">{data.settings.logoPath && <Image className="hospital-logo" src={data.settings.logoPath} alt={`${data.settings.name} logo`} width={48} height={48} unoptimized/>}<strong>{data.settings.name}</strong><small>INTERACTIVE IVF DEMO</small></div><nav className="dental-nav">{["Centre", "Clinical records", "Operations"].map(group => { const items = sections.filter(item => item.group === group && canViewIvf(data.role, item.id)); return items.length ? <div className="dental-nav-group" key={group}><span className="dental-nav-heading">{group}</span>{items.map(item => { const Icon = item.icon; return <Link key={item.id} href={ivfRoute(item.id)} title={item.label} className={`dental-nav-link ${section === item.id ? "is-active" : ""}`} aria-current={section === item.id ? "page" : undefined} onClick={() => setNavigationOpen(false)}><Icon size={18} aria-hidden="true"/><span>{item.label}</span></Link>; })}</div> : null; })}</nav><p className="dental-sidebar-foot">{hospital.developerLabel}</p><Button className="dental-sidebar-collapse" variant="ghost" size="icon" aria-label={navigationCollapsed ? "Expand navigation" : "Collapse navigation"} onClick={() => setNavigationCollapsed(!navigationCollapsed)}>{navigationCollapsed ? <PanelLeftOpen size={19}/> : <PanelLeftClose size={19}/>}</Button></aside>
    <div className="dental-main"><header className="dental-topbar"><div><Button className="dental-menu-trigger" variant="ghost" size="icon" aria-label="Open IVF navigation" aria-controls="ivf-navigation" aria-expanded={navigationOpen} onClick={() => setNavigationOpen(true)}><Menu size={22}/></Button><strong>{data.settings.name}</strong><Badge tone="info">Interactive Demo</Badge></div><div className="dental-top-actions"><label className="dental-role-picker"><span>Demo role</span><select value={data.role} onChange={event => { const role = event.target.value as IvfRole; actions.role(role); if (!canViewIvf(role, section)) router.push(ivfDemoRoute); }}>{Object.keys(permissions).map(role => <option key={role}>{role}</option>)}</select></label><ColorModeToggle/><AppearanceTrigger label=""/><Link href="/" className="button-link-secondary">Specialties</Link></div></header><p className="dental-demo-warning">{ivfHospital.demoNotice}</p><main className="dental-content">{allowed ? children : <Card className="dental-card"><h1>Section unavailable for this demo role</h1><p>Choose a section shown in navigation or switch roles.</p></Card>}</main></div>
    <Button className="dental-help-trigger" onClick={() => setAssistantOpen(true)} aria-label="Open IVF demo assistant"><HelpCircle size={20}/><span>Demo Assistant</span></Button>
    {tour && step && <aside className="dental-tour" aria-live="polite"><div><span>{tour.mode === "ivf" ? "IVF Workflow" : `${tour.mode[0].toUpperCase()}${tour.mode.slice(1)} Journey`} · {tour.index + 1} of {ivfTours[tour.mode].length}</span><Button variant="ghost" size="icon" aria-label="Close tour" onClick={() => setTour(null)}><X size={18}/></Button></div><strong>{step.title}</strong><p>{step.description}</p><div className="dental-tour-actions"><Button variant="secondary" onClick={() => moveTour(tour.index - 1)} disabled={tour.index === 0}>Back</Button><Button onClick={() => moveTour(tour.index + 1)}>{tour.index === ivfTours[tour.mode].length - 1 ? "Finish" : "Next"}</Button></div></aside>}
    <Modal open={welcome} onOpenChange={open => { if (!open) dismissWelcome(); }} title="Explore the IVF demo" description="Choose a guided journey or explore independently."><p className="dental-modal-note">All records are fictional. Please do not enter real patient information.</p><details className="appearance-welcome"><summary>Choose appearance</summary><AppearanceSettings compact/></details><div className="dental-modal-actions"><Button onClick={() => startTour("doctor")}>Explore as Doctor</Button><Button variant="secondary" onClick={() => startTour("owner")}>Explore as Hospital Owner</Button><Button variant="secondary" onClick={() => startTour("receptionist")}>Explore as Receptionist</Button><Button variant="secondary" onClick={() => startTour("ivf")}>Explore IVF Workflow</Button><Button variant="ghost" onClick={dismissWelcome}>Explore independently</Button></div></Modal>
    <Modal open={assistantOpen} onOpenChange={setAssistantOpen} title="IVF Demo Assistant" description="Ask about available demo workflows."><div className="dental-modal-actions"><Button variant="secondary" onClick={() => startTour("doctor")}>Doctor</Button><Button variant="secondary" onClick={() => startTour("owner")}>Hospital Owner</Button><Button variant="secondary" onClick={() => startTour("receptionist")}>Receptionist</Button><Button variant="secondary" onClick={() => startTour("ivf")}>IVF Workflow</Button><Button variant="ghost" onClick={() => setResetOpen(true)}>Reset demo data</Button></div><form className="dental-assistant-form" onSubmit={ask}><label htmlFor="ivf-question">Your question</label><input id="ivf-question" value={question} onChange={event => setQuestion(event.target.value)} placeholder="How do I verify a record?"/><Button type="submit">Ask</Button></form>{answer && <div className="dental-answer" role="status"><p>{answer}</p>{answerRoute && <Button variant="secondary" onClick={() => { router.push(answerRoute); setAssistantOpen(false); }}>Open section</Button>}</div>}</Modal>
    <Modal open={resetOpen} onOpenChange={setResetOpen} title="Reset IVF demo data?" description="This replaces local fictional IVF records with the latest sample data."><div className="dental-actions"><Button variant="secondary" onClick={() => setResetOpen(false)}>Keep records</Button><Button variant="danger" onClick={() => { actions.reset(); setResetOpen(false); setAssistantOpen(false); router.push(ivfDemoRoute); }}>Reset demo</Button></div></Modal>
  </div>;
}
