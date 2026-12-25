import { activity, canTransition, duplicatePatient, nextRecordId } from "@/lib/demo-service";
import { bookingError } from "@/lib/doctor-service";
import type { Appointment, DemoData, Patient } from "@/lib/types";

export type PatientInput = Pick<Patient,"name"|"age"|"phone"|"type"> & Partial<Omit<Patient,"id"|"name"|"age"|"phone"|"type"|"createdAt">>;
export type AppointmentInput = Pick<Appointment,"patientId"|"doctor"|"at"|"reason"> & Pick<Appointment,"consultationType"|"notes">;

export function registerPatientRecord(data: DemoData, input: PatientInput) {
  if (duplicatePatient(data.patients,input)) throw new Error("A patient with this name or mobile number already exists.");
  const patient: Patient = { ...input, id: nextRecordId("P",data.patients), status:"Active", createdAt:new Date().toISOString() };
  return { patient, data:{ ...data, patients:[patient,...data.patients], activities:[activity(`${patient.name} registered as a patient`,"patient"),...data.activities] } satisfies DemoData };
}
export function editPatientRecord(data: DemoData, id:string, changes:PatientInput) {
  const existing=data.patients.find(p=>p.id===id); if(!existing)throw new Error("Patient not found.");
  if(duplicatePatient(data.patients,changes,id))throw new Error("This patient or mobile number is already registered.");
  return { ...data, patients:data.patients.map(p=>p.id===id?{...p,...changes}:p), activities:[activity(`${changes.name} profile updated`,"patient"),...data.activities] } satisfies DemoData;
}
export function bookAppointmentRecord(data: DemoData, input:AppointmentInput) {
  if(!data.patients.some(p=>p.id===input.patientId))throw new Error("Choose a registered patient.");
  const error=bookingError(input,data.appointments,undefined,data.doctors); if(error)throw new Error(error);
  const appointment:Appointment={...input,id:nextRecordId("A",data.appointments),status:"Scheduled"};
  return { appointment, data:{...data,appointments:[appointment,...data.appointments],activities:[activity(`Appointment booked for ${data.patients.find(p=>p.id===input.patientId)?.name ?? "patient"}`,"appointment"),...data.activities]} satisfies DemoData };
}
export function rescheduleAppointmentRecord(data:DemoData,id:string,changes:Omit<AppointmentInput,"patientId">) {
  const existing=data.appointments.find(a=>a.id===id);
  if(!existing || ["Completed","Cancelled","No show"].includes(existing.status))throw new Error("This appointment cannot be rescheduled.");
  const error=bookingError(changes,data.appointments,id,data.doctors); if(error)throw new Error(error);
  return {...data,appointments:data.appointments.map(a=>a.id===id?{...a,...changes,status:"Scheduled" as const}:a),activities:[activity(`Appointment rescheduled for ${data.patients.find(p=>p.id===existing.patientId)?.name ?? "patient"}`,"appointment"),...data.activities]} satisfies DemoData;
}
export function advanceAppointmentRecord(data:DemoData,id:string,status:Appointment["status"]) {
  const existing=data.appointments.find(a=>a.id===id); if(!existing)throw new Error("Appointment not found.");
  if(!canTransition(existing.status,status))throw new Error(`Cannot change ${existing.status} to ${status}.`);
  const name=data.patients.find(p=>p.id===existing.patientId)?.name ?? "Patient";
  const verb=status==="Completed"?"consultation completed":status==="In consultation"?"consultation started":status==="Arrived"?"arrived":status==="Waiting"?"joined the waiting queue":status.toLowerCase();
  return {...data,appointments:data.appointments.map(a=>a.id===id?{...a,status}:a),activities:[activity(`${name} ${verb}`,status==="Completed"||status==="In consultation"?"consultation":"appointment"),...data.activities]} satisfies DemoData;
}
