import { venusHospital } from "@/config/hospital";
import { seedIvfData, migrateIvfData, ivfMetrics } from "@/lib/ivf-service";
import type { IvfData, IvfRole } from "@/lib/ivf-types";
import { seedDemoData } from "@/lib/demo-service";
import { availableBeds } from "@/lib/clinical-operations";
import type { DemoData, Patient } from "@/lib/types";
import { registerPregnancyRecord } from "@/lib/clinical-operations";
import type { Pregnancy } from "@/lib/types";

export type VenusRole = IvfRole | "Urologist" | "Obstetrician" | "Nurse";
export type VenusRecord = { id: string; patientId: string; cycleId?: string; category: "Consultation" | "Gynaecology" | "Gynaecology follow-up" | "Prescription" | "Investigation" | "Monitoring" | "Urology" | "Urology follow-up" | "Male fertility" | "Follow-up" | "Outcome" | "Cryostorage"; title: string; note: string; at: string; enteredBy: string; status?: "Pending" | "Reported"; pregnancyConfirmed?: boolean };
export type DayCare = { id: string; patientId: string; title: string; at: string; status: "Scheduled" | "Admitted" | "Discharged"; note: string; enteredBy: string };
export type PregnancyLink = { cycleId: string; pregnancyId: string; patientId: string; confirmedRecordId: string };
export type VenusData = { version: 2; ivf: IvfData; maternity: DemoData; pregnancyLinks: PregnancyLink[]; records: VenusRecord[]; dayCare: DayCare[]; role: VenusRole };
export const venusStorageKey = "enclecta-6venus-preview-v1";
const offset = (days: number, hour = 10) => { const date = new Date(); date.setDate(date.getDate() + days); date.setHours(hour, 0, 0, 0); return date.toISOString(); };
const nextId = (prefix: string, values: { id: string }[]) => `${prefix}-${Math.max(100, ...values.map(value => Number(value.id.split("-").at(-1)) || 100)) + 1}`;
const required = (value: string, label: string) => { if (!value.trim()) throw new Error(`${label} is required.`); return value.trim(); };
const patient = (data: VenusData, id: string) => { if (!data.ivf.patients.some(item => item.id === id)) throw new Error("Choose a patient."); };
const maternitySamples = [
  { id: "VEN-MAT-101", name: "Aditi Joshi", age: 29, phone: "9000002201", note: "Fictional antenatal profile" },
  { id: "VEN-MAT-102", name: "Naina Kapoor", age: 31, phone: "9000002202", note: "Fictional maternity admission profile" },
  { id: "VEN-MAT-103", name: "Tara Mehta", age: 30, phone: "9000002203", note: "Fictional postnatal profile" },
  { id: "VEN-MAT-104", name: "Riya Sethi", age: 28, phone: "9000002204", note: "Fictional delivery and newborn demo profile" }
] as const;
const day = (days: number) => { const date = new Date(); date.setDate(date.getDate() + days); return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`; };
const maternityPatient = (item: IvfData["patients"][number]): Patient => ({ id: item.id, name: item.name, age: item.age, phone: item.phone, type: "Maternity", createdAt: item.createdAt, status: "Active", assignedDoctor: "Dr. Leena Shah" });
export function seedVenusMaternityData(): DemoData {
  const base = seedDemoData();
  const patients = maternitySamples.map(item => maternityPatient({ ...item, createdAt: offset(-25) }));
  return { ...base, patients, appointments: [], admissions: [
    { id: "VEN-IP-101", patientId: patients[1].id, ward: "Maternity", bed: "M-01", admittedAt: offset(-1), expectedDelivery: offset(2), doctor: "Dr. Leena Shah", reason: "Fictional maternity observation", status: "Active", observations: "Staff-entered demo observation" },
    { id: "VEN-IP-102", patientId: patients[2].id, ward: "Postnatal", bed: "P-01", admittedAt: offset(-5), doctor: "Dr. Leena Shah", reason: "Fictional postnatal care", status: "Discharged", dischargeAt: offset(-2), dischargeSummary: "Fictional clinician-entered discharge summary", followUpDate: day(7) },
    { id: "VEN-IP-103", patientId: patients[3].id, ward: "Postnatal", bed: "P-02", admittedAt: offset(-1), doctor: "Dr. Leena Shah", reason: "Fictional delivery follow-up", status: "Active" }
  ], consultations: [], gynaecologyRecords: [], pregnancies: [
    { id: "VEN-PR-101", patientId: patients[0].id, lmp: day(-160), edd: day(120), history: "Fictional pregnancy history entered by staff", doctor: "Dr. Leena Shah", status: "Active", highRisk: false, medicalHistory: "", registeredAt: offset(-20) },
    { id: "VEN-PR-102", patientId: patients[1].id, lmp: day(-270), edd: day(10), history: "Fictional pregnancy history entered by staff", doctor: "Dr. Leena Shah", status: "Active", highRisk: false, medicalHistory: "", registeredAt: offset(-18) },
    { id: "VEN-PR-103", patientId: patients[2].id, lmp: day(-285), edd: day(-5), history: "Fictional completed pregnancy record", doctor: "Dr. Leena Shah", status: "Delivered", highRisk: false, medicalHistory: "", registeredAt: offset(-30) },
    { id: "VEN-PR-104", patientId: patients[3].id, lmp: day(-281), edd: day(-1), history: "Fictional completed pregnancy record", doctor: "Dr. Leena Shah", status: "Delivered", highRisk: false, medicalHistory: "", registeredAt: offset(-22) }
  ], antenatalVisits: [{ id: "VEN-AV-101", pregnancyId: "VEN-PR-101", patientId: patients[0].id, at: offset(-7), vitals: "Fictional staff-recorded vitals", weight: "", fetalObservations: "Fictional clinician observation", ultrasound: "Demo sonography reviewed", laboratory: "Demo report reviewed", notes: "Fictional antenatal visit", prescription: "", investigations: "", instructions: "", followUpDate: day(14) }],
    deliveries: [{ id: "VEN-D-101", admissionId: "VEN-IP-102", motherId: patients[2].id, at: offset(-5), mode: "Normal", observations: "Fictional delivery documentation", maternalObservations: "Demo observation", fetalObservations: "Demo observation", doctorNotes: "Recorded by simulated clinician", nursingNotes: "", outcome: "Recorded by simulated team", team: "Dr. Leena Shah and demo team" },
      { id: "VEN-D-102", admissionId: "VEN-IP-103", motherId: patients[3].id, at: offset(-1), mode: "Normal", observations: "Fictional delivery documentation awaiting newborn entry", maternalObservations: "Demo observation", fetalObservations: "Demo observation", doctorNotes: "Recorded by simulated clinician", nursingNotes: "", outcome: "Recorded by simulated team", team: "Dr. Leena Shah and demo team" }],
    newborns: [{ id: "VEN-NB-101", deliveryId: "VEN-D-101", admissionId: "VEN-IP-102", motherId: patients[2].id, bornAt: offset(-5), gender: "Female", birthWeight: "3.1 kg", observations: "Fictional birth record", doctorNotes: "", nursingNotes: "", vaccinations: "Fictional staff-entered record", feeding: "Fictional staff-entered record", followUpDate: day(7), dischargeDetails: "Fictional discharge documentation" }],
    postnatalRecords: [{ id: "VEN-PN-101", admissionId: "VEN-IP-102", motherId: patients[2].id, at: offset(-4), vitals: "Demo vitals", recovery: "Fictional maternal recovery record", doctorNotes: "Recorded by simulated clinician", nursingNotes: "", followUpDate: day(7) }],
    labReports: [], labTests: [], stockItems: [], suppliers: [], stockMovements: [], pharmacySales: [], serviceRates: [], charges: [], payments: [], invoices: [], insuranceCases: [], expenses: [], doctors: [], staff: [], activities: [], settings: { ...base.settings, name: venusHospital.name } };
}

export function seedVenusData(): VenusData {
  const ivf = seedIvfData();
  ivf.settings.name = venusHospital.name;
  ivf.clinicians = [{ id: "FC-101", name: "Dr. Maya Desai", specialty: "Fertility specialist · simulated" }, { id: "FC-102", name: "Dr. Arjun Shah", specialty: "Urologist · simulated" }];
  ivf.patients.push({ id: "FP-104", name: "Rohan Kulkarni", age: 38, phone: "9000002104", note: "Fictional male fertility profile", createdAt: offset(-3) });
  ivf.cycles[1].clinicianId = "FC-101";
  ivf.appointments[0].purpose = "Fertility consultation";
  ivf.appointments[1].cycleId = undefined;
  ivf.appointments[1].purpose = "Urology consultation";
  ivf.patients.push(...maternitySamples.map(item => ({ ...item, createdAt: offset(-25) })));
  return { version: 2, ivf, maternity: seedVenusMaternityData(), pregnancyLinks: [], role: "Clinic Owner", records: [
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
  const ivf = migrateIvfData(record.ivf);
  for (const sample of seed.ivf.patients.filter(item => item.id.startsWith("VEN-MAT-"))) if (!ivf.patients.some(item => item.id === sample.id)) ivf.patients.push(sample);
  const maternity = record.maternity && Array.isArray(record.maternity.pregnancies) && Array.isArray(record.maternity.patients) ? { ...seed.maternity, ...record.maternity } : seed.maternity;
  return { version: 2, ivf, maternity, pregnancyLinks: Array.isArray(record.pregnancyLinks) ? record.pregnancyLinks : [], records: record.records, dayCare: Array.isArray(record.dayCare) ? record.dayCare : seed.dayCare, role: record.role ?? "Clinic Owner" };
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
export function confirmVenusPregnancy(data: VenusData, patientId: string, cycleId: string, note: string, clinician: string): VenusData {
  patient(data, patientId);
  const cycle = data.ivf.cycles.find(item => item.id === cycleId && item.patientId === patientId);
  if (!cycle) throw new Error("Choose this patient's IVF cycle.");
  if (data.records.some(item => item.cycleId === cycleId && item.pregnancyConfirmed)) throw new Error("A clinician confirmation is already recorded for this cycle.");
  return addVenusRecord(data, { patientId, cycleId, category: "Outcome", title: "Clinician-confirmed pregnancy", note: required(note, "Clinician note"), enteredBy: required(clinician, "Clinician name"), pregnancyConfirmed: true });
}
export function registerVenusPregnancy(data: VenusData, input: Omit<Pregnancy, "id" | "registeredAt" | "status"> & { cycleId?: string }) {
  patient(data, input.patientId);
  const source = data.ivf.patients.find(item => item.id === input.patientId)!;
  const { cycleId, ...pregnancyInput } = input;
  const confirmation = cycleId ? data.records.find(item => item.cycleId === cycleId && item.patientId === input.patientId && item.pregnancyConfirmed) : undefined;
  if (cycleId && !confirmation) throw new Error("Record clinician-confirmed pregnancy before linking an IVF cycle.");
  const maternity = data.maternity.patients.some(item => item.id === source.id) ? data.maternity : { ...data.maternity, patients: [...data.maternity.patients, maternityPatient(source)] };
  const result = registerPregnancyRecord(maternity, { ...pregnancyInput, status: "Active" });
  const pregnancyLinks = cycleId && confirmation ? [...data.pregnancyLinks, { cycleId, pregnancyId: result.pregnancy.id, patientId: input.patientId, confirmedRecordId: confirmation.id }] : data.pregnancyLinks;
  return { data: { ...data, maternity: result.data, pregnancyLinks }, pregnancy: result.pregnancy };
}
export function linkVenusPregnancy(data: VenusData, cycleId: string, pregnancyId: string): VenusData {
  const pregnancy = data.maternity.pregnancies.find(item => item.id === pregnancyId);
  if (!pregnancy) throw new Error("Choose an antenatal record.");
  const confirmation = data.records.find(item => item.cycleId === cycleId && item.patientId === pregnancy.patientId && item.pregnancyConfirmed);
  if (!confirmation) throw new Error("Record clinician-confirmed pregnancy before linking this IVF cycle.");
  if (data.pregnancyLinks.some(item => item.cycleId === cycleId || item.pregnancyId === pregnancyId)) throw new Error("This cycle or pregnancy is already linked.");
  return { ...data, pregnancyLinks: [...data.pregnancyLinks, { cycleId, pregnancyId, patientId: pregnancy.patientId, confirmedRecordId: confirmation.id }] };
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

export function venusMaternityMetrics(data: VenusData, now = new Date()) {
  const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`; const maternity = data.maternity;
  const active = maternity.pregnancies.filter(item => item.status === "Active");
  const visits = maternity.antenatalVisits.filter(item => item.followUpDate && item.followUpDate >= date);
  const appointments = data.ivf.appointments.filter(item => maternity.patients.some(patient => patient.id === item.patientId) && /antenatal|pregnancy|maternity/i.test(item.purpose) && item.at >= now.toISOString() && !["Cancelled", "No show"].includes(item.status));
  const admissions = maternity.admissions.filter(item => item.ward === "Maternity" && item.status !== "Discharged");
  const upcomingDeliveries = admissions.filter(item => item.expectedDelivery && item.expectedDelivery >= now.toISOString());
  const followUps = maternity.postnatalRecords.filter(item => item.followUpDate && item.followUpDate >= date).length + maternity.newborns.filter(item => item.followUpDate && item.followUpDate >= date).length;
  return { activePregnancies: active.length, upcomingAntenatal: visits.length + appointments.length, expectedDeliveries: active.filter(item => item.edd >= date).length, currentAdmissions: admissions.length, availableBeds: availableBeds(maternity, "Maternity").length, upcomingDeliveries: upcomingDeliveries.length, postnatalFollowUps: followUps };
}
