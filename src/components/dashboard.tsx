"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowRight, BedDouble, CalendarDays, Check, FilePlus2, FlaskConical, HeartPulse, IndianRupee, Stethoscope, UserRoundPlus, Baby, Activity, CircleCheck } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Badge, Button, Card, Field, Input, Modal, Select } from "@/components/ui/primitives";
import { useDemo } from "@/lib/demo-store";
import { dashboardMetrics, getPatient, visitTrend } from "@/lib/demo-service";
import { dateKey, formatCurrency, formatDate, formatTime, isToday } from "@/lib/format";
import type { Patient } from "@/lib/types";
import { hospital } from "@/config/hospital";
import { RoleOverview } from "@/components/role-overview";

type ActionKind = "patient" | "appointment" | "consultation" | "admission" | "bill";
const quickActions = [
  { id: "patient", label: "Register patient", icon: UserRoundPlus },
  { id: "appointment", label: "Book appointment", icon: CalendarDays },
  { id: "consultation", label: "Start consultation", icon: Stethoscope },
  { id: "admission", label: "Admit patient", icon: BedDouble },
  { id: "bill", label: "Generate bill", icon: FilePlus2 }
] as const;
const doctors = ["Dr. Nandita Rao", "Dr. Rhea Kapoor", "Dr. Asha Menon"];

function SectionTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) { return <div className="section-title"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{action}</div>; }
function Empty({ children }: { children: React.ReactNode }) { return <div className="empty-state"><CircleCheck size={24} /><p>{children}</p></div>; }

export function Dashboard() {
  const router = useRouter();
  const { data, ready, updateAppointment, startConsultation } = useDemo();
  const [today] = useState(() => new Date());
  const [action, setAction] = useState<ActionKind | null>(null);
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
    { label: "Today's appointments", value: metrics.appointments, icon: CalendarDays, foot: "Scheduled today", tint: "teal" },
    { label: "Today's OPD patients", value: metrics.opd, icon: Stethoscope, foot: "Arrived or seen", tint: "blue" },
    { label: "Admitted patients", value: metrics.admitted, icon: BedDouble, foot: "Currently in wards", tint: "rose" },
    { label: "Available beds", value: metrics.availableBeds, icon: HeartPulse, foot: "Across all wards", tint: "green" },
    { label: "Expected deliveries", value: metrics.expectedDeliveries, icon: Baby, foot: "Due today", tint: "rose" },
    { label: "Today's collections", value: formatCurrency(metrics.collections), icon: IndianRupee, foot: "Payments recorded", tint: "blue" }
  ];
  if (data.role !== "Administrator") return <RoleOverview />;
  return <AppShell><div className="dashboard-page">
    <div className="page-heading dashboard-heading" data-demo-tour="dashboard-overview"><div><p className="eyebrow">HOSPITAL OVERVIEW</p><h1>Good morning, Aditi</h1><p>Here&apos;s what&apos;s happening at your hospital today.</p></div><div className="date-pill"><CalendarDays size={17} /><span>{formatDate(new Date().toISOString(), { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span></div></div>
    <section className="quick-section" aria-labelledby="quick-heading"><SectionTitle title="Quick actions" subtitle="Common tasks, one step away" /><div className="quick-actions">{quickActions.map(({ id, label, icon: Icon }) => <Button key={id} variant={id === "patient" ? "primary" : "secondary"} onClick={() => id === "patient" ? router.push("/modules/patients/new") : id === "appointment" ? router.push("/modules/appointments/new") : setAction(id)}><Icon size={18} />{label}</Button>)}</div></section>
    <section aria-label="Today's key figures" className="kpi-grid">{kpis.map((k, index) => { const Icon = k.icon; return <motion.div key={k.label} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .22, delay: index * .025 }}><Card className="kpi-card"><div className={`kpi-icon kpi-${k.tint}`}><Icon size={21} strokeWidth={1.9} /></div><div className="kpi-value">{ready ? k.value : "—"}</div><div className="kpi-label">{k.label}</div><div className="kpi-foot">{k.foot}</div></Card></motion.div>; })}</section>
    <div className="dashboard-grid main-panels">
      <Card className="panel"><SectionTitle title="Upcoming appointments" subtitle="Visits scheduled today" action={<span className="count-pill">{upcoming.length} scheduled</span>} />{upcoming.length ? <div className="appointment-list">{upcoming.slice(0, 5).map(a => <div className="appointment-row" key={a.id}><div className="time-block"><strong>{formatTime(a.at)}</strong><small>{a.id}</small></div><div className="patient-block"><strong>{getPatient(data, a.patientId)?.name}</strong><small>{a.reason} · {a.doctor}</small></div><Badge tone="neutral">Scheduled</Badge><Button variant="ghost" size="small" onClick={() => { updateAppointment(a.id, "Arrived"); notify("Patient marked as arrived."); }}>Mark arrived</Button></div>)}</div> : <Empty>No scheduled appointments remain today.</Empty>}</Card>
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
  </div><ActionModal kind={action} onClose={() => setAction(null)} onSuccess={notify} />{toast && <div role="status" className="toast"><Check size={18} />{toast}</div>}</AppShell>;
}

