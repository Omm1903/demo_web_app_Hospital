import { atLocal, dateKey, isToday } from "@/lib/format";
import { upgradeDemoData } from "@/lib/phase-data";
import { syncRecordedCharges } from "@/lib/hospital-operations";
import type { Activity, Admission, Appointment, DemoData, Invoice, Patient } from "@/lib/types";

const STORAGE_KEY = "aarogya-phase1-demo-v1";
const patients: Patient[] = [
  ["P-1042", "Ananya Rao", 29, "90000 01042", "Maternity"],
  ["P-1043", "Meera Nair", 34, "90000 01043", "Gynaecology"],
  ["P-1044", "Priya Sharma", 27, "90000 01044", "Maternity"],
  ["P-1045", "Kavya Iyer", 31, "90000 01045", "Maternity"],
  ["P-1046", "Sana Khan", 36, "90000 01046", "Gynaecology"],
  ["P-1047", "Ritika Desai", 30, "90000 01047", "Maternity"],
  ["P-1048", "Neha Kulkarni", 25, "90000 01048", "Maternity"],
  ["P-1049", "Farah Ahmed", 33, "90000 01049", "Gynaecology"],
  ["P-1050", "Ishita Banerjee", 28, "90000 01050", "Maternity"],
  ["P-1051", "Divya Menon", 32, "90000 01051", "Maternity"]
].map(([id, name, age, phone, type]) => ({ id: String(id), name: String(name), age: Number(age), phone: String(phone), type: type as Patient["type"], createdAt: atLocal(-8, 10) }));

