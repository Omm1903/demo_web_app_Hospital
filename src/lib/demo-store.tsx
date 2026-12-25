"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { activity, demoService, nextId, seedDemoData } from "@/lib/demo-service";
import { addAntenatalVisitRecord, addDeliveryRecord, addNewbornRecord, addPostnatalRecord, admitPatientRecord, availableBeds, registerPregnancyRecord, saveConsultationRecord, saveGynaecologyRecord, savePregnancyRecord, startConsultationRecord, updateAdmissionRecord, updateNewbornRecord } from "@/lib/clinical-operations";
import { advanceAppointmentRecord, bookAppointmentRecord, editPatientRecord, registerPatientRecord, rescheduleAppointmentRecord, type AppointmentInput, type PatientInput } from "@/lib/operations";
import { addCharge, cancelInvoice, createInvoice, dispenseMedicine, editCharge, finalizeInvoice, markAttendance, moveStock, recordExpense, recordPayment, requestLab, saveDoctor, saveInsurance, saveLabTest, saveRate, saveSettings, saveStaff, saveStockItem, saveSupplier, stockIn, syncRecordedCharges, updateLab } from "@/lib/hospital-operations";
import { canAccess, type Capability } from "@/config/permissions";
import type { Admission, AntenatalVisit, Appointment, Consultation, Delivery, DemoData, DemoRole, GynaecologyRecord, Newborn, Patient, PostnatalRecord, Pregnancy } from "@/lib/types";

type Mutation<F> = F extends (data: DemoData, ...args: infer A) => DemoData ? (...args: A) => void : never;
type ServiceActions = {
  addCharge: Mutation<typeof addCharge>; saveLabTest: Mutation<typeof saveLabTest>; requestLab: Mutation<typeof requestLab>; updateLab: Mutation<typeof updateLab>;
  saveSupplier: Mutation<typeof saveSupplier>; saveStockItem: Mutation<typeof saveStockItem>; stockIn: Mutation<typeof stockIn>; moveStock: Mutation<typeof moveStock>; dispenseMedicine: Mutation<typeof dispenseMedicine>;
  saveRate: Mutation<typeof saveRate>; editCharge: Mutation<typeof editCharge>; createInvoice: Mutation<typeof createInvoice>; finalizeInvoice: Mutation<typeof finalizeInvoice>; recordPayment: Mutation<typeof recordPayment>; cancelInvoice: Mutation<typeof cancelInvoice>; saveInsurance: Mutation<typeof saveInsurance>; recordExpense: Mutation<typeof recordExpense>;
  saveDoctor: Mutation<typeof saveDoctor>; saveStaff: Mutation<typeof saveStaff>; markAttendance: Mutation<typeof markAttendance>; saveSettings: Mutation<typeof saveSettings>;
};

