"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/primitives";
import { canViewDental, dentalRoute, type DentalSection } from "@/components/dental/frame";
import { dentalMetrics, dentalPatientLabel } from "@/lib/dental-service";
import { useDental } from "@/lib/dental-store";
import { dateKey, formatCurrency, formatDate, formatTime, isToday } from "@/lib/format";
import { DentalCard, DentalEmpty, DentalHeading } from "@/components/dental/ui";

export function DentalOverview() {
  const { data, ready } = useDental();
  const [revenueRange, setRevenueRange] = useState<"7" | "30" | "all">("all");
  const now = new Date();
  const metrics = dentalMetrics(data, now);
  const greeting = now.getHours() < 12 ? "Good morning" : now.getHours() < 17 ? "Good afternoon" : "Good evening";
  const figures: { label: string; value: string | number; section: DentalSection }[] = [
    { label: "Today's appointments", value: metrics.appointments, section: "appointments" },
    { label: "Waiting patients", value: metrics.waiting, section: "appointments" },
    { label: "Ongoing treatments", value: metrics.ongoingTreatments, section: "treatments" },
    { label: "Completed treatments", value: metrics.completedTreatments, section: "treatments" },
    { label: "Upcoming follow-ups", value: metrics.upcomingFollowUps, section: "appointments" },
    { label: "Pending plans", value: metrics.pendingPlans, section: "treatments" },
    { label: "Today's collections", value: formatCurrency(metrics.collections), section: "billing" },
    { label: "Outstanding payments", value: formatCurrency(metrics.outstanding), section: "billing" },
    { label: "Available chairs", value: metrics.availableChairs, section: "chairs" }
  ];
  const figureHref = (label: string, section: DentalSection) => {
    const query: Record<string, string> = {};
    if (label === "Today's appointments") query.date = dateKey(now);
    if (label === "Waiting patients") { query.date = dateKey(now); query.status = "Waiting"; }
    if (label === "Upcoming follow-ups") query.followUp = "true";
    if (label === "Ongoing treatments") query.status = "In progress";
    if (label === "Completed treatments") query.status = "Completed";
    if (label === "Pending plans") query.status = "pending";
    if (label === "Outstanding payments") query.balance = "outstanding";
    if (label === "Today's collections") query.payments = "today";
    if (label === "Available chairs") query.availability = "available";
    return { pathname: dentalRoute(section), query };
  };
  const today = data.appointments.filter(item => isToday(item.at, now) && item.status !== "Cancelled").sort((a, b) => a.at.localeCompare(b.at));
  const followUps = data.appointments.filter(item => item.followUpFor && new Date(item.at) >= now && item.status === "Scheduled").slice(0, 4);
  const revenueStart = new Date(now);
  revenueStart.setDate(revenueStart.getDate() - (revenueRange === "7" ? 6 : 29));
  revenueStart.setHours(0, 0, 0, 0);
  const procedures = data.plans.flatMap(plan => plan.procedures);
  const revenueByType = new Map<string, number>();
  for (const invoice of data.invoices.filter(item => item.status === "Finalized" && (revenueRange === "all" || new Date(item.at) >= revenueStart))) {
    for (const id of invoice.procedureIds) {
      const procedure = procedures.find(item => item.id === id);
      if (procedure) revenueByType.set(procedure.type, (revenueByType.get(procedure.type) ?? 0) + procedure.charge);
    }
  }
  const revenueRows = [...revenueByType].map(([type, amount]) => ({ type, amount })).sort((a, b) => b.amount - a.amount);
  const maxRevenue = Math.max(1, ...revenueRows.map(item => item.amount));
  return <div className="dental-page" data-dental-tour="dental-dashboard">
    <DentalHeading title={`${greeting}, ${data.role}`} description={`Dental clinic overview · ${formatDate(now.toISOString(), { weekday: "long", day: "numeric", month: "long", year: "numeric" })}.`} />
    <div className="dental-quick">
      {canViewDental(data.role, "patients") && <Link href={dentalRoute("patients")} className="button-link-primary">Register patient</Link>}
      {canViewDental(data.role, "appointments") && <Link href={dentalRoute("appointments")} className="button-link-secondary">Book appointment</Link>}
      {canViewDental(data.role, "treatments") && <Link href={dentalRoute("treatments")} className="button-link-secondary">Treatment plans</Link>}
      {canViewDental(data.role, "billing") && <Link href={dentalRoute("billing")} className="button-link-secondary">Open billing</Link>}
    </div>
    <section className="dental-kpis" aria-label="Dental dashboard figures">{figures.filter(item => canViewDental(data.role, item.section)).map(item => <Link href={figureHref(item.label, item.section)} className="dental-kpi-link" key={item.label} aria-label={`${item.label}: ${ready ? item.value : "Loading"}. Open records`}><span>{item.label}</span><strong>{ready ? item.value : "—"}</strong><ArrowRight size={16} aria-hidden="true"/></Link>)}</section>
    <div className="dental-columns">
      <DentalCard title="Today's visits">{today.length ? <div className="dental-list">{today.map(item => <div className="dental-list-row" key={item.id}><div><strong>{formatTime(item.at)} · {dentalPatientLabel(data, item.patientId)}</strong><span>{item.type} · {data.dentists.find(dentist => dentist.id === item.dentistId)?.name} · {data.chairs.find(chair => chair.id === item.chairId)?.name}</span></div><Badge tone={item.status === "Completed" ? "success" : item.status === "Waiting" ? "warning" : "info"}>{item.status}</Badge></div>)}</div> : <DentalEmpty>No visits are scheduled today.</DentalEmpty>}{canViewDental(data.role, "appointments") && <Link href={dentalRoute("appointments")} className="dental-text-link">Open appointments</Link>}</DentalCard>
      <DentalCard title="Chair availability">{data.chairs.map(chair => { const inUse = today.some(item => item.chairId === chair.id && item.status === "In consultation"); return <div className="dental-list-row" key={chair.id}><div><strong>{chair.name}</strong><span>{chair.note}</span></div><Badge tone={chair.status === "Maintenance" ? "warning" : inUse ? "info" : "success"}>{chair.status === "Maintenance" ? "Maintenance" : inUse ? "Occupied" : "Available"}</Badge></div>; })}{canViewDental(data.role, "chairs") && <Link href={dentalRoute("chairs")} className="dental-text-link">Open chair schedule</Link>}</DentalCard>
    </div>
    <DentalCard title="Dentist schedules"><div className="doctor-schedule-list">{data.dentists.filter(item => item.active).map(dentist => { const visits = today.filter(item => item.dentistId === dentist.id); return canViewDental(data.role, "appointments") ? <Link href={{ pathname: dentalRoute("appointments"), query: { dentist: dentist.id } }} className="doctor-schedule-row" key={dentist.id}><span><strong>{dentist.name}</strong><small>{dentist.specialty}</small></span><span>{visits.length} visit{visits.length === 1 ? "" : "s"}<ArrowRight size={16}/></span></Link> : <div className="doctor-schedule-row" key={dentist.id}><span><strong>{dentist.name}</strong><small>{dentist.specialty}</small></span><span>{visits.length} visits</span></div>; })}</div></DentalCard>
    <div className="dental-columns">
      <DentalCard title="Billed revenue by treatment"><label className="chart-period dental-chart-period">Date range <select value={revenueRange} onChange={event => setRevenueRange(event.target.value as "7" | "30" | "all")}><option value="all">All recorded</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option></select></label>{revenueRows.length ? revenueRows.map(item => <div className="dental-revenue-row" key={item.type}><div><span>{item.type}</span><strong>{formatCurrency(item.amount)}</strong></div><div className="dental-bar" role="img" aria-label={`${item.type}: ${formatCurrency(item.amount)} billed`}><span style={{ width: `${item.amount / maxRevenue * 100}%` }}/></div></div>) : <DentalEmpty>No billed treatment revenue in this period.</DentalEmpty>}</DentalCard>
      <DentalCard title="Follow-ups and plan approvals"><h3>Upcoming follow-ups</h3>{followUps.length ? followUps.map(item => <p className="dental-brief" key={item.id}>{formatDate(item.at)} · {dentalPatientLabel(data, item.patientId)}</p>) : <DentalEmpty>No follow-up visits are booked.</DentalEmpty>}<h3>Pending treatment plans</h3>{data.plans.filter(item => item.status === "Draft" || item.status === "Proposed").map(item => <p className="dental-brief" key={item.id}>{item.title} · {dentalPatientLabel(data, item.patientId)}</p>)}</DentalCard>
    </div>
  </div>;
}
