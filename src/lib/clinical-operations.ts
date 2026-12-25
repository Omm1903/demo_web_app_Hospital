import { activity, nextId } from "@/lib/demo-service";
import { advanceAppointmentRecord } from "@/lib/operations";
import type { Admission, AntenatalVisit, Consultation, Delivery, DemoData, GynaecologyRecord, Newborn, PostnatalRecord, Pregnancy } from "@/lib/types";

const requirePatient = (data: DemoData, id: string) => { if (!data.patients.some(p => p.id === id)) throw new Error("Choose a registered patient."); };
const requireAdmission = (data: DemoData, id: string) => { const admission = data.admissions.find(a => a.id === id); if (!admission) throw new Error("Admission not found."); return admission; };
const active = (admission: Admission) => admission.status !== "Discharged";
const bedIsFree = (data: DemoData, ward: string, bed: string, excludeId?: string) => !data.admissions.some(a => a.id !== excludeId && active(a) && a.ward === ward && a.bed === bed);
export const bedPrefix = (ward: string) => ward === "Maternity" ? "M" : ward === "Gynaecology" ? "G" : ward === "Postnatal" ? "P" : ward.replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase();
export function availableBeds(data: DemoData, ward: string, excludeId?: string) {
  const capacity = data.settings.wardCapacity[ward] ?? 0;
  return Array.from({ length: capacity }, (_, index) => `${bedPrefix(ward)}-${String(index + 1).padStart(2, "0")}`).filter(bed => bedIsFree(data, ward, bed, excludeId));
}

