"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  addOrthopaedicsMilestone, advanceOrthopaedicsAppointment, advanceOrthopaedicsProcedure, completeOrthopaedicsMilestone, completeOrthopaedicsRecoveryPlan,
  createOrthopaedicsInvoice, createOrthopaedicsProcedure, createOrthopaedicsRecoveryPlan, orthopaedicsStorage,
  recordOrthopaedicsPayment, saveOrthopaedicsAppointment, saveOrthopaedicsConsultation,
  saveOrthopaedicsPatient, seedOrthopaedicsData
} from "@/lib/orthopaedics-service";
import type { OrthopaedicsData, OrthopaedicsRole } from "@/lib/orthopaedics-types";
import type { AppointmentStatus } from "@/lib/types";

type Actions = {
  patient: (input: Parameters<typeof saveOrthopaedicsPatient>[1]) => string;
  appointment: (input: Parameters<typeof saveOrthopaedicsAppointment>[1], id?: string) => string;
  advance: (id: string, status: AppointmentStatus) => void;
  consultation: (input: Parameters<typeof saveOrthopaedicsConsultation>[1]) => string;
  procedure: (input: Parameters<typeof createOrthopaedicsProcedure>[1]) => string;
  procedureStatus: (id: string, status: "In progress" | "Completed", note: string) => void;
  recoveryPlan: (patientId: string, title: string, consultationId?: string) => string;
  milestone: (planId: string, label: string, due: string, note: string) => void;
  completeMilestone: (planId: string, milestoneId: string) => void;
  completePlan: (planId: string) => void;
  invoice: (consultationId: string) => string;
  payment: (invoiceId: string, amount: number, method: OrthopaedicsData["payments"][number]["method"]) => void;
  role: (role: OrthopaedicsRole) => void;
  reset: () => void;
};
type Store = { data: OrthopaedicsData; ready: boolean; actions: Actions };
const Context = createContext<Store | null>(null);

export function OrthopaedicsProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState(seedOrthopaedicsData);
  const current = useRef(data);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => { const loaded = orthopaedicsStorage.load(); current.current = loaded; setData(loaded); setReady(true); }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  const commit = (operation: (value: OrthopaedicsData) => OrthopaedicsData) => {
    const next = operation(current.current);
    current.current = next; orthopaedicsStorage.save(next); setData(next);
  };
  const actions: Actions = {
    patient: input => { let id = ""; commit(value => { const result = saveOrthopaedicsPatient(value, input); id = result.patient.id; return result.data; }); return id; },
    appointment: (input, existingId) => { let id = ""; commit(value => { const result = saveOrthopaedicsAppointment(value, input, existingId); id = result.appointment.id; return result.data; }); return id; },
    advance: (id, status) => commit(value => advanceOrthopaedicsAppointment(value, id, status)),
    consultation: input => { let id = ""; commit(value => { const result = saveOrthopaedicsConsultation(value, input); id = result.consultation.id; return result.data; }); return id; },
    procedure: input => { let id = ""; commit(value => { const result = createOrthopaedicsProcedure(value, input); id = result.procedure.id; return result.data; }); return id; },
    procedureStatus: (id, status, note) => commit(value => advanceOrthopaedicsProcedure(value, id, status, note)),
    recoveryPlan: (patientId, title, consultationId) => { let id = ""; commit(value => { const result = createOrthopaedicsRecoveryPlan(value, patientId, title, consultationId); id = result.plan.id; return result.data; }); return id; },
    milestone: (planId, label, due, note) => commit(value => addOrthopaedicsMilestone(value, planId, label, due, note)),
    completeMilestone: (planId, milestoneId) => commit(value => completeOrthopaedicsMilestone(value, planId, milestoneId)),
    completePlan: planId => commit(value => completeOrthopaedicsRecoveryPlan(value, planId)),
    invoice: consultationId => { let id = ""; commit(value => { const result = createOrthopaedicsInvoice(value, consultationId); id = result.invoice.id; return result.data; }); return id; },
    payment: (invoiceId, amount, method) => commit(value => recordOrthopaedicsPayment(value, invoiceId, amount, method)),
    role: role => commit(value => ({ ...value, role })),
    reset: () => { const seed = orthopaedicsStorage.reset(); current.current = seed; setData(seed); }
  };
  return <Context.Provider value={{ data, ready, actions }}>{children}</Context.Provider>;
}

export function useOrthopaedics() {
  const store = useContext(Context);
  if (!store) throw new Error("OrthopaedicsProvider is missing");
  return store;
}
