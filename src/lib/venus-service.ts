import { venusHospital } from "@/config/hospital";
import { seedIvfData, migrateIvfData, ivfMetrics } from "@/lib/ivf-service";
import type { IvfData, IvfRole } from "@/lib/ivf-types";

export type VenusRole = IvfRole | "Urologist" | "Nurse";
export type VenusRecord = { id: string; patientId: string; cycleId?: string; category: "Consultation" | "Gynaecology" | "Gynaecology follow-up" | "Prescription" | "Investigation" | "Monitoring" | "Urology" | "Urology follow-up" | "Male fertility" | "Follow-up" | "Outcome" | "Cryostorage"; title: string; note: string; at: string; enteredBy: string; status?: "Pending" | "Reported" };
export type DayCare = { id: string; patientId: string; title: string; at: string; status: "Scheduled" | "Admitted" | "Discharged"; note: string; enteredBy: string };
export type VenusData = { version: 1; ivf: IvfData; records: VenusRecord[]; dayCare: DayCare[]; role: VenusRole };
export const venusStorageKey = "enclecta-6venus-preview-v1";
const offset = (days: number, hour = 10) => { const date = new Date(); date.setDate(date.getDate() + days); date.setHours(hour, 0, 0, 0); return date.toISOString(); };
const nextId = (prefix: string, values: { id: string }[]) => `${prefix}-${Math.max(100, ...values.map(value => Number(value.id.split("-").at(-1)) || 100)) + 1}`;
const required = (value: string, label: string) => { if (!value.trim()) throw new Error(`${label} is required.`); return value.trim(); };
const patient = (data: VenusData, id: string) => { if (!data.ivf.patients.some(item => item.id === id)) throw new Error("Choose a patient."); };

