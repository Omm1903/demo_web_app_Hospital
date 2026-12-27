import { atLocal, dateKey, isToday } from "@/lib/format";
import { canTransition } from "@/lib/demo-service";
import type { AppointmentStatus } from "@/lib/types";
import type { OrthopaedicsAppointment, OrthopaedicsConsultation, OrthopaedicsData, OrthopaedicsPatient, OrthopaedicsProcedure, RecoveryMilestone } from "@/lib/orthopaedics-types";

const storageKey = "enclecta-orthopaedics-demo-v1";
const nextId = (prefix: string, records: { id: string }[]) => `${prefix}-${Math.max(100, ...records.map(item => Number(item.id.match(new RegExp(`^${prefix}-(\\d+)$`))?.[1]) || 0)) + 1}`;
const futureDate = (days: number) => dateKey(new Date(Date.now() + days * 86400000));

export function nextOrthopaedicsBookingDay(now = new Date()) {
  const date = new Date(now);
  do { date.setDate(date.getDate() + 1); } while (date.getDay() === 0);
  return dateKey(date);
}

export function seedOrthopaedicsData(): OrthopaedicsData {
  return {
    version: 2,
    role: "Clinic Owner",
    doctors: [
      { id: "OD-101", name: "Dr. Anirudh Sethi", workStart: "09:00", workEnd: "17:00", availableDays: [1, 2, 3, 4, 5, 6], fee: 750 },
      { id: "OD-102", name: "Dr. Kavya Menon", workStart: "10:00", workEnd: "18:00", availableDays: [1, 2, 3, 4, 5, 6], fee: 800 }
    ],
    patients: [
      { id: "OP-101", name: "Arjun Mehta", age: 42, phone: "90000 06101", history: "Prior knee consultation recorded by clinician", createdAt: atLocal(-12, 9) },
      { id: "OP-102", name: "Nisha Rao", age: 31, phone: "90000 06102", history: "No history entered", createdAt: atLocal(-7, 10) },
      { id: "OP-103", name: "Kabir Shah", age: 58, phone: "90000 06103", history: "Follow-up history entered by clinician", createdAt: atLocal(-5, 11) },
      { id: "OP-104", name: "Meera Iyer", age: 26, phone: "90000 06104", history: "No history entered", createdAt: atLocal(-2, 12) }
    ],
    appointments: [
      { id: "OA-101", patientId: "OP-101", doctorId: "OD-101", at: atLocal(0, 9), reason: "Follow-up review", status: "Completed", note: "Fictional visit" },
      { id: "OA-102", patientId: "OP-102", doctorId: "OD-101", at: atLocal(0, 10), reason: "Initial consultation", status: "Waiting", note: "Fictional visit" },
      { id: "OA-103", patientId: "OP-103", doctorId: "OD-102", at: atLocal(0, 11), reason: "Progress review", status: "Scheduled", note: "Fictional visit" },
      { id: "OA-104", patientId: "OP-104", doctorId: "OD-102", at: atLocal(1, 12), reason: "Initial consultation", status: "Scheduled", note: "Fictional visit" }
    ],
    consultations: [
      { id: "OC-101", patientId: "OP-101", doctorId: "OD-101", appointmentId: "OA-101", at: atLocal(0, 9), complaint: "Follow-up review", examination: "Clinician-entered examination notes", assessment: "Clinician-entered assessment", plan: "Review progress at the next visit", followUpDate: futureDate(14), status: "Completed" },
      { id: "OC-102", patientId: "OP-103", doctorId: "OD-102", at: atLocal(-3, 11), complaint: "Progress review", examination: "Clinician-entered examination notes", assessment: "Review recorded", plan: "Continue the recorded follow-up plan", followUpDate: futureDate(21), status: "Completed" }
    ],
    procedures: [
      { id: "OX-101", patientId: "OP-103", doctorId: "OD-102", consultationId: "OC-102", title: "Clinician-recorded procedure", scheduledAt: atLocal(7, 11), status: "In progress", note: "Progress recorded by the care team" }
    ],
    recoveryPlans: [
      { id: "OR-101", patientId: "OP-101", consultationId: "OC-101", title: "Recorded recovery follow-up", status: "Active", createdAt: atLocal(-10, 11), milestones: [
        { id: "OM-101", label: "Initial review", due: futureDate(-3), note: "Completed by clinician", status: "Completed" },
        { id: "OM-102", label: "Progress check", due: futureDate(14), note: "Planned review", status: "Planned" }
      ] }
    ],
    invoices: [{ id: "OI-101", patientId: "OP-101", consultationId: "OC-101", amount: 750, paid: 300, createdAt: atLocal(0, 10) }],
    payments: [{ id: "OY-101", invoiceId: "OI-101", amount: 300, method: "UPI", at: atLocal(0, 10) }]
  };
}

