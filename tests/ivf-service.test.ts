import assert from "node:assert/strict";
import test from "node:test";
import { addIvfMilestone, advanceIvfAppointment, createIvfCycle, createIvfInvoice, ivfMetrics, ivfStorage, ivfStorageKey, migrateIvfData, recordIvfEmbryology, recordIvfPayment, recordIvfProcedure, saveIvfAppointment, saveIvfPatient, seedIvfData, setIvfProcedureStatus, verifyIvfEmbryology } from "../src/lib/ivf-service";
import { ivfTours } from "../src/config/demo-experience";

test("IVF records assign IDs and preserve linked patients and cycles", () => {
  let data = seedIvfData();
  const patient = saveIvfPatient(data, { name: "Demo Patient", age: 29, phone: "9000002199", note: "Fictional" }); data = patient.data;
  const cycle = createIvfCycle(data, { patientId: patient.patient.id, clinicianId: data.clinicians[0].id, title: "Cycle D", startedAt: new Date().toISOString() }); data = cycle.data;
  data = addIvfMilestone(data, cycle.cycle.id, { label: "Visit recorded", at: new Date().toISOString(), status: "Recorded", note: "Entered by staff" });
  assert.equal(data.cycles.find(item => item.id === cycle.cycle.id)?.patientId, patient.patient.id);
  assert.equal(data.cycles.find(item => item.id === cycle.cycle.id)?.milestones.length, 1);
  assert.notEqual(patient.patient.id, data.patients[0].id);
});

test("IVF appointments reject booking conflicts and follow the visit journey", () => {
  let data = seedIvfData();
  const at = new Date(Date.now() + 5 * 86400000).toISOString();
  const visit = saveIvfAppointment(data, { patientId: data.patients[0].id, clinicianId: data.clinicians[0].id, at, purpose: "Review" }); data = visit.data;
  assert.throws(() => saveIvfAppointment(data, { patientId: data.patients[1].id, clinicianId: data.clinicians[0].id, at, purpose: "Review" }), /booking/);
  for (const status of ["Arrived", "Waiting", "In consultation", "Completed"] as const) data = advanceIvfAppointment(data, visit.appointment.id, status);
  assert.equal(data.appointments.find(item => item.id === visit.appointment.id)?.status, "Completed");
  assert.throws(() => advanceIvfAppointment(data, visit.appointment.id, "Cancelled"), /unavailable/);
});

test("IVF embryology keeps entry and human verification history", () => {
  let data = seedIvfData();
  const result = recordIvfEmbryology(data, { cycleId: data.cycles[0].id, at: new Date().toISOString(), type: "Observation", observation: "Synthetic note", enteredBy: "Demo Embryologist" }); data = result.data;
  data = verifyIvfEmbryology(data, result.record.id, "Second reviewer");
  assert.deepEqual(data.embryology.at(-1)?.verificationHistory.map(item => item.action), ["Entered", "Verified"]);
  assert.throws(() => verifyIvfEmbryology(data, result.record.id, "Third reviewer"), /already verified/);
});

test("IVF procedures create linked invoices and cap simulated payments", () => {
  let data = seedIvfData();
  const result = recordIvfProcedure(data, { cycleId: data.cycles[0].id, title: "Demo procedure", at: new Date().toISOString(), status: "Planned", note: "", charge: 1500 }); data = result.data;
  assert.throws(() => createIvfInvoice(data, result.procedure.id), /Record the procedure/);
  data = setIvfProcedureStatus(data, result.procedure.id, "Entered by staff");
  const invoice = createIvfInvoice(data, result.procedure.id); data = invoice.data;
  data = recordIvfPayment(data, invoice.invoice.id, 500, "UPI");
  assert.equal(data.invoices.at(-1)?.paid, 500);
  assert.throws(() => recordIvfPayment(data, invoice.invoice.id, 1001, "Cash"), /outstanding/);
  assert.ok(ivfMetrics(data).outstanding >= 1000);
});

test("IVF migration retains prior user records and seeds missing schema arrays", () => {
  const original = seedIvfData();
  const migrated = migrateIvfData({ patients: original.patients, cycles: original.cycles, role: original.role });
  assert.equal(migrated.patients.length, original.patients.length);
  assert.equal(migrated.cycles.length, original.cycles.length);
  assert.deepEqual(migrated.embryology, []);
  assert.equal(migrated.settings.logoPath, null);
  assert.equal(seedIvfData().version, 2);
});

test("IVF storage persists local records and reset restores the latest seed", () => {
  const values = new Map<string, string>();
  const original = globalThis.localStorage;
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => values.set(key, value) } });
  try {
    const changed = saveIvfPatient(seedIvfData(), { name: "Saved Example", age: 28, phone: "9000002198", note: "" }).data;
    ivfStorage.save(changed);
    assert.equal(ivfStorage.load().patients.length, changed.patients.length);
    assert.equal(values.has("enclecta-dental-demo-v1"), false);
    assert.equal(values.has("enclecta-orthopaedics-demo-v1"), false);
    assert.ok(values.has(ivfStorageKey));
    assert.equal(ivfStorage.reset().patients.length, seedIvfData().patients.length);
  } finally { Object.defineProperty(globalThis, "localStorage", { configurable: true, value: original }); }
});

test("IVF guided journeys target live specialty routes", () => {
  for (const steps of Object.values(ivfTours)) for (const step of steps) { assert.match(step.route, /^\/demo\/ivf-fertility/); assert.ok(step.target); }
});
