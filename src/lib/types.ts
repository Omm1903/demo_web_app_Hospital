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
export type Admission = { id: string; patientId: string; ward: string; bed: string; admittedAt: string; expectedDelivery?: string };
export type LabReport = { id: string; patientId: string; test: string; status: "Pending" | "Ready" };
export type Invoice = { id: string; patientId: string; amount: number; paid: number; createdAt: string; description: string };
export type Activity = { id: string; text: string; at: string; kind: "appointment" | "patient" | "admission" | "billing" | "consultation" };
export type DemoData = { version: 2; patients: Patient[]; appointments: Appointment[]; admissions: Admission[]; labReports: LabReport[]; invoices: Invoice[]; activities: Activity[] };
