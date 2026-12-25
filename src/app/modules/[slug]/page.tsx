import { notFound } from "next/navigation";
import { ArrowLeft, Construction } from "lucide-react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { moduleNames } from "@/config/navigation";
import { maternityDemoRoute } from "@/config/specialties";
import { Card } from "@/components/ui/primitives";
import { OpdDashboard } from "@/components/opd";
import { AntenatalDashboard } from "@/components/maternity";
import { IpdDashboard, LabourDashboard, NewbornDashboard, PostnatalDashboard } from "@/components/inpatient";
import { LaboratoryDashboard } from "@/components/laboratory";
import { PharmacyDashboard } from "@/components/pharmacy";
import { InventoryDashboard } from "@/components/inventory";
import { BillingDashboard } from "@/components/billing";
import { ReportsDashboard } from "@/components/reports";
import { DoctorsStaffDashboard } from "@/components/doctors-staff";
import { RolesDashboard, SettingsDashboard } from "@/components/roles-settings";

export function generateStaticParams() { return Object.keys(moduleNames).filter(slug => slug !== "patients" && slug !== "appointments").map(slug => ({ slug })); }
export default async function ModulePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const name = moduleNames[slug];
  if (!name) notFound();
  if (slug === "opd") return <OpdDashboard />;
  if (slug === "gynaecology") return <OpdDashboard gynaecology />;
  if (slug === "antenatal-care") return <AntenatalDashboard />;
  if (slug === "ipd") return <IpdDashboard />;
  if (slug === "labour-room") return <LabourDashboard />;
  if (slug === "postnatal-care") return <PostnatalDashboard />;
  if (slug === "newborn-care") return <NewbornDashboard />;
  if (slug === "laboratory") return <LaboratoryDashboard />;
  if (slug === "pharmacy") return <PharmacyDashboard />;
  if (slug === "inventory") return <InventoryDashboard />;
  if (slug === "billing-payments") return <BillingDashboard />;
  if (slug === "reports-analytics") return <ReportsDashboard />;
  if (slug === "doctors-staff") return <DoctorsStaffDashboard />;
  if (slug === "roles-permissions") return <RolesDashboard />;
  if (slug === "settings") return <SettingsDashboard />;
  return <AppShell><div className="page-heading"><div><p className="eyebrow">PLANNED MODULE</p><h1>{name}</h1><p>This module is scheduled for a later development phase.</p></div></div><Card className="planned-card"><div className="planned-icon"><Construction size={26} /></div><h2>{name} is coming next</h2><p>The navigation is ready. Workflows and records for this module will be added in its dedicated phase.</p><Link href={maternityDemoRoute} className="return-link"><ArrowLeft size={17} /> Back to dashboard</Link></Card></AppShell>;
}