export function seedVenusData(): VenusData {
  const ivf = seedIvfData();
  ivf.settings.name = venusHospital.name;
  ivf.clinicians = [{ id: "FC-101", name: "Dr. Maya Desai", specialty: "Fertility specialist · simulated" }, { id: "FC-102", name: "Dr. Arjun Shah", specialty: "Urologist · simulated" }];
  ivf.patients.push({ id: "FP-104", name: "Rohan Kulkarni", age: 38, phone: "9000002104", note: "Fictional male fertility profile", createdAt: offset(-3) });
  ivf.cycles[1].clinicianId = "FC-101";
  ivf.appointments[0].purpose = "Fertility consultation";
  ivf.appointments[1].cycleId = undefined;
  ivf.appointments[1].purpose = "Urology consultation";
  return { version: 1, ivf, role: "Clinic Owner", records: [
    { id: "VR-101", patientId: "FP-101", cycleId: "IVC-101", category: "Consultation", title: "Initial fertility consultation", note: "Fictional clinician-entered consultation summary.", at: offset(-20), enteredBy: "Dr. Maya Desai" },
    { id: "VR-102", patientId: "FP-101", cycleId: "IVC-101", category: "Investigation", title: "Laboratory panel", note: "Fictional report entered by staff.", at: offset(-16), enteredBy: "Demo lab staff", status: "Reported" },
    { id: "VR-103", patientId: "FP-101", cycleId: "IVC-101", category: "Monitoring", title: "Cycle monitoring", note: "Fictional observation recorded by clinician.", at: offset(-11), enteredBy: "Dr. Maya Desai" },
    { id: "VR-104", patientId: "FP-102", category: "Urology", title: "Stone case review", note: "Fictional review entered by simulated urologist.", at: offset(-2), enteredBy: "Dr. Arjun Shah" },
    { id: "VR-105", patientId: "FP-102", category: "Investigation", title: "Sonography report", note: "Awaiting manual report entry.", at: offset(0), enteredBy: "Demo lab staff", status: "Pending" },
    { id: "VR-106", patientId: "FP-104", category: "Male fertility", title: "Semen analysis", note: "Fictional clinician-entered record.", at: offset(-1), enteredBy: "Dr. Arjun Shah", status: "Reported" },
    { id: "VR-107", patientId: "FP-101", cycleId: "IVC-101", category: "Cryostorage", title: "Storage movement", note: "Fictional item moved to demo storage location A1; verified by staff.", at: offset(-4), enteredBy: "Demo embryologist" }
  ], dayCare: [{ id: "DC-101", patientId: "FP-102", title: "RIRS procedure documentation", at: offset(2), status: "Scheduled", note: "Fictional procedure booking. Decision entered by simulated clinician.", enteredBy: "Dr. Arjun Shah" }] };
}
export function migrateVenusData(value: unknown): VenusData {
  const seed = seedVenusData();
  if (!value || typeof value !== "object") return seed;
  const record = value as Partial<VenusData>;
  if (!record.ivf || !Array.isArray(record.records)) return seed;
  return { version: 1, ivf: migrateIvfData(record.ivf), records: record.records, dayCare: Array.isArray(record.dayCare) ? record.dayCare : seed.dayCare, role: record.role ?? "Clinic Owner" };
}
export const venusStorage = {
  load(): VenusData { try { const value = localStorage.getItem(venusStorageKey); return value ? migrateVenusData(JSON.parse(value)) : seedVenusData(); } catch { return seedVenusData(); } },
  save(data: VenusData) { try { localStorage.setItem(venusStorageKey, JSON.stringify(data)); } catch { /* Keep in memory. */ } },
  reset() { const value = seedVenusData(); this.save(value); return value; }
};
export function addVenusRecord(data: VenusData, input: Omit<VenusRecord, "id" | "at">): VenusData {
  patient(data, input.patientId);
  if (input.cycleId) { const cycle = data.ivf.cycles.find(item => item.id === input.cycleId); if (!cycle || cycle.patientId !== input.patientId) throw new Error("Choose a cycle for this patient."); }
  const record: VenusRecord = { ...input, id: nextId("VR", data.records), title: required(input.title, "Title"), note: required(input.note, "Staff-entered note"), enteredBy: required(input.enteredBy, "Staff name"), at: new Date().toISOString() };
  return { ...data, records: [...data.records, record] };
}
export function reportVenusInvestigation(data: VenusData, id: string, note: string, enteredBy: string): VenusData {
  const record = data.records.find(item => item.id === id && item.category === "Investigation" && item.status === "Pending");
  if (!record) throw new Error("Pending investigation not found.");
  return { ...data, records: data.records.map(item => item.id === id ? { ...item, note: required(note, "Report"), enteredBy: required(enteredBy, "Staff name"), status: "Reported" as const, at: new Date().toISOString() } : item) };
}
export function addDayCare(data: VenusData, input: Pick<DayCare, "patientId" | "title" | "at" | "note" | "enteredBy">): VenusData {
  patient(data, input.patientId);
  if (Number.isNaN(new Date(input.at).getTime())) throw new Error("Choose a valid date.");
  const entry: DayCare = { ...input, id: nextId("DC", data.dayCare), title: required(input.title, "Procedure"), note: required(input.note, "Staff-entered note"), enteredBy: required(input.enteredBy, "Staff name"), status: "Scheduled" };
  return { ...data, dayCare: [...data.dayCare, entry] };
}
export function advanceDayCare(data: VenusData, id: string, note: string): VenusData {
  const item = data.dayCare.find(value => value.id === id);
  if (!item || item.status === "Discharged") throw new Error("This day-care record cannot advance.");
  const status = item.status === "Scheduled" ? "Admitted" : "Discharged";
  return { ...data, dayCare: data.dayCare.map(value => value.id === id ? { ...value, status, note: required(note, "Staff-entered note") } : value) };
}
export function setVenusCycleStatus(data: VenusData, id: string, status: "Paused" | "Deferred" | "Active" | "Cancelled"): VenusData {
  const cycle = data.ivf.cycles.find(item => item.id === id);
  if (!cycle || cycle.status === "Completed" || cycle.status === "Cancelled") throw new Error("This cycle cannot change status.");
  const allowed: Record<string, string[]> = { Planned: ["Active", "Deferred", "Cancelled"], Active: ["Paused", "Deferred", "Cancelled"], Paused: ["Active", "Cancelled"], Deferred: ["Active", "Cancelled"] };
  if (!allowed[cycle.status]?.includes(status)) throw new Error("This cycle status change is unavailable.");
  return { ...data, ivf: { ...data.ivf, cycles: data.ivf.cycles.map(item => item.id === id ? { ...item, status } : item) } };
}
export function venusMetrics(data: VenusData, now = new Date()) {
  const base = ivfMetrics(data.ivf, now); const day = now.toDateString();
  return { ...base,
    consultations: data.ivf.appointments.filter(item => new Date(item.at).toDateString() === day && /consultation|review/i.test(item.purpose) && !["Cancelled", "No show"].includes(item.status)).length,
    pendingReports: data.records.filter(item => item.category === "Investigation" && item.status === "Pending").length,
    urologyAppointments: data.ivf.appointments.filter(item => data.ivf.clinicians.find(doctor => doctor.id === item.clinicianId)?.specialty.includes("Urologist") && !["Cancelled", "No show"].includes(item.status)).length,
    dayCare: data.dayCare.filter(item => item.status !== "Discharged").length };
}
