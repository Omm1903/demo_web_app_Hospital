import type { DemoRole } from "@/lib/types";

export type Capability = "patients" | "appointments" | "clinical" | "laboratory" | "pharmacy" | "inventory" | "billing" | "reports" | "doctors" | "staff" | "roles" | "settings";
export const roles: DemoRole[] = ["Administrator", "Doctor", "Receptionist", "Nurse", "Laboratory Technician", "Pharmacist", "Accountant"];
export const rolePermissions: Record<DemoRole, readonly Capability[]> = {
  Administrator: ["patients", "appointments", "clinical", "laboratory", "pharmacy", "inventory", "billing", "reports", "doctors", "staff", "roles", "settings"],
  Doctor: ["patients", "appointments", "clinical", "laboratory", "reports", "doctors"],
  Receptionist: ["patients", "appointments", "billing", "reports"],
  Nurse: ["patients", "appointments", "clinical", "laboratory", "inventory"],
  "Laboratory Technician": ["patients", "laboratory", "inventory"],
  Pharmacist: ["patients", "pharmacy", "inventory", "billing"],
  Accountant: ["billing", "reports", "inventory"]
};
export const canAccess = (role: DemoRole, capability: Capability) => rolePermissions[role].includes(capability);
export const moduleCapability: Record<string, Capability> = {
  patients: "patients", appointments: "appointments", opd: "clinical", gynaecology: "clinical", "antenatal-care": "clinical", ipd: "clinical", "labour-room": "clinical", "postnatal-care": "clinical", "newborn-care": "clinical", laboratory: "laboratory", pharmacy: "pharmacy", inventory: "inventory", "billing-payments": "billing", "reports-analytics": "reports", "doctors-staff": "doctors", "roles-permissions": "roles", settings: "settings"
};
