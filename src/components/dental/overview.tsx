"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/primitives";
import { dentalMetrics, dentalPatientLabel } from "@/lib/dental-service";
import { useDental } from "@/lib/dental-store";
import { formatCurrency, formatDate, formatTime, isToday } from "@/lib/format";
import { DentalCard, DentalEmpty, DentalHeading } from "@/components/dental/ui";

export function DentalOverview() {
  const { data, ready } = useDental();
  const metrics = dentalMetrics(data);
  const figures = [
    ["Today's appointments", metrics.appointments], ["Waiting patients", metrics.waiting],
    ["Ongoing treatments", metrics.ongoingTreatments], ["Completed treatments", metrics.completedTreatments],
    ["Upcoming follow-ups", metrics.upcomingFollowUps], ["Pending plans", metrics.pendingPlans],
    ["Today's collections", formatCurrency(metrics.collections)], ["Outstanding payments", formatCurrency(metrics.outstanding)],
    ["Available chairs", metrics.availableChairs]
  ] as const;
  const today = data.appointments.filter(item => isToday(item.at) && item.status !== "Cancelled").sort((a, b) => a.at.localeCompare(b.at));
  const followUps = data.appointments.filter(item => item.followUpFor && new Date(item.at) >= new Date() && item.status === "Scheduled").slice(0, 4);
  const maxRevenue = Math.max(1, ...metrics.treatmentRevenue.map(item => item.amount));
  return <div className="dental-page" data-dental-tour="dental-dashboard"><DentalHeading title="Clinic dashboard" description={`Fictional activity for ${formatDate(new Date().toISOString(), { weekday: "long", day: "numeric", month: "long" })}.`} />
    <div className="dental-quick"><Link href="/demo/dental/patients" className="button-link-primary">Register patient</Link><Link href="/demo/dental/appointments" className="button-link-secondary">Book appointment</Link><Link href="/demo/dental/treatments" className="button-link-secondary">Treatment plans</Link></div>
    <section className="dental-kpis" aria-label="Dental dashboard figures">{figures.map(([label, value]) => <div className="dental-kpi" key={label}><span>{label}</span><strong>{ready ? value : "—"}</strong></div>)}</section>
    <div className="dental-columns"><DentalCard title="Today's visits">{today.length ? <div className="dental-list">{today.map(item => <div className="dental-list-row" key={item.id}><div><strong>{formatTime(item.at)} · {dentalPatientLabel(data, item.patientId)}</strong><span>{item.type} · {data.dentists.find(dentist => dentist.id === item.dentistId)?.name} · {data.chairs.find(chair => chair.id === item.chairId)?.name}</span></div><Badge tone={item.status === "Completed" ? "success" : item.status === "Waiting" ? "warning" : "info"}>{item.status}</Badge></div>)}</div> : <DentalEmpty>No visits are scheduled today.</DentalEmpty>}<Link href="/demo/dental/appointments" className="dental-text-link">Open appointments</Link></DentalCard>
      <DentalCard title="Chair availability">{data.chairs.map(chair => { const inUse = today.some(item => item.chairId === chair.id && item.status === "In consultation"); return <div className="dental-list-row" key={chair.id}><div><strong>{chair.name}</strong><span>{chair.note}</span></div><Badge tone={chair.status === "Maintenance" ? "warning" : inUse ? "info" : "success"}>{chair.status === "Maintenance" ? "Maintenance" : inUse ? "Occupied" : "Available"}</Badge></div>; })}<Link href="/demo/dental/chairs" className="dental-text-link">Open chair schedule</Link></DentalCard></div>
    <div className="dental-columns"><DentalCard title="Treatment-wise billed revenue">{metrics.treatmentRevenue.length ? metrics.treatmentRevenue.map(item => <div className="dental-revenue-row" key={item.type}><div><span>{item.type}</span><strong>{formatCurrency(item.amount)}</strong></div><div className="dental-bar"><span style={{ width: `${item.amount / maxRevenue * 100}%` }}/></div></div>) : <DentalEmpty>No procedure revenue has been billed yet.</DentalEmpty>}</DentalCard>
      <DentalCard title="Follow-ups and plan approvals"><h3>Upcoming follow-ups</h3>{followUps.length ? followUps.map(item => <p className="dental-brief" key={item.id}>{formatDate(item.at)} · {dentalPatientLabel(data, item.patientId)}</p>) : <DentalEmpty>No follow-up visits are booked.</DentalEmpty>}<h3>Pending treatment plans</h3>{data.plans.filter(item => item.status === "Draft" || item.status === "Proposed").map(item => <p className="dental-brief" key={item.id}>{item.title} · {dentalPatientLabel(data, item.patientId)}</p>)}</DentalCard></div>
  </div>;
}
