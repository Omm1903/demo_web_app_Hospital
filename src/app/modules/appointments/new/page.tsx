import { AppointmentFormPage } from "@/components/appointments";
export default async function Page({searchParams}:{searchParams:Promise<{patient?:string}>}){const {patient}=await searchParams;return <AppointmentFormPage initialPatientId={patient}/>;}