export const orthopaedicsStorage = {
  load(): OrthopaedicsData {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const value: unknown = JSON.parse(raw);
        if (typeof value === "object" && value !== null && "version" in value && (value.version === 1 || value.version === 2) && "patients" in value && Array.isArray(value.patients) && "appointments" in value && Array.isArray(value.appointments) && "recoveryPlans" in value && Array.isArray(value.recoveryPlans)) {
          const seed = seedOrthopaedicsData();
          const stored = value as Partial<OrthopaedicsData>;
          const upgraded: OrthopaedicsData = { ...seed, ...stored, version: 2, procedures: Array.isArray(stored.procedures) ? stored.procedures : seed.procedures };
          if (value.version !== 2) orthopaedicsStorage.save(upgraded);
          return upgraded;
        }
      }
    } catch { /* Keep the in-memory demo available. */ }
    const seed = seedOrthopaedicsData(); orthopaedicsStorage.save(seed); return seed;
  },
  save(data: OrthopaedicsData) { try { localStorage.setItem(storageKey, JSON.stringify(data)); } catch { /* Keep in-memory edits. */ } },
  reset() { const seed = seedOrthopaedicsData(); orthopaedicsStorage.save(seed); return seed; }
};

export function orthopaedicsMetrics(data: OrthopaedicsData, now = new Date()) {
  const today = data.appointments.filter(item => isToday(item.at, now) && item.status !== "Cancelled" && item.status !== "No show");
  return {
    today: today.length,
    waiting: today.filter(item => item.status === "Arrived" || item.status === "Waiting").length,
    consultations: data.consultations.filter(item => item.status === "Completed").length,
    proceduresInProgress: data.procedures.filter(item => item.status === "In progress").length,
    openMilestones: data.recoveryPlans.flatMap(item => item.milestones).filter(item => item.status === "Planned").length,
    collections: data.payments.filter(item => isToday(item.at, now)).reduce((sum, item) => sum + item.amount, 0),
    outstanding: data.invoices.reduce((sum, item) => sum + Math.max(0, item.amount - item.paid), 0)
  };
}

export function saveOrthopaedicsPatient(data: OrthopaedicsData, input: Pick<OrthopaedicsPatient, "name" | "age" | "phone" | "history">) {
  if (input.name.trim().length < 2 || !Number.isInteger(input.age) || input.age < 1 || input.age > 110) throw new Error("Enter a name and an age between 1 and 110.");
  if (!/^\d{10}$/.test(input.phone.replace(/\D/g, ""))) throw new Error("Enter a 10-digit mobile number.");
  if (data.patients.some(item => item.phone.replace(/\D/g, "") === input.phone.replace(/\D/g, ""))) throw new Error("A patient with this mobile number already exists.");
  const patient = { ...input, name: input.name.trim(), id: nextId("OP", data.patients), createdAt: new Date().toISOString() };
  return { data: { ...data, patients: [...data.patients, patient] }, patient };
}

