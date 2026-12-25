import { notFound } from "next/navigation";
import type { DentalSection } from "@/components/dental/frame";
import { DentalPatients, DentalChart } from "@/components/dental/patients-chart";
import { DentalAppointments } from "@/components/dental/appointments";
import { DentalConsultations, DentalTreatments } from "@/components/dental/consultations-treatments";
import { DentalChairs, DentalLab, DentalInventory } from "@/components/dental/operations";
import { DentalBilling, DentalStaffPage, DentalReports, DentalSettings } from "@/components/dental/finance-admin";

const screens: Partial<Record<DentalSection, React.ComponentType>> = {
  patients: DentalPatients, appointments: DentalAppointments, chart: DentalChart,
  consultations: DentalConsultations, treatments: DentalTreatments, chairs: DentalChairs,
  lab: DentalLab, billing: DentalBilling, inventory: DentalInventory, staff: DentalStaffPage,
  reports: DentalReports, settings: DentalSettings
};
export default async function Page({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params; const Screen = screens[section as DentalSection];
  if (!Screen) notFound(); return <Screen/>;
}
