"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  addDentalImaging, addDentalLabOrder, addDentalProcedure, adjustDentalStock, advanceDentalAppointment,
  createDentalInvoice, createDentalPlan, dentalStorage, finalizeDentalInvoice, logDentalSterilization,
  receiveDentalStock, recordDentalExpense, recordDentalPayment, recordDentalProcedure, recordDentalTeeth,
  saveDentalAppointment, saveDentalConsultation, saveDentalDentist, saveDentalPatient, saveDentalSettings,
  saveDentalStaff, saveDentalRate, seedDentalData, setDentalChair, setDentalPlanStatus, updateDentalLabOrder
} from "@/lib/dental-service";
import type { DentalData, DentalRole } from "@/lib/dental-types";
import type { AppointmentStatus } from "@/lib/types";

type Actions = {
  patient: (input: Parameters<typeof saveDentalPatient>[1], id?: string) => string;
  appointment: (input: Parameters<typeof saveDentalAppointment>[1], id?: string) => string;
  advance: (id: string, status: AppointmentStatus) => void;
  teeth: (...args: Tail<Parameters<typeof recordDentalTeeth>>) => void;
  consultation: (input: Parameters<typeof saveDentalConsultation>[1], id?: string) => string;
  plan: (patientId: string, dentistId: string, title: string) => string;
  procedure: (planId: string, input: Parameters<typeof addDentalProcedure>[2]) => string;
  planStatus: (id: string, status: Parameters<typeof setDentalPlanStatus>[2]) => void;
  procedureStatus: (planId: string, procedureId: string, status: Parameters<typeof recordDentalProcedure>[3], note: string) => void;
  imaging: (patientId: string, type: string, note: string) => void;
  labOrder: (input: Parameters<typeof addDentalLabOrder>[1]) => void;
  labStatus: (id: string, status: Parameters<typeof updateDentalLabOrder>[2]) => void;
  invoice: (patientId: string, procedureIds: string[], labOrderIds: string[]) => string;
  finalizeInvoice: (id: string) => void;
  payment: (invoiceId: string, amount: number, method: Parameters<typeof recordDentalPayment>[3], kind: Parameters<typeof recordDentalPayment>[4], reference?: string) => void;
  chair: (id: string, status: Parameters<typeof setDentalChair>[2], note: string) => void;
  stockIn: (input: Parameters<typeof receiveDentalStock>[1]) => void;
  stockAdjust: (itemId: string, batchId: string, delta: number) => void;
  sterilization: (input: Parameters<typeof logDentalSterilization>[1]) => void;
  dentist: (id: string, changes: Parameters<typeof saveDentalDentist>[2]) => void;
  staff: (input: Parameters<typeof saveDentalStaff>[1], id?: string) => void;
  settings: (settings: DentalData["settings"]) => void;
  expense: (description: string, amount: number) => void;
  rate: (type: string, price: number) => void;
  role: (role: DentalRole) => void;
  reset: () => void;
};
type Tail<T extends unknown[]> = T extends [unknown, ...infer R] ? R : never;
type DentalStore = { data: DentalData; ready: boolean; actions: Actions };
const Context = createContext<DentalStore | null>(null);

export function DentalProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<DentalData>(() => seedDentalData());
  const current = useRef(data);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => { const loaded = dentalStorage.load(); current.current = loaded; setData(loaded); setReady(true); }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  const commit = (operation: (value: DentalData) => DentalData) => {
    const next = operation(current.current);
    current.current = next; dentalStorage.save(next); setData(next);
  };
  const actions: Actions = {
    patient: (input, id) => { let result = ""; commit(value => { const next = saveDentalPatient(value, input, id); result = next.patient.id; return next.data; }); return result; },
    appointment: (input, id) => { let result = ""; commit(value => { const next = saveDentalAppointment(value, input, id); result = next.appointment.id; return next.data; }); return result; },
    advance: (id, status) => commit(value => advanceDentalAppointment(value, id, status)),
    teeth: (patientId, dentition, teeth, status, note) => commit(value => recordDentalTeeth(value, patientId, dentition, teeth, status, note)),
    consultation: (input, id) => { let result = ""; commit(value => { const next = saveDentalConsultation(value, input, id); result = next.consultation.id; return next.data; }); return result; },
    plan: (patientId, dentistId, title) => { let result = ""; commit(value => { const next = createDentalPlan(value, patientId, dentistId, title); result = next.plan.id; return next.data; }); return result; },
    procedure: (planId, input) => { let result = ""; commit(value => { const next = addDentalProcedure(value, planId, input); result = next.procedure.id; return next.data; }); return result; },
    planStatus: (id, status) => commit(value => setDentalPlanStatus(value, id, status)),
    procedureStatus: (planId, procedureId, status, note) => commit(value => recordDentalProcedure(value, planId, procedureId, status, note)),
    imaging: (patientId, type, note) => commit(value => addDentalImaging(value, patientId, type, note)),
    labOrder: input => commit(value => addDentalLabOrder(value, input)),
    labStatus: (id, status) => commit(value => updateDentalLabOrder(value, id, status)),
    invoice: (patientId, procedureIds, labOrderIds) => { let result = ""; commit(value => { const next = createDentalInvoice(value, patientId, procedureIds, labOrderIds); result = next.invoice.id; return next.data; }); return result; },
    finalizeInvoice: id => commit(value => finalizeDentalInvoice(value, id)),
    payment: (invoiceId, amount, method, kind, reference) => commit(value => recordDentalPayment(value, invoiceId, amount, method, kind, reference)),
    chair: (id, status, note) => commit(value => setDentalChair(value, id, status, note)),
    stockIn: input => commit(value => receiveDentalStock(value, input)),
    stockAdjust: (itemId, batchId, delta) => commit(value => adjustDentalStock(value, itemId, batchId, delta)),
    sterilization: input => commit(value => logDentalSterilization(value, input)),
    dentist: (id, changes) => commit(value => saveDentalDentist(value, id, changes)),
    staff: (input, id) => commit(value => saveDentalStaff(value, input, id)),
    settings: settings => commit(value => saveDentalSettings(value, settings)),
    expense: (description, amount) => commit(value => recordDentalExpense(value, description, amount)),
    rate: (type, price) => commit(value => saveDentalRate(value, type, price)),
    role: role => commit(value => ({ ...value, role })),
    reset: () => { const next = dentalStorage.reset(); current.current = next; setData(next); }
  };
  return <Context.Provider value={{ data, ready, actions }}>{children}</Context.Provider>;
}
export function useDental() {
  const context = useContext(Context);
  if (!context) throw new Error("DentalProvider is missing");
  return context;
}