export function orthopaedicsBookingError(data: OrthopaedicsData, input: Pick<OrthopaedicsAppointment, "patientId" | "doctorId" | "at">, excludeId?: string, now = new Date()) {
  if (!data.patients.some(item => item.id === input.patientId)) return "Choose a patient.";
  const doctor = data.doctors.find(item => item.id === input.doctorId);
  if (!doctor) return "Choose a doctor.";
  const at = new Date(input.at);
  if (Number.isNaN(at.getTime()) || at <= now) return "Choose a future date and time.";
  const minutes = at.getHours() * 60 + at.getMinutes();
  const start = Number(doctor.workStart.slice(0, 2)) * 60 + Number(doctor.workStart.slice(3));
  const end = Number(doctor.workEnd.slice(0, 2)) * 60 + Number(doctor.workEnd.slice(3));
  if (!doctor.availableDays.includes(at.getDay()) || minutes < start || minutes + 30 > end || minutes % 30 !== 0) return "Choose a 30-minute slot during the doctor's working hours.";
  if (data.appointments.some(item => item.id !== excludeId && !["Cancelled", "No show"].includes(item.status) && Math.abs(new Date(item.at).getTime() - at.getTime()) < 30 * 60000 && (item.doctorId === input.doctorId || item.patientId === input.patientId))) return "This doctor or patient already has a booking at that time.";
  return null;
}

export function saveOrthopaedicsAppointment(data: OrthopaedicsData, input: Pick<OrthopaedicsAppointment, "patientId" | "doctorId" | "at" | "reason" | "note">, id?: string) {
  const existing = id ? data.appointments.find(item => item.id === id) : undefined;
  if (id && (!existing || existing.status !== "Scheduled")) throw new Error("Only scheduled appointments can be rescheduled.");
  const error = orthopaedicsBookingError(data, input, id); if (error) throw new Error(error);
  if (!input.reason.trim()) throw new Error("Enter a visit reason.");
  const appointment: OrthopaedicsAppointment = { ...input, reason: input.reason.trim(), id: existing?.id ?? nextId("OA", data.appointments), status: existing?.status ?? "Scheduled" };
  return { data: { ...data, appointments: existing ? data.appointments.map(item => item.id === id ? appointment : item) : [...data.appointments, appointment] }, appointment };
}

export function advanceOrthopaedicsAppointment(data: OrthopaedicsData, id: string, status: AppointmentStatus) {
  const appointment = data.appointments.find(item => item.id === id);
  if (!appointment || !canTransition(appointment.status, status)) throw new Error("This appointment status change is unavailable.");
  return { ...data, appointments: data.appointments.map(item => item.id === id ? { ...item, status } : item) };
}

export function saveOrthopaedicsConsultation(data: OrthopaedicsData, input: Omit<OrthopaedicsConsultation, "id" | "at">) {
  if (!data.patients.some(item => item.id === input.patientId) || !data.doctors.some(item => item.id === input.doctorId)) throw new Error("Choose a patient and doctor.");
  if (input.appointmentId && !data.appointments.some(item => item.id === input.appointmentId && item.patientId === input.patientId)) throw new Error("Choose an appointment for this patient.");
  if (!input.complaint.trim()) throw new Error("Enter the reason for consultation.");
  if (input.status === "Completed" && (!input.examination.trim() || !input.assessment.trim())) throw new Error("Enter examination and assessment before completing.");
  const consultation = { ...input, id: nextId("OC", data.consultations), at: new Date().toISOString() };
  return { data: { ...data, consultations: [...data.consultations, consultation] }, consultation };
}

export function createOrthopaedicsProcedure(data: OrthopaedicsData, input: Omit<OrthopaedicsProcedure, "id" | "status">) {
  if (!data.patients.some(item => item.id === input.patientId) || !data.doctors.some(item => item.id === input.doctorId)) throw new Error("Choose a patient and doctor.");
  if (input.consultationId && !data.consultations.some(item => item.id === input.consultationId && item.patientId === input.patientId)) throw new Error("Choose this patient's consultation.");
  if (!input.title.trim() || Number.isNaN(new Date(input.scheduledAt).getTime())) throw new Error("Enter a procedure name and date.");
  const procedure: OrthopaedicsProcedure = { ...input, id: nextId("OX", data.procedures), title: input.title.trim(), note: input.note.trim(), status: "Planned" };
  return { data: { ...data, procedures: [...data.procedures, procedure] }, procedure };
}

export function advanceOrthopaedicsProcedure(data: OrthopaedicsData, id: string, status: "In progress" | "Completed", note: string) {
  const procedure = data.procedures.find(item => item.id === id);
  if (!procedure || (status === "In progress" && procedure.status !== "Planned") || (status === "Completed" && procedure.status !== "In progress")) throw new Error("This procedure status change is unavailable.");
  if (status === "Completed" && !note.trim()) throw new Error("Enter a clinician record before completing.");
  return { ...data, procedures: data.procedures.map(item => item.id === id ? { ...item, status, note: note.trim() || item.note } : item) };
}

