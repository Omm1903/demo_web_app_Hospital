import { PatientProfile } from "@/components/patients";
export default async function Page({ params }: { params: Promise<{id:string}> }) { const {id}=await params; return <PatientProfile id={id}/>; }
