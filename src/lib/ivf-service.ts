import type { AppointmentStatus } from "@/lib/types";
import type { IvfAppointment, IvfCycle, IvfData, IvfEmbryology, IvfInvoice, IvfMilestone, IvfPatient, IvfPayment, IvfProcedure, IvfRole } from "@/lib/ivf-types";
import { ivfHospital } from "@/config/hospital";

export const ivfStorageKey = "enclecta-ivf-demo-v1";
const roles: IvfRole[] = ["Clinic Owner", "Fertility Specialist", "Embryologist", "Receptionist", "Accountant"];
const dateOffset = (days: number, hour = 10) => { const date = new Date(); date.setDate(date.getDate() + days); date.setHours(hour, 0, 0, 0); return date.toISOString(); };
const nextId = (prefix: string, entries: { id: string }[]) => `${prefix}-${String(Math.max(100, ...entries.map(item => Number(item.id.split("-").at(-1)) || 100)) + 1)}`;
const requireText = (value: string, label: string) => { if (!value.trim()) throw new Error(`${label} is required.`); return value.trim(); };
const validDate = (value: string) => { if (Number.isNaN(new Date(value).getTime())) throw new Error("Choose a valid date and time."); return value; };
const exists = <T extends { id: string }>(entries: T[], id: string, label: string) => { const item = entries.find(value => value.id === id); if (!item) throw new Error(`${label} was not found.`); return item; };

export function seedIvfData(): IvfData {
  const patients: IvfPatient[] = [
    { id: "FP-101", name: "Ananya Rao", age: 33, phone: "9000002101", note: "Fictional demo profile", createdAt: dateOffset(-25) },
    { id: "FP-102", name: "Meera Shah", age: 36, phone: "9000002102", note: "Fictional demo profile", createdAt: dateOffset(-12) },
    { id: "FP-103", name: "Kavya Nair", age: 31, phone: "9000002103", note: "Fictional demo profile", createdAt: dateOffset(-4) }
  ];
  const clinicians = [{ id: "FC-101", name: "Dr. Asha Menon", specialty: "Fertility specialist" }, { id: "FC-102", name: "Dr. Nisha Rao", specialty: "Fertility specialist" }];
  const cycles: IvfCycle[] = [
    { id: "IVC-101", patientId: "FP-101", clinicianId: "FC-101", title: "Cycle A", status: "Active", startedAt: dateOffset(-18), milestones: [
      { id: "IVM-101", label: "Cycle opened", at: dateOffset(-18), status: "Recorded", note: "Entered by Dr. Menon" },
      { id: "IVM-102", label: "Monitoring visit", at: dateOffset(-11), status: "Recorded", note: "Visit recorded by care team" },
      { id: "IVM-103", label: "Scheduled review", at: dateOffset(3), status: "Planned", note: "Appointment pending" }
    ] },
    { id: "IVC-102", patientId: "FP-102", clinicianId: "FC-102", title: "Cycle B", status: "Active", startedAt: dateOffset(-8), milestones: [{ id: "IVM-104", label: "Cycle opened", at: dateOffset(-8), status: "Recorded", note: "Entered by Dr. Rao" }] },
    { id: "IVC-103", patientId: "FP-103", clinicianId: "FC-101", title: "Cycle C", status: "Planned", startedAt: dateOffset(5), milestones: [] }
  ];
  return { version: 2, patients, clinicians, cycles, settings: { name: ivfHospital.name, logoPath: null }, role: "Clinic Owner",
    appointments: [
      { id: "IVA-101", patientId: "FP-101", clinicianId: "FC-101", cycleId: "IVC-101", at: dateOffset(0, 11), purpose: "Cycle review", status: "Scheduled" },
      { id: "IVA-102", patientId: "FP-102", clinicianId: "FC-102", cycleId: "IVC-102", at: dateOffset(1, 10), purpose: "Monitoring visit", status: "Scheduled" },
      { id: "IVA-103", patientId: "FP-103", clinicianId: "FC-101", at: dateOffset(2, 12), purpose: "Consultation", status: "Scheduled" }
    ],
    embryology: [{ id: "IVE-101", cycleId: "IVC-101", at: dateOffset(-5), type: "Embryology observation", observation: "Fictional observation entered for demonstration.", enteredBy: "Samira Iyer", verificationHistory: [{ at: dateOffset(-5), by: "Samira Iyer", action: "Entered" }, { at: dateOffset(-4), by: "Riya Kapoor", action: "Verified" }] }],
    procedures: [
      { id: "IVP-101", cycleId: "IVC-101", title: "Recorded procedure", at: dateOffset(-5), status: "Recorded", note: "Procedure record entered by the care team.", charge: 18000 },
      { id: "IVP-102", cycleId: "IVC-102", title: "Scheduled procedure", at: dateOffset(4), status: "Planned", note: "", charge: 12000 }
    ],
    invoices: [{ id: "IVI-101", patientId: "FP-101", procedureId: "IVP-101", amount: 18000, paid: 12000, at: dateOffset(-4) }],
    payments: [{ id: "IVY-101", invoiceId: "IVI-101", amount: 12000, method: "UPI", at: dateOffset(-3) }]
  };
}

