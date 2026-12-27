import { dentalHospital } from "@/config/hospital";
import { atLocal, dateKey, isToday } from "@/lib/format";
import { canTransition } from "@/lib/demo-service";
import type { AppointmentStatus } from "@/lib/types";
import type { DentalAppointment, DentalData, DentalInvoice, DentalPatient, DentalProcedure, Dentition, TreatmentPlan } from "@/lib/dental-types";

const storageKey = "enclecta-dental-demo-v1";
export const dentalAppointmentTypes = ["Dental consultation", "Cleaning", "Root canal treatment", "Extraction", "Orthodontics", "Implants", "Routine checkup"];
export const dentalProcedureTypes = ["Scaling and polishing", "Filling and restoration", "Root canal treatment", "Tooth extraction", "Crown and bridge", "Dental implant", "Orthodontic treatment", "Denture", "Cosmetic dentistry", "Paediatric dentistry"];
export const dentalRates: Record<string, number> = { "Scaling and polishing": 1800, "Filling and restoration": 2200, "Root canal treatment": 7500, "Tooth extraction": 2800, "Crown and bridge": 12000, "Dental implant": 32000, "Orthodontic treatment": 45000, Denture: 18000, "Cosmetic dentistry": 9000, "Paediatric dentistry": 1600 };
export const dentalPackages = [{ name: "Preventive care", procedures: "Consultation, scaling and polishing", estimate: 2400 }, { name: "Smile restoration", procedures: "Consultation and two restorations", estimate: 5200 }];
export const permanentTeeth = [["18","17","16","15","14","13","12","11"],["21","22","23","24","25","26","27","28"],["48","47","46","45","44","43","42","41"],["31","32","33","34","35","36","37","38"]];
export const primaryTeeth = [["55","54","53","52","51"],["61","62","63","64","65"],["85","84","83","82","81"],["71","72","73","74","75"]];
export const toothNumbers = (dentition: Dentition) => (dentition === "Permanent" ? permanentTeeth : primaryTeeth).flat();
export function dentalId(prefix: string, records: { id: string }[]) {
  const max = records.reduce((value, record) => { const number = Number(record.id.match(new RegExp(`^${prefix}-(\\d+)$`))?.[1]); return Number.isFinite(number) ? Math.max(value, number) : value; }, 100);
  return `${prefix}-${max + 1}`;
}
const day = (offset: number) => dateKey(new Date(Date.now() + offset * 86400000));
export function nextDentalBookingDay(now = new Date()) {
  const selected = new Date(now);
  do { selected.setDate(selected.getDate() + 1); } while (selected.getDay() === 0);
  return dateKey(selected);
}
export function seedDentalData(): DentalData {
  const patients: DentalPatient[] = [
    { id: "DP-101", name: "Aarav Mehta", age: 32, phone: "90000 04101", email: "", allergies: "None recorded", medicalHistory: "No history entered", dentalHistory: "Prior restoration recorded", createdAt: atLocal(-12, 10) },
    { id: "DP-102", name: "Ira Sen", age: 27, phone: "90000 04102", email: "", allergies: "Latex sensitivity recorded by patient", medicalHistory: "No history entered", dentalHistory: "Routine cleaning history", createdAt: atLocal(-10, 9) },
    { id: "DP-103", name: "Rohan Shah", age: 41, phone: "90000 04103", email: "", allergies: "None recorded", medicalHistory: "Medication history noted in consultation", dentalHistory: "Crown consultation", createdAt: atLocal(-8, 11) },
    { id: "DP-104", name: "Maya Krishnan", age: 16, phone: "90000 04104", email: "", allergies: "None recorded", medicalHistory: "No history entered", dentalHistory: "Orthodontic follow-up", createdAt: atLocal(-5, 14) },
    { id: "DP-105", name: "Kabir Nair", age: 54, phone: "90000 04105", email: "", allergies: "None recorded", medicalHistory: "No history entered", dentalHistory: "Implant treatment discussion", createdAt: atLocal(-3, 12) }
  ];
  return {
    version: 2, patients,
    dentists: [
      { id: "DDS-101", name: "Dr. Anika Desai", specialty: "Restorative dentistry", availableDays: [1,2,3,4,5,6], workStart: "09:00", workEnd: "17:00", fee: 600, active: true },
      { id: "DDS-102", name: "Dr. Vihaan Rao", specialty: "Orthodontics", availableDays: [1,2,3,4,5,6], workStart: "10:00", workEnd: "18:00", fee: 700, active: true },
      { id: "DDS-103", name: "Dr. Leena Thomas", specialty: "Implant dentistry", availableDays: [1,2,3,4,5,6], workStart: "09:00", workEnd: "16:00", fee: 800, active: true }
    ],
    chairs: [{ id: "CH-101", name: "Chair 1", status: "Available", note: "General dentistry" }, { id: "CH-102", name: "Chair 2", status: "Available", note: "Orthodontics" }, { id: "CH-103", name: "Chair 3", status: "Available", note: "Implant procedures" }, { id: "CH-104", name: "Chair 4", status: "Maintenance", note: "Maintenance recorded for today" }],
    appointments: [
      { id: "DA-101", patientId: "DP-101", dentistId: "DDS-101", chairId: "CH-101", at: atLocal(0, 9), type: "Dental consultation", status: "Completed", notes: "Follow-up visit", followUpFor: "DPL-101" },
      { id: "DA-102", patientId: "DP-102", dentistId: "DDS-101", chairId: "CH-101", at: atLocal(0, 10), type: "Cleaning", status: "Waiting", notes: "Routine visit" },
      { id: "DA-103", patientId: "DP-104", dentistId: "DDS-102", chairId: "CH-102", at: atLocal(0, 11), type: "Orthodontics", status: "Scheduled", notes: "Follow-up" },
      { id: "DA-104", patientId: "DP-105", dentistId: "DDS-103", chairId: "CH-103", at: atLocal(1, 12), type: "Implants", status: "Scheduled", notes: "Treatment discussion" },
      { id: "DA-105", patientId: "DP-103", dentistId: "DDS-101", chairId: "CH-101", at: atLocal(-2, 14), type: "Root canal treatment", status: "Completed", notes: "Recorded treatment visit" }
    ],
    teeth: [
      { id: "DT-101", patientId: "DP-101", tooth: "16", dentition: "Permanent", status: "Completed", note: "Restoration recorded", at: atLocal(-7, 11) },
      { id: "DT-102", patientId: "DP-103", tooth: "26", dentition: "Permanent", status: "Planned", note: "Crown discussed in treatment plan", at: atLocal(-2, 14) }
    ],
    consultations: [
      { id: "DC-101", patientId: "DP-101", appointmentId: "DA-101", dentistId: "DDS-101", at: atLocal(0, 9), complaint: "Review of recorded restoration", examination: "Dentist entered review notes", findings: "Follow-up documented", diagnosis: "Dentist recorded follow-up assessment", notes: "Fictional consultation record", prescription: "No prescription entered", followUpDate: day(21), status: "Completed" },
      { id: "DC-102", patientId: "DP-103", appointmentId: "DA-105", dentistId: "DDS-101", at: atLocal(-2, 14), complaint: "Crown consultation", examination: "Dentist entered examination notes", findings: "Tooth 26 reviewed", diagnosis: "Dentist recorded treatment assessment", notes: "Fictional consultation record", prescription: "No prescription entered", followUpDate: day(12), status: "Completed" }
    ],
    plans: [
      { id: "DPL-101", patientId: "DP-101", dentistId: "DDS-101", title: "Restorative care", status: "In progress", createdAt: atLocal(-8, 10), approvedAt: atLocal(-7, 9), procedures: [{ id: "DPR-101", type: "Filling and restoration", teeth: ["16"], dentistId: "DDS-101", status: "Completed", charge: 2200, scheduledAt: atLocal(-7, 11), completedAt: atLocal(-7, 11), notes: "Restoration recorded by dentist", visits: [{ at: atLocal(-7, 11), note: "Procedure completed" }] }, { id: "DPR-102", type: "Scaling and polishing", teeth: [], dentistId: "DDS-101", status: "In progress", charge: 1800, scheduledAt: atLocal(7, 10), notes: "Multi-visit follow-up", visits: [{ at: atLocal(0, 9), note: "First visit recorded" }] }] },
      { id: "DPL-102", patientId: "DP-103", dentistId: "DDS-101", title: "Crown restoration", status: "Proposed", createdAt: atLocal(-2, 14), procedures: [{ id: "DPR-103", type: "Crown and bridge", teeth: ["26"], dentistId: "DDS-101", status: "Planned", charge: 12000, scheduledAt: atLocal(12, 10), notes: "Awaiting plan approval", visits: [] }] },
      { id: "DPL-103", patientId: "DP-104", dentistId: "DDS-102", title: "Orthodontic follow-up", status: "Approved", createdAt: atLocal(-5, 14), approvedAt: atLocal(-4, 11), procedures: [{ id: "DPR-104", type: "Orthodontic treatment", teeth: [], dentistId: "DDS-102", status: "Planned", charge: 45000, scheduledAt: atLocal(14, 11), notes: "Multi-visit plan", visits: [] }] }
    ],
    imaging: [{ id: "DIM-101", patientId: "DP-103", type: "Dental X-ray record", at: atLocal(-2, 13), note: "Sample asset for record layout only. No interpretation is provided.", asset: "/dental-imaging-sample.svg" }],
    rates: Object.entries(dentalRates).map(([type, price]) => ({ type, price })),
    labOrders: [{ id: "DLO-101", patientId: "DP-103", type: "Crown fabrication", laboratory: "Fictional City Dental Lab", due: day(8), charge: 4200, status: "In progress", note: "Shade and fit details recorded by dentist" }],
    invoices: [{ id: "DINV-101", patientId: "DP-101", procedureIds: ["DPR-101"], labOrderIds: [], description: "Completed restoration", amount: 2200, paid: 1200, status: "Finalized", at: atLocal(-7, 12) }],
    payments: [{ id: "DPAY-101", invoiceId: "DINV-101", amount: 1200, method: "UPI", kind: "Advance", at: atLocal(0, 10), reference: "DEMO-UPI-101" }],
    inventory: [
      { id: "DST-101", name: "Composite restorative material", category: "Restorative material", unit: "pack", reorderLevel: 6, batches: [{ id: "DB-101", code: "DEMO-R01", quantity: 9, expiry: "2028-09-30", purchasePrice: 750 }] },
      { id: "DST-102", name: "Sterile examination gloves", category: "Dental consumable", unit: "box", reorderLevel: 10, batches: [{ id: "DB-102", code: "DEMO-C01", quantity: 7, expiry: "2028-12-31", purchasePrice: 380 }] },
      { id: "DST-103", name: "Implant component set", category: "Implant stock", unit: "set", reorderLevel: 3, batches: [{ id: "DB-103", code: "DEMO-I01", quantity: 4, expiry: "2029-06-30", purchasePrice: 8200 }] },
      { id: "DST-104", name: "Scaler instrument kit", category: "Instrument", unit: "kit", reorderLevel: 2, batches: [{ id: "DB-104", code: "DEMO-T01", quantity: 3, expiry: "", purchasePrice: 4200 }] },
      { id: "DST-105", name: "Fictional prescribed medicine", category: "Medicine", unit: "pack", reorderLevel: 5, batches: [{ id: "DB-105", code: "DEMO-M01", quantity: 8, expiry: "2028-10-31", purchasePrice: 90 }] }
    ],
    suppliers: [{ id: "DSUP-101", name: "Sample Dental Supplies", phone: "90000 04201" }], stockMovements: [],
    sterilization: [{ id: "DSR-101", instrumentBatch: "KIT-12", cycle: "Autoclave cycle entered by staff", at: atLocal(0, 8), staff: "Nisha Patel", note: "Demo log only; no compliance verification" }],
    staff: [{ id: "DSTAFF-101", name: "Nisha Patel", role: "Dental Assistant", shift: "Day", active: true }, { id: "DSTAFF-102", name: "Arjun Das", role: "Receptionist", shift: "Day", active: true }],
    expenses: [{ id: "DEXP-101", description: "Dental supplies purchase", amount: 3800, at: atLocal(-1, 16) }],
    settings: { name: dentalHospital.name, phone: dentalHospital.phone, email: dentalHospital.email, address: dentalHospital.location, logoPath: null }, role: "Clinic Owner"
  };
}

