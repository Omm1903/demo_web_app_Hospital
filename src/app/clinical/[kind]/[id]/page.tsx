import { notFound } from "next/navigation";
import { ConsultationPage } from "@/components/opd";
import { PregnancyPage } from "@/components/maternity";
import { AdmissionPage, DeliveryPage, NewbornPage, PostnatalPage } from "@/components/inpatient";

export default async function ClinicalRecordPage({params}:{params:Promise<{kind:string;id:string}>}) {
  const {kind,id}=await params;
  if(kind==="consultation")return <ConsultationPage appointmentId={id}/>;
  if(kind==="pregnancy")return <PregnancyPage id={id}/>;
  if(kind==="admission")return <AdmissionPage id={id}/>;
  if(kind==="delivery")return <DeliveryPage admissionId={id}/>;
  if(kind==="postnatal")return <PostnatalPage admissionId={id}/>;
  if(kind==="newborn")return <NewbornPage id={id}/>;
  notFound();
}
