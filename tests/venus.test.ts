import assert from "node:assert/strict";
import test from "node:test";
import { addDayCare, addVenusRecord, advanceDayCare, confirmVenusPregnancy, linkVenusPregnancy, migrateVenusData, registerVenusPregnancy, reportVenusInvestigation, seedVenusData, setVenusCycleStatus, venusMaternityMetrics, venusMetrics, venusStorage, venusStorageKey } from "../src/lib/venus-service";
import { createIvfCycle, createIvfInvoice, recordIvfEmbryology, recordIvfPayment, recordIvfProcedure, saveIvfPatient, verifyIvfEmbryology } from "../src/lib/ivf-service";
import { addAntenatalVisitRecord, addDeliveryRecord, addNewbornRecord, addPostnatalRecord, admitPatientRecord, availableBeds, updateAdmissionRecord, updateNewbornRecord } from "../src/lib/clinical-operations";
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
    assert.equal(migrated.version, 2);
    assert.ok(migrated.maternity.pregnancies.length > 0);
    data.maternity.pregnancies[0].history = "User-edited fictional history";
    venusStorage.save(data);
    assert.equal(venusStorage.load().records.at(-1)?.id, "VR-999");
    assert.equal(venusStorage.load().maternity.pregnancies[0].history, "User-edited fictional history");
    assert.equal(values.has("enclecta-ivf-demo-v1"), false);
    assert.ok(values.has(venusStorageKey));
    assert.equal(venusStorage.reset().records.some(item => item.id === "VR-999"), false);
    assert.equal(themeScopeForPath("/demo/6venus/cycles"), "6venus");
    for (const journey of Object.values(venusGuideJourneys)) for (const step of journey.steps) { assert.match(step.route, /^\/demo\/6venus/); assert.ok(step.target); }
  } finally { Object.defineProperty(globalThis, "localStorage", { configurable: true, value: original }); }
});

test("confirmed IVF pregnancy links to antenatal care only through explicit staff actions", () => {
  let data = seedVenusData(); const patientId = data.ivf.cycles[0].patientId; const cycleId = data.ivf.cycles[0].id;
  const lmp = new Date(Date.now() - 90 * 86400000).toISOString().slice(0, 10);
  const edd = new Date(Date.now() + 190 * 86400000).toISOString().slice(0, 10);
  const input = { patientId, cycleId, lmp, edd, history: "Fictional history", doctor: "Dr. Leena Shah", highRisk: false, medicalHistory: "" };
  assert.equal(data.maternity.pregnancies.some(item => item.patientId === patientId), false);
  assert.throws(() => registerVenusPregnancy(data, input), /clinician-confirmed pregnancy/);
  data = confirmVenusPregnancy(data, patientId, cycleId, "Clinician-entered fictional confirmation", "Dr. Maya Desai");
  assert.equal(data.maternity.pregnancies.some(item => item.patientId === patientId), false);
  const result = registerVenusPregnancy(data, input); data = result.data;
  assert.equal(result.pregnancy.patientId, patientId);
  assert.equal(data.pregnancyLinks[0].cycleId, cycleId);
  assert.equal(data.maternity.patients.find(item => item.id === patientId)?.id, patientId);
  assert.throws(() => linkVenusPregnancy(data, cycleId, result.pregnancy.id), /already linked/);
  const secondPatientId = data.ivf.cycles[1].patientId; const secondCycleId = data.ivf.cycles[1].id;
  data = confirmVenusPregnancy(data, secondPatientId, secondCycleId, "Second fictional confirmation", "Dr. Maya Desai");
  const independent = registerVenusPregnancy(data, { ...input, patientId: secondPatientId, cycleId: undefined }); data = independent.data;
  data = linkVenusPregnancy(data, secondCycleId, independent.pregnancy.id);
  assert.equal(data.pregnancyLinks.at(-1)?.patientId, secondPatientId);
});

test("antenatal visit, bed allocation, delivery, newborn and discharge share the 6Venus patient ID", () => {
  const data = seedVenusData(); const initialMetrics = venusMaternityMetrics(data); const patientId = data.maternity.pregnancies[0].patientId; const pregnancyId = data.maternity.pregnancies[0].id;
  const visit = addAntenatalVisitRecord(data.maternity, pregnancyId, { at: new Date().toISOString(), vitals: "Demo vitals", weight: "", fetalObservations: "Staff recorded", ultrasound: "Demo scan", laboratory: "Demo lab", notes: "Clinician note", prescription: "", investigations: "", instructions: "", followUpDate: "" }); data.maternity = visit.data;
  assert.equal(visit.visit.patientId, patientId);
  const bed = availableBeds(data.maternity, "Maternity")[0];
  const admission = admitPatientRecord(data.maternity, { patientId, ward: "Maternity", bed, doctor: "Dr. Leena Shah", reason: "Fictional admission" }); data.maternity = admission.data;
  assert.throws(() => admitPatientRecord(data.maternity, { patientId: data.maternity.patients[2].id, ward: "Maternity", bed, doctor: "Dr. Leena Shah", reason: "Second admission" }), /already has an active admission|available bed/);
  const delivery = addDeliveryRecord(data.maternity, admission.admission.id, { at: new Date().toISOString(), mode: "Normal", observations: "Fictional", maternalObservations: "Recorded", fetalObservations: "Recorded", doctorNotes: "Manual", nursingNotes: "", outcome: "Recorded by staff", team: "Demo team" }); data.maternity = delivery.data;
  assert.equal(data.maternity.pregnancies.find(item => item.id === pregnancyId)?.status, "Delivered");
  const newborn = addNewbornRecord(data.maternity, delivery.delivery.id, { gender: "Female", birthWeight: "3 kg", observations: "Fictional", doctorNotes: "", nursingNotes: "", vaccinations: "", feeding: "", followUpDate: "", dischargeDetails: "" }); data.maternity = newborn.data;
  data.maternity = updateNewbornRecord(data.maternity, newborn.newborn.id, { feeding: "Staff-entered demo feeding", vaccinations: "Staff-entered demo vaccination" });
  data.maternity = addPostnatalRecord(data.maternity, admission.admission.id, { at: new Date().toISOString(), vitals: "", recovery: "Fictional recovery", doctorNotes: "", nursingNotes: "", followUpDate: "" }).data;
  data.maternity = updateAdmissionRecord(data.maternity, admission.admission.id, { status: "Discharged", dischargeSummary: "Clinician-entered fictional summary" });
  assert.equal(data.maternity.newborns.find(item => item.id === newborn.newborn.id)?.motherId, patientId);
  assert.equal(data.maternity.admissions.find(item => item.id === admission.admission.id)?.status, "Discharged");
  assert.ok(availableBeds(data.maternity, "Maternity").includes(bed));
  assert.equal(venusMaternityMetrics(data).activePregnancies, initialMetrics.activePregnancies - 1);
  assert.equal(venusMaternityMetrics(data).currentAdmissions, initialMetrics.currentAdmissions);
});
