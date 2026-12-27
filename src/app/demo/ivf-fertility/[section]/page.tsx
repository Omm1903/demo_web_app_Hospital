import { notFound } from "next/navigation";
import { IvfAppointments, IvfBilling, IvfCycles, IvfEmbryology, IvfPatients, IvfProcedures, IvfSettings } from "@/components/ivf/screens";

const screens = { patients: IvfPatients, appointments: IvfAppointments, cycles: IvfCycles, embryology: IvfEmbryology, procedures: IvfProcedures, billing: IvfBilling, settings: IvfSettings };
export function generateStaticParams() { return Object.keys(screens).map(section => ({ section })); }
export default async function Page({ params }: { params: Promise<{ section: string }> }) { const { section } = await params; const Screen = screens[section as keyof typeof screens]; if (!Screen) notFound(); return <Screen/>; }
