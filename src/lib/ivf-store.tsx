"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { addIvfMilestone, advanceIvfAppointment, createIvfCycle, createIvfInvoice, ivfStorage, recordIvfEmbryology, recordIvfPayment, recordIvfProcedure, saveIvfAppointment, saveIvfPatient, saveIvfSettings, seedIvfData, setIvfCycleStatus, setIvfProcedureStatus, verifyIvfEmbryology } from "@/lib/ivf-service";
import type { IvfData, IvfRole } from "@/lib/ivf-types";
import type { AppointmentStatus } from "@/lib/types";

type Actions = {
  patient: (input: Parameters<typeof saveIvfPatient>[1]) => string;
  appointment: (input: Parameters<typeof saveIvfAppointment>[1], id?: string) => string;
  advance: (id: string, status: AppointmentStatus) => void;
  cycle: (input: Parameters<typeof createIvfCycle>[1]) => string;
  cycleStatus: (id: string, status: IvfData["cycles"][number]["status"]) => void;
  milestone: (id: string, input: Parameters<typeof addIvfMilestone>[2]) => void;
  embryology: (input: Parameters<typeof recordIvfEmbryology>[1]) => string;
  verify: (id: string, by: string) => void;
  procedure: (input: Parameters<typeof recordIvfProcedure>[1]) => string;
  procedureStatus: (id: string, note: string) => void;
  invoice: (id: string) => string;
  payment: (invoiceId: string, amount: number, method: IvfData["payments"][number]["method"]) => void;
  settings: (input: IvfData["settings"]) => void;
  role: (role: IvfRole) => void;
  reset: () => void;
};
const Context = createContext<{ data: IvfData; ready: boolean; actions: Actions } | null>(null);
export function IvfProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState(seedIvfData);
  const current = useRef(data);
  const [ready, setReady] = useState(false);
  useEffect(() => { const timer = window.setTimeout(() => { const loaded = ivfStorage.load(); current.current = loaded; setData(loaded); setReady(true); }, 0); return () => window.clearTimeout(timer); }, []);
  const commit = (operation: (value: IvfData) => IvfData) => { const next = operation(current.current); current.current = next; ivfStorage.save(next); setData(next); };
  const actions: Actions = {
    patient: input => { let id = ""; commit(value => { const result = saveIvfPatient(value, input); id = result.patient.id; return result.data; }); return id; },
    appointment: (input, existingId) => { let id = ""; commit(value => { const result = saveIvfAppointment(value, input, existingId); id = result.appointment.id; return result.data; }); return id; },
    advance: (id, status) => commit(value => advanceIvfAppointment(value, id, status)),
    cycle: input => { let id = ""; commit(value => { const result = createIvfCycle(value, input); id = result.cycle.id; return result.data; }); return id; },
    cycleStatus: (id, status) => commit(value => setIvfCycleStatus(value, id, status)),
    milestone: (id, input) => commit(value => addIvfMilestone(value, id, input)),
    embryology: input => { let id = ""; commit(value => { const result = recordIvfEmbryology(value, input); id = result.record.id; return result.data; }); return id; },
    verify: (id, by) => commit(value => verifyIvfEmbryology(value, id, by)),
    procedure: input => { let id = ""; commit(value => { const result = recordIvfProcedure(value, input); id = result.procedure.id; return result.data; }); return id; },
    procedureStatus: (id, note) => commit(value => setIvfProcedureStatus(value, id, note)),
    invoice: id => { let invoiceId = ""; commit(value => { const result = createIvfInvoice(value, id); invoiceId = result.invoice.id; return result.data; }); return invoiceId; },
    payment: (id, amount, method) => commit(value => recordIvfPayment(value, id, amount, method)),
    settings: input => commit(value => saveIvfSettings(value, input)),
    role: role => commit(value => ({ ...value, role })),
    reset: () => { const seed = ivfStorage.reset(); current.current = seed; setData(seed); }
  };
  return <Context.Provider value={{ data, ready, actions }}>{children}</Context.Provider>;
}
export function useIvf() { const store = useContext(Context); if (!store) throw new Error("IvfProvider is missing"); return store; }
