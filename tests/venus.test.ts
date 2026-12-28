import assert from "node:assert/strict";
import test from "node:test";
import { addDayCare, addVenusRecord, advanceDayCare, migrateVenusData, reportVenusInvestigation, seedVenusData, setVenusCycleStatus, venusMetrics, venusStorage, venusStorageKey } from "../src/lib/venus-service";
import { createIvfCycle, createIvfInvoice, recordIvfEmbryology, recordIvfPayment, recordIvfProcedure, saveIvfPatient, verifyIvfEmbryology } from "../src/lib/ivf-service";
import { venusGuideJourneys } from "../src/config/demo-experience";
import { themeScopeForPath } from "../src/lib/theme";

test("6Venus patient, cycle, investigation, embryology and payment stay linked", () => {
  let data = seedVenusData();
  const patient = saveIvfPatient(data.ivf, { name: "Synthetic Example", age: 32, phone: "9000002197", note: "Fictional" }); data.ivf = patient.data;
  const cycle = createIvfCycle(data.ivf, { patientId: patient.patient.id, clinicianId: data.ivf.clinicians[0].id, title: "Demo cycle", startedAt: new Date().toISOString() }); data.ivf = cycle.data;
  data = addVenusRecord(data, { patientId: patient.patient.id, cycleId: cycle.cycle.id, category: "Investigation", title: "Synthetic report", note: "Awaiting entry", enteredBy: "Demo staff", status: "Pending" });
  assert.equal(venusMetrics(data).pendingReports, 2);
  data = reportVenusInvestigation(data, data.records.at(-1)!.id, "Fictional result", "Demo lab staff");
  assert.equal(venusMetrics(data).pendingReports, 1);
  assert.throws(() => addVenusRecord(data, { patientId: data.ivf.patients[0].id, cycleId: cycle.cycle.id, category: "Consultation", title: "Wrong link", note: "Fictional", enteredBy: "Demo staff" }), /cycle for this patient/);
  const observation = recordIvfEmbryology(data.ivf, { cycleId: cycle.cycle.id, at: new Date().toISOString(), type: "Observation", observation: "Synthetic note", enteredBy: "Demo embryologist" }); data.ivf = verifyIvfEmbryology(observation.data, observation.record.id, "Second reviewer");
  const procedure = recordIvfProcedure(data.ivf, { cycleId: cycle.cycle.id, title: "Synthetic procedure", at: new Date().toISOString(), status: "Recorded", note: "Entered by staff", charge: 3000 }); data.ivf = procedure.data;
  const invoice = createIvfInvoice(data.ivf, procedure.procedure.id); data.ivf = recordIvfPayment(invoice.data, invoice.invoice.id, 1000, "UPI");
  assert.equal(data.ivf.invoices.at(-1)?.patientId, patient.patient.id);
  assert.equal(data.ivf.invoices.at(-1)?.paid, 1000);
});

test("6Venus day-care and cycle pause keep explicit staff changes", () => {
  let data = seedVenusData();
  data = addDayCare(data, { patientId: data.ivf.patients[0].id, title: "Demo procedure", at: new Date().toISOString(), note: "Staff booked", enteredBy: "Demo nurse" });
  const id = data.dayCare.at(-1)!.id;
  data = advanceDayCare(data, id, "Admitted by staff");
  data = advanceDayCare(data, id, "Discharged by staff");
  assert.equal(data.dayCare.at(-1)?.status, "Discharged");
  assert.throws(() => advanceDayCare(data, id, "Again"), /cannot advance/);
  data = setVenusCycleStatus(data, data.ivf.cycles[0].id, "Paused");
  assert.equal(data.ivf.cycles[0].status, "Paused");
  data = setVenusCycleStatus(data, data.ivf.cycles[0].id, "Active");
  assert.equal(data.ivf.cycles[0].status, "Active");
});

test("6Venus preview migrates, persists separately, resets, and guides use live routes", () => {
  const original = globalThis.localStorage; const values = new Map<string, string>();
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => values.set(key, value) } });
  try {
    const data = seedVenusData(); data.records.push({ id: "VR-999", patientId: data.ivf.patients[0].id, category: "Follow-up", title: "Saved", note: "Fictional", at: new Date().toISOString(), enteredBy: "Demo staff" });
    const migrated = migrateVenusData({ ivf: data.ivf, records: data.records });
    assert.equal(migrated.records.at(-1)?.id, "VR-999");
    venusStorage.save(data);
    assert.equal(venusStorage.load().records.at(-1)?.id, "VR-999");
    assert.equal(values.has("enclecta-ivf-demo-v1"), false);
    assert.ok(values.has(venusStorageKey));
    assert.equal(venusStorage.reset().records.some(item => item.id === "VR-999"), false);
    assert.equal(themeScopeForPath("/demo/6venus/cycles"), "6venus");
    for (const journey of Object.values(venusGuideJourneys)) for (const step of journey.steps) { assert.match(step.route, /^\/demo\/6venus/); assert.ok(step.target); }
  } finally { Object.defineProperty(globalThis, "localStorage", { configurable: true, value: original }); }
});
