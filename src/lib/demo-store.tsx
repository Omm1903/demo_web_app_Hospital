"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { activity, demoService, nextId, seedDemoData, wardCapacity } from "@/lib/demo-service";
import { advanceAppointmentRecord, bookAppointmentRecord, editPatientRecord, registerPatientRecord, rescheduleAppointmentRecord, type AppointmentInput, type PatientInput } from "@/lib/operations";
import type { Appointment, DemoData, Patient } from "@/lib/types";

type Store = {
  data: DemoData;
  ready: boolean;
  registerPatient: (patient: PatientInput) => Patient;
  editPatient: (id: string, changes: PatientInput) => void;
  bookAppointment: (appointment: AppointmentInput) => Appointment;
  rescheduleAppointment: (id: string, changes: Omit<AppointmentInput, "patientId">) => void;
  updateAppointment: (id: string, status: Appointment["status"]) => void;
  admitPatient: (patientId: string, ward: keyof typeof wardCapacity, expectedDelivery?: string) => void;
  generateBill: (patientId: string, amount: number, description: string, paid: number) => void;
  reset: () => void;
};

const Context = createContext<Store | null>(null);
export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<DemoData>(() => seedDemoData());
  const dataRef = useRef(data);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => { const loaded = demoService.load(); dataRef.current = loaded; setData(loaded); setReady(true); }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  const commit = (update: (current: DemoData) => DemoData) => {
    const next = update(dataRef.current);
    dataRef.current = next;
    demoService.save(next);
    setData(next);
  };
  const registerPatient = (input: PatientInput) => {
    const result=registerPatientRecord(dataRef.current,input);
    commit(()=>result.data);
    return result.patient;
  };
  const editPatient = (id: string, changes: PatientInput) => commit(current=>editPatientRecord(current,id,changes));
  const bookAppointment = (input: AppointmentInput) => { const result=bookAppointmentRecord(dataRef.current,input); commit(()=>result.data); return result.appointment; };
  const rescheduleAppointment = (id: string, changes: Omit<AppointmentInput,"patientId">) => commit(current=>rescheduleAppointmentRecord(current,id,changes));
  const updateAppointment = (id: string, status: Appointment["status"]) => commit(current=>advanceAppointmentRecord(current,id,status));
  const admitPatient = (patientId: string, ward: keyof typeof wardCapacity, expectedDelivery?: string) => commit(current => {
    if (current.admissions.some(a => a.patientId === patientId)) return current;
    const used = new Set(current.admissions.filter(a => a.ward === ward).map(a => a.bed));
    const prefix = ward === "Maternity" ? "M" : ward === "Gynaecology" ? "G" : "P";
    const bed = Array.from({ length: wardCapacity[ward] }, (_, i) => `${prefix}-${String(i + 1).padStart(2, "0")}`).find(b => !used.has(b));
    if (!bed) return current;
    return { ...current, admissions: [{ id: nextId("IP"), patientId, ward, bed, admittedAt: new Date().toISOString(), ...(expectedDelivery ? { expectedDelivery } : {}) }, ...current.admissions], activities: [activity(`${current.patients.find(p => p.id === patientId)?.name ?? "Patient"} admitted to ${ward}`, "admission"), ...current.activities] };
  });
  const generateBill = (patientId: string, amount: number, description: string, paid: number) => commit(current => ({
    ...current,
    invoices: [{ id: nextId("INV"), patientId, amount, description, paid, createdAt: new Date().toISOString() }, ...current.invoices],
    activities: [activity(`Bill created for ${current.patients.find(p => p.id === patientId)?.name ?? "patient"}`, "billing"), ...current.activities]
  }));
  const reset = () => { const resetData = demoService.reset(); dataRef.current = resetData; setData(resetData); };
  return <Context.Provider value={{ data, ready, registerPatient, editPatient, bookAppointment, rescheduleAppointment, updateAppointment, admitPatient, generateBill, reset }}>{children}</Context.Provider>;
}

export function useDemo() {
  const value = useContext(Context);
  if (!value) throw new Error("DemoProvider is missing");
  return value;
}
