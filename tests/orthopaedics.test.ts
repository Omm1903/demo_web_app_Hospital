import assert from "node:assert/strict";
import test from "node:test";
import { orthopaedicsHelpTopics, orthopaedicsTours } from "../src/config/demo-experience";
import {
  addOrthopaedicsMilestone, advanceOrthopaedicsAppointment, advanceOrthopaedicsProcedure, completeOrthopaedicsMilestone,
  completeOrthopaedicsRecoveryPlan, createOrthopaedicsInvoice, createOrthopaedicsProcedure, createOrthopaedicsRecoveryPlan,
  orthopaedicsBookingError, orthopaedicsMetrics, orthopaedicsStorage, recordOrthopaedicsPayment,
  saveOrthopaedicsAppointment, saveOrthopaedicsConsultation, saveOrthopaedicsPatient,
  seedOrthopaedicsData
} from "../src/lib/orthopaedics-service";
import { nextOrthopaedicsBookingDay } from "../src/lib/orthopaedics-service";

const bookingTime = () => new Date(`${nextOrthopaedicsBookingDay()}T10:00:00`).toISOString();

test("orthopaedics patient IDs, validation and booking conflicts", () => {
  let data = seedOrthopaedicsData();
  const saved = saveOrthopaedicsPatient(data, { name: "Fictional Patient", age: 38, phone: "90000 06201", history: "Demo only" }); data = saved.data;
  assert.equal(saved.patient.id, "OP-105");
  assert.throws(() => saveOrthopaedicsPatient(data, { name: "Duplicate", age: 38, phone: "90000 06201", history: "" }), /already exists/);
  const input = { patientId: saved.patient.id, doctorId: "OD-101", at: bookingTime(), reason: "Fictional review", note: "" };
  assert.equal(orthopaedicsBookingError(data, input), null);
  const booked = saveOrthopaedicsAppointment(data, input); data = booked.data;
  assert.equal(booked.appointment.id, "OA-105");
  assert.match(orthopaedicsBookingError(data, { ...input, patientId: "OP-102" }) ?? "", /already has a booking/);
  assert.equal(saveOrthopaedicsAppointment(data, { ...input, at: new Date(new Date(input.at).getTime() + 30 * 60000).toISOString() }, booked.appointment.id).appointment.id, booked.appointment.id);
});

test("orthopaedics appointment journey, consultation, recovery and billing stay linked", () => {
  let data = seedOrthopaedicsData();
  const input = { patientId: "OP-102", doctorId: "OD-101", at: bookingTime(), reason: "Fictional consultation", note: "" };
  const booked = saveOrthopaedicsAppointment(data, input); data = booked.data;
  for (const status of ["Arrived", "Waiting", "In consultation", "Completed"] as const) data = advanceOrthopaedicsAppointment(data, booked.appointment.id, status);
  assert.throws(() => advanceOrthopaedicsAppointment(data, booked.appointment.id, "Scheduled"), /unavailable/);
  assert.throws(() => saveOrthopaedicsConsultation(data, { patientId: "OP-102", doctorId: "OD-101", appointmentId: booked.appointment.id, complaint: "Review", examination: "", assessment: "", plan: "", followUpDate: "", status: "Completed" }), /examination and assessment/);
  const consultation = saveOrthopaedicsConsultation(data, { patientId: "OP-102", doctorId: "OD-101", appointmentId: booked.appointment.id, complaint: "Review", examination: "Clinician notes", assessment: "Clinician assessment", plan: "Recorded follow-up", followUpDate: nextOrthopaedicsBookingDay(), status: "Completed" }); data = consultation.data;
  const procedure = createOrthopaedicsProcedure(data, { patientId: "OP-102", doctorId: "OD-101", consultationId: consultation.consultation.id, title: "Recorded procedure", scheduledAt: bookingTime(), note: "Planned by clinician" }); data = procedure.data;
  data = advanceOrthopaedicsProcedure(data, procedure.procedure.id, "In progress", "Progress entered");
  assert.throws(() => advanceOrthopaedicsProcedure(data, procedure.procedure.id, "Completed", ""), /clinician record/);
  data = advanceOrthopaedicsProcedure(data, procedure.procedure.id, "Completed", "Completion recorded");
  assert.equal(data.procedures.find(item => item.id === procedure.procedure.id)?.status, "Completed");
  const recovery = createOrthopaedicsRecoveryPlan(data, "OP-102", "Recorded follow-up", consultation.consultation.id); data = recovery.data;
  data = addOrthopaedicsMilestone(data, recovery.plan.id, "Progress review", nextOrthopaedicsBookingDay(), "Clinician entered");
  assert.throws(() => completeOrthopaedicsRecoveryPlan(data, recovery.plan.id), /Complete all/);
  const milestoneId = data.recoveryPlans.find(item => item.id === recovery.plan.id)!.milestones[0].id;
  data = completeOrthopaedicsMilestone(data, recovery.plan.id, milestoneId);
  data = completeOrthopaedicsRecoveryPlan(data, recovery.plan.id);
  assert.equal(data.recoveryPlans.find(item => item.id === recovery.plan.id)?.status, "Completed");
  const invoice = createOrthopaedicsInvoice(data, consultation.consultation.id); data = invoice.data;
  assert.throws(() => createOrthopaedicsInvoice(data, consultation.consultation.id), /unbilled/);
  data = recordOrthopaedicsPayment(data, invoice.invoice.id, 250, "UPI");
  assert.equal(data.invoices.find(item => item.id === invoice.invoice.id)?.paid, 250);
  assert.throws(() => recordOrthopaedicsPayment(data, invoice.invoice.id, 99999, "Cash"), /outstanding balance/);
  assert.equal(orthopaedicsMetrics(data).openMilestones, 1);
});

test("orthopaedics storage is isolated and reset restores the latest fictional seed", () => {
  const values = new Map<string, string>();
  const original = globalThis.localStorage;
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => values.set(key, value), removeItem: (key: string) => values.delete(key) } });
  try {
    const changed = saveOrthopaedicsPatient(seedOrthopaedicsData(), { name: "Saved Example", age: 29, phone: "90000 06202", history: "" }).data;
    orthopaedicsStorage.save(changed);
    assert.equal(orthopaedicsStorage.load().patients.length, changed.patients.length);
    assert.equal(values.has("enclecta-dental-demo-v1"), false);
    assert.equal(values.has("aarogya-phase1-demo-v1"), false);
    const oldVersion: Record<string, unknown> = { ...changed };
    delete oldVersion.procedures;
    values.set("enclecta-orthopaedics-demo-v1", JSON.stringify({ ...oldVersion, version: 1 }));
    const migrated = orthopaedicsStorage.load();
    assert.equal(migrated.version, 2);
    assert.equal(migrated.patients.length, changed.patients.length);
    assert.ok(migrated.procedures.length > 0);
    assert.equal(orthopaedicsStorage.reset().patients.length, seedOrthopaedicsData().patients.length);
  } finally { Object.defineProperty(globalThis, "localStorage", { configurable: true, value: original }); }
});

test("orthopaedics tours and contextual help point to implemented routes", () => {
  for (const steps of Object.values(orthopaedicsTours)) for (const step of steps) { assert.match(step.route, /^\/demo\/orthopaedics(?:\/(?:patients|appointments|consultations|procedures|recovery|billing))?$/); assert.ok(step.target); }
  assert.ok(orthopaedicsHelpTopics.every(topic => topic.route.startsWith("/demo/orthopaedics/")));
});
