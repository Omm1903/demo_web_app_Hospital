import { PatientFormPage } from "@/components/patients";
export default async function Page({ params }: { params: Promise<{id:string}> }) { const {id}=await params; return <PatientFormPage id={id}/>; }
