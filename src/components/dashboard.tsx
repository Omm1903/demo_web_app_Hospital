"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowRight, BedDouble, CalendarDays, Check, FilePlus2, FlaskConical, HeartPulse, IndianRupee, Stethoscope, UserRoundPlus, Baby, Activity, CircleCheck } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { useDemo } from "@/lib/demo-store";
import { dashboardMetrics, getPatient, visitTrend } from "@/lib/demo-service";
import { dateKey, formatCurrency, formatDate, formatTime, isToday } from "@/lib/format";
import { hospital } from "@/config/hospital";
import { RoleOverview } from "@/components/role-overview";

const quickActions = [
  { id: "patient", label: "Register patient", icon: UserRoundPlus, route: "/modules/patients/new" },
  { id: "appointment", label: "Book appointment", icon: CalendarDays, route: "/modules/appointments/new" },
  { id: "consultation", label: "Start consultation", icon: Stethoscope, route: "/modules/opd" },
  { id: "admission", label: "Admit patient", icon: BedDouble, route: "/modules/ipd" },
  { id: "bill", label: "Generate bill", icon: FilePlus2, route: "/modules/billing-payments" }
] as const;

function SectionTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) { return <div className="section-title"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{action}</div>; }
function Empty({ children }: { children: React.ReactNode }) { return <div className="empty-state"><CircleCheck size={24} /><p>{children}</p></div>; }