export function createOrthopaedicsRecoveryPlan(data: OrthopaedicsData, patientId: string, title: string, consultationId?: string) {
  if (!data.patients.some(item => item.id === patientId) || !title.trim()) throw new Error("Choose a patient and enter a plan title.");
  if (consultationId && !data.consultations.some(item => item.id === consultationId && item.patientId === patientId)) throw new Error("Choose this patient's consultation.");
  const plan = { id: nextId("OR", data.recoveryPlans), patientId, consultationId, title: title.trim(), status: "Active" as const, createdAt: new Date().toISOString(), milestones: [] as RecoveryMilestone[] };
  return { data: { ...data, recoveryPlans: [...data.recoveryPlans, plan] }, plan };
}

export function addOrthopaedicsMilestone(data: OrthopaedicsData, planId: string, label: string, due: string, note: string) {
  const plan = data.recoveryPlans.find(item => item.id === planId);
  if (!plan || plan.status !== "Active" || !label.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(due)) throw new Error("Choose an active plan, milestone and due date.");
  const milestone: RecoveryMilestone = { id: nextId("OM", data.recoveryPlans.flatMap(item => item.milestones)), label: label.trim(), due, note: note.trim(), status: "Planned" };
  return { ...data, recoveryPlans: data.recoveryPlans.map(item => item.id === planId ? { ...item, milestones: [...item.milestones, milestone] } : item) };
}

export function completeOrthopaedicsMilestone(data: OrthopaedicsData, planId: string, milestoneId: string) {
  const plan = data.recoveryPlans.find(item => item.id === planId);
  if (!plan || plan.status !== "Active" || !plan.milestones.some(item => item.id === milestoneId && item.status === "Planned")) throw new Error("Choose a planned milestone.");
  return { ...data, recoveryPlans: data.recoveryPlans.map(item => item.id === planId ? { ...item, milestones: item.milestones.map(milestone => milestone.id === milestoneId ? { ...milestone, status: "Completed" as const } : milestone) } : item) };
}

export function completeOrthopaedicsRecoveryPlan(data: OrthopaedicsData, planId: string) {
  const plan = data.recoveryPlans.find(item => item.id === planId);
  if (!plan || plan.status !== "Active" || !plan.milestones.length || plan.milestones.some(item => item.status !== "Completed")) throw new Error("Complete all recorded milestones first.");
  return { ...data, recoveryPlans: data.recoveryPlans.map(item => item.id === planId ? { ...item, status: "Completed" as const } : item) };
}

export function createOrthopaedicsInvoice(data: OrthopaedicsData, consultationId: string) {
  const consultation = data.consultations.find(item => item.id === consultationId && item.status === "Completed");
  if (!consultation || data.invoices.some(item => item.consultationId === consultationId)) throw new Error("Choose an unbilled completed consultation.");
  const doctor = data.doctors.find(item => item.id === consultation.doctorId);
  if (!doctor) throw new Error("Doctor not found.");
  const invoice = { id: nextId("OI", data.invoices), patientId: consultation.patientId, consultationId, amount: doctor.fee, paid: 0, createdAt: new Date().toISOString() };
  return { data: { ...data, invoices: [...data.invoices, invoice] }, invoice };
}

export function recordOrthopaedicsPayment(data: OrthopaedicsData, invoiceId: string, amount: number, method: OrthopaedicsData["payments"][number]["method"]) {
  const invoice = data.invoices.find(item => item.id === invoiceId);
  if (!invoice || !Number.isFinite(amount) || amount <= 0 || amount > invoice.amount - invoice.paid) throw new Error("Enter an amount within the outstanding balance.");
  const payment = { id: nextId("OY", data.payments), invoiceId, amount, method, at: new Date().toISOString() };
  return { ...data, invoices: data.invoices.map(item => item.id === invoiceId ? { ...item, paid: item.paid + amount } : item), payments: [...data.payments, payment] };
}