export function seedDemoData(): DemoData {
  const offsetDay = (days: number) => dateKey(new Date(Date.now() + days * 86400000));
  const appointments: Appointment[] = [
    ["A-201", "P-1042", "Dr. Nandita Rao", 9, 15, "Postnatal review", "Completed"],
    ["A-202", "P-1043", "Dr. Rhea Kapoor", 9, 45, "Gynaecology consult", "Waiting"],
    ["A-203", "P-1044", "Dr. Nandita Rao", 10, 30, "Antenatal review", "Waiting"],
    ["A-204", "P-1046", "Dr. Rhea Kapoor", 11, 15, "Follow-up visit", "Scheduled"],
    ["A-205", "P-1048", "Dr. Nandita Rao", 12, 0, "Antenatal review", "Scheduled"],
    ["A-206", "P-1049", "Dr. Rhea Kapoor", 14, 15, "Gynaecology consult", "Scheduled"],
    ["A-207", "P-1050", "Dr. Nandita Rao", 15, 0, "Ultrasound review", "Scheduled"],
    ["A-208", "P-1051", "Dr. Rhea Kapoor", 16, 0, "Follow-up visit", "Cancelled"]
  ].map(([id, patientId, doctor, hour, minute, reason, status]) => ({ id: String(id), patientId: String(patientId), doctor: String(doctor), at: atLocal(0, Number(hour), Number(minute)), reason: String(reason), status: status as Appointment["status"] }));
  appointments.push(
    { id: "A-190", patientId: "P-1043", doctor: "Dr. Rhea Kapoor", at: atLocal(-1, 10), reason: "Follow-up visit", status: "Completed" },
    { id: "A-191", patientId: "P-1046", doctor: "Dr. Rhea Kapoor", at: atLocal(-1, 11), reason: "Gynaecology consult", status: "Completed" },
    { id: "A-192", patientId: "P-1042", doctor: "Dr. Nandita Rao", at: atLocal(-2, 9), reason: "Antenatal review", status: "Completed" },
    { id: "A-193", patientId: "P-1048", doctor: "Dr. Nandita Rao", at: atLocal(-3, 12), reason: "Antenatal review", status: "Completed" },
    { id: "A-194", patientId: "P-1049", doctor: "Dr. Rhea Kapoor", at: atLocal(-4, 14), reason: "Follow-up visit", status: "Completed" },
    { id: "A-195", patientId: "P-1050", doctor: "Dr. Nandita Rao", at: atLocal(-5, 10), reason: "Antenatal review", status: "Completed" },
    { id: "A-196", patientId: "P-1044", doctor: "Dr. Nandita Rao", at: atLocal(-6, 11), reason: "Antenatal review", status: "Completed" }
  );
  const admissions: Admission[] = [
    { id: "IP-301", patientId: "P-1045", ward: "Maternity", bed: "M-04", admittedAt: atLocal(-1, 18), expectedDelivery: atLocal(0, 20) },
    { id: "IP-302", patientId: "P-1047", ward: "Maternity", bed: "M-07", admittedAt: atLocal(-2, 11), expectedDelivery: atLocal(1, 9) },
    { id: "IP-303", patientId: "P-1051", ward: "Gynaecology", bed: "G-02", admittedAt: atLocal(-1, 13) },
    { id: "IP-304", patientId: "P-1042", ward: "Postnatal", bed: "P-03", admittedAt: atLocal(-2, 7) }
  ];
  const invoices: Invoice[] = [
    { id: "INV-501", patientId: "P-1042", amount: 2800, paid: 2800, createdAt: atLocal(0, 9, 30), description: "OPD consultation" },
    { id: "INV-502", patientId: "P-1043", amount: 1200, paid: 1200, createdAt: atLocal(0, 10), description: "OPD consultation" },
    { id: "INV-503", patientId: "P-1045", amount: 18500, paid: 18500, createdAt: atLocal(0, 10, 45), description: "Maternity deposit" },
    { id: "INV-504", patientId: "P-1047", amount: 12500, paid: 12500, createdAt: atLocal(-1, 16), description: "Maternity deposit" },
    { id: "INV-505", patientId: "P-1048", amount: 1600, paid: 1600, createdAt: atLocal(-2, 12), description: "Antenatal review" },
    { id: "INV-506", patientId: "P-1049", amount: 2400, paid: 2400, createdAt: atLocal(-4, 15), description: "OPD consultation" },
    { id: "INV-507", patientId: "P-1050", amount: 1700, paid: 1700, createdAt: atLocal(-5, 11), description: "Antenatal review" }
  ];
  return syncRecordedCharges(upgradeDemoData({
    version: 3, patients: patients.map(p => ({ ...p, status: "Active" as const, assignedDoctor: p.type === "Maternity" ? "Dr. Nandita Rao" : "Dr. Rhea Kapoor" })), appointments, admissions: admissions.map(a => ({ ...a, status: "Active" as const, doctor: a.ward === "Gynaecology" ? "Dr. Rhea Kapoor" : "Dr. Nandita Rao", reason: a.ward === "Postnatal" ? "Post-delivery observation" : "Inpatient care" })),
    consultations: [
      { id:"C-101", appointmentId:"A-201", patientId:"P-1042", doctor:"Dr. Nandita Rao", status:"Completed", startedAt:atLocal(0,9,15), completedAt:atLocal(0,9,45), complaints:"Postnatal follow-up", vitals:"Recorded in visit notes", examination:"Recovery review recorded", diagnosis:"Doctor-recorded postnatal review", notes:"Follow-up recorded after recent delivery; all details are fictional.", medicines:[{name:"Folic acid tablet",dosage:"Doctor recorded",frequency:"Doctor recorded",duration:"Doctor recorded",instructions:"Fictional medicine record"}], labRequests:"", followUpDate:offsetDay(14) },
      { id:"C-102", appointmentId:"A-191", patientId:"P-1046", doctor:"Dr. Rhea Kapoor", status:"Completed", startedAt:atLocal(-1,11), completedAt:atLocal(-1,11,30), complaints:"Follow-up consultation", vitals:"", examination:"Review completed", diagnosis:"Doctor-recorded follow-up", notes:"Fictional sample consultation", medicines:[], labRequests:"", followUpDate:offsetDay(20) }
    ],
    gynaecologyRecords: [{ id:"GYN-101", consultationId:"C-102", patientId:"P-1046", menstrualHistory:"Recorded by clinician", obstetricHistory:"", medicalSurgicalHistory:"", complaints:"Follow-up", examination:"", investigations:"", assessment:"Doctor-recorded review", treatment:"", followUp:"Review planned" }],
    pregnancies: [
      { id:"PR-101", patientId:"P-1044", lmp:offsetDay(-125), edd:offsetDay(155), history:"First registered pregnancy", doctor:"Dr. Nandita Rao", status:"Active", highRisk:false, medicalHistory:"", registeredAt:atLocal(-8,10) },
      { id:"PR-102", patientId:"P-1045", lmp:offsetDay(-275), edd:offsetDay(5), history:"Follow-up pregnancy", doctor:"Dr. Nandita Rao", status:"Active", highRisk:true, medicalHistory:"Doctor-marked high-risk sample", registeredAt:atLocal(-8,10) },
      { id:"PR-103", patientId:"P-1047", lmp:offsetDay(-260), edd:offsetDay(20), history:"Registered pregnancy", doctor:"Dr. Nandita Rao", status:"Active", highRisk:false, medicalHistory:"", registeredAt:atLocal(-8,10) }
    ],
    antenatalVisits: [{ id:"AV-101", pregnancyId:"PR-101", patientId:"P-1044", at:atLocal(-3,10), vitals:"Recorded by care team", weight:"61 kg", fetalObservations:"Clinician observation recorded", ultrasound:"Report reviewed", laboratory:"", notes:"Fictional sample visit", prescription:"", investigations:"", instructions:"", followUpDate:offsetDay(12) }],
    deliveries: [{ id:"D-101", admissionId:"IP-304", motherId:"P-1042", at:atLocal(-2,8), mode:"Normal", observations:"Fictional sample delivery", maternalObservations:"Recorded in chart", fetalObservations:"Recorded in chart", doctorNotes:"", nursingNotes:"", outcome:"Mother and newborn under observation", team:"Dr. Nandita Rao and nursing team" }],
    newborns: [{ id:"NB-101", deliveryId:"D-101", admissionId:"IP-304", motherId:"P-1042", bornAt:atLocal(-2,8), gender:"Female", birthWeight:"3.1 kg", observations:"Fictional sample observations", doctorNotes:"", nursingNotes:"", vaccinations:"", feeding:"Recorded by nursing team", followUpDate:offsetDay(7), dischargeDetails:"" }],
    postnatalRecords: [{ id:"PN-101", admissionId:"IP-304", motherId:"P-1042", at:atLocal(-1,9), vitals:"Recorded by care team", recovery:"Mother recovering under observation", doctorNotes:"", nursingNotes:"", followUpDate:offsetDay(7) }],
    labReports: [
      { id: "L-101", patientId: "P-1044", test: "Complete blood count", status: "Requested", requestedAt: atLocal(0, 9) },
      { id: "L-102", patientId: "P-1045", test: "Blood group & Rh", status: "Requested", requestedAt: atLocal(0, 9) },
      { id: "L-103", patientId: "P-1043", test: "Thyroid profile", status: "Completed", requestedAt: atLocal(-1, 9) }
    ],
    invoices,
    activities: [
      { id: "ACT-1", text: "Maternity deposit collected for Kavya Iyer", at: atLocal(0, 10, 45), kind: "billing" },
      { id: "ACT-2", text: "Priya Sharma checked in for consultation", at: atLocal(0, 10, 20), kind: "appointment" },
      { id: "ACT-3", text: "Ananya Rao consultation completed", at: atLocal(0, 9, 45), kind: "consultation" },
      { id: "ACT-4", text: "Kavya Iyer admitted to Maternity", at: atLocal(-1, 18), kind: "admission" }
    ]
  }));
}