function ActionModal({ kind, onClose, onSuccess }: { kind: ActionKind | null; onClose: () => void; onSuccess: (message: string) => void }) {
  const { data, registerPatient, bookAppointment, updateAppointment, admitPatient, generateBill } = useDemo();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [name, setName] = useState(""); const [age, setAge] = useState(""); const [phone, setPhone] = useState(""); const [type, setType] = useState<Patient["type"]>("Maternity");
  const [patientId, setPatientId] = useState(""); const [doctor, setDoctor] = useState(doctors[0]); const [date, setDate] = useState(() => dateKey(new Date())); const [time, setTime] = useState("11:00"); const [reason, setReason] = useState("Antenatal review");
  const [appointmentId, setAppointmentId] = useState(""); const [ward, setWard] = useState<string>("Maternity"); const [due, setDue] = useState(""); const [amount, setAmount] = useState(""); const [paid, setPaid] = useState(""); const [description, setDescription] = useState("OPD consultation");
  const waiting = data.appointments.filter(a => isToday(a.at) && a.status === "Waiting");
  const close = () => { setErrors({}); onClose(); };
  const success = (message: string) => { close(); onSuccess(message); };
  const submit = (event: React.FormEvent) => { event.preventDefault(); const next: Record<string, string> = {};
    if (kind === "patient") {
      if (name.trim().length < 2) next.name = "Enter the patient's full name.";
      if (!age || Number(age) < 1 || Number(age) > 110) next.age = "Enter an age between 1 and 110.";
      if (!/^\d{10}$/.test(phone.replace(/\D/g, ""))) next.phone = "Enter a 10-digit mobile number.";
      if (!Object.keys(next).length) { registerPatient({ name: name.trim(), age: Number(age), phone: phone.trim(), type }); success("Patient registered successfully."); return; }
    } else if (kind === "appointment") {
      if (!patientId) next.patientId = "Choose a patient.";
      if (!date || !time) next.date = "Choose a date and time.";
      if (!reason.trim()) next.reason = "Enter a reason for the visit.";
      if (!Object.keys(next).length) { bookAppointment({ patientId, doctor, at: new Date(`${date}T${time}:00`).toISOString(), reason: reason.trim() }); success("Appointment booked successfully."); return; }
    } else if (kind === "consultation") {
      if (!appointmentId) next.appointmentId = "Choose a patient in the waiting queue.";
      if (!Object.keys(next).length) { updateAppointment(appointmentId, "In consultation"); success("Consultation started."); return; }
    } else if (kind === "admission") {
      if (!patientId) next.patientId = "Choose a patient.";
      if (data.admissions.some(a => a.patientId === patientId)) next.patientId = "This patient is already admitted.";
      if (data.admissions.filter(a => a.ward === ward && a.status !== "Discharged").length >= data.settings.wardCapacity[ward]) next.ward = "No beds are available in this ward.";
      if (!Object.keys(next).length) { admitPatient(patientId, ward, due ? new Date(`${due}T12:00:00`).toISOString() : undefined); success("Patient admitted successfully."); return; }
    } else if (kind === "bill") {
      if (!patientId) next.patientId = "Choose a patient.";
      if (!amount || Number(amount) <= 0) next.amount = "Enter an amount greater than zero.";
      if (Number(paid || 0) < 0 || Number(paid || 0) > Number(amount)) next.paid = "Payment must be between zero and the bill amount.";
      if (!description.trim()) next.description = "Enter a service description.";
      if (!Object.keys(next).length) { generateBill(patientId, Number(amount), description.trim(), Number(paid || 0)); success("Bill created successfully."); return; }
    }
    setErrors(next);
  };
  const title = quickActions.find(a => a.id === kind)?.label ?? "";
  return <Modal open={!!kind} onOpenChange={open => { if (!open) close(); }} title={title} description="Fictional demonstration record"><form onSubmit={submit} className="action-form" noValidate>
    {kind === "patient" && <><Field label="Full name" htmlFor="patient-name" error={errors.name}><Input id="patient-name" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Riya Patel" /></Field><div className="form-two"><Field label="Age" htmlFor="patient-age" error={errors.age}><Input id="patient-age" type="number" min="1" max="110" value={age} onChange={e => setAge(e.target.value)} placeholder="Years" /></Field><Field label="Department" htmlFor="patient-type"><Select id="patient-type" value={type} onChange={e => setType(e.target.value as Patient["type"])}><option>Maternity</option><option>Gynaecology</option></Select></Field></div><Field label="Mobile number" htmlFor="patient-phone" error={errors.phone}><Input id="patient-phone" inputMode="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="10-digit number" /></Field></>}
    {(kind === "appointment" || kind === "admission" || kind === "bill") && <Field label="Patient" htmlFor="action-patient" error={errors.patientId}><Select id="action-patient" value={patientId} onChange={e => setPatientId(e.target.value)}><option value="">Select a patient</option>{data.patients.map(p => <option key={p.id} value={p.id}>{p.name} · {p.id}</option>)}</Select></Field>}
    {kind === "appointment" && <><Field label="Doctor" htmlFor="doctor"><Select id="doctor" value={doctor} onChange={e => setDoctor(e.target.value)}>{doctors.map(d => <option key={d}>{d}</option>)}</Select></Field><div className="form-two"><Field label="Date" htmlFor="appt-date" error={errors.date}><Input id="appt-date" type="date" min={dateKey(new Date())} value={date} onChange={e => setDate(e.target.value)} /></Field><Field label="Time" htmlFor="appt-time"><Input id="appt-time" type="time" value={time} onChange={e => setTime(e.target.value)} /></Field></div><Field label="Reason for visit" htmlFor="reason" error={errors.reason}><Input id="reason" value={reason} onChange={e => setReason(e.target.value)} /></Field></>}
    {kind === "consultation" && <Field label="Waiting patient" htmlFor="waiting-patient" error={errors.appointmentId}><Select id="waiting-patient" value={appointmentId} onChange={e => setAppointmentId(e.target.value)}><option value="">Select a patient</option>{waiting.map(a => <option key={a.id} value={a.id}>{getPatient(data, a.patientId)?.name} · {a.doctor}</option>)}</Select>{!waiting.length && <p className="mt-2 text-sm text-[#647987]">No patients are waiting. Mark a scheduled patient as arrived, then add them to the queue.</p>}</Field>}
    {kind === "admission" && <><Field label="Ward" htmlFor="ward" error={errors.ward}><Select id="ward" value={ward} onChange={e => setWard(e.target.value )}>{Object.entries(data.settings.wardCapacity).map(([w, capacity]) => <option key={w} value={w}>{w} · {capacity - data.admissions.filter(a => a.ward === w && a.status !== "Discharged").length} beds available</option>)}</Select></Field><Field label="Expected delivery date (optional)" htmlFor="due"><Input id="due" type="date" value={due} onChange={e => setDue(e.target.value)} /></Field></>}
    {kind === "bill" && <><Field label="Service description" htmlFor="description" error={errors.description}><Input id="description" value={description} onChange={e => setDescription(e.target.value)} /></Field><div className="form-two"><Field label="Bill amount (₹)" htmlFor="amount" error={errors.amount}><Input id="amount" type="number" min="1" value={amount} onChange={e => setAmount(e.target.value)} /></Field><Field label="Paid now (₹)" htmlFor="paid" error={errors.paid}><Input id="paid" type="number" min="0" value={paid} onChange={e => setPaid(e.target.value)} placeholder="0" /></Field></div></>}
    <div className="form-actions"><Button type="button" variant="secondary" onClick={close}>Cancel</Button><Button type="submit" disabled={kind === "consultation" && !waiting.length}>{kind === "patient" ? "Register patient" : kind === "appointment" ? "Book appointment" : kind === "consultation" ? "Start consultation" : kind === "admission" ? "Admit patient" : "Create bill"}</Button></div>
  </form></Modal>;
}
