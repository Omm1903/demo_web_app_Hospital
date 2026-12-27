import { notFound } from "next/navigation";
import type { OrthopaedicsSection } from "@/components/orthopaedics/frame";
import { OrthopaedicsPatients } from "@/components/orthopaedics/overview-patients";
import { OrthopaedicsAppointments } from "@/components/orthopaedics/appointments";
import { OrthopaedicsBilling, OrthopaedicsConsultations, OrthopaedicsRecovery } from "@/components/orthopaedics/clinical-finance";
import { OrthopaedicsProcedures } from "@/components/orthopaedics/procedures";

const screens: Partial<Record<OrthopaedicsSection, React.ComponentType>> = {
  patients: OrthopaedicsPatients, appointments: OrthopaedicsAppointments,
  consultations: OrthopaedicsConsultations, procedures: OrthopaedicsProcedures, recovery: OrthopaedicsRecovery, billing: OrthopaedicsBilling
};
export default async function Page({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const Screen = screens[section as OrthopaedicsSection];
  if (!Screen) notFound();
  return <Screen/>;
}
