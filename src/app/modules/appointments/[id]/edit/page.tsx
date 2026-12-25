import { AppointmentFormPage } from "@/components/appointments";
export default async function Page({params}:{params:Promise<{id:string}>}){const {id}=await params;return <AppointmentFormPage appointmentId={id}/>;}
