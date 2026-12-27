import assert from "node:assert/strict";
import test from "node:test";
import { assistantQuickActions, contextHelp, dentalReceptionistTour, findHelpTopic, ownerTourSteps, receptionistTourSteps, tourCompletionText, tourSteps } from "../src/config/demo-experience";
import { maternityDemoRoute } from "../src/config/specialties";

test("tour steps cover linked patient and appointment routes in order", () => {
  assert.equal(new Set(tourSteps.map(step => step.id)).size, tourSteps.length);
  const context = { patientId: "P-9999", journeyId: "A-9999" };
  assert.deepEqual(tourSteps.slice(0, 5).map(step => step.route(context)), [maternityDemoRoute, "/modules/patients/new", "/modules/patients/P-9999", "/modules/appointments/new?patient=P-9999", "/modules/appointments"]);
  assert.deepEqual(tourSteps.slice(5,9).map(step => step.actionStatus), ["Arrived", "Waiting", "In consultation", "Completed"]);
  assert.ok(["pregnancy-timeline","admission","delivery","newborn"].every(id=>tourSteps.some(step=>step.id===id)));
  assert.ok(tourSteps.length <= 13);
  assert.ok(["owner-admissions","owner-billing","owner-reports","owner-inventory","owner-staff"].every(id=>ownerTourSteps.some(step=>step.id===id)));
  assert.ok(tourSteps.every(step => step.target.startsWith("[data-demo-tour=")));
  assert.ok(receptionistTourSteps.every(step => step.target.startsWith("[data-demo-tour=")));
  assert.ok(dentalReceptionistTour.every(step => step.route.startsWith("/demo/dental/")));
  assert.match(tourCompletionText, /customized to suit your hospital/);
});

test("assistant actions and matching stay focused on the demo", () => {
  assert.ok(assistantQuickActions.some(action => action.kind === "tour"));
  assert.ok(assistantQuickActions.some(action => action.kind === "owner-tour"));
  assert.ok(assistantQuickActions.some(action => action.kind === "receptionist-tour"));
  assert.equal(findHelpTopic("How do I BOOK a patient appointment?")?.route, "/modules/appointments/new");
  assert.equal(findHelpTopic("Can you diagnose symptoms?")?.route, undefined);
  assert.match(findHelpTopic("Can you diagnose symptoms?")!.response, /can't provide medical advice/);
  assert.match(contextHelp("/modules/patients/new"), /register a patient/);
  assert.match(contextHelp("/modules/appointments"), /book visits/);
  assert.equal(findHelpTopic("How do I print prescriptions?")?.route, "/modules/opd");
  assert.equal(findHelpTopic("How do I see newborn records?")?.route, "/modules/newborn-care");
  assert.equal(findHelpTopic("Show the dashboard")?.route, maternityDemoRoute);
});
