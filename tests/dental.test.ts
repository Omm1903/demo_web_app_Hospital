import assert from "node:assert/strict";
import test from "node:test";
import { dentalBookingError, dentalId, dentalMetrics, nextDentalBookingDay, recordDentalPayment, recordDentalProcedure, recordDentalTeeth, saveDentalAppointment, saveDentalPatient, seedDentalData, setDentalPlanStatus, createDentalInvoice, finalizeDentalInvoice, receiveDentalStock, dentalStorage } from "../src/lib/dental-service";
import { dentalDentistTour, dentalOwnerTour } from "../src/config/demo-experience";

test("dental records are fictional, isolated, and assign stable IDs", () => {
  const seed = seedDentalData();
  assert.equal(seed.version, 2);
  assert.ok(seed.patients.length >= 5 && seed.plans.length >= 3);
  assert.ok(seed.patients.every(item => item.id.startsWith("DP-")));
  assert.equal(dentalId("DP", seed.patients), "DP-106");
  assert.throws(() => saveDentalPatient(seed, { ...seed.patients[0], name: "Duplicate" }), /already exists/);
  const created = saveDentalPatient(seed, { name: "Demo Patient", age: 29, phone: "9000004199", email: "", allergies: "", medicalHistory: "", dentalHistory: "" });
  assert.equal(created.patient.id, "DP-106");
  assert.equal(seed.patients.length, 5);
});

test("dental version 1 records keep changes when hospital branding is added", () => {
  const original = globalThis.localStorage;
  const seed = seedDentalData();
  const legacy = { ...seed, version: 1, patients: [{ ...seed.patients[0], name: "Saved Fictional Patient" }, ...seed.patients.slice(1)], settings: { name: "Saved Clinic", phone: seed.settings.phone, email: seed.settings.email, address: seed.settings.address } };
  const values = new Map([["enclecta-dental-demo-v1", JSON.stringify(legacy)]]);
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => values.set(key, value) } });
  try {
    const migrated = dentalStorage.load();
    assert.equal(migrated.version, 2);
    assert.equal(migrated.patients[0].name, "Saved Fictional Patient");
    assert.equal(migrated.settings.name, "Saved Clinic");
    assert.equal(migrated.settings.logoPath, null);
  } finally { Object.defineProperty(globalThis, "localStorage", { configurable: true, value: original }); }
});

test("booking checks dentist and chair conflicts", () => {
  const seed = seedDentalData(); const date = `${nextDentalBookingDay()}T10:00:00`;
  const input = { patientId: "DP-101", dentistId: "DDS-101", chairId: "CH-101", at: new Date(date).toISOString(), type: "Dental consultation", notes: "Demo" };
  assert.equal(dentalBookingError(seed, input), null);
  const booked = saveDentalAppointment(seed, input);
  assert.equal(booked.appointment.status, "Scheduled");
  assert.match(dentalBookingError(booked.data, { ...input, patientId: "DP-102" }) ?? "", /dentist or chair/);
  assert.match(dentalBookingError(seed, { ...input, chairId: "CH-104" }) ?? "", /available chair/);
});

test("tooth observations, approval, visits, billing and payment update derived metrics", () => {
  let data = seedDentalData();
  data = recordDentalTeeth(data, "DP-103", "Permanent", ["26", "27"], "Observation", "Fictional observation");
  assert.equal(data.teeth.filter(item => item.note === "Fictional observation").length, 2);
  assert.throws(() => recordDentalTeeth(data, "DP-103", "Permanent", ["99"], "Observation", "Note"), /valid teeth/);
  data = setDentalPlanStatus(data, "DPL-102", "Approved");
  data = recordDentalProcedure(data, "DPL-102", "DPR-103", "In progress", "First demo visit");
  data = recordDentalProcedure(data, "DPL-102", "DPR-103", "Completed", "Second demo visit");
  assert.equal(data.plans.find(item => item.id === "DPL-102")?.procedures[0].visits.length, 2);
  const created = createDentalInvoice(data, "DP-103", ["DPR-103"], []); data = finalizeDentalInvoice(created.data, created.invoice.id);
  assert.throws(() => createDentalInvoice(data, "DP-103", ["DPR-103"], []), /unbilled/);
  data = recordDentalPayment(data, created.invoice.id, 5000, "UPI", "Advance");
  assert.equal(data.invoices.find(item => item.id === created.invoice.id)?.paid, 5000);
  assert.equal(dentalMetrics(data).outstanding, 8000);
});

test("stock receipts and dental reset seed the latest data", () => {
  const seed = seedDentalData();
  const changed = receiveDentalStock(seed, { itemId: "DST-102", code: "DEMO-NEW", quantity: 5, expiry: "2029-01-01", purchasePrice: 350, supplierId: "DSUP-101" });
  assert.equal(changed.inventory.find(item => item.id === "DST-102")?.batches.length, 2);
  const prior = globalThis.localStorage;
  const memory = new Map<string,string>();
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: (key:string) => memory.get(key) ?? null, setItem: (key:string,value:string) => {memory.set(key,value);}, removeItem: (key:string) => memory.delete(key) } });
  try { dentalStorage.save(changed); assert.equal(dentalStorage.load().inventory.find(item => item.id === "DST-102")?.batches.length,2); assert.equal(dentalStorage.reset().inventory.find(item => item.id === "DST-102")?.batches.length,1); }
  finally { Object.defineProperty(globalThis,"localStorage",{configurable:true,value:prior}); }
});

test("guided journeys point to actual dental screens", () => {
  for (const step of [...dentalDentistTour,...dentalOwnerTour]) { assert.ok(step.route.startsWith("/demo/dental")); assert.ok(step.target); }
  assert.ok(dentalDentistTour.length <= 6 && dentalOwnerTour.length <= 5);
});
