export type AppointmentStatus = "Scheduled" | "Arrived" | "Waiting" | "In consultation" | "Completed" | "Cancelled" | "No show";
export type Patient = {
  id: string; name: string; age: number; phone: string; type: "Gynaecology" | "Maternity"; createdAt: string;
  status?: "Active" | "Inactive"; dob?: string; gender?: string; bloodGroup?: string; email?: string;
  address?: string; emergencyContact?: string; assignedDoctor?: string; visitType?: string;
  allergies?: string; conditions?: string; medicalHistory?: string; pregnancyStatus?: string;
};
export type Appointment = {
  id: string; patientId: string; doctor: string; at: string; reason: string; status: AppointmentStatus;
  consultationType?: string; notes?: string;
};
export type Medicine = { name: string; dosage: string; frequency: string; duration: string; instructions: string };
export type Consultation = { id: string; appointmentId: string; patientId: string; doctor: string; status: "Draft" | "Completed"; startedAt: string; completedAt?: string; complaints: string; vitals: string; examination: string; diagnosis: string; notes: string; medicines: Medicine[]; labRequests: string; followUpDate: string };
export type GynaecologyRecord = { id: string; consultationId: string; patientId: string; menstrualHistory: string; obstetricHistory: string; medicalSurgicalHistory: string; complaints: string; examination: string; investigations: string; assessment: string; treatment: string; followUp: string };
export type Pregnancy = { id: string; patientId: string; lmp: string; edd: string; history: string; doctor: string; status: "Active" | "Delivered" | "Closed"; highRisk: boolean; medicalHistory: string; registeredAt: string };
export type AntenatalVisit = { id: string; pregnancyId: string; patientId: string; at: string; vitals: string; weight: string; fetalObservations: string; ultrasound: string; laboratory: string; notes: string; prescription: string; investigations: string; instructions: string; followUpDate: string };
export type BedTransfer = { fromWard: string; fromBed: string; toWard: string; toBed: string; at: string };
export type Admission = { id: string; patientId: string; ward: string; bed: string; admittedAt: string; expectedDelivery?: string; doctor?: string; reason?: string; status?: "Active" | "Pending discharge" | "Discharged"; transfers?: BedTransfer[]; observations?: string; nursingNotes?: string; dischargeAt?: string; dischargeSummary?: string; followUpDate?: string };
export type Delivery = { id: string; admissionId: string; motherId: string; at: string; mode: "Normal" | "Caesarean"; observations: string; maternalObservations: string; fetalObservations: string; doctorNotes: string; nursingNotes: string; outcome: string; team: string };
export type Newborn = { id: string; deliveryId: string; admissionId: string; motherId: string; bornAt: string; gender: string; birthWeight: string; observations: string; doctorNotes: string; nursingNotes: string; vaccinations: string; feeding: string; followUpDate: string; dischargeDetails: string };
export type PostnatalRecord = { id: string; admissionId: string; motherId: string; at: string; vitals: string; recovery: string; doctorNotes: string; nursingNotes: string; followUpDate: string };
export type LabReport = { id: string; patientId: string; test: string; status: "Pending" | "Ready"; consultationId?: string; requestedAt?: string };
export type Invoice = { id: string; patientId: string; amount: number; paid: number; createdAt: string; description: string };
export type Activity = { id: string; text: string; at: string; kind: "appointment" | "patient" | "admission" | "billing" | "consultation" };
export type DemoData = { version: 3; patients: Patient[]; appointments: Appointment[]; admissions: Admission[]; consultations: Consultation[]; gynaecologyRecords: GynaecologyRecord[]; pregnancies: Pregnancy[]; antenatalVisits: AntenatalVisit[]; deliveries: Delivery[]; newborns: Newborn[]; postnatalRecords: PostnatalRecord[]; labReports: LabReport[]; invoices: Invoice[]; activities: Activity[] };
