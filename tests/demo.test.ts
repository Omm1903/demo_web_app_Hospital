import assert from "node:assert/strict";
import test from "node:test";
import { availableSlots, bookingError } from "../src/lib/doctor-service";
import { canTransition, dashboardMetrics, demoService, duplicatePatient, nextRecordId, seedDemoData } from "../src/lib/demo-service";
import { atLocal, dateKey } from "../src/lib/format";
import { advanceAppointmentRecord, bookAppointmentRecord, editPatientRecord, registerPatientRecord, rescheduleAppointmentRecord } from "../src/lib/operations";
import type { Appointment, DemoData } from "../src/lib/types";

function futureWorkday() {
  const day = new Date(); day.setDate(day.getDate() + 7);
  while (day.getDay() === 0) day.setDate(day.getDate() + 1);
  return dateKey(day);
}

test("doctor slots exclude unavailable hours and conflicting bookings", () => {
  const day = futureWorkday();
  const slots = availableSlots("Dr. Nandita Rao", day, []);
  assert.ok(slots.includes("09:00"));
  assert.ok(!slots.includes("13:00"));
  const at = new Date(`${day}T09:00:00`).toISOString();
  assert.equal(bookingError({ doctor: "Dr. Nandita Rao", at }, []), null);
  const booked: Appointment = { id: "A-900", patientId: "P-1042", doctor: "Dr. Nandita Rao", at, reason: "Demo visit", status: "Scheduled" };
  assert.ok(!availableSlots("Dr. Nandita Rao", day, [booked]).includes("09:00"));
  assert.match(bookingError({ doctor: "Dr. Nandita Rao", at }, [booked]) ?? "", /unavailable/i);
  assert.equal(bookingError({ doctor: "Dr. Nandita Rao", at }, [booked], "A-900"), null);
});

test("patient journey allows the intended order and stops terminal states", () => {
  assert.ok(canTransition("Scheduled", "Arrived"));
  assert.ok(canTransition("Arrived", "Waiting"));
  assert.ok(canTransition("Waiting", "In consultation"));
  assert.ok(canTransition("In consultation", "Completed"));
  assert.ok(!canTransition("Scheduled", "Completed"));
  assert.ok(!canTransition("Cancelled", "Arrived"));
});

test("patient duplicates and IDs are consistent", () => {
  const data = seedDemoData();
  assert.equal(duplicatePatient(data.patients, { name: "Someone Else", phone: "9000001042" })?.id, "P-1042");
  assert.equal(duplicatePatient(data.patients, { name: "Ananya Rao", phone: "9000009999", dob: "1997-02-01" }), undefined);
  assert.equal(nextRecordId("P", data.patients), "P-1052");
  assert.equal(nextRecordId("A", data.appointments), "A-209");
});

test("dashboard metrics follow patient arrivals and invoice payments", () => {
  const data = seedDemoData();
  const before = dashboardMetrics(data);
  const existing = data.appointments.find(a => a.patientId === "P-1048" && dateKey(new Date(a.at)) === dateKey(new Date()));
  assert.ok(existing);
  const updated: DemoData = { ...data, appointments: data.appointments.map(a => a.id === existing.id ? { ...a, status: "Arrived" } : a), invoices: [...data.invoices, { id: "INV-900", patientId: "P-1048", amount: 600, paid: 600, description: "Demo payment", createdAt: atLocal(0, 12) }], payments: [...data.payments, { id: "PAY-900", invoiceId: "INV-900", patientId: "P-1048", amount: 600, at: atLocal(0, 12), method: "Cash", kind: "Payment" }] };
  const after = dashboardMetrics(updated);
  assert.equal(after.opd, before.opd + 1);
  assert.equal(after.collections, before.collections + 600);
});

