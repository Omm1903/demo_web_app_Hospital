import assert from "node:assert/strict";
import test from "node:test";
import { moduleNames, navigationGroups } from "../src/config/navigation";
import { dentalDemoRoute, ivfDemoRoute, maternityDemoRoute, orthopaedicsDemoRoute, specialties } from "../src/config/specialties";

test("specialty catalogue has four active, shareable demos and nine upcoming cards", () => {
  assert.equal(specialties.length,13);
  assert.equal(new Set(specialties.map(s=>s.id)).size,13);
  assert.deepEqual(specialties.map(s=>s.name),["Gynaecology & Maternity","Dental","Orthopaedics","IVF & Fertility","General & Multispeciality","Paediatrics","Dermatology","Ophthalmology","Cardiology","ENT","Physiotherapy & Rehabilitation","Urology","Diagnostic & Pathology Centres"]);
  assert.deepEqual(specialties.filter(s=>s.status==="available").map(s=>s.route),[maternityDemoRoute,dentalDemoRoute,orthopaedicsDemoRoute,ivfDemoRoute]);
  assert.ok(specialties.filter(s=>s.status==="coming-soon").every(s=>s.route===null));
  assert.ok(specialties.every(s=>s.description&&s.icon));
});

test("hospital navigation keeps its modules and returns to specialty selection", () => {
  assert.ok(navigationGroups[0].items.some(item=>item.href===maternityDemoRoute));
  assert.ok(navigationGroups[0].items.some(item=>item.href==="/"&&item.label==="Explore Other Specialties"));
  assert.equal(moduleNames.opd,"OPD");
  assert.equal(moduleNames["gynaecology-maternity"],undefined);
});