export function Dashboard() {
  const router = useRouter();
  const { data, ready, updateAppointment, startConsultation } = useDemo();
  const [today] = useState(() => new Date());
  const [toast, setToast] = useState("");
  const metrics = dashboardMetrics(data);
  const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);
  const appointments = useMemo(() => data.appointments.filter(a => isToday(a.at) && a.status !== "Cancelled").sort((a, b) => a.at.localeCompare(b.at)), [data.appointments]);
  const upcoming = appointments.filter(a => a.status === "Scheduled");
  const arrived = appointments.filter(a => a.status === "Arrived");
  const inConsultation = appointments.filter(a => a.status === "In consultation");
  const trend = visitTrend(data);
  const revenue = Array.from({ length: 7 }, (_, index) => { const date = new Date(); date.setDate(date.getDate() - (6 - index)); const key = dateKey(date); return { day: new Intl.DateTimeFormat("en-IN", { weekday: "short" }).format(date), collections: data.payments.filter(payment => dateKey(new Date(payment.at)) === key).reduce((sum, payment) => sum + (payment.kind === "Refund" ? -payment.amount : payment.amount), 0) }; });
  const statuses = ["Scheduled", "Arrived", "Waiting", "In consultation", "Completed", "Cancelled", "No show"].map(status => ({ status, count: data.appointments.filter(a => isToday(a.at) && a.status === status).length }));
  const todayTotal = statuses.reduce((sum, x) => sum + x.count, 0);
  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(""), 3800); };
  const kpis = [
    { label: "Today's appointments", value: metrics.appointments, icon: CalendarDays, foot: "Visits on today's schedule", tint: "teal" },
    { label: "Today's OPD patients", value: metrics.opd, icon: Stethoscope, foot: "Arrived or seen", tint: "blue" },
    { label: "Admitted patients", value: metrics.admitted, icon: BedDouble, foot: "Currently in wards", tint: "rose" },
    { label: "Available beds", value: metrics.availableBeds, icon: HeartPulse, foot: "Across all wards", tint: "green" },
    { label: "Expected deliveries", value: metrics.expectedDeliveries, icon: Baby, foot: "Due today", tint: "rose" },
    { label: "Today's collections", value: formatCurrency(metrics.collections), icon: IndianRupee, foot: "Payments recorded", tint: "blue" }
  ];
  if (data.role !== "Administrator") return <RoleOverview />;
  return <AppShell><div className="dashboard-page">
    <div className="page-heading dashboard-heading" data-demo-tour="dashboard-overview"><div><p className="eyebrow">HOSPITAL OVERVIEW</p><h1>Good morning, Aditi</h1><p>Here&apos;s what&apos;s happening at your hospital today.</p></div><div className="date-pill"><CalendarDays size={17} /><span>{formatDate(new Date().toISOString(), { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span></div></div>
    <section className="quick-section" aria-labelledby="quick-heading"><SectionTitle title="Quick actions" subtitle="Common tasks, one step away" /><div className="quick-actions">{quickActions.map(({ id, label, icon: Icon, route }) => <Button key={id} variant={id === "patient" ? "primary" : "secondary"} onClick={() => router.push(route)}><Icon size={18} />{label}</Button>)}</div></section>
    <section aria-label="Today's key figures" className="kpi-grid">{kpis.map(k => { const Icon = k.icon; return <div key={k.label}><Card className="kpi-card"><div className={`kpi-icon kpi-${k.tint}`}><Icon size={21} strokeWidth={1.9} /></div><div className="kpi-value">{ready ? k.value : "—"}</div><div className="kpi-label">{k.label}</div><div className="kpi-foot">{k.foot}</div></Card></div>; })}</section>
    <div className="dashboard-grid main-panels">
      <Card className="panel"><SectionTitle title="Scheduled appointments" subtitle="Visits scheduled today" action={<span className="count-pill">{upcoming.length} scheduled</span>} />{upcoming.length ? <div className="appointment-list">{upcoming.slice(0, 5).map(a => <div className="appointment-row" key={a.id}><div className="time-block"><strong>{formatTime(a.at)}</strong><small>{a.id}</small></div><div className="patient-block"><strong>{getPatient(data, a.patientId)?.name}</strong><small>{a.reason} · {a.doctor}</small></div><Badge tone="neutral">Scheduled</Badge><Button variant="ghost" size="small" onClick={() => { updateAppointment(a.id, "Arrived"); notify("Patient marked as arrived."); }}>Mark arrived</Button></div>)}</div> : <Empty>No scheduled appointments remain today.</Empty>}</Card>
      <Card className="panel"><SectionTitle title="Waiting for consultation" subtitle="Arrivals and the consultation queue" action={<span className="count-pill count-pill-warm">{metrics.waiting.length} waiting</span>} />{arrived.map(a => <div className="waiting-row" key={a.id}><span className="queue-number">A</span><div><strong>{getPatient(data, a.patientId)?.name}</strong><small>Arrived · {a.doctor}</small></div><Button variant="secondary" size="small" onClick={() => { updateAppointment(a.id, "Waiting"); notify("Patient moved to waiting queue."); }}>Add to queue</Button></div>)}{metrics.waiting.length ? <div className="waiting-list">{metrics.waiting.map((a, index) => <div className="waiting-row" key={a.id}><span className="queue-number">{String(index + 1).padStart(2, "0")}</span><div><strong>{getPatient(data, a.patientId)?.name}</strong><small>{a.reason} · {a.doctor}</small></div><Button size="small" onClick={() => { startConsultation(a.id); router.push(`/clinical/consultation/${a.id}`); }}>Start <ArrowRight size={15} /></Button></div>)}</div> : !arrived.length && <Empty>No patients are waiting right now.</Empty>}{inConsultation.length > 0 && <div className="in-consultation"><strong>In consultation</strong>{inConsultation.map(a => <div key={a.id}><span>{getPatient(data, a.patientId)?.name} · {a.doctor}</span><Button variant="secondary" size="small" onClick={() => { updateAppointment(a.id, "Completed"); notify("Consultation completed."); }}>Complete</Button></div>)}</div>}</Card>
    </div>
    <div className="dashboard-grid secondary-panels">
      <Card className="panel"><SectionTitle title="Bed occupancy" subtitle="Live view by ward" action={<span className="subtle-total">{metrics.admitted} of {Object.values(data.settings.wardCapacity).reduce((sum, count) => sum + count, 0)} occupied</span>} /><div className="ward-list">{Object.entries(data.settings.wardCapacity).map(([ward, capacity]) => { const occupied = data.admissions.filter(a => a.ward === ward && a.status !== "Discharged").length; return <div className="ward-row" key={ward}><div><strong>{ward}</strong><span>{occupied} / {capacity} beds</span></div><div className="progress-track"><div style={{ width: `${occupied / capacity * 100}%` }} /></div></div>; })}</div><div className="panel-footer"><span>Available across all wards</span><strong>{metrics.availableBeds} beds</strong></div></Card>
      <Card className="panel"><SectionTitle title="Expected deliveries" subtitle="Patients due today" action={<span className="count-pill count-pill-rose">{metrics.expectedDeliveries} today</span>} />{metrics.expected.length ? <div className="delivery-list">{metrics.expected.map(a => <div className="delivery-row" key={a.id}><div className="delivery-icon"><Baby size={20} /></div><div><strong>{getPatient(data, a.patientId)?.name}</strong><small>{a.ward} Ward · Bed {a.bed}</small></div><span>{formatTime(a.expectedDelivery!)}</span></div>)}</div> : <Empty>No deliveries are expected today.</Empty>}<div className="panel-footer"><span>Coming up tomorrow</span><strong>{data.admissions.filter(a => a.status !== "Discharged" && a.expectedDelivery && dateKey(new Date(a.expectedDelivery)) === dateKey(tomorrow)).length} expected</strong></div></Card>
    </div>
    <div className="dashboard-grid analytics-panels">
      <Card className="panel"><SectionTitle title="Patient visits" subtitle="OPD and new IPD admissions · last 7 days" /><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={trend} margin={{ top: 8, right: 8, left: -23, bottom: 0 }}><defs><linearGradient id="opdFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#168B89" stopOpacity={.18} /><stop offset="95%" stopColor="#168B89" stopOpacity={0} /></linearGradient></defs><CartesianGrid vertical={false} stroke="#E9EEF1" /><XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "#718593", fontSize: 12 }} /><YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "#718593", fontSize: 12 }} /><Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #E2E9ED", fontSize: 13 }} /><Legend iconType="circle" wrapperStyle={{ fontSize: 12, paddingTop: 10 }} /><Area type="monotone" dataKey="OPD" stroke="#168B89" fill="url(#opdFill)" strokeWidth={2.5} /><Area type="monotone" dataKey="IPD" stroke="#D6A3B6" fill="transparent" strokeWidth={2.5} /></AreaChart></ResponsiveContainer></div></Card>
      <Card className="panel"><SectionTitle title="Collections" subtitle="Payments received · last 7 days" /><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={revenue} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}><defs><linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#173B54" stopOpacity={.17} /><stop offset="95%" stopColor="#173B54" stopOpacity={0} /></linearGradient></defs><CartesianGrid vertical={false} stroke="#E9EEF1" /><XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "#718593", fontSize: 12 }} /><YAxis tickFormatter={value => value >= 1000 ? `${value / 1000}k` : value} tickLine={false} axisLine={false} tick={{ fill: "#718593", fontSize: 12 }} /><Tooltip formatter={value => formatCurrency(Number(value))} contentStyle={{ borderRadius: 12, border: "1px solid #E2E9ED", fontSize: 13 }} /><Area type="monotone" name="Collections" dataKey="collections" stroke="#173B54" fill="url(#revenueFill)" strokeWidth={2.5} /></AreaChart></ResponsiveContainer></div></Card>
    </div>
    <div className="dashboard-grid bottom-panels"><Card className="panel"><SectionTitle title="Appointment status" subtitle="Today's appointment flow" /><div className="status-list">{statuses.map(s => <div key={s.status}><div><span><i className={`status-dot status-${s.status.toLowerCase().replace(" ", "-")}`} />{s.status}</span><strong>{s.count}</strong></div><div className="status-track"><span style={{ width: `${todayTotal ? s.count / todayTotal * 100 : 0}%` }} /></div></div>)}</div></Card><Card className="panel"><SectionTitle title="Pending lab reports" subtitle="Reports awaiting results" action={<span className="count-pill count-pill-warm">{metrics.pendingLabs.length} pending</span>} />{metrics.pendingLabs.length ? <div className="lab-list">{metrics.pendingLabs.map(l => <div key={l.id}><span className="lab-icon"><FlaskConical size={18} /></span><span><strong>{l.test}</strong><small>{getPatient(data, l.patientId)?.name} · {l.id}</small></span><Badge tone="warning">Pending</Badge></div>)}</div> : <Empty>All lab reports are ready.</Empty>}</Card></div>
    <Card className="panel activity-panel"><SectionTitle title="Recent activity" subtitle="Latest changes in the demo" /><div className="activity-list">{data.activities.slice(0, 5).map(item => <div key={item.id}><span className="activity-icon"><Activity size={16} /></span><p>{item.text}<small>{formatDate(item.at, { day: "numeric", month: "short" })} · {formatTime(item.at)}</small></p></div>)}</div></Card>
    <footer className="page-footer"><span>{hospital.demoLabel}</span><span>{hospital.developerLabel}</span></footer>
  </div>{toast && <div role="status" className="toast"><Check size={18} />{toast}</div>}</AppShell>;
}

