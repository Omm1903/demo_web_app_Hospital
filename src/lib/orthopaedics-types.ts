import type { AppointmentStatus, PaymentMethod } from "@/lib/types";

export type OrthopaedicsRole = "Clinic Owner" | "Orthopaedic Surgeon" | "Receptionist" | "Accountant";
export type OrthopaedicsPatient = { id: string; name: string; age: number; phone: string; history: string; createdAt: string };
export type OrthopaedicsDoctor = { id: string; name: string; workStart: string; workEnd: string; availableDays: number[]; fee: number };
export type OrthopaedicsAppointment = { id: string; patientId: string; doctorId: string; at: string; reason: string; status: AppointmentStatus; note: string };
export type OrthopaedicsConsultation = { id: string; patientId: string; doctorId: string; appointmentId?: string; at: string; complaint: string; examination: string; assessment: string; plan: string; followUpDate: string; status: "Draft" | "Completed" };
export type OrthopaedicsProcedure = { id: string; patientId: string; doctorId: string; consultationId?: string; title: string; scheduledAt: string; status: "Planned" | "In progress" | "Completed"; note: string };
export type RecoveryMilestone = { id: string; label: string; due: string; note: string; status: "Planned" | "Completed" };
export type RecoveryPlan = { id: string; patientId: string; consultationId?: string; title: string; status: "Active" | "Completed"; createdAt: string; milestones: RecoveryMilestone[] };
export type OrthopaedicsInvoice = { id: string; patientId: string; consultationId: string; amount: number; paid: number; createdAt: string };
export type OrthopaedicsPayment = { id: string; invoiceId: string; amount: number; method: PaymentMethod; at: string };
export type OrthopaedicsData = {
  version: 2;
  patients: OrthopaedicsPatient[];
  doctors: OrthopaedicsDoctor[];
  appointments: OrthopaedicsAppointment[];
  consultations: OrthopaedicsConsultation[];
  procedures: OrthopaedicsProcedure[];
  recoveryPlans: RecoveryPlan[];
  invoices: OrthopaedicsInvoice[];
  payments: OrthopaedicsPayment[];
  role: OrthopaedicsRole;
};