export const demoService = {
  load(): DemoData {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data: DemoData = JSON.parse(raw);
        if (data.version === 4 && Array.isArray(data.patients) && Array.isArray(data.stockItems)) { const normalized = syncRecordedCharges(upgradeDemoData(data)); if (normalized.charges.length !== data.charges.length || !data.settings?.wardCapacity) demoService.save(normalized); return normalized; }
        if ((data.version as number) === 3 && Array.isArray(data.patients) && Array.isArray(data.consultations)) { const migrated = syncRecordedCharges(upgradeDemoData(data)); demoService.save(migrated); return migrated; }
        if ([1, 2].includes(data.version as number) && Array.isArray(data.patients) && Array.isArray(data.appointments)) {
          const samples = seedDemoData();
          const consultations = samples.consultations.filter(c => data.appointments.some(a => a.id === c.appointmentId && a.patientId === c.patientId && a.status === "Completed"));
          const pregnancies = samples.pregnancies.filter(p => data.patients.some(patient => patient.id === p.patientId));
          const deliveries = samples.deliveries.filter(d => data.admissions.some(a => a.id === d.admissionId && a.patientId === d.motherId));
          const migrated: DemoData = syncRecordedCharges(upgradeDemoData({ ...data, version: 3, patients: data.patients.map(p => ({ ...p, status: p.status ?? "Active" })), appointments: data.appointments.map(a => { const oldStatus = a.status as string; return { ...a, status: oldStatus === "Confirmed" ? "Scheduled" : oldStatus === "Checked in" ? "Waiting" : a.status }; }), admissions: (data.admissions ?? []).map(a => ({ ...a, status: a.status ?? "Active" })), consultations, gynaecologyRecords: samples.gynaecologyRecords.filter(r => consultations.some(c => c.id === r.consultationId)), pregnancies, antenatalVisits: samples.antenatalVisits.filter(v => pregnancies.some(p => p.id === v.pregnancyId)), deliveries, newborns: samples.newborns.filter(n => deliveries.some(d => d.id === n.deliveryId)), postnatalRecords: samples.postnatalRecords.filter(r => deliveries.some(d => d.admissionId === r.admissionId)) }));
          demoService.save(migrated);
          return migrated;
        }
      }
    } catch { /* recover from unavailable or invalid storage */ }
    const data = seedDemoData();
    demoService.save(data);
    return data;
  },
  save(data: DemoData) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { /* state remains usable for this visit */ } },
  reset() { const data = seedDemoData(); demoService.save(data); return data; }
};