export function startConsultationRecord(data: DemoData, appointmentId: string) {
  const appointment = data.appointments.find(a => a.id === appointmentId);
  if (!appointment || !["Waiting", "In consultation"].includes(appointment.status)) throw new Error("Move the appointment to the waiting queue first.");
  const existing = data.consultations.find(c => c.appointmentId === appointmentId);
  if (existing) return { data, consultation: existing };
  const consultation: Consultation = { id: nextId("C"), appointmentId, patientId: appointment.patientId, doctor: appointment.doctor, status: "Draft", startedAt: new Date().toISOString(), complaints: appointment.reason, vitals: "", examination: "", diagnosis: "", notes: "", medicines: [], labRequests: "", followUpDate: "" };
  const progressed = appointment.status === "Waiting" ? advanceAppointmentRecord(data, appointmentId, "In consultation") : data;
  return { consultation, data: { ...progressed, consultations: [consultation, ...progressed.consultations], activities: [activity(`Consultation started for ${appointment.patientId}`, "consultation"), ...progressed.activities] } satisfies DemoData };
}
export function saveConsultationRecord(data: DemoData, id: string, changes: Pick<Consultation, "complaints" | "vitals" | "examination" | "diagnosis" | "notes" | "medicines" | "labRequests" | "followUpDate">, complete = false) {
  const current = data.consultations.find(c => c.id === id);
  if (!current || current.status === "Completed") throw new Error("This consultation cannot be edited.");
  if (complete && !changes.diagnosis.trim()) throw new Error("Enter the doctor-recorded diagnosis before completing.");
  if (changes.medicines.some(m => !m.name.trim() || !m.dosage.trim() || !m.frequency.trim() || !m.duration.trim())) throw new Error("Complete each medicine name, dose, frequency and duration.");
  const consultations = data.consultations.map(c => c.id === id ? { ...c, ...changes, status: complete ? "Completed" as const : "Draft" as const, completedAt: complete ? new Date().toISOString() : undefined } : c);
  const appointment = data.appointments.find(a => a.id === current.appointmentId);
  const appointments = complete && appointment?.status !== "Completed" ? advanceAppointmentRecord(data, current.appointmentId, "Completed").appointments : data.appointments;
  const requests = complete ? changes.labRequests.split(/[\n,]+/).map(x => x.trim()).filter(Boolean).map(test => ({ id: nextId("L"), patientId: current.patientId, test, status: "Requested" as const, consultationId: id, requestedAt: new Date().toISOString(), testId: data.labTests.find(item => item.name.toLowerCase() === test.toLowerCase())?.id, price: data.labTests.find(item => item.name.toLowerCase() === test.toLowerCase())?.price })) : [];
  return { ...data, consultations, appointments, labReports: [...requests, ...data.labReports], activities: complete ? [activity(`Consultation completed for ${current.patientId}`, "consultation"), ...data.activities] : data.activities } satisfies DemoData;
}
export function saveGynaecologyRecord(data: DemoData, consultationId: string, changes: Omit<GynaecologyRecord, "id" | "consultationId" | "patientId">) {
  const consultation = data.consultations.find(c => c.id === consultationId); if (!consultation || data.patients.find(p => p.id === consultation.patientId)?.type !== "Gynaecology") throw new Error("A gynaecology consultation is required.");
  const existing = data.gynaecologyRecords.find(r => r.consultationId === consultationId);
  const record: GynaecologyRecord = { ...changes, id: existing?.id ?? nextId("GYN"), consultationId, patientId: consultation.patientId };
  return { ...data, gynaecologyRecords: [record, ...data.gynaecologyRecords.filter(r => r.consultationId !== consultationId)] } satisfies DemoData;
}
export function registerPregnancyRecord(data: DemoData, input: Omit<Pregnancy, "id" | "registeredAt">) {
  requirePatient(data, input.patientId);
  if (!input.lmp || !input.edd || input.edd <= input.lmp || !input.doctor) throw new Error("Enter valid recorded dates and an assigned doctor.");
  if (data.pregnancies.some(p => p.patientId === input.patientId && p.status === "Active")) throw new Error("This patient already has an active pregnancy record.");
  const pregnancy: Pregnancy = { ...input, id: nextId("PR"), registeredAt: new Date().toISOString() };
  return { pregnancy, data: { ...data, pregnancies: [pregnancy, ...data.pregnancies], activities: [activity(`Pregnancy registered for ${input.patientId}`, "patient"), ...data.activities] } satisfies DemoData };
}
export function savePregnancyRecord(data: DemoData, id: string, changes: Partial<Pick<Pregnancy, "highRisk" | "status" | "history" | "medicalHistory" | "doctor" | "edd">>) {
  if (!data.pregnancies.some(p => p.id === id)) throw new Error("Pregnancy record not found.");
  return { ...data, pregnancies: data.pregnancies.map(p => p.id === id ? { ...p, ...changes } : p) } satisfies DemoData;
}
export function addAntenatalVisitRecord(data: DemoData, pregnancyId: string, input: Omit<AntenatalVisit, "id" | "pregnancyId" | "patientId">) {
  const pregnancy = data.pregnancies.find(p => p.id === pregnancyId); if (!pregnancy || pregnancy.status !== "Active") throw new Error("Choose an active pregnancy record.");
  const visit: AntenatalVisit = { ...input, id: nextId("AV"), pregnancyId, patientId: pregnancy.patientId };
  return { visit, data: { ...data, antenatalVisits: [visit, ...data.antenatalVisits] } satisfies DemoData };
}
export function admitPatientRecord(data: DemoData, input: Pick<Admission, "patientId" | "ward" | "bed" | "doctor" | "reason" | "expectedDelivery">) {
  requirePatient(data, input.patientId);
  if (data.admissions.some(a => a.patientId === input.patientId && active(a))) throw new Error("This patient already has an active admission.");
  if (!Object.keys(data.settings.wardCapacity).includes(input.ward) || !availableBeds(data, input.ward).includes(input.bed)) throw new Error("Select an available bed.");
  if (!input.doctor || !input.reason?.trim()) throw new Error("Enter the assigned doctor and admission reason.");
  const admission: Admission = { ...input, id: nextId("IP"), admittedAt: new Date().toISOString(), status: "Active" };
  return { admission, data: { ...data, admissions: [admission, ...data.admissions], activities: [activity(`${input.patientId} admitted to ${input.ward}`, "admission"), ...data.activities] } satisfies DemoData };
}
export function updateAdmissionRecord(data: DemoData, id: string, changes: Partial<Pick<Admission, "ward" | "bed" | "doctor" | "reason" | "observations" | "nursingNotes" | "status" | "dischargeSummary" | "followUpDate">>) {
  const current = requireAdmission(data, id); if (!active(current)) throw new Error("This admission is already discharged.");
  const ward = changes.ward ?? current.ward, bed = changes.bed ?? current.bed;
  if (!Object.keys(data.settings.wardCapacity).includes(ward) || !availableBeds(data, ward, id).includes(bed)) throw new Error("Select an available bed in this ward.");
  if (changes.status === "Discharged" && !changes.dischargeSummary?.trim()) throw new Error("Enter a discharge summary.");
  const transfer = ward !== current.ward || bed !== current.bed ? { fromWard: current.ward, fromBed: current.bed, toWard: ward, toBed: bed, at: new Date().toISOString() } : null;
  return { ...data, admissions: data.admissions.map(a => a.id === id ? { ...a, ...changes, transfers: transfer ? [...(a.transfers ?? []), transfer] : a.transfers, dischargeAt: changes.status === "Discharged" ? new Date().toISOString() : a.dischargeAt } : a), activities: changes.status === "Discharged" ? [activity(`${current.patientId} discharged`, "admission"), ...data.activities] : data.activities } satisfies DemoData;
}
export function addDeliveryRecord(data: DemoData, admissionId: string, input: Omit<Delivery, "id" | "admissionId" | "motherId">) {
  const admission = requireAdmission(data, admissionId); if (!active(admission) || admission.ward !== "Maternity") throw new Error("Choose an active maternity admission.");
  if (data.deliveries.some(d => d.admissionId === admissionId)) throw new Error("This admission already has a delivery record.");
  const delivery: Delivery = { ...input, id: nextId("D"), admissionId, motherId: admission.patientId };
  return { delivery, data: { ...data, deliveries: [delivery, ...data.deliveries], pregnancies: data.pregnancies.map(p => p.patientId === admission.patientId && p.status === "Active" ? { ...p, status: "Delivered" as const } : p), activities: [activity(`Delivery recorded for ${admission.patientId}`, "admission"), ...data.activities] } satisfies DemoData };
}
export function addNewbornRecord(data: DemoData, deliveryId: string, input: Omit<Newborn, "id" | "deliveryId" | "admissionId" | "motherId" | "bornAt">) {
  const delivery = data.deliveries.find(d => d.id === deliveryId); if (!delivery) throw new Error("Delivery record not found.");
  const newborn: Newborn = { ...input, id: nextId("NB"), deliveryId, admissionId: delivery.admissionId, motherId: delivery.motherId, bornAt: delivery.at };
  return { newborn, data: { ...data, newborns: [newborn, ...data.newborns] } satisfies DemoData };
}
export function updateNewbornRecord(data: DemoData, id: string, changes: Partial<Pick<Newborn, "observations" | "doctorNotes" | "nursingNotes" | "vaccinations" | "feeding" | "followUpDate" | "dischargeDetails">>) {
  if (!data.newborns.some(n => n.id === id)) throw new Error("Newborn record not found.");
  return { ...data, newborns: data.newborns.map(n => n.id === id ? { ...n, ...changes } : n) } satisfies DemoData;
}
export function addPostnatalRecord(data: DemoData, admissionId: string, input: Omit<PostnatalRecord, "id" | "admissionId" | "motherId">) {
  const admission = requireAdmission(data, admissionId); if (!active(admission)) throw new Error("This admission is already discharged."); if (!data.deliveries.some(d => d.admissionId === admissionId)) throw new Error("Record the delivery first.");
  const record: PostnatalRecord = { ...input, id: nextId("PN"), admissionId, motherId: admission.patientId };
  return { record, data: { ...data, postnatalRecords: [record, ...data.postnatalRecords] } satisfies DemoData };
}
