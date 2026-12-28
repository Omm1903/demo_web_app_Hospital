import { notFound } from "next/navigation";
import { VenusAppointments, VenusBilling, VenusConsultations, VenusCycles, VenusDayCare, VenusDiagnostics, VenusEmbryology, VenusGynaecology, VenusPatients, VenusSettings, VenusUrology } from "@/components/venus/screens";
import { VenusAntenatal, VenusLabourRoom, VenusMaternityDashboard, VenusPostnatal } from "@/components/venus/maternity";

const screens = { patients: VenusPatients, appointments: VenusAppointments, consultations: VenusConsultations, cycles: VenusCycles, embryology: VenusEmbryology, urology: VenusUrology, gynaecology: VenusGynaecology, maternity: VenusMaternityDashboard, antenatal: VenusAntenatal, "labour-room": VenusLabourRoom, postnatal: VenusPostnatal, diagnostics: VenusDiagnostics, "day-care": VenusDayCare, billing: VenusBilling, settings: VenusSettings };
export function generateStaticParams() { return Object.keys(screens).map(section => ({ section })); }
export default async function Page({ params }: { params: Promise<{ section: string }> }) { const { section } = await params; const Screen = screens[section as keyof typeof screens]; if (!Screen) notFound(); return <Screen/>; }