export const nextId = (prefix: string) => {
  const token = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID().slice(0, 8) : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  return `${prefix}-${token.toUpperCase()}`;
};
export function nextRecordId(prefix: string, existing: { id: string }[]) {
  const max = existing.reduce((value, item) => { const match = item.id.match(new RegExp(`^${prefix}-(\\d+)$`)); return match ? Math.max(value, Number(match[1])) : value; }, prefix === "P" ? 1051 : 208);
  return `${prefix}-${max + 1}`;
}
export const activity = (text: string, kind: Activity["kind"], role?: Activity["role"], recordId?: string): Activity => ({ id: nextId("ACT"), text, kind, at: new Date().toISOString(), role, actor: role ? `Demo ${role}` : "Demo staff", recordId });
export const wardCapacity = { Maternity: 12, Gynaecology: 8, Postnatal: 6 } as const;
export const totalBeds = Object.values(wardCapacity).reduce((a, b) => a + b, 0);
export const appointmentTransitions: Record<Appointment["status"], Appointment["status"][]> = { Scheduled: ["Arrived", "Cancelled", "No show"], Arrived: ["Waiting", "Cancelled", "No show"], Waiting: ["In consultation", "Cancelled", "No show"], "In consultation": ["Completed"], Completed: [], Cancelled: [], "No show": [] };
export const canTransition = (from: Appointment["status"], to: Appointment["status"]) => appointmentTransitions[from].includes(to);
export function duplicatePatient(patients: Patient[], input: Pick<Patient,"name"|"phone"|"dob">, excludeId?: string) {
  return patients.find(p => p.id !== excludeId && (p.phone.replace(/\D/g, "") === input.phone.replace(/\D/g, "") || (p.name.trim().toLowerCase() === input.name.trim().toLowerCase() && !!input.dob && p.dob === input.dob)));
}

export function dashboardMetrics(data: DemoData, now = new Date()) {
  const todayAppointments = data.appointments.filter(a => isToday(a.at, now) && a.status !== "Cancelled");
  const todayPatientIds = new Set(todayAppointments.filter(a => a.status === "Arrived" || a.status === "Waiting" || a.status === "In consultation" || a.status === "Completed").map(a => a.patientId));
  const expected = data.admissions.filter(a => a.status !== "Discharged" && a.expectedDelivery && isToday(a.expectedDelivery, now));
  const collections = data.payments.filter(payment => isToday(payment.at, now)).reduce((sum, payment) => sum + (payment.kind === "Refund" ? -payment.amount : payment.amount), 0);
  const admitted = data.admissions.filter(a => a.status !== "Discharged").length;
  return { appointments: todayAppointments.length, opd: todayPatientIds.size, admitted, availableBeds: Object.values(data.settings.wardCapacity).reduce((sum, count) => sum + count, 0) - admitted, expectedDeliveries: expected.length, collections, waiting: todayAppointments.filter(a => a.status === "Waiting"), pendingLabs: data.labReports.filter(l => !["Completed", "Cancelled"].includes(l.status)), expected };
}

export function getPatient(data: DemoData, id: string) { return data.patients.find(p => p.id === id); }
export function visitTrend(data: DemoData, days = 7, now = new Date()) {
  const length = days === 30 ? 30 : 7;
  return Array.from({ length }, (_, index) => {
    const d = new Date(now); d.setDate(now.getDate() - (length - 1 - index));
    const key = dateKey(d);
    return { day: new Intl.DateTimeFormat("en-IN", length === 7 ? { weekday: "short" } : { day: "numeric", month: "short" }).format(d), OPD: data.appointments.filter(a => dateKey(new Date(a.at)) === key && a.status !== "Cancelled").length, IPD: data.admissions.filter(a => dateKey(new Date(a.admittedAt)) === key).length };
  });
}
