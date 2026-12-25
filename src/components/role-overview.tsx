"use client";

import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { ClinicalCard, ClinicalHeading } from "@/components/clinical-ui";
import { Card } from "@/components/ui/primitives";
import { navigationGroups } from "@/config/navigation";
import { canAccess, moduleCapability } from "@/config/permissions";
import { financialMetrics, stockQuantity } from "@/lib/hospital-operations";
import { useDemo } from "@/lib/demo-store";
import { dateKey, formatCurrency } from "@/lib/format";

export function RoleOverview() {
  const { data } = useDemo();
  const money = financialMetrics(data);
  const today = dateKey(new Date());
  const stats = data.role === "Doctor" ? [["Today's appointments", data.appointments.filter(item => item.at.slice(0, 10) === today).length], ["Consultations in progress", data.consultations.filter(item => item.status === "Draft").length], ["Completed consultations", data.consultations.filter(item => item.status === "Completed").length]] : data.role === "Nurse" ? [["Active admissions", data.admissions.filter(item => item.status !== "Discharged").length], ["Pending discharges", data.admissions.filter(item => item.status === "Pending discharge").length], ["Expected deliveries", data.admissions.filter(item => item.expectedDelivery?.slice(0, 10) === today).length]] : data.role === "Laboratory Technician" ? [["Sample collection pending", data.labReports.filter(item => item.status === "Requested").length], ["Tests processing", data.labReports.filter(item => ["Sample Collected", "Processing"].includes(item.status)).length], ["Reports completed", data.labReports.filter(item => item.status === "Completed").length]] : data.role === "Pharmacist" ? [["Prescriptions recorded", data.consultations.filter(item => item.medicines.length).length], ["Medicine sales today", data.pharmacySales.filter(item => item.at.slice(0, 10) === today).length], ["Low-stock medicines", data.stockItems.filter(item => item.category === "Medicine" && stockQuantity(item) <= item.reorderLevel).length]] : data.role === "Accountant" ? [["Today's collections", formatCurrency(money.collections)], ["Outstanding payments", formatCurrency(money.outstanding)], ["Monthly expenses", formatCurrency(money.monthlyExpenses)]] : [["Today's appointments", data.appointments.filter(item => item.at.slice(0, 10) === today).length], ["Patient records", data.patients.length], ["Outstanding payments", formatCurrency(money.outstanding)]];
  const links = navigationGroups.flatMap(group => group.items).filter(item => item.href.startsWith("/modules/") && canAccess(data.role, moduleCapability[item.href.split("/")[2]])).slice(0, 8);
  return <AppShell><div className="clinical-page"><ClinicalHeading eyebrow="ROLE WORKSPACE" title={`${data.role} overview`} description="Your relevant demo tasks and recent hospital activity." tour="role-dashboard" /><div className="clinical-stats">{stats.map(([label, value]) => <Card key={label}><span>{label}</span><strong>{value}</strong></Card>)}</div><ClinicalCard title="Explore your modules"><div className="phase-module-links">{links.map(item => <Link key={item.href} href={item.href} className="button-link-secondary">{item.label}</Link>)}</div></ClinicalCard><ClinicalCard title="Recent activity"><div className="clinical-list">{data.activities.slice(0, 8).map(item => <div className="clinical-row" key={item.id}><div><strong>{item.text}</strong><span>{item.actor ?? "Demo staff"} · {item.at.slice(0, 10)}</span></div></div>)}</div></ClinicalCard><p className="phase-note">Role access is simulated in this browser. Switch roles from the profile menu.</p></div></AppShell>;
}
