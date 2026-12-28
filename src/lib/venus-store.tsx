"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { addIvfMilestone, advanceIvfAppointment, createIvfCycle, createIvfInvoice, recordIvfEmbryology, recordIvfPayment, recordIvfProcedure, saveIvfAppointment, saveIvfPatient, saveIvfSettings, setIvfCycleStatus, setIvfProcedureStatus, verifyIvfEmbryology } from "@/lib/ivf-service";
import type { IvfData } from "@/lib/ivf-types";
import type { AppointmentStatus } from "@/lib/types";
import { addDayCare, addVenusRecord, advanceDayCare, reportVenusInvestigation, seedVenusData, setVenusCycleStatus, venusStorage, type VenusData, type VenusRecord, type VenusRole, type DayCare } from "@/lib/venus-service";

type Actions = {
  patient: (input: Parameters<typeof saveIvfPatient>[1]) => string;
  appointment: (input: Parameters<typeof saveIvfAppointment>[1]) => string;
  advance: (id: string, status: AppointmentStatus) => void;
  cycle: (input: Parameters<typeof createIvfCycle>[1]) => string;
  cycleStatus: (id: string, status: IvfData["cycles"][number]["status"]) => void;
  milestone: (id: string, input: Parameters<typeof addIvfMilestone>[2]) => void;
  embryology: (input: Parameters<typeof recordIvfEmbryology>[1]) => string;
  verify: (id: string, by: string) => void;
  procedure: (input: Parameters<typeof recordIvfProcedure>[1]) => string;
  procedureStatus: (id: string, note: string) => void;
  invoice: (id: string) => string;
  payment: (id: string, amount: number, method: IvfData["payments"][number]["method"]) => void;
  record: (input: Omit<VenusRecord, "id" | "at">) => void;
  report: (id: string, note: string, by: string) => void;
  dayCare: (input: Pick<DayCare, "patientId" | "title" | "at" | "note" | "enteredBy">) => void;
  advanceDayCare: (id: string, note: string) => void;
  settings: (input: IvfData["settings"]) => void;
  role: (role: VenusRole) => void;
  reset: () => void;
};
const Context = createContext<{ data: VenusData; ready: boolean; actions: Actions } | null>(null);
export function VenusProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState(seedVenusData);
  const current = useRef(data);
  const [ready, setReady] = useState(false);
  useEffect(() => { const timer = window.setTimeout(() => { const loaded = venusStorage.load(); current.current = loaded; setData(loaded); setReady(true); }, 0); return () => window.clearTimeout(timer); }, []);
  const commit = (operation: (value: VenusData) => VenusData) => { const next = operation(current.current); current.current = next; venusStorage.save(next); setData(next); };
  const ivfCommit = (operation: (value: IvfData) => IvfData) => commit(value => ({ ...value, ivf: operation(value.ivf) }));
  const actions: Actions = {
    patient: input => { let id = ""; ivfCommit(value => { const result = saveIvfPatient(value, input); id = result.patient.id; return result.data; }); return id; },
    appointment: input => { let id = ""; ivfCommit(value => { const result = saveIvfAppointment(value, input); id = result.appointment.id; return result.data; }); return id; },
    advance: (id, status) => ivfCommit(value => advanceIvfAppointment(value, id, status)),
    cycle: input => { let id = ""; ivfCommit(value => { const result = createIvfCycle(value, input); id = result.cycle.id; return result.data; }); return id; },
    cycleStatus: (id, status) => { const previous = current.current.ivf.cycles.find(item => item.id === id)?.status; if (status === "Paused" || status === "Deferred" || ["Paused", "Deferred"].includes(previous ?? "") && (status === "Active" || status === "Cancelled")) commit(value => setVenusCycleStatus(value, id, status as "Paused" | "Deferred" | "Active" | "Cancelled")); else ivfCommit(value => setIvfCycleStatus(value, id, status)); },
    milestone: (id, input) => ivfCommit(value => addIvfMilestone(value, id, input)),
    embryology: input => { let id = ""; ivfCommit(value => { const result = recordIvfEmbryology(value, input); id = result.record.id; return result.data; }); return id; },
    verify: (id, by) => ivfCommit(value => verifyIvfEmbryology(value, id, by)),
    procedure: input => { let id = ""; ivfCommit(value => { const result = recordIvfProcedure(value, input); id = result.procedure.id; return result.data; }); return id; },
    procedureStatus: (id, note) => ivfCommit(value => setIvfProcedureStatus(value, id, note)),
    invoice: id => { let invoiceId = ""; ivfCommit(value => { const result = createIvfInvoice(value, id); invoiceId = result.invoice.id; return result.data; }); return invoiceId; },
    payment: (id, amount, method) => ivfCommit(value => recordIvfPayment(value, id, amount, method)),
    record: input => commit(value => addVenusRecord(value, input)),
    report: (id, note, by) => commit(value => reportVenusInvestigation(value, id, note, by)),
    dayCare: input => commit(value => addDayCare(value, input)),
    advanceDayCare: (id, note) => commit(value => advanceDayCare(value, id, note)),
    settings: input => ivfCommit(value => saveIvfSettings(value, input)),
    role: role => commit(value => ({ ...value, role })),
    reset: () => { const seed = venusStorage.reset(); current.current = seed; setData(seed); }
  };
  return <Context.Provider value={{ data, ready, actions }}>{children}</Context.Provider>;
}
export function useVenus() { const value = useContext(Context); if (!value) throw new Error("VenusProvider is missing"); return value; }
