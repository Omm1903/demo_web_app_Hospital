import { hospital } from "@/config/hospital";
import { doctors as defaultDoctors } from "@/lib/doctor-service";
import type { DemoData, DoctorProfile, HospitalSettings, LabReport, LabTest, Payment, ServiceRate, StockItem } from "@/lib/types";

export const initialLabTests: LabTest[] = [
  { id: "TEST-CBC", name: "Complete blood count", price: 650, department: "Laboratory", active: true },
  { id: "TEST-BG", name: "Blood group & Rh", price: 450, department: "Laboratory", active: true },
  { id: "TEST-THY", name: "Thyroid profile", price: 950, department: "Laboratory", active: true },
  { id: "TEST-URINE", name: "Urine routine", price: 350, department: "Laboratory", active: true }
];
export const initialServiceRates: ServiceRate[] = [
  { id: "RATE-OPD", name: "OPD consultation", department: "OPD", category: "Consultation", price: 800 },
  { id: "RATE-GYN", name: "Gynaecology consultation", department: "Gynaecology", category: "Consultation", price: 1000 },
  { id: "RATE-ANT", name: "Antenatal visit", department: "Antenatal Care", category: "Consultation", price: 900 },
  { id: "RATE-IPD", name: "Admission", department: "IPD", category: "Admission", price: 1500 },
  { id: "RATE-MAT-BED", name: "Maternity room per day", department: "IPD", category: "Room", price: 2400 },
  { id: "RATE-GYN-BED", name: "Gynaecology room per day", department: "IPD", category: "Room", price: 2000 },
  { id: "RATE-POST-BED", name: "Postnatal room per day", department: "IPD", category: "Room", price: 1800 },
  { id: "RATE-NORMAL", name: "Normal delivery package", department: "Labour Room", category: "Package", price: 18000 },
  { id: "RATE-CAESAREAN", name: "Caesarean delivery package", department: "Labour Room", category: "Package", price: 42000 },
  { id: "RATE-NEWBORN", name: "Newborn care", department: "Newborn Care", category: "Care", price: 1600 },
  { id: "RATE-VISIT", name: "Inpatient doctor visit", department: "IPD", category: "Consultation", price: 700 }
];
export const initialStockItems: StockItem[] = [
  { id: "ST-101", name: "Sample medicine entry", category: "Medicine", unit: "tablet", reorderLevel: 20, batches: [{ id: "BT-101", code: "DEMO-M01", expiry: "2028-12-31", quantity: 120, purchasePrice: 8, sellingPrice: 12 }] },
  { id: "ST-102", name: "Demo antiseptic solution", category: "Medicine", unit: "bottle", reorderLevel: 8, batches: [{ id: "BT-102", code: "DEMO-M02", expiry: "2028-06-30", quantity: 24, purchasePrice: 45, sellingPrice: 70 }] },
  { id: "ST-103", name: "Sterile gloves", category: "Surgical consumable", unit: "pair", reorderLevel: 30, batches: [{ id: "BT-103", code: "DEMO-S01", expiry: "2028-10-31", quantity: 90, purchasePrice: 18, sellingPrice: 25 }] },
  { id: "ST-104", name: "Sample collection tube", category: "Laboratory supply", unit: "piece", reorderLevel: 25, batches: [{ id: "BT-104", code: "DEMO-L01", expiry: "2029-01-31", quantity: 75, purchasePrice: 12, sellingPrice: 18 }] },
  { id: "ST-105", name: "Portable monitor", category: "Medical equipment", unit: "unit", reorderLevel: 1, batches: [{ id: "BT-105", code: "DEMO-E01", quantity: 3, purchasePrice: 12500, sellingPrice: 0 }] },
  { id: "ST-106", name: "Patient file folder", category: "General supply", unit: "piece", reorderLevel: 20, batches: [{ id: "BT-106", code: "DEMO-G01", quantity: 60, purchasePrice: 14, sellingPrice: 0 }] }
];
export const initialDoctors: DoctorProfile[] = defaultDoctors.map((doctor, index) => ({ ...doctor, id: `DOC-${index + 1}`, department: doctor.specialization.includes("Maternity") ? "Maternity" : "Gynaecology", consultationFee: index === 0 ? 900 : 800, leaveDates: [], active: true }));
export const initialSettings: HospitalSettings = { name: hospital.name, logoPath: "", phone: hospital.phone, email: hospital.email, address: hospital.location, departments: ["OPD", "Gynaecology", "Antenatal Care", "IPD", "Laboratory", "Pharmacy"], wards: ["Maternity", "Gynaecology", "Postnatal"], wardCapacity: { Maternity: 12, Gynaecology: 8, Postnatal: 6 }, invoicePrefix: "INV", invoiceNote: "Fictional demonstration invoice", notifications: true, demoNotice: true };

export function upgradeDemoData(previous: Record<string, unknown>): DemoData {
  const seed = { labTests: initialLabTests, stockItems: initialStockItems, suppliers: [{ id: "SUP-101", name: "Demo Medical Supplies", phone: "90000 02001", category: "Medical supplies" }], stockMovements: [], pharmacySales: [], serviceRates: initialServiceRates, charges: [], payments: [], insuranceCases: [], expenses: [], doctors: initialDoctors, staff: [{ id: "EMP-101", name: "Aditi Shah", department: "Administration", designation: "Hospital Administrator", phone: "90000 03001", shift: "Day", status: "Active" as const, attendance: [] }], settings: initialSettings, role: "Administrator" as const };
  const old = previous as unknown as DemoData;
  const labReports: LabReport[] = (old.labReports ?? []).map(report => ({ ...report, status: (report.status as string) === "Ready" ? "Completed" : (report.status as string) === "Pending" ? "Requested" : report.status, requestedAt: report.requestedAt ?? new Date().toISOString(), testId: report.testId ?? initialLabTests.find(test => test.name.toLowerCase() === report.test.toLowerCase())?.id, price: report.price ?? initialLabTests.find(test => test.name.toLowerCase() === report.test.toLowerCase())?.price }));
  const payments: Payment[] = old.payments ?? (old.invoices ?? []).filter(invoice => invoice.paid > 0).map(invoice => ({ id: `PAY-${invoice.id}`, invoiceId: invoice.id, patientId: invoice.patientId, at: invoice.createdAt, amount: invoice.paid, method: "Cash" as const, kind: "Payment" as const }));
  return { ...seed, ...old, version: 4, labReports, payments, labTests: old.labTests ?? seed.labTests, stockItems: old.stockItems ?? seed.stockItems, suppliers: old.suppliers ?? seed.suppliers, stockMovements: old.stockMovements ?? [], pharmacySales: old.pharmacySales ?? [], serviceRates: old.serviceRates ?? seed.serviceRates, charges: old.charges ?? [], insuranceCases: old.insuranceCases ?? [], expenses: old.expenses ?? [], doctors: old.doctors ?? seed.doctors, staff: old.staff ?? seed.staff, settings: old.settings ? { ...seed.settings, ...old.settings, wardCapacity: old.settings.wardCapacity ?? seed.settings.wardCapacity } : seed.settings, role: old.role ?? seed.role };
}