test("stored Phase 1 records migrate without losing patients or appointments", () => {
  const values = new Map<string,string>();
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: (key:string) => values.get(key) ?? null, setItem: (key:string, value:string) => { values.set(key,value); } } });
  const original = seedDemoData();
  const legacy = { ...original, version: 1, appointments: original.appointments.map(a => a.id === "A-204" ? { ...a, status: "Confirmed" } : a) };
  values.set("aarogya-phase1-demo-v1", JSON.stringify(legacy));
  const migrated = demoService.load();
  assert.equal(migrated.version, 4);
  assert.equal(migrated.patients.length, original.patients.length);
  assert.equal(migrated.appointments.length, original.appointments.length);
  assert.equal(migrated.appointments.find(a => a.id === "A-204")?.status, "Scheduled");
  assert.equal(demoService.load().version, 4);
  assert.equal(demoService.reset().version, 4);
});

test("Phase 2 local records migrate to clinical schema without losing prior changes", () => {
  const values=new Map<string,string>();Object.defineProperty(globalThis,"localStorage",{configurable:true,value:{getItem:(key:string)=>values.get(key)??null,setItem:(key:string,value:string)=>{values.set(key,value);}}});
  const source=seedDemoData();const legacy={version:2,patients:source.patients.map(p=>p.id==="P-1042"?{...p,name:"Edited demo name"}:p),appointments:source.appointments,admissions:source.admissions.map(a=>({id:a.id,patientId:a.patientId,ward:a.ward,bed:a.bed,admittedAt:a.admittedAt,expectedDelivery:a.expectedDelivery})),labReports:source.labReports,invoices:source.invoices,activities:source.activities};
  values.set("aarogya-phase1-demo-v1",JSON.stringify(legacy));const migrated=demoService.load();
  assert.equal(migrated.version,4);assert.equal(migrated.patients.find(p=>p.id==="P-1042")?.name,"Edited demo name");assert.equal(migrated.admissions[0].status,"Active");assert.ok(migrated.consultations.length>0);assert.ok(migrated.newborns.length>0);
});

test("registration through completed visit stays linked and persists", () => {
  const values = new Map<string,string>();
  Object.defineProperty(globalThis,"localStorage",{configurable:true,value:{getItem:(key:string)=>values.get(key)??null,setItem:(key:string,value:string)=>{values.set(key,value);}}});
  let data=seedDemoData();
  const registered=registerPatientRecord(data,{name:"Riya Patil",age:28,phone:"90000 01991",type:"Maternity",assignedDoctor:"Dr. Nandita Rao"});
  data=registered.data;
  assert.equal(data.patients.find(p=>p.id===registered.patient.id)?.name,"Riya Patil");
  assert.throws(()=>registerPatientRecord(data,{name:"Another Name",age:30,phone:"9000001991",type:"Maternity"}),/already exists/);
  data=editPatientRecord(data,registered.patient.id,{...registered.patient,name:"Riya Desai",age:29});
  assert.equal(data.patients.find(p=>p.id===registered.patient.id)?.name,"Riya Desai");
  const day=futureWorkday();
  const at=new Date(`${day}T09:00:00`).toISOString();
  const booked=bookAppointmentRecord(data,{patientId:registered.patient.id,doctor:"Dr. Nandita Rao",at,reason:"Demo checkup",consultationType:"Antenatal checkup"});
  data=booked.data;
  assert.throws(()=>bookAppointmentRecord(data,{patientId:"P-1042",doctor:"Dr. Nandita Rao",at,reason:"Conflicting visit"}),/unavailable/);
  data=rescheduleAppointmentRecord(data,booked.appointment.id,{doctor:"Dr. Nandita Rao",at:new Date(`${day}T09:30:00`).toISOString(),reason:"Demo checkup",consultationType:"Antenatal checkup"});
  assert.equal(data.appointments.find(a=>a.id===booked.appointment.id)?.status,"Scheduled");
  for(const status of ["Arrived","Waiting","In consultation","Completed"] as const)data=advanceAppointmentRecord(data,booked.appointment.id,status);
  assert.equal(data.appointments.find(a=>a.patientId===registered.patient.id)?.status,"Completed");
  demoService.save(data);
  const restored=demoService.load();
  assert.equal(restored.patients.find(p=>p.id===registered.patient.id)?.name,"Riya Desai");
  assert.equal(restored.appointments.find(a=>a.id===booked.appointment.id)?.status,"Completed");
});
