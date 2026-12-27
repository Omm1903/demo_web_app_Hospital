import { Activity, Baby, Bone, Ear, Eye, FlaskConical, HeartPulse, ScanFace, Smile, Stethoscope, Syringe, type LucideIcon } from "lucide-react";

export const maternityDemoRoute = "/demo/gynaecology-maternity";
export const dentalDemoRoute = "/demo/dental";
export const orthopaedicsDemoRoute = "/demo/orthopaedics";
export const ivfDemoRoute = "/demo/ivf-fertility";
export type Specialty = {
  id: string;
  name: string;
  description: string;
  icon: LucideIcon;
  tone: "teal" | "rose" | "blue" | "amber" | "mint" | "slate";
  status: "available" | "coming-soon";
  route: string | null;
};

export const specialties: Specialty[] = [
  { id: "gynaecology-maternity", name: "Gynaecology & Maternity", description: "Connected care from appointments through delivery and newborn records.", icon: Baby, tone: "rose", status: "available", route: maternityDemoRoute },
  { id: "dental", name: "Dental", description: "Patient visits, treatment plans and practice operations.", icon: Smile, tone: "blue", status: "available", route: dentalDemoRoute },
  { id: "orthopaedics", name: "Orthopaedics", description: "Appointments, consultations, procedures and recovery follow-ups.", icon: Bone, tone: "amber", status: "available", route: orthopaedicsDemoRoute },
  { id: "ivf-fertility", name: "IVF & Fertility", description: "Linked cycle milestones, embryology records, appointments and billing.", icon: FlaskConical, tone: "mint", status: "available", route: ivfDemoRoute },
  { id: "general-multispeciality", name: "General & Multispeciality", description: "Coordinated care across departments and care teams.", icon: Stethoscope, tone: "teal", status: "coming-soon", route: null },
  { id: "paediatrics", name: "Paediatrics", description: "Child health visits, growth records and follow-ups.", icon: Syringe, tone: "mint", status: "coming-soon", route: null },
  { id: "dermatology", name: "Dermatology", description: "Consultations, treatment records and review visits.", icon: ScanFace, tone: "rose", status: "coming-soon", route: null },
  { id: "ophthalmology", name: "Ophthalmology", description: "Eye care assessments, procedures and follow-ups.", icon: Eye, tone: "blue", status: "coming-soon", route: null },
  { id: "cardiology", name: "Cardiology", description: "Cardiac consultations, investigations and care plans.", icon: HeartPulse, tone: "rose", status: "coming-soon", route: null },
  { id: "ent", name: "ENT", description: "Ear, nose and throat consultations and procedures.", icon: Ear, tone: "amber", status: "coming-soon", route: null },
  { id: "physiotherapy-rehabilitation", name: "Physiotherapy & Rehabilitation", description: "Therapy sessions, progress notes and recovery plans.", icon: Activity, tone: "mint", status: "coming-soon", route: null },
  { id: "urology", name: "Urology", description: "Specialist visits, investigations and follow-up care.", icon: Stethoscope, tone: "slate", status: "coming-soon", route: null },
  { id: "diagnostic-pathology", name: "Diagnostic & Pathology Centres", description: "Test requests, samples and report workflows.", icon: FlaskConical, tone: "teal", status: "coming-soon", route: null }
];