export const dentalStorage = {
  load(): DentalData {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const stored = JSON.parse(raw) as Omit<DentalData, "version"> & { version: number };
        if ((stored.version === 1 || stored.version === 2) && Array.isArray(stored.patients) && Array.isArray(stored.appointments)) {
          const seed = seedDentalData();
          return { ...seed, ...stored, version: 2, rates: stored.rates ?? seed.rates, settings: { ...seed.settings, ...stored.settings } };
        }
      }
    } catch { /* The demo remains usable when browser storage is unavailable. */ }
    const seeded = seedDentalData(); dentalStorage.save(seeded); return seeded;
  },
  save(data: DentalData) { try { localStorage.setItem(storageKey, JSON.stringify(data)); } catch { /* In-memory edits remain usable. */ } },
  reset() { const seeded = seedDentalData(); dentalStorage.save(seeded); return seeded; }
};

const patientName = (data: DentalData, id: string) => data.patients.find(patient => patient.id === id)?.name ?? "Patient";
export function dentalMetrics(data: DentalData, now = new Date()) {
  const today = data.appointments.filter(appointment => isToday(appointment.at, now) && appointment.status !== "Cancelled");
  const procedures = data.plans.flatMap(plan => plan.procedures.map(procedure => ({ ...procedure, patientId: plan.patientId })));
  const revenue = new Map<string, number>();
  for (const invoice of data.invoices.filter(item => item.status === "Finalized")) for (const id of invoice.procedureIds) {
    const procedure = procedures.find(item => item.id === id);
    if (procedure) revenue.set(procedure.type, (revenue.get(procedure.type) ?? 0) + procedure.charge);
  }
  return {
    appointments: today.length, waiting: today.filter(item => item.status === "Arrived" || item.status === "Waiting").length,
    ongoingTreatments: procedures.filter(item => item.status === "In progress").length,
    completedTreatments: procedures.filter(item => item.status === "Completed").length,
    upcomingFollowUps: data.appointments.filter(item => item.followUpFor && new Date(item.at) >= now && item.status === "Scheduled").length,
    pendingPlans: data.plans.filter(item => item.status === "Draft" || item.status === "Proposed").length,
    collections: data.payments.filter(item => isToday(item.at, now)).reduce((sum, item) => sum + item.amount, 0),
    outstanding: data.invoices.filter(item => item.status === "Finalized").reduce((sum, item) => sum + Math.max(0, item.amount - item.paid), 0),
    availableChairs: data.chairs.filter(chair => chair.status === "Available" && !today.some(item => item.chairId === chair.id && item.status === "In consultation")).length,
    treatmentRevenue: [...revenue].map(([type, amount]) => ({ type, amount })).sort((a, b) => b.amount - a.amount),
    procedures
  };
}
export function dentalPatientLabel(data: DentalData, id: string) { return `${patientName(data, id)} · ${id}`; }
export function dentalBookingError(data: DentalData, input: Pick<DentalAppointment, "patientId" | "dentistId" | "chairId" | "at">, excludeId?: string, now = new Date()) {
  if (!data.patients.some(item => item.id === input.patientId)) return "Choose a patient.";
  const dentist = data.dentists.find(item => item.id === input.dentistId && item.active);
  if (!dentist) return "Choose an active dentist.";
  const chair = data.chairs.find(item => item.id === input.chairId && item.status === "Available");
  if (!chair) return "Choose an available chair.";
  const selected = new Date(input.at);
  if (Number.isNaN(selected.getTime()) || selected <= now) return "Choose a future date and time.";
  const minutes = selected.getHours() * 60 + selected.getMinutes();
  const start = Number(dentist.workStart.slice(0, 2)) * 60 + Number(dentist.workStart.slice(3));
  const end = Number(dentist.workEnd.slice(0, 2)) * 60 + Number(dentist.workEnd.slice(3));
  if (!dentist.availableDays.includes(selected.getDay()) || minutes < start || minutes + 30 > end || minutes % 30 !== 0) return "Choose a 30-minute slot in the dentist's working hours.";
  if (data.appointments.some(item => item.id !== excludeId && !["Cancelled", "No show"].includes(item.status) && Math.abs(new Date(item.at).getTime() - selected.getTime()) < 30 * 60000 && (item.dentistId === input.dentistId || item.chairId === input.chairId))) return "This dentist or chair already has an appointment at that time.";
  return null;
}
export function saveDentalPatient(data: DentalData, input: Pick<DentalPatient, "name" | "age" | "phone" | "email" | "allergies" | "medicalHistory" | "dentalHistory">, id?: string) {
  if (input.name.trim().length < 2 || !Number.isInteger(input.age) || input.age < 1 || input.age > 110) throw new Error("Enter a name and an age between 1 and 110.");
  if (!/^\d{10}$/.test(input.phone.replace(/\D/g, ""))) throw new Error("Enter a 10-digit mobile number.");
  if (data.patients.some(item => item.id !== id && item.phone.replace(/\D/g, "") === input.phone.replace(/\D/g, ""))) throw new Error("A patient with this mobile number already exists.");
  if (id && !data.patients.some(item => item.id === id)) throw new Error("Patient not found.");
  const patient: DentalPatient = { ...input, name: input.name.trim(), phone: input.phone.trim(), id: id ?? dentalId("DP", data.patients), createdAt: data.patients.find(item => item.id === id)?.createdAt ?? new Date().toISOString() };
  return { data: { ...data, patients: id ? data.patients.map(item => item.id === id ? patient : item) : [patient, ...data.patients] }, patient };
}
export function saveDentalAppointment(data: DentalData, input: Omit<DentalAppointment, "id" | "status">, id?: string) {
  const error = dentalBookingError(data, input, id);
  if (error) throw new Error(error);
  if (!input.type.trim()) throw new Error("Choose an appointment type.");
  const old = data.appointments.find(item => item.id === id);
  if (id && !old) throw new Error("Appointment not found.");
  if (old && ["Completed", "Cancelled", "No show"].includes(old.status)) throw new Error("This appointment can no longer be rescheduled.");
  const appointment: DentalAppointment = { ...input, id: id ?? dentalId("DA", data.appointments), status: old?.status ?? "Scheduled" };
  return { data: { ...data, appointments: id ? data.appointments.map(item => item.id === id ? appointment : item) : [appointment, ...data.appointments] }, appointment };
}
export function advanceDentalAppointment(data: DentalData, id: string, status: AppointmentStatus): DentalData {
  const appointment = data.appointments.find(item => item.id === id);
  if (!appointment || !canTransition(appointment.status, status)) throw new Error("This appointment status change is unavailable.");
  return { ...data, appointments: data.appointments.map(item => item.id === id ? { ...item, status } : item) };
}
export function recordDentalTeeth(data: DentalData, patientId: string, dentition: Dentition, teeth: string[], status: DentalData["teeth"][number]["status"], note: string): DentalData {
  if (!data.patients.some(item => item.id === patientId)) throw new Error("Choose a patient.");
  const valid = toothNumbers(dentition);
  if (!teeth.length || teeth.some(tooth => !valid.includes(tooth)) || !note.trim()) throw new Error("Select valid teeth and enter an observation.");
  const at = new Date().toISOString();
  const records = [...new Set(teeth)].map((tooth, index) => ({ id: `DT-${Number(dentalId("DT", data.teeth).split("-")[1]) + index}`, patientId, tooth, dentition, status, note: note.trim(), at }));
  return { ...data, teeth: [...records, ...data.teeth] };
}
export function saveDentalConsultation(data: DentalData, input: Omit<DentalData["consultations"][number], "id" | "at">, id?: string) {
  if (!data.patients.some(item => item.id === input.patientId) || !data.dentists.some(item => item.id === input.dentistId)) throw new Error("Choose a patient and dentist.");
  if (!input.complaint.trim()) throw new Error("Enter the patient's recorded complaint.");
  const old = data.consultations.find(item => item.id === id);
  const consultation = { ...input, id: id ?? dentalId("DC", data.consultations), at: old?.at ?? new Date().toISOString() };
  let appointments = data.appointments;
  if (input.status === "Completed" && input.appointmentId) appointments = appointments.map(item => item.id === input.appointmentId && item.status === "In consultation" ? { ...item, status: "Completed" as const } : item);
  return { data: { ...data, consultations: id ? data.consultations.map(item => item.id === id ? consultation : item) : [consultation, ...data.consultations], appointments }, consultation };
}
export function createDentalPlan(data: DentalData, patientId: string, dentistId: string, title: string) {
  if (!data.patients.some(item => item.id === patientId) || !data.dentists.some(item => item.id === dentistId) || !title.trim()) throw new Error("Choose a patient, dentist and plan title.");
  const plan: TreatmentPlan = { id: dentalId("DPL", data.plans), patientId, dentistId, title: title.trim(), status: "Draft", createdAt: new Date().toISOString(), procedures: [] };
  return { data: { ...data, plans: [plan, ...data.plans] }, plan };
}
export function addDentalProcedure(data: DentalData, planId: string, input: Pick<DentalProcedure, "type" | "teeth" | "dentistId" | "charge" | "scheduledAt" | "notes">) {
  const plan = data.plans.find(item => item.id === planId);
  if (!plan) throw new Error("Choose a treatment plan.");
  if (!dentalProcedureTypes.includes(input.type) || !data.dentists.some(item => item.id === input.dentistId)) throw new Error("Choose a procedure and dentist.");
  if (!Number.isFinite(input.charge) || input.charge < 0) throw new Error("Enter a valid estimated charge.");
  if (input.teeth.some(tooth => ![...toothNumbers("Permanent"), ...toothNumbers("Primary")].includes(tooth))) throw new Error("Choose valid tooth numbers.");
  const existing = data.plans.flatMap(item => item.procedures);
  const procedure: DentalProcedure = { ...input, id: dentalId("DPR", existing), status: "Planned", visits: [] };
  const next = { ...plan, status: plan.status === "Draft" ? "Proposed" as const : plan.status, procedures: [...plan.procedures, procedure] };
  return { data: { ...data, plans: data.plans.map(item => item.id === planId ? next : item) }, procedure };
}
export function setDentalPlanStatus(data: DentalData, id: string, status: TreatmentPlan["status"]): DentalData {
  const plan = data.plans.find(item => item.id === id);
  if (!plan) throw new Error("Treatment plan not found.");
  if (status === "Approved" && !plan.procedures.length) throw new Error("Add a procedure before recording approval.");
  if (status === "Completed" && plan.procedures.some(item => item.status !== "Completed")) throw new Error("Complete every procedure before closing the plan.");
  return { ...data, plans: data.plans.map(item => item.id === id ? { ...item, status, approvedAt: status === "Approved" ? new Date().toISOString() : item.approvedAt } : item) };
}
export function recordDentalProcedure(data: DentalData, planId: string, procedureId: string, status: DentalProcedure["status"], note: string): DentalData {
  const plan = data.plans.find(item => item.id === planId);
  const procedure = plan?.procedures.find(item => item.id === procedureId);
  if (!plan || !procedure) throw new Error("Procedure not found.");
  if (!["Approved", "In progress", "Completed"].includes(plan.status)) throw new Error("Record plan approval before starting a procedure.");
  if (procedure.status === "Completed") throw new Error("A completed procedure cannot be changed.");
  if (!note.trim()) throw new Error("Enter a visit note.");
  const at = new Date().toISOString();
  const procedures = plan.procedures.map(item => item.id === procedureId ? { ...item, status, completedAt: status === "Completed" ? at : item.completedAt, visits: [...item.visits, { at, note: note.trim() }] } : item);
  const planStatus = procedures.every(item => item.status === "Completed") ? "Completed" as const : "In progress" as const;
  return { ...data, plans: data.plans.map(item => item.id === planId ? { ...item, status: planStatus, procedures } : item) };
}
export function addDentalImaging(data: DentalData, patientId: string, type: string, note: string): DentalData {
  if (!data.patients.some(item => item.id === patientId) || !type.trim()) throw new Error("Choose a patient and imaging type.");
  return { ...data, imaging: [{ id: dentalId("DIM", data.imaging), patientId, type: type.trim(), note: note.trim(), at: new Date().toISOString(), asset: "/dental-imaging-sample.svg" }, ...data.imaging] };
}
export function addDentalLabOrder(data: DentalData, input: Pick<DentalData["labOrders"][number], "patientId" | "type" | "laboratory" | "due" | "charge" | "note">): DentalData {
  if (!data.patients.some(item => item.id === input.patientId) || !input.type.trim() || !input.laboratory.trim() || !input.due || input.charge < 0) throw new Error("Complete the patient, work order, laboratory, due date and charge.");
  return { ...data, labOrders: [{ ...input, id: dentalId("DLO", data.labOrders), status: "Requested" }, ...data.labOrders] };
}
export function updateDentalLabOrder(data: DentalData, id: string, status: DentalData["labOrders"][number]["status"]): DentalData {
  const order = data.labOrders.find(item => item.id === id);
  const allowed = { Requested: ["In progress"], "In progress": ["Ready"], Ready: ["Delivered"], Delivered: [] } as const;
  if (!order || !(allowed[order.status] as readonly string[]).includes(status)) throw new Error("This work order status change is unavailable.");
  return { ...data, labOrders: data.labOrders.map(item => item.id === id ? { ...item, status } : item) };
}
export function createDentalInvoice(data: DentalData, patientId: string, procedureIds: string[], labOrderIds: string[]): { data: DentalData; invoice: DentalInvoice } {
  if (!data.patients.some(item => item.id === patientId) || !procedureIds.length && !labOrderIds.length) throw new Error("Choose a patient and completed services.");
  const billedProcedures = new Set(data.invoices.flatMap(item => item.procedureIds));
  const billedLabs = new Set(data.invoices.flatMap(item => item.labOrderIds));
  const procedures = data.plans.filter(plan => plan.patientId === patientId).flatMap(plan => plan.procedures).filter(item => procedureIds.includes(item.id));
  const labs = data.labOrders.filter(item => item.patientId === patientId && labOrderIds.includes(item.id));
  if (procedures.length !== new Set(procedureIds).size || labs.length !== new Set(labOrderIds).size || procedures.some(item => item.status !== "Completed" || billedProcedures.has(item.id)) || labs.some(item => item.status !== "Delivered" || billedLabs.has(item.id))) throw new Error("Choose only unbilled completed services for this patient.");
  const amount = procedures.reduce((sum, item) => sum + item.charge, 0) + labs.reduce((sum, item) => sum + item.charge, 0);
  const invoice: DentalInvoice = { id: dentalId("DINV", data.invoices), patientId, procedureIds, labOrderIds, description: [...procedures.map(item => item.type), ...labs.map(item => item.type)].join(", "), amount, paid: 0, status: "Draft", at: new Date().toISOString() };
  return { data: { ...data, invoices: [invoice, ...data.invoices] }, invoice };
}
export function finalizeDentalInvoice(data: DentalData, id: string): DentalData {
  if (!data.invoices.some(item => item.id === id)) throw new Error("Invoice not found.");
  return { ...data, invoices: data.invoices.map(item => item.id === id ? { ...item, status: "Finalized" } : item) };
}
export function recordDentalPayment(data: DentalData, invoiceId: string, amount: number, method: DentalData["payments"][number]["method"], kind: DentalData["payments"][number]["kind"], reference = ""): DentalData {
  const invoice = data.invoices.find(item => item.id === invoiceId);
  if (!invoice || invoice.status !== "Finalized") throw new Error("Finalize the invoice before recording payment.");
  if (!Number.isFinite(amount) || amount <= 0 || amount > invoice.amount - invoice.paid) throw new Error("Payment exceeds the outstanding amount.");
  const payment = { id: dentalId("DPAY", data.payments), invoiceId, amount, method, kind, at: new Date().toISOString(), reference: reference.trim() };
  return { ...data, payments: [payment, ...data.payments], invoices: data.invoices.map(item => item.id === invoiceId ? { ...item, paid: item.paid + amount } : item) };
}
export function setDentalChair(data: DentalData, id: string, status: DentalData["chairs"][number]["status"], note: string): DentalData {
  const chair = data.chairs.find(item => item.id === id);
  if (!chair) throw new Error("Chair not found.");
  if (status === "Maintenance" && data.appointments.some(item => item.chairId === id && item.status === "In consultation")) throw new Error("This chair is in use.");
  return { ...data, chairs: data.chairs.map(item => item.id === id ? { ...item, status, note: note.trim() } : item) };
}
export function receiveDentalStock(data: DentalData, input: { itemId: string; code: string; quantity: number; expiry: string; purchasePrice: number; supplierId: string }): DentalData {
  const item = data.inventory.find(stock => stock.id === input.itemId);
  if (!item || !input.code.trim() || !Number.isInteger(input.quantity) || input.quantity <= 0 || !Number.isFinite(input.purchasePrice) || input.purchasePrice < 0) throw new Error("Choose an item and enter a valid batch, quantity and price.");
  if (input.expiry && input.expiry < dateKey(new Date())) throw new Error("Expiry cannot be in the past.");
  if (input.supplierId && !data.suppliers.some(supplier => supplier.id === input.supplierId)) throw new Error("Choose a supplier.");
  const batchId = dentalId("DB", data.inventory.flatMap(stock => stock.batches));
  const batch = { id: batchId, code: input.code.trim(), quantity: input.quantity, expiry: input.expiry, purchasePrice: input.purchasePrice };
  return { ...data, inventory: data.inventory.map(stock => stock.id === item.id ? { ...stock, batches: [batch, ...stock.batches] } : stock), stockMovements: [{ id: dentalId("DMOV", data.stockMovements), itemId: item.id, batchId, quantity: input.quantity, type: "Purchase", supplierId: input.supplierId || undefined, at: new Date().toISOString() }, ...data.stockMovements] };
}
export function adjustDentalStock(data: DentalData, itemId: string, batchId: string, delta: number): DentalData {
  const batch = data.inventory.find(item => item.id === itemId)?.batches.find(item => item.id === batchId);
  if (!batch || !Number.isInteger(delta) || delta === 0 || batch.quantity + delta < 0) throw new Error("Choose a batch and enter a valid adjustment.");
  return { ...data, inventory: data.inventory.map(item => item.id === itemId ? { ...item, batches: item.batches.map(value => value.id === batchId ? { ...value, quantity: value.quantity + delta } : value) } : item), stockMovements: [{ id: dentalId("DMOV", data.stockMovements), itemId, batchId, quantity: delta, type: "Adjustment", at: new Date().toISOString() }, ...data.stockMovements] };
}
export function logDentalSterilization(data: DentalData, input: Pick<DentalData["sterilization"][number], "instrumentBatch" | "cycle" | "staff" | "note">): DentalData {
  if (!input.instrumentBatch.trim() || !input.cycle.trim() || !input.staff.trim()) throw new Error("Enter the instrument batch, cycle and staff member.");
  return { ...data, sterilization: [{ ...input, id: dentalId("DSR", data.sterilization), at: new Date().toISOString() }, ...data.sterilization] };
}
export function saveDentalDentist(data: DentalData, id: string, changes: Pick<DentalData["dentists"][number], "fee" | "workStart" | "workEnd" | "active">): DentalData {
  if (!data.dentists.some(item => item.id === id) || !Number.isFinite(changes.fee) || changes.fee < 0 || changes.workStart >= changes.workEnd) throw new Error("Enter valid dentist hours and fee.");
  return { ...data, dentists: data.dentists.map(item => item.id === id ? { ...item, ...changes } : item) };
}
export function saveDentalStaff(data: DentalData, input: Pick<DentalData["staff"][number], "name" | "role" | "shift" | "active">, id?: string): DentalData {
  if (!input.name.trim() || !input.shift.trim()) throw new Error("Enter staff name and shift.");
  const staff = { ...input, name: input.name.trim(), shift: input.shift.trim(), id: id ?? dentalId("DSTAFF", data.staff) };
  return { ...data, staff: id ? data.staff.map(item => item.id === id ? staff : item) : [staff, ...data.staff] };
}
export function saveDentalSettings(data: DentalData, settings: DentalData["settings"]): DentalData {
  if (!settings.name.trim() || !settings.phone.trim() || !settings.address.trim()) throw new Error("Enter clinic name, phone and address.");
  return { ...data, settings: { ...settings, name: settings.name.trim() } };
}
export function recordDentalExpense(data: DentalData, description: string, amount: number): DentalData {
  if (!description.trim() || !Number.isFinite(amount) || amount <= 0) throw new Error("Enter an expense description and amount.");
  return { ...data, expenses: [{ id: dentalId("DEXP", data.expenses), description: description.trim(), amount, at: new Date().toISOString() }, ...data.expenses] };
}
export function saveDentalRate(data: DentalData, type: string, price: number): DentalData {
  if (!data.rates.some(item => item.type === type) || !Number.isFinite(price) || price < 0) throw new Error("Enter a valid procedure rate.");
  return { ...data, rates: data.rates.map(item => item.type === type ? { ...item, price } : item) };
}
