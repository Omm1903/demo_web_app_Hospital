"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { activity, demoService, nextId, seedDemoData, wardCapacity } from "@/lib/demo-service";
import { addAntenatalVisitRecord, addDeliveryRecord, addNewbornRecord, addPostnatalRecord, admitPatientRecord, availableBeds, registerPregnancyRecord, saveConsultationRecord, saveGynaecologyRecord, savePregnancyRecord, startConsultationRecord, updateAdmissionRecord, updateNewbornRecord } from "@/lib/clinical-operations";
import { advanceAppointmentRecord, bookAppointmentRecord, editPatientRecord, registerPatientRecord, rescheduleAppointmentRecord, type AppointmentInput, type PatientInput } from "@/lib/operations";
import type { Admission, AntenatalVisit, Appointment, Consultation, Delivery, DemoData, GynaecologyRecord, Newborn, Patient, PostnatalRecord, Pregnancy } from "@/lib/types";

type Store = {
  data: DemoData;
  ready: boolean;
  registerPatient: (patient: PatientInput) => Patient;
  editPatient: (id: string, changes: PatientInput) => void;
  bookAppointment: (appointment: AppointmentInput) => Appointment;
  rescheduleAppointment: (id: string, changes: Omit<AppointmentInput, "patientId">) => void;
  updateAppointment: (id: string, status: Appointment["status"]) => void;
  startConsultation: (appointmentId: string) => Consultation;
  saveConsultation: (id: string, changes: Pick<Consultation, "complaints" | "vitals" | "examination" | "diagnosis" | "notes" | "medicines" | "labRequests" | "followUpDate">, complete?: boolean) => void;
  saveGynaecology: (consultationId: string, changes: Omit<GynaecologyRecord, "id" | "consultationId" | "patientId">) => void;
  registerPregnancy: (input: Omit<Pregnancy, "id" | "registeredAt">) => Pregnancy;
  savePregnancy: (id: string, changes: Partial<Pick<Pregnancy, "highRisk" | "status" | "history" | "medicalHistory" | "doctor" | "edd">>) => void;
  addAntenatalVisit: (pregnancyId: string, input: Omit<AntenatalVisit, "id" | "pregnancyId" | "patientId">) => AntenatalVisit;
  createAdmission: (input: Pick<Admission, "patientId" | "ward" | "bed" | "doctor" | "reason" | "expectedDelivery">) => Admission;
  updateAdmission: (id: string, changes: Partial<Pick<Admission, "ward" | "bed" | "doctor" | "reason" | "observations" | "nursingNotes" | "status" | "dischargeSummary" | "followUpDate">>) => void;
  addDelivery: (admissionId: string, input: Omit<Delivery, "id" | "admissionId" | "motherId">) => Delivery;
  addNewborn: (deliveryId: string, input: Omit<Newborn, "id" | "deliveryId" | "admissionId" | "motherId" | "bornAt">) => Newborn;
  updateNewborn: (id: string, changes: Partial<Pick<Newborn, "observations" | "doctorNotes" | "nursingNotes" | "vaccinations" | "feeding" | "followUpDate" | "dischargeDetails">>) => void;
  addPostnatal: (admissionId: string, input: Omit<PostnatalRecord, "id" | "admissionId" | "motherId">) => PostnatalRecord;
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
  const startConsultation = (appointmentId: string) => { const result=startConsultationRecord(dataRef.current,appointmentId); commit(()=>result.data); return result.consultation; };
  const saveConsultation = (id: string, changes: Parameters<Store["saveConsultation"]>[1], complete=false) => commit(current=>saveConsultationRecord(current,id,changes,complete));
  const saveGynaecology = (id: string, changes: Parameters<Store["saveGynaecology"]>[1]) => commit(current=>saveGynaecologyRecord(current,id,changes));
  const registerPregnancy = (input: Parameters<Store["registerPregnancy"]>[0]) => { const result=registerPregnancyRecord(dataRef.current,input); commit(()=>result.data); return result.pregnancy; };
  const savePregnancy = (id: string, changes: Parameters<Store["savePregnancy"]>[1]) => commit(current=>savePregnancyRecord(current,id,changes));
  const addAntenatalVisit = (id: string, input: Parameters<Store["addAntenatalVisit"]>[1]) => { const result=addAntenatalVisitRecord(dataRef.current,id,input); commit(()=>result.data); return result.visit; };
  const createAdmission = (input: Parameters<Store["createAdmission"]>[0]) => { const result=admitPatientRecord(dataRef.current,input); commit(()=>result.data); return result.admission; };
  const updateAdmission = (id: string, changes: Parameters<Store["updateAdmission"]>[1]) => commit(current=>updateAdmissionRecord(current,id,changes));
  const addDelivery = (id: string, input: Parameters<Store["addDelivery"]>[1]) => { const result=addDeliveryRecord(dataRef.current,id,input); commit(()=>result.data); return result.delivery; };
  const addNewborn = (id: string, input: Parameters<Store["addNewborn"]>[1]) => { const result=addNewbornRecord(dataRef.current,id,input); commit(()=>result.data); return result.newborn; };
  const updateNewborn = (id: string, changes: Parameters<Store["updateNewborn"]>[1]) => commit(current=>updateNewbornRecord(current,id,changes));
  const addPostnatal = (id: string, input: Parameters<Store["addPostnatal"]>[1]) => { const result=addPostnatalRecord(dataRef.current,id,input); commit(()=>result.data); return result.record; };
  const admitPatient = (patientId: string, ward: keyof typeof wardCapacity, expectedDelivery?: string) => commit(current => {
    if (current.admissions.some(a => a.patientId === patientId && a.status !== "Discharged")) return current;
    const bed=availableBeds(current,ward)[0]; if(!bed) return current;
    return admitPatientRecord(current,{patientId,ward,bed,doctor:current.patients.find(p=>p.id===patientId)?.assignedDoctor??"Dr. Nandita Rao",reason:"Hospital admission",expectedDelivery}).data;
  });
  const generateBill = (patientId: string, amount: number, description: string, paid: number) => commit(current => ({
    ...current,
    invoices: [{ id: nextId("INV"), patientId, amount, description, paid, createdAt: new Date().toISOString() }, ...current.invoices],
    activities: [activity(`Bill created for ${current.patients.find(p => p.id === patientId)?.name ?? "patient"}`, "billing"), ...current.activities]
  }));
  const reset = () => { const resetData = demoService.reset(); dataRef.current = resetData; setData(resetData); };
  return <Context.Provider value={{ data, ready, registerPatient, editPatient, bookAppointment, rescheduleAppointment, updateAppointment, startConsultation, saveConsultation, saveGynaecology, registerPregnancy, savePregnancy, addAntenatalVisit, createAdmission, updateAdmission, addDelivery, addNewborn, updateNewborn, addPostnatal, admitPatient, generateBill, reset }}>{children}</Context.Provider>;
}

export function useDemo() {
  const value = useContext(Context);
  if (!value) throw new Error("DemoProvider is missing");
  return value;
}
