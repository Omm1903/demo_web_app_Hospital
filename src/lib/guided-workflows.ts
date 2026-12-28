import type { GuidedTask, GuideScope } from "@/config/guided-workflows";
import type { DemoData } from "@/lib/types";
import type { DentalData } from "@/lib/dental-types";
import type { IvfData } from "@/lib/ivf-types";

export type GuideEvidence = Record<string, number | string>;
export type GuideSession = { taskId: string; index: number; status: "active" | "paused" | "finished"; baseline: GuideEvidence; skipped: number[]; startedAt: string };
export type GuideHistory = { taskId: string; at: string; verified: boolean };
export const guideStorageKey = (scope: GuideScope) => `enclecta-workflow-guide-${scope}-v1`;
export const guideHistoryKey = (scope: GuideScope) => `enclecta-workflow-history-${scope}-v1`;

export function collectGuideEvidence(scope: GuideScope, data: DemoData | DentalData | IvfData): GuideEvidence {
  if (scope === "maternity") {
    const value = data as DemoData;
    return {
      patients: value.patients.length, appointments: value.appointments.length,
      appointmentTimes: JSON.stringify(value.appointments.map(item => [item.id, item.at])),
      appointmentStatuses: JSON.stringify(value.appointments.map(item => [item.id, item.status])),
      consultations: JSON.stringify(value.consultations.map(item => [item.id, item.status, item.notes, item.medicines])),
      pregnancies: value.pregnancies.length, antenatalVisits: value.antenatalVisits.length,
      admissions: value.admissions.length, admissionStatuses: JSON.stringify(value.admissions.map(item => [item.id, item.status])),
      deliveries: value.deliveries.length, newborns: value.newborns.length,
      invoices: value.invoices.length, payments: value.payments.length
    };
  }
  if (scope === "dental") {
    const value = data as DentalData;
    return {
      patients: value.patients.length, appointments: value.appointments.length,
      teeth: value.teeth.length, plans: value.plans.length,
      procedures: value.plans.reduce((count, plan) => count + plan.procedures.length, 0),
      invoices: value.invoices.length, payments: value.payments.length
    };
  }
  const value = data as IvfData;
  return {
    patients: value.patients.length, appointments: value.appointments.length,
    cycles: value.cycles.length, milestones: value.cycles.reduce((count, cycle) => count + cycle.milestones.length, 0),
    embryology: value.embryology.length, invoices: value.invoices.length, payments: value.payments.length
  };
}

export function evidenceChanged(key: string, before: GuideEvidence, after: GuideEvidence): boolean {
  const prior = before[key]; const current = after[key];
  if (typeof prior === "number" && typeof current === "number") return current > prior;
  return prior !== undefined && current !== undefined && current !== prior;
}
export function guideResultVerified(task: GuidedTask, session: GuideSession, evidence: GuideEvidence): boolean {
  return task.resultKey ? evidenceChanged(task.resultKey, session.baseline, evidence) : session.skipped.length === 0;
}
export function loadGuideSession(storage: Pick<Storage, "getItem">, scope: GuideScope, tasks: GuidedTask[]): GuideSession | null {
  try {
    const value = JSON.parse(storage.getItem(guideStorageKey(scope)) ?? "null") as GuideSession | null;
    const task = tasks.find(item => item.id === value?.taskId);
    if (!value || !task || !Number.isInteger(value.index) || value.index < 0 || value.index >= task.steps.length || !["active", "paused", "finished"].includes(value.status) || !value.baseline || typeof value.baseline !== "object" || !Array.isArray(value.skipped)) return null;
    return { ...value, status: value.status === "active" ? "paused" : value.status };
  } catch { return null; }
}
export function loadGuideHistory(storage: Pick<Storage, "getItem">, scope: GuideScope): GuideHistory[] {
  try { const value = JSON.parse(storage.getItem(guideHistoryKey(scope)) ?? "[]"); return Array.isArray(value) ? value.filter(item => typeof item.taskId === "string" && typeof item.at === "string" && typeof item.verified === "boolean").slice(0, 20) : []; } catch { return []; }
}
