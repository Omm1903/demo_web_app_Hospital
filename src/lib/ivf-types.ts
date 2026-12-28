import type { AppointmentStatus, PaymentMethod } from "@/lib/types";

export type IvfRole = "Clinic Owner" | "Fertility Specialist" | "Embryologist" | "Receptionist" | "Accountant";
export type IvfPatient = { id: string; name: string; age: number; phone: string; note: string; createdAt: string };
export type IvfClinician = { id: string; name: string; specialty: string };
export type IvfAppointment = { id: string; patientId: string; clinicianId: string; cycleId?: string; at: string; purpose: string; status: AppointmentStatus };
export type IvfMilestone = { id: string; label: string; at: string; status: "Planned" | "Recorded"; note: string };
export type IvfCycle = { id: string; patientId: string; clinicianId: string; title: string; status: "Planned" | "Active" | "Paused" | "Deferred" | "Completed" | "Cancelled"; startedAt: string; milestones: IvfMilestone[] };
export type IvfVerification = { at: string; by: string; action: "Entered" | "Verified" };
export type IvfEmbryology = { id: string; cycleId: string; at: string; type: string; observation: string; enteredBy: string; verificationHistory: IvfVerification[] };
export type IvfProcedure = { id: string; cycleId: string; title: string; at: string; status: "Planned" | "Recorded"; note: string; charge: number };
export type IvfInvoice = { id: string; patientId: string; procedureId: string; amount: number; paid: number; at: string };
export type IvfPayment = { id: string; invoiceId: string; amount: number; method: PaymentMethod; at: string };
export type IvfSettings = { name: string; logoPath: string | null };
export type IvfData = { version: 2; patients: IvfPatient[]; clinicians: IvfClinician[]; appointments: IvfAppointment[]; cycles: IvfCycle[]; embryology: IvfEmbryology[]; procedures: IvfProcedure[]; invoices: IvfInvoice[]; payments: IvfPayment[]; settings: IvfSettings; role: IvfRole };