type Store = {
  data: DemoData;
  ready: boolean;
  services: ServiceActions;
  setRole: (role: DemoRole) => void;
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
  admitPatient: (patientId: string, ward: string, expectedDelivery?: string) => void;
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
  const commit = (update: (current: DemoData) => DemoData, capability?: Capability) => {
    if (capability && !canAccess(dataRef.current.role, capability)) throw new Error(`${dataRef.current.role} cannot perform this demo action.`);
    const current = dataRef.current;
    const updated = syncRecordedCharges(update(current));
    const prior = new Set(current.activities.map(item => item.id));
    const next = { ...updated, activities: updated.activities.map(item => !prior.has(item.id) && !item.role ? { ...item, role: current.role, actor: `Demo ${current.role}` } : item) };
    dataRef.current = next;
    demoService.save(next);
    setData(next);
  };
  // The returned handler runs only after a user action; it does not read the ref during render.
  // eslint-disable-next-line react-hooks/refs
  const mutation = <A extends unknown[]>(capability: Capability, operation: (data: DemoData, ...args: A) => DemoData) => (...args: A) => commit(current => operation(current, ...args), capability);
  const services: ServiceActions = {
    addCharge: mutation("billing", addCharge), saveLabTest: mutation("laboratory", saveLabTest), requestLab: mutation("laboratory", requestLab), updateLab: mutation("laboratory", updateLab),
    saveSupplier: mutation("inventory", saveSupplier), saveStockItem: mutation("inventory", saveStockItem), stockIn: mutation("inventory", stockIn), moveStock: mutation("inventory", moveStock), dispenseMedicine: mutation("pharmacy", dispenseMedicine),
    saveRate: mutation("billing", saveRate), editCharge: mutation("billing", editCharge), createInvoice: mutation("billing", createInvoice), finalizeInvoice: mutation("billing", finalizeInvoice), recordPayment: mutation("billing", recordPayment), cancelInvoice: mutation("billing", cancelInvoice), saveInsurance: mutation("billing", saveInsurance), recordExpense: mutation("billing", recordExpense),
    saveDoctor: mutation("doctors", saveDoctor), saveStaff: mutation("staff", saveStaff), markAttendance: mutation("staff", markAttendance), saveSettings: mutation("settings", saveSettings)
  };
  const setRole = (role: DemoRole) => commit(current => ({ ...current, role, activities: [activity(`Demo role switched to ${role}`, "administration", role), ...current.activities] }));
  const registerPatient = (input: PatientInput) => {
    const result=registerPatientRecord(dataRef.current,input);
    commit(()=>result.data, "patients");
    return result.patient;
  };
  const editPatient = (id: string, changes: PatientInput) => commit(current=>editPatientRecord(current,id,changes), "patients");
  const bookAppointment = (input: AppointmentInput) => { const result=bookAppointmentRecord(dataRef.current,input); commit(()=>result.data, "appointments"); return result.appointment; };
  const rescheduleAppointment = (id: string, changes: Omit<AppointmentInput,"patientId">) => commit(current=>rescheduleAppointmentRecord(current,id,changes), "appointments");
  const updateAppointment = (id: string, status: Appointment["status"]) => commit(current=>advanceAppointmentRecord(current,id,status), "appointments");
  const startConsultation = (appointmentId: string) => { const result=startConsultationRecord(dataRef.current,appointmentId); commit(()=>result.data, "clinical"); return result.consultation; };
  const saveConsultation = (id: string, changes: Parameters<Store["saveConsultation"]>[1], complete=false) => commit(current=>saveConsultationRecord(current,id,changes,complete), "clinical");
  const saveGynaecology = (id: string, changes: Parameters<Store["saveGynaecology"]>[1]) => commit(current=>saveGynaecologyRecord(current,id,changes), "clinical");
  const registerPregnancy = (input: Parameters<Store["registerPregnancy"]>[0]) => { const result=registerPregnancyRecord(dataRef.current,input); commit(()=>result.data, "clinical"); return result.pregnancy; };
  const savePregnancy = (id: string, changes: Parameters<Store["savePregnancy"]>[1]) => commit(current=>savePregnancyRecord(current,id,changes), "clinical");
  const addAntenatalVisit = (id: string, input: Parameters<Store["addAntenatalVisit"]>[1]) => { const result=addAntenatalVisitRecord(dataRef.current,id,input); commit(()=>result.data, "clinical"); return result.visit; };
  const createAdmission = (input: Parameters<Store["createAdmission"]>[0]) => { const result=admitPatientRecord(dataRef.current,input); commit(()=>result.data, "clinical"); return result.admission; };
  const updateAdmission = (id: string, changes: Parameters<Store["updateAdmission"]>[1]) => commit(current=>updateAdmissionRecord(current,id,changes), "clinical");
  const addDelivery = (id: string, input: Parameters<Store["addDelivery"]>[1]) => { const result=addDeliveryRecord(dataRef.current,id,input); commit(()=>result.data, "clinical"); return result.delivery; };
  const addNewborn = (id: string, input: Parameters<Store["addNewborn"]>[1]) => { const result=addNewbornRecord(dataRef.current,id,input); commit(()=>result.data, "clinical"); return result.newborn; };
  const updateNewborn = (id: string, changes: Parameters<Store["updateNewborn"]>[1]) => commit(current=>updateNewbornRecord(current,id,changes), "clinical");
  const addPostnatal = (id: string, input: Parameters<Store["addPostnatal"]>[1]) => { const result=addPostnatalRecord(dataRef.current,id,input); commit(()=>result.data, "clinical"); return result.record; };
  const admitPatient = (patientId: string, ward: string, expectedDelivery?: string) => commit(current => {
    if (current.admissions.some(a => a.patientId === patientId && a.status !== "Discharged")) return current;
    const bed=availableBeds(current,ward)[0]; if(!bed) return current;
    return admitPatientRecord(current,{patientId,ward,bed,doctor:current.patients.find(p=>p.id===patientId)?.assignedDoctor??"Dr. Nandita Rao",reason:"Hospital admission",expectedDelivery}).data;
  }, "clinical");
  const generateBill = (patientId: string, amount: number, description: string, paid: number) => commit(current => {
    let next = addCharge(current, { sourceKey: `manual:${nextId("SERVICE")}`, patientId, description, department: "Additional services", quantity: 1, unitPrice: amount });
    const chargeId = next.charges[0].id;
    next = createInvoice(next, patientId, [chargeId]);
    const invoiceId = next.invoices[0].id;
    next = finalizeInvoice(next, invoiceId);
    return paid > 0 ? recordPayment(next, invoiceId, paid, "Cash") : next;
  }, "billing");
  const reset = () => { const resetData = demoService.reset(); dataRef.current = resetData; setData(resetData); };
  return <Context.Provider value={{ data, ready, services, setRole, registerPatient, editPatient, bookAppointment, rescheduleAppointment, updateAppointment, startConsultation, saveConsultation, saveGynaecology, registerPregnancy, savePregnancy, addAntenatalVisit, createAdmission, updateAdmission, addDelivery, addNewborn, updateNewborn, addPostnatal, admitPatient, generateBill, reset }}>{children}</Context.Provider>;
}

export function useDemo() {
  const value = useContext(Context);
  if (!value) throw new Error("DemoProvider is missing");
  return value;
}
