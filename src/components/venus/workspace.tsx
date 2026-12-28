"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, CalendarDays, CreditCard, FlaskConical, HeartPulse, HelpCircle, LayoutDashboard, Menu, PanelLeftClose, PanelLeftOpen, Settings, Stethoscope, Users, X, type LucideIcon } from "lucide-react";
import { AppearanceTrigger, ColorModeToggle } from "@/components/appearance-settings";
import { Badge, Button, Card, Modal } from "@/components/ui/primitives";
import { hospital, venusHospital } from "@/config/hospital";
import { venusGuideJourneys, venusHelpTopics } from "@/config/demo-experience";
import { useVenus } from "@/lib/venus-store";
import { venusMaternityMetrics, venusMetrics, type VenusRole } from "@/lib/venus-service";
import { formatCurrency, formatDate } from "@/lib/format";

export type VenusSection = "overview" | "patients" | "appointments" | "consultations" | "cycles" | "embryology" | "urology" | "gynaecology" | "maternity" | "antenatal" | "labour-room" | "postnatal" | "diagnostics" | "day-care" | "billing" | "settings";
export const venusRoute = (section: VenusSection) => section === "overview" ? "/demo/6venus" : `/demo/6venus/${section}`;
const sections: { id: VenusSection; label: string; group: string; icon: LucideIcon }[] = [
  { id: "overview", label: "Hospital Dashboard", group: "Hospital Overview", icon: LayoutDashboard },
  { id: "patients", label: "Patients", group: "Patient Care", icon: Users },
  { id: "appointments", label: "Appointments", group: "Patient Care", icon: CalendarDays },
  { id: "consultations", label: "Consultations", group: "Patient Care", icon: Stethoscope },
  { id: "cycles", label: "IVF Cycles & Monitoring", group: "Fertility & IVF", icon: HeartPulse },
  { id: "embryology", label: "Embryology", group: "Fertility & IVF", icon: FlaskConical },
  { id: "gynaecology", label: "Gynaecology", group: "Gynaecology", icon: HeartPulse },
  { id: "maternity", label: "Maternity Dashboard", group: "Maternity & Obstetrics", icon: HeartPulse },
  { id: "antenatal", label: "Antenatal Care", group: "Maternity & Obstetrics", icon: CalendarDays },
  { id: "labour-room", label: "Labour Room & Delivery", group: "Maternity & Obstetrics", icon: Stethoscope },
  { id: "postnatal", label: "Postnatal & Newborn", group: "Maternity & Obstetrics", icon: Users },
  { id: "urology", label: "Urology & Male Fertility", group: "Urology & Andrology", icon: Stethoscope },
  { id: "diagnostics", label: "Investigations & Reports", group: "Diagnostics", icon: FlaskConical },
  { id: "day-care", label: "Day-care Procedures", group: "Operations", icon: CalendarDays },
  { id: "billing", label: "Billing & Payments", group: "Billing & Reports", icon: CreditCard },
  { id: "settings", label: "Hospital Settings", group: "Settings", icon: Settings }
];
const roles: VenusRole[] = ["Clinic Owner", "Fertility Specialist", "Embryologist", "Urologist", "Obstetrician", "Nurse", "Receptionist", "Accountant"];
const canSee = (role: VenusRole, section: VenusSection) => {
  if (role === "Clinic Owner") return true;
  if (role === "Accountant") return ["overview", "billing", "settings"].includes(section);
  if (role === "Receptionist") return ["overview", "patients", "appointments", "maternity", "day-care", "billing"].includes(section);
  if (role === "Embryologist") return ["overview", "patients", "cycles", "embryology", "diagnostics"].includes(section);
  if (role === "Urologist") return ["overview", "patients", "appointments", "consultations", "urology", "diagnostics", "day-care"].includes(section);
  if (role === "Nurse") return ["overview", "patients", "appointments", "maternity", "antenatal", "labour-room", "postnatal", "diagnostics", "day-care"].includes(section);
  if (role === "Obstetrician") return ["overview", "patients", "appointments", "consultations", "gynaecology", "maternity", "antenatal", "labour-room", "postnatal", "diagnostics", "settings"].includes(section);
  return section !== "billing" && section !== "urology" && section !== "labour-room" && section !== "postnatal";
};
type Journey = keyof typeof venusGuideJourneys;
function guideCount(key: string, data: ReturnType<typeof useVenus>["data"]) {
  if (key === "milestones") return data.ivf.cycles.reduce((sum, cycle) => sum + cycle.milestones.length, 0);
  if (key === "overview") return 0;
  if (key === "dayCareStatus") return data.dayCare.filter(item => item.status === "Discharged").length;
  if (key === "pregnancyConfirmations") return data.records.filter(item => item.pregnancyConfirmed).length;
  if (key === "dischargedAdmissions") return data.maternity.admissions.filter(item => item.status === "Discharged").length;
  if (key === "pregnancyLinks") return data.pregnancyLinks.length;
  if (key in data.maternity && Array.isArray(data.maternity[key as keyof typeof data.maternity])) return (data.maternity[key as keyof typeof data.maternity] as unknown[]).length;
  if (key === "records" || key === "dayCare") return data[key].length;
  if (key in data.ivf) return (data.ivf[key as keyof typeof data.ivf] as unknown[]).length;
  return 0;
}
export function VenusFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname(); const router = useRouter(); const { data, actions } = useVenus();
  const section = (pathname.split("/")[3] || "overview") as VenusSection;
  const [navOpen, setNavOpen] = useState(false); const [collapsed, setCollapsed] = useState(false); const [assistantOpen, setAssistantOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false); const [question, setQuestion] = useState(""); const [answer, setAnswer] = useState(""); const [answerRoute, setAnswerRoute] = useState("");
  const [guide, setGuide] = useState<{ journey: Journey; index: number; paused: boolean; baseline: number } | null>(null);
  const [completed, setCompleted] = useState<Journey | null>(null);
  const current = guide ? venusGuideJourneys[guide.journey].steps[guide.index] : null;
  const observed = current ? guideCount(current.watch, data) > (guide?.baseline ?? 0) : false;
  useEffect(() => { const timer = window.setTimeout(() => setNavOpen(false), 0); return () => window.clearTimeout(timer); }, [pathname]);
  useEffect(() => { if (!current || guide?.paused || pathname !== current.route) return; const timer = window.setTimeout(() => { const target = document.querySelector(`[data-venus-tour="${current.target}"]`); target?.scrollIntoView({ block: "center", behavior: "smooth" }); target?.classList.add("venus-highlight"); }, 120); return () => { window.clearTimeout(timer); document.querySelectorAll(".venus-highlight").forEach(item => item.classList.remove("venus-highlight")); }; }, [pathname, current, guide?.paused]);
  const begin = (journey: Journey) => { const step = venusGuideJourneys[journey].steps[0]; setAssistantOpen(false); setGuide({ journey, index: 0, paused: false, baseline: guideCount(step.watch, data) }); actions.role(journey === "male" ? "Urologist" : ["maternity", "antenatal", "newborn", "ivfMaternity"].includes(journey) ? "Obstetrician" : ["billing", "owner", "ivf"].includes(journey) ? "Clinic Owner" : "Fertility Specialist"); router.push(step.route); };
  const move = (index: number) => { if (!guide) return; const steps = venusGuideJourneys[guide.journey].steps; if (index >= steps.length) { setCompleted(guide.journey); setGuide(null); return; } const next = steps[Math.max(0, index)]; setGuide({ ...guide, index: Math.max(0, index), baseline: guideCount(next.watch, data) }); router.push(next.route); };
  const ask = (event: React.FormEvent) => { event.preventDefault(); const value = question.toLowerCase().trim(); if (!value) return; const found = venusHelpTopics.find(item => item.words.some(word => value.includes(word))); setAnswer(found?.response ?? "I can guide you through the fictional hospital workflows. Choose a journey or open a section."); setAnswerRoute(found?.route ?? ""); setQuestion(""); };
  return <div className={`dental-frame ivf-frame venus-frame ${collapsed ? "dental-frame-collapsed" : ""}`}>
    {navOpen && <button className="dental-navigation-backdrop" aria-label="Close navigation" onClick={() => setNavOpen(false)}/>}
    <aside id="venus-navigation" className={`dental-sidebar ${navOpen ? "dental-sidebar-open" : ""}`} aria-label="6Venus demo navigation">
      <div className="dental-sidebar-head"><Link href="/" className="dental-logo"><Image src={hospital.developerLogoPath!} alt="Enclecta Ventures LLP" width={1254} height={1254} unoptimized/><span>Enclecta Healthcare Solutions</span></Link><Button className="dental-sidebar-close" variant="ghost" size="icon" aria-label="Close navigation" onClick={() => setNavOpen(false)}><X size={20}/></Button></div>
      <div className="dental-clinic-label">{data.ivf.settings.logoPath && <Image className="hospital-logo" src={data.ivf.settings.logoPath} alt={`${data.ivf.settings.name} logo`} width={48} height={48} unoptimized/>}<strong>{data.ivf.settings.name}</strong><small>INTERACTIVE PROPOSAL DEMO</small></div>
      <nav className="dental-nav">{[...new Set(sections.map(item => item.group))].map(group => <div className="dental-nav-group" key={group}><span className="dental-nav-heading">{group}</span>{sections.filter(item => item.group === group && canSee(data.role, item.id)).map(item => { const Icon = item.icon; return <Link key={item.id} href={venusRoute(item.id)} title={item.label} className={`dental-nav-link ${section === item.id ? "is-active" : ""}`} aria-current={section === item.id ? "page" : undefined}><Icon size={18}/><span>{item.label}</span></Link>; })}</div>)}</nav>
      <p className="dental-sidebar-foot">{venusHospital.developerLabel}</p><Button className="dental-sidebar-collapse" variant="ghost" size="icon" aria-label={collapsed ? "Expand navigation" : "Collapse navigation"} onClick={() => setCollapsed(!collapsed)}>{collapsed ? <PanelLeftOpen size={19}/> : <PanelLeftClose size={19}/>}</Button>
    </aside>
    <div className="dental-main"><header className="dental-topbar"><div><Button className="dental-menu-trigger" variant="ghost" size="icon" aria-label="Open navigation" aria-controls="venus-navigation" aria-expanded={navOpen} onClick={() => setNavOpen(true)}><Menu size={22}/></Button><strong>{data.ivf.settings.name}</strong><Badge tone="info">Proposal preview</Badge></div><div className="dental-top-actions"><label className="dental-role-picker"><span>Simulated role</span><select value={data.role} onChange={event => { const role = event.target.value as VenusRole; actions.role(role); if (!canSee(role, section)) router.push(venusRoute("overview")); }}>{roles.map(role => <option key={role}>{role}</option>)}</select></label><ColorModeToggle/><AppearanceTrigger label="Change Theme"/><Link href="/" className="button-link-secondary">All demos</Link></div></header><p className="dental-demo-warning">{venusHospital.demoNotice} · This private preview does not indicate a software purchase. Do not enter real patient information.</p><main className="dental-content">{canSee(data.role, section) ? children : <Card className="dental-card"><h1>Unavailable for this simulated role</h1><p>Choose an accessible section or switch roles.</p></Card>}</main></div>
    <Button className="dental-help-trigger" onClick={() => setAssistantOpen(true)} aria-label="Explore 6Venus Hospital Demo"><HelpCircle size={20}/><span>Explore 6Venus Hospital Demo</span></Button>
    {guide && current && <aside className="dental-tour" aria-live="polite"><div><span>{venusGuideJourneys[guide.journey].label} · {guide.index + 1} of {venusGuideJourneys[guide.journey].steps.length}</span><Button variant="ghost" size="icon" aria-label="Exit guide" onClick={() => setGuide(null)}><X size={18}/></Button></div><strong>{current.title}</strong><p>{current.description}</p>{current.watch !== "overview" && <p>{observed ? "Saved action detected. Continue when ready." : "Complete the highlighted action, or Skip this step."}</p>}<div className="dental-tour-actions"><Button variant="secondary" onClick={() => move(guide.index - 1)} disabled={guide.index === 0}>Back</Button><Button variant="secondary" onClick={() => setGuide({ ...guide, paused: !guide.paused })}>{guide.paused ? "Resume" : "Pause"}</Button><Button variant="ghost" onClick={() => move(guide.index + 1)}>Skip</Button><Button onClick={() => move(guide.index + 1)} disabled={guide.paused || current.watch !== "overview" && !observed}>{guide.index === venusGuideJourneys[guide.journey].steps.length - 1 ? "Finish" : "Next"}<ArrowRight size={16}/></Button></div></aside>}
    <Modal open={assistantOpen} onOpenChange={setAssistantOpen} title="Explore 6Venus Hospital Demo" description="Choose a guided journey. Every record in this proposal is fictional."><div className="dental-modal-actions">{(Object.keys(venusGuideJourneys) as Journey[]).map(key => <Button key={key} variant="secondary" onClick={() => begin(key)}>{venusGuideJourneys[key].label}</Button>)}</div><form className="dental-assistant-form" onSubmit={ask}><label htmlFor="venus-question">Ask about this demo</label><input id="venus-question" value={question} onChange={event => setQuestion(event.target.value)} placeholder="Where are DFI reports?"/><Button type="submit">Ask</Button></form>{answer && <div className="dental-answer" role="status"><p>{answer}</p>{answerRoute && <Button variant="secondary" onClick={() => { router.push(answerRoute); setAssistantOpen(false); }}>Open section</Button>}</div>}<Button variant="ghost" onClick={() => { setAssistantOpen(false); setResetOpen(true); }}>Reset demo data</Button></Modal>
    <Modal open={resetOpen} onOpenChange={setResetOpen} title="Reset 6Venus demo data?" description="This replaces only this preview's local fictional records with the latest sample data."><div className="dental-actions"><Button variant="secondary" onClick={() => setResetOpen(false)}>Keep records</Button><Button variant="danger" onClick={() => { actions.reset(); setResetOpen(false); setGuide(null); router.push(venusRoute("overview")); }}>Reset preview</Button></div></Modal>
    <Modal open={completed !== null} onOpenChange={open => { if (!open) setCompleted(null); }} title="Demo journey complete" description={completed ? venusGuideJourneys[completed].label : undefined}><p className="dental-modal-note">The connected fictional workspace now contains {data.ivf.patients.length} patients, {data.ivf.cycles.length} IVF cycles, {data.maternity.pregnancies.length} antenatal records, {data.maternity.deliveries.length} delivery records, {data.maternity.newborns.length} newborn profiles and {data.ivf.invoices.length} simulated invoices.</p><div className="dental-actions"><Button onClick={() => { setCompleted(null); router.push(venusRoute("patients")); }}>Review patient records</Button><Button variant="secondary" onClick={() => setCompleted(null)}>Close</Button></div></Modal>
  </div>;
}
export function VenusOverview() {
  const { data } = useVenus(); const [department, setDepartment] = useState("All departments"); const metrics = venusMetrics(data); const maternity = venusMaternityMetrics(data);
  const figures = [
    { label: "Today's consultations", value: metrics.consultations, route: "appointments" as VenusSection, department: "Hospital Overview" },
    { label: "IVF cycles in progress", value: metrics.activeCycles, route: "cycles" as VenusSection, department: "Fertility & IVF" },
    { label: "Scheduled fertility procedures", value: metrics.upcomingProcedures, route: "cycles" as VenusSection, department: "Fertility & IVF" },
    { label: "Pending lab reports", value: metrics.pendingReports, route: "diagnostics" as VenusSection, department: "Diagnostics" },
    { label: "Pending embryology verification", value: metrics.pendingVerifications, route: "embryology" as VenusSection, department: "Fertility & IVF" },
    { label: "Urology appointments", value: metrics.urologyAppointments, route: "appointments" as VenusSection, department: "Urology & Andrology" },
    { label: "Day-care procedures", value: metrics.dayCare, route: "day-care" as VenusSection, department: "Operations" },
    { label: "Active pregnancies", value: maternity.activePregnancies, route: "maternity" as VenusSection, department: "Maternity & Obstetrics" },
    { label: "Maternity admissions", value: maternity.currentAdmissions, route: "labour-room" as VenusSection, department: "Maternity & Obstetrics" },
    { label: "Postnatal follow-ups", value: maternity.postnatalFollowUps, route: "postnatal" as VenusSection, department: "Maternity & Obstetrics" },
    { label: "Today's collections", value: formatCurrency(metrics.collections), route: "billing" as VenusSection, department: "Billing & Reports" },
    { label: "Outstanding payments", value: formatCurrency(metrics.outstanding), route: "billing" as VenusSection, department: "Billing & Reports" }
  ];
  const visibleFigures = figures.filter(item => (department === "All departments" || item.department === department) && canSee(data.role, item.route));
  return <div className="dental-page" data-venus-tour="venus-dashboard">
    <div className="dental-heading"><div><p className="eyebrow">6VENUS · INTERACTIVE PROPOSAL</p><h1>Hospital Dashboard</h1><p>Prepared for Dr. Pavan Bendale · Live fictional activity · {formatDate(new Date().toISOString())}</p></div></div>
    <div className="venus-overview-toolbar"><div><h2>Activity at a glance</h2><p>Choose a department to focus on its current records.</p></div><label className="dental-field venus-filter"><span>Department</span><select value={department} onChange={event => setDepartment(event.target.value)}>{["All departments", "Hospital Overview", "Fertility & IVF", "Maternity & Obstetrics", "Urology & Andrology", "Diagnostics", "Operations", "Billing & Reports"].map(item => <option key={item}>{item}</option>)}</select></label></div>
    <div className="dental-card-grid">{visibleFigures.map(item => <Link key={item.label} href={venusRoute(item.route)} className="venus-metric"><span>{item.label}</span><strong>{item.value}</strong><small>Open records <ArrowRight size={15}/></small></Link>)}</div>
    {visibleFigures.length === 0 && <Card className="dental-card"><p>No dashboard records are available for this simulated role. Choose another department.</p></Card>}
    <div className="dental-columns"><Card className="dental-card"><h2>Connected fictional journey</h2><p>Patient → consultation → investigation → IVF cycle → monitoring → procedure → embryology → follow-up → billing.</p><Link className="button-link-primary" href={venusRoute("cycles")}>Explore IVF cycles <ArrowRight size={16}/></Link></Card>{canSee(data.role, "maternity") && <Card className="dental-card"><h2>IVF to maternity</h2><p>A clinician records pregnancy confirmation before staff create or link an antenatal record. The patient ID and IVF history remain connected.</p><Link className="button-link-primary" href={venusRoute("maternity")}>Explore maternity care <ArrowRight size={16}/></Link></Card>}<Card className="dental-card"><h2>Planned modules</h2><p>IUI records, PGT, dedicated cryostorage inventory, pharmacy, stock control, packages, full reporting and staff administration are planned for a future phase.</p><Badge tone="neutral">Planned · not interactive</Badge></Card></div>
  </div>;
}