export function migrateIvfData(value: unknown): IvfData {
  const seed = seedIvfData();
  if (!value || typeof value !== "object") return seed;
  const record = value as Partial<IvfData>;
  if (!Array.isArray(record.patients) || !Array.isArray(record.cycles)) return seed;
  return { version: 2,
    patients: record.patients, clinicians: Array.isArray(record.clinicians) ? record.clinicians : seed.clinicians,
    appointments: Array.isArray(record.appointments) ? record.appointments : [], cycles: record.cycles.map(cycle => ({ ...cycle, milestones: Array.isArray(cycle.milestones) ? cycle.milestones : [] })),
    embryology: Array.isArray(record.embryology) ? record.embryology.map(item => ({ ...item, verificationHistory: Array.isArray(item.verificationHistory) ? item.verificationHistory : [{ at: item.at, by: item.enteredBy, action: "Entered" as const }] })) : [],
    procedures: Array.isArray(record.procedures) ? record.procedures : [], invoices: Array.isArray(record.invoices) ? record.invoices : [], payments: Array.isArray(record.payments) ? record.payments : [],
    settings: { ...seed.settings, ...record.settings }, role: roles.includes(record.role as IvfRole) ? record.role as IvfRole : "Clinic Owner" };
}
export const ivfStorage = {
  load(): IvfData { try { const value = localStorage.getItem(ivfStorageKey); return value ? migrateIvfData(JSON.parse(value)) : seedIvfData(); } catch { return seedIvfData(); } },
  save(data: IvfData) { try { localStorage.setItem(ivfStorageKey, JSON.stringify(data)); } catch { /* In-memory demo remains usable. */ } },
  reset(): IvfData { const data = seedIvfData(); this.save(data); return data; }
};
export const ivfPatientLabel = (data: IvfData, id: string) => data.patients.find(item => item.id === id)?.name ?? id;
export const ivfCycleLabel = (data: IvfData, id: string) => { const cycle = data.cycles.find(item => item.id === id); return cycle ? `${ivfPatientLabel(data, cycle.patientId)} · ${cycle.title}` : id; };
export function ivfMetrics(data: IvfData, now = new Date()) {
  const day = now.toDateString();
  return { appointments: data.appointments.filter(item => new Date(item.at).toDateString() === day && !["Cancelled", "No show"].includes(item.status)).length,
    activeCycles: data.cycles.filter(item => item.status === "Active").length,
    pendingVerifications: data.embryology.filter(item => !item.verificationHistory.some(entry => entry.action === "Verified")).length,
    upcomingProcedures: data.procedures.filter(item => item.status === "Planned" && new Date(item.at) >= now).length,
    collections: data.payments.reduce((sum, item) => new Date(item.at).toDateString() === day ? sum + item.amount : sum, 0),
    outstanding: data.invoices.reduce((sum, item) => sum + Math.max(0, item.amount - item.paid), 0) };
}
export function saveIvfPatient(data: IvfData, input: Pick<IvfPatient, "name" | "age" | "phone" | "note">) {
  const name = requireText(input.name, "Patient name"); if (!Number.isInteger(input.age) || input.age < 18 || input.age > 100) throw new Error("Enter a valid adult age.");
  if (!/^\d{10}$/.test(input.phone)) throw new Error("Enter a 10-digit phone number.");
  const patient: IvfPatient = { ...input, name, note: input.note.trim(), id: nextId("FP", data.patients), createdAt: new Date().toISOString() };
  return { data: { ...data, patients: [...data.patients, patient] }, patient };
}
export function saveIvfAppointment(data: IvfData, input: Omit<IvfAppointment, "id" | "status">, existingId?: string) {
  exists(data.patients, input.patientId, "Patient"); exists(data.clinicians, input.clinicianId, "Clinician");
  if (input.cycleId) { const cycle = exists(data.cycles, input.cycleId, "Cycle"); if (cycle.patientId !== input.patientId) throw new Error("The cycle belongs to another patient."); }
  validDate(input.at); if (new Date(input.at) <= new Date()) throw new Error("Choose a future appointment time.");
  const start = new Date(input.at).getTime();
  if (data.appointments.some(item => item.id !== existingId && item.clinicianId === input.clinicianId && !["Cancelled", "No show"].includes(item.status) && Math.abs(new Date(item.at).getTime() - start) < 30 * 60000)) throw new Error("This clinician already has a booking within 30 minutes.");
  const previous = existingId ? exists(data.appointments, existingId, "Appointment") : undefined;
  const appointment: IvfAppointment = { ...input, purpose: requireText(input.purpose, "Visit purpose"), id: previous?.id ?? nextId("IVA", data.appointments), status: previous?.status ?? "Scheduled" };
  return { data: { ...data, appointments: previous ? data.appointments.map(item => item.id === previous.id ? appointment : item) : [...data.appointments, appointment] }, appointment };
}
const visitNext: Partial<Record<AppointmentStatus, AppointmentStatus>> = { Scheduled: "Arrived", Arrived: "Waiting", Waiting: "In consultation", "In consultation": "Completed" };
export function advanceIvfAppointment(data: IvfData, id: string, status: AppointmentStatus) {
  const item = exists(data.appointments, id, "Appointment");
  if (status !== visitNext[item.status] && !(status === "Cancelled" && ["Scheduled", "Arrived", "Waiting"].includes(item.status))) throw new Error("This appointment status change is unavailable.");
  return { ...data, appointments: data.appointments.map(value => value.id === id ? { ...value, status } : value) };
}
export function createIvfCycle(data: IvfData, input: Pick<IvfCycle, "patientId" | "clinicianId" | "title" | "startedAt">) {
  exists(data.patients, input.patientId, "Patient"); exists(data.clinicians, input.clinicianId, "Clinician");
  const cycle: IvfCycle = { ...input, title: requireText(input.title, "Cycle name"), startedAt: validDate(input.startedAt), id: nextId("IVC", data.cycles), status: "Planned", milestones: [] };
  return { data: { ...data, cycles: [...data.cycles, cycle] }, cycle };
}
export function setIvfCycleStatus(data: IvfData, id: string, status: IvfCycle["status"]) {
  const cycle = exists(data.cycles, id, "Cycle");
  if (!((cycle.status === "Planned" && ["Active", "Cancelled"].includes(status)) || (cycle.status === "Active" && ["Completed", "Cancelled"].includes(status)))) throw new Error("This cycle status change is unavailable.");
  return { ...data, cycles: data.cycles.map(item => item.id === id ? { ...item, status } : item) };
}
export function addIvfMilestone(data: IvfData, cycleId: string, input: Pick<IvfMilestone, "label" | "at" | "status" | "note">) {
  exists(data.cycles, cycleId, "Cycle");
  const milestone: IvfMilestone = { ...input, label: requireText(input.label, "Milestone"), at: validDate(input.at), note: input.note.trim(), id: nextId("IVM", data.cycles.flatMap(item => item.milestones)) };
  return { ...data, cycles: data.cycles.map(item => item.id === cycleId ? { ...item, milestones: [...item.milestones, milestone] } : item) };
}
export function recordIvfEmbryology(data: IvfData, input: Pick<IvfEmbryology, "cycleId" | "at" | "type" | "observation" | "enteredBy">) {
  exists(data.cycles, input.cycleId, "Cycle");
  const at = validDate(input.at); const enteredBy = requireText(input.enteredBy, "Entered by");
  const record: IvfEmbryology = { ...input, at, enteredBy, type: requireText(input.type, "Record type"), observation: requireText(input.observation, "Observation"), id: nextId("IVE", data.embryology), verificationHistory: [{ at: new Date().toISOString(), by: enteredBy, action: "Entered" }] };
  return { data: { ...data, embryology: [...data.embryology, record] }, record };
}
export function verifyIvfEmbryology(data: IvfData, id: string, by: string) {
  const record = exists(data.embryology, id, "Embryology record");
  if (record.verificationHistory.some(item => item.action === "Verified")) throw new Error("This record is already verified.");
  const name = requireText(by, "Verifier name");
  return { ...data, embryology: data.embryology.map(item => item.id === id ? { ...item, verificationHistory: [...item.verificationHistory, { at: new Date().toISOString(), by: name, action: "Verified" as const }] } : item) };
}
export function recordIvfProcedure(data: IvfData, input: Omit<IvfProcedure, "id">) {
  exists(data.cycles, input.cycleId, "Cycle"); if (!Number.isFinite(input.charge) || input.charge < 0) throw new Error("Enter a valid charge.");
  const procedure: IvfProcedure = { ...input, title: requireText(input.title, "Procedure"), at: validDate(input.at), note: input.note.trim(), id: nextId("IVP", data.procedures) };
  return { data: { ...data, procedures: [...data.procedures, procedure] }, procedure };
}
export function setIvfProcedureStatus(data: IvfData, id: string, note: string) {
  const item = exists(data.procedures, id, "Procedure"); if (item.status !== "Planned") throw new Error("This procedure is already recorded.");
  return { ...data, procedures: data.procedures.map(value => value.id === id ? { ...value, status: "Recorded" as const, note: requireText(note, "Procedure note") } : value) };
}
export function createIvfInvoice(data: IvfData, procedureId: string) {
  const procedure = exists(data.procedures, procedureId, "Procedure"); if (procedure.status !== "Recorded") throw new Error("Record the procedure before billing.");
  if (data.invoices.some(item => item.procedureId === procedureId)) throw new Error("This procedure already has an invoice.");
  const cycle = exists(data.cycles, procedure.cycleId, "Cycle");
  const invoice: IvfInvoice = { id: nextId("IVI", data.invoices), patientId: cycle.patientId, procedureId, amount: procedure.charge, paid: 0, at: new Date().toISOString() };
  return { data: { ...data, invoices: [...data.invoices, invoice] }, invoice };
}
export function recordIvfPayment(data: IvfData, invoiceId: string, amount: number, method: IvfPayment["method"]) {
  const invoice = exists(data.invoices, invoiceId, "Invoice"); if (!Number.isFinite(amount) || amount <= 0 || amount > invoice.amount - invoice.paid) throw new Error("Enter an amount within the outstanding balance.");
  const payment: IvfPayment = { id: nextId("IVY", data.payments), invoiceId, amount, method, at: new Date().toISOString() };
  return { ...data, invoices: data.invoices.map(item => item.id === invoiceId ? { ...item, paid: item.paid + amount } : item), payments: [...data.payments, payment] };
}
export function saveIvfSettings(data: IvfData, input: IvfData["settings"]): IvfData {
  const name = requireText(input.name, "Hospital name");
  if (input.logoPath && !/^data:image\/(png|jpeg);base64,/.test(input.logoPath)) throw new Error("Choose a PNG or JPEG hospital logo.");
  return { ...data, settings: { name, logoPath: input.logoPath } };
}
