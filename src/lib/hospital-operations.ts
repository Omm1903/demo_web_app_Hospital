import { dateKey } from "@/lib/format";
import type { BillableCharge, DemoData, DoctorProfile, Expense, HospitalSettings, InsuranceCase, Invoice, LabReport, LabStatus, LabTest, PaymentMethod, PharmacySale, ServiceRate, StaffMember, StockBatch, StockCategory, StockItem, StockMovement, Supplier } from "@/lib/types";

const id = (prefix: string) => `${prefix}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
const now = () => new Date().toISOString();
const positive = (value: number, label: string) => { if (!Number.isFinite(value) || value <= 0) throw new Error(`Enter a valid ${label}.`); };
const nonNegative = (value: number, label: string) => { if (!Number.isFinite(value) || value < 0) throw new Error(`Enter a valid ${label}.`); };
const log = (data: DemoData, text: string, kind: DemoData["activities"][number]["kind"], recordId?: string) => [{ id: id("ACT"), at: now(), text, kind, role: data.role, actor: `Demo ${data.role}`, recordId }, ...data.activities];
const patientExists = (data: DemoData, patientId: string) => { if (!data.patients.some(patient => patient.id === patientId)) throw new Error("Choose a registered patient."); };
const rate = (data: DemoData, rateId: string) => data.serviceRates.find(item => item.id === rateId)?.price ?? 0;

export function addCharge(data: DemoData, input: Omit<BillableCharge, "id" | "at">) {
  patientExists(data, input.patientId);
  if (data.charges.some(charge => charge.sourceKey === input.sourceKey && !charge.voided)) return data;
  positive(input.quantity, "quantity"); nonNegative(input.unitPrice, "price");
  const charge: BillableCharge = { ...input, id: id("CHG"), at: now() };
  return { ...data, charges: [charge, ...data.charges], activities: log(data, `Charge recorded: ${charge.description}`, "billing", charge.id) };
}

export function syncRecordedCharges(data: DemoData): DemoData {
  let next = data;
  const put = (sourceKey: string, patientId: string, serviceId: string, description: string, department: string, at: string, admissionId?: string) => {
    if (!next.charges.some(charge => charge.sourceKey === sourceKey)) next = { ...next, charges: [{ id: `CHG-${sourceKey.replace(/[^a-z\d]+/gi, "-")}`, sourceKey, patientId, serviceId, description, department, admissionId, quantity: 1, unitPrice: rate(next, serviceId), at }, ...next.charges] };
  };
  data.consultations.filter(consultation => consultation.status === "Completed").forEach(consultation => {
    const appointment = data.appointments.find(item => item.id === consultation.appointmentId);
    const serviceId = appointment?.consultationType?.includes("Antenatal") ? "RATE-ANT" : data.patients.find(patient => patient.id === consultation.patientId)?.type === "Gynaecology" ? "RATE-GYN" : "RATE-OPD";
    put(`consultation:${consultation.id}`, consultation.patientId, serviceId, data.serviceRates.find(item => item.id === serviceId)?.name ?? "Consultation", "OPD", consultation.completedAt ?? consultation.startedAt);
  });
  data.antenatalVisits.forEach(visit => put(`antenatal:${visit.id}`, visit.patientId, "RATE-ANT", "Antenatal visit", "Antenatal Care", visit.at));
  data.admissions.forEach(admission => {
    put(`admission:${admission.id}`, admission.patientId, "RATE-IPD", "Admission", "IPD", admission.admittedAt, admission.id);
    const days = Math.max(1, Math.ceil((new Date(admission.dischargeAt ?? Date.now()).getTime() - new Date(admission.admittedAt).getTime()) / 86400000));
    const roomRate = admission.ward === "Maternity" ? "RATE-MAT-BED" : admission.ward === "Postnatal" ? "RATE-POST-BED" : "RATE-GYN-BED";
    for (let day = 0; day < days; day++) put(`room:${admission.id}:${day}`, admission.patientId, roomRate, `${admission.ward} room · day ${day + 1}`, "IPD", new Date(new Date(admission.admittedAt).getTime() + day * 86400000).toISOString(), admission.id);
  });
  data.deliveries.forEach(delivery => put(`delivery:${delivery.id}`, delivery.motherId, delivery.mode === "Caesarean" ? "RATE-CAESAREAN" : "RATE-NORMAL", `${delivery.mode} delivery package`, "Labour Room", delivery.at, delivery.admissionId));
  data.newborns.forEach(newborn => put(`newborn:${newborn.id}`, newborn.motherId, "RATE-NEWBORN", "Newborn care", "Newborn Care", newborn.bornAt, newborn.admissionId));
  data.labReports.filter(report => report.status !== "Cancelled").forEach(report => {
    const test = data.labTests.find(item => item.id === report.testId || item.name.toLowerCase() === report.test.toLowerCase());
    if (test && !next.charges.some(charge => charge.sourceKey === `lab:${report.id}`)) next = { ...next, charges: [{ id: `CHG-lab-${report.id}`, sourceKey: `lab:${report.id}`, patientId: report.patientId, admissionId: report.admissionId, serviceId: test.id, description: report.test, department: "Laboratory", quantity: 1, unitPrice: report.price ?? test.price, at: report.requestedAt }, ...next.charges] };
  });
  return next;
}

export function saveLabTest(data: DemoData, input: Pick<LabTest, "name" | "price" | "department">, testId?: string) {
  if (!input.name.trim()) throw new Error("Enter a test name."); nonNegative(input.price, "test price");
  const existing = data.labTests.find(test => test.id === testId);
  const test: LabTest = { id: existing?.id ?? id("TEST"), name: input.name.trim(), price: input.price, department: input.department || "Laboratory", active: true };
  return { ...data, labTests: existing ? data.labTests.map(item => item.id === test.id ? test : item) : [test, ...data.labTests], activities: log(data, `Laboratory catalogue updated: ${test.name}`, "administration", test.id) };
}
export function requestLab(data: DemoData, input: { patientId: string; testId: string; consultationId?: string; admissionId?: string }) {
  patientExists(data, input.patientId);
  const test = data.labTests.find(item => item.id === input.testId && item.active); if (!test) throw new Error("Select an available test.");
  if (input.consultationId && !data.consultations.some(item => item.id === input.consultationId && item.patientId === input.patientId)) throw new Error("The consultation does not match this patient.");
  if (input.admissionId && !data.admissions.some(item => item.id === input.admissionId && item.patientId === input.patientId)) throw new Error("The admission does not match this patient.");
  const report: LabReport = { id: id("L"), patientId: input.patientId, test: test.name, testId: test.id, price: test.price, consultationId: input.consultationId, admissionId: input.admissionId, status: "Requested", requestedAt: now() };
  return { ...data, labReports: [report, ...data.labReports], activities: log(data, `Laboratory request: ${test.name}`, "laboratory", report.id) };
}
const labNext: Record<LabStatus, LabStatus[]> = { Requested: ["Sample Collected", "Cancelled"], "Sample Collected": ["Processing", "Cancelled"], Processing: ["Completed", "Cancelled"], Completed: [], Cancelled: [] };
export function updateLab(data: DemoData, reportId: string, status: LabStatus, detail = "") {
  const current = data.labReports.find(item => item.id === reportId); if (!current) throw new Error("Test request not found.");
  if (!labNext[current.status].includes(status)) throw new Error(`Cannot change ${current.status} to ${status}.`);
  if (status === "Completed" && !detail.trim()) throw new Error("Enter the manually recorded result.");
  const reports = data.labReports.map(item => item.id === reportId ? { ...item, status, collectedAt: status === "Sample Collected" ? now() : item.collectedAt, sampleNote: status === "Sample Collected" ? detail.trim() : item.sampleNote, result: status === "Completed" ? detail.trim() : item.result, completedAt: status === "Completed" ? now() : item.completedAt } : item);
  return { ...data, labReports: reports, charges: status === "Cancelled" ? data.charges.map(charge => charge.sourceKey === `lab:${reportId}` && !charge.invoiceId ? { ...charge, voided: true } : charge) : data.charges, activities: log(data, `Laboratory ${current.test}: ${status}`, "laboratory", reportId) };
}

export function saveSupplier(data: DemoData, input: Omit<Supplier, "id">) {
  if (!input.name.trim()) throw new Error("Enter a supplier name.");
  const supplier: Supplier = { ...input, id: id("SUP"), name: input.name.trim() };
  return { ...data, suppliers: [supplier, ...data.suppliers], activities: log(data, `Supplier added: ${supplier.name}`, "inventory", supplier.id) };
}
export function saveStockItem(data: DemoData, input: { name: string; category: StockCategory; unit: string; reorderLevel: number; supplierId?: string }) {
  if (!input.name.trim() || !input.unit.trim()) throw new Error("Enter item name and unit."); nonNegative(input.reorderLevel, "reorder level");
  if (data.stockItems.some(item => item.name.toLowerCase() === input.name.trim().toLowerCase())) throw new Error("This item already exists.");
  const item: StockItem = { ...input, id: id("ST"), name: input.name.trim(), batches: [] };
  return { ...data, stockItems: [item, ...data.stockItems], activities: log(data, `Inventory item added: ${item.name}`, "inventory", item.id) };
}
export function stockIn(data: DemoData, input: { itemId: string; code: string; expiry?: string; quantity: number; purchasePrice: number; sellingPrice: number; supplierId?: string; note?: string }) {
  const item = data.stockItems.find(entry => entry.id === input.itemId); if (!item) throw new Error("Choose an inventory item.");
  if (!input.code.trim()) throw new Error("Enter a batch code."); positive(input.quantity, "quantity"); nonNegative(input.purchasePrice, "purchase price"); nonNegative(input.sellingPrice, "selling price");
  if (input.expiry && input.expiry < dateKey(new Date())) throw new Error("The batch has already expired.");
  const existing = item.batches.find(batch => batch.code.toLowerCase() === input.code.toLowerCase());
  const batchId = existing?.id ?? id("BT");
  const batches = existing ? item.batches.map(batch => batch.id === batchId ? { ...batch, quantity: batch.quantity + input.quantity, purchasePrice: input.purchasePrice, sellingPrice: input.sellingPrice, expiry: input.expiry } : batch) : [{ id: batchId, code: input.code.trim(), expiry: input.expiry, quantity: input.quantity, purchasePrice: input.purchasePrice, sellingPrice: input.sellingPrice }, ...item.batches];
  const movement: StockMovement = { id: id("MOV"), itemId: item.id, batchId, at: now(), quantity: input.quantity, type: "Purchase", supplierId: input.supplierId, note: input.note };
  return { ...data, stockItems: data.stockItems.map(entry => entry.id === item.id ? { ...entry, batches } : entry), stockMovements: [movement, ...data.stockMovements], activities: log(data, `${item.name}: ${input.quantity} ${item.unit} received`, "inventory", movement.id) };
}
export function moveStock(data: DemoData, input: { itemId: string; batchId: string; quantity: number; type: "Stock in" | "Stock out" | "Adjustment" | "Allocation"; department?: string; note?: string }) {
  const item = data.stockItems.find(entry => entry.id === input.itemId); const batch = item?.batches.find(entry => entry.id === input.batchId);
  if (!item || !batch) throw new Error("Choose an item and batch.");
  if (!Number.isFinite(input.quantity) || input.quantity === 0 || (input.type !== "Adjustment" && input.quantity < 0)) throw new Error("Enter a valid quantity.");
  const delta = input.type === "Stock in" ? input.quantity : input.type === "Adjustment" ? input.quantity : -input.quantity;
  if (batch.quantity + delta < 0) throw new Error("Insufficient stock in this batch.");
  if (input.type === "Allocation" && !input.department) throw new Error("Choose an allocation department.");
  const movement: StockMovement = { ...input, id: id("MOV"), at: now(), quantity: delta };
  return { ...data, stockItems: data.stockItems.map(entry => entry.id === item.id ? { ...entry, batches: entry.batches.map(value => value.id === batch.id ? { ...value, quantity: value.quantity + delta } : value) } : entry), stockMovements: [movement, ...data.stockMovements], activities: log(data, `${item.name}: ${input.type.toLowerCase()} ${Math.abs(delta)} ${item.unit}`, "inventory", movement.id) };
}
export function dispenseMedicine(data: DemoData, input: { patientId: string; consultationId: string; itemId: string; batchId: string; quantity: number }) {
  patientExists(data, input.patientId);
  const consultation = data.consultations.find(entry => entry.id === input.consultationId && entry.patientId === input.patientId);
  const item = data.stockItems.find(entry => entry.id === input.itemId && entry.category === "Medicine");
  const batch = item?.batches.find(entry => entry.id === input.batchId);
  if (!consultation || !item || !batch || !consultation.medicines.some(medicine => medicine.name.toLowerCase() === item.name.toLowerCase())) throw new Error("Select a prescribed medicine and its batch.");
  positive(input.quantity, "dispensing quantity"); if (!Number.isInteger(input.quantity)) throw new Error("Use whole units for dispensing.");
  if (batch.expiry && batch.expiry < dateKey(new Date())) throw new Error("This batch has expired.");
  if (batch.quantity < input.quantity) throw new Error("Insufficient stock in this batch.");
  const sale: PharmacySale = { ...input, id: id("SALE"), at: now(), unitPrice: batch.sellingPrice };
  const movement: StockMovement = { id: id("MOV"), itemId: item.id, batchId: batch.id, at: sale.at, quantity: -input.quantity, type: "Dispense", note: `Prescription ${consultation.id}` };
  const updated = { ...data, stockItems: data.stockItems.map(entry => entry.id === item.id ? { ...entry, batches: entry.batches.map(value => value.id === batch.id ? { ...value, quantity: value.quantity - input.quantity } : value) } : entry), pharmacySales: [sale, ...data.pharmacySales], stockMovements: [movement, ...data.stockMovements], activities: log(data, `${item.name} dispensed for ${input.patientId}`, "pharmacy", sale.id) };
  return addCharge(updated, { sourceKey: `pharmacy:${sale.id}`, patientId: sale.patientId, description: item.name, department: "Pharmacy", quantity: sale.quantity, unitPrice: sale.unitPrice });
}

export function saveRate(data: DemoData, input: Omit<ServiceRate, "id">, rateId?: string) {
  if (!input.name.trim() || !input.department.trim() || !input.category.trim()) throw new Error("Complete the service details."); nonNegative(input.price, "service price");
  const current = data.serviceRates.find(item => item.id === rateId);
  const item: ServiceRate = { ...input, id: current?.id ?? id("RATE"), name: input.name.trim() };
  return { ...data, serviceRates: current ? data.serviceRates.map(rate => rate.id === item.id ? item : rate) : [item, ...data.serviceRates], activities: log(data, `Service rate updated: ${item.name}`, "administration", item.id) };
}
export function editCharge(data: DemoData, chargeId: string, changes: Pick<BillableCharge, "description" | "quantity" | "unitPrice">) {
  const charge = data.charges.find(item => item.id === chargeId); if (!charge) throw new Error("Charge not found.");
  const invoice = data.invoices.find(item => item.id === charge.invoiceId);
  if (invoice && invoice.status !== "Draft") throw new Error("Finalized charges cannot be edited.");
  positive(changes.quantity, "quantity"); nonNegative(changes.unitPrice, "price");
  if (!changes.description.trim()) throw new Error("Enter a service description.");
  const charges = data.charges.map(item => item.id === chargeId ? { ...item, ...changes, description: changes.description.trim() } : item);
  const invoices = invoice ? data.invoices.map(item => item.id === invoice.id ? { ...item, amount: Math.max(0, charges.filter(value => value.invoiceId === item.id && !value.voided).reduce((sum, value) => sum + value.quantity * value.unitPrice, 0) - (item.discount ?? 0)) } : item) : data.invoices;
  return { ...data, charges, invoices, activities: log(data, `Charge corrected: ${charge.id}`, "billing", charge.id) };
}
export function createInvoice(data: DemoData, patientId: string, chargeIds: string[], discount = 0, admissionId?: string) {
  patientExists(data, patientId); nonNegative(discount, "discount");
  const selected = data.charges.filter(charge => chargeIds.includes(charge.id) && charge.patientId === patientId && !charge.invoiceId && !charge.voided);
  if (selected.length !== chargeIds.length || !selected.length) throw new Error("Select unbilled charges for this patient.");
  const gross = selected.reduce((sum, charge) => sum + charge.quantity * charge.unitPrice, 0); if (discount > gross) throw new Error("Discount cannot exceed charges.");
  const sequence = Math.max(500, ...data.invoices.map(invoice => Number(invoice.id.match(/(\d+)$/)?.[1] ?? 0))) + 1;
  const invoice: Invoice = { id: `${data.settings.invoicePrefix || "INV"}-${sequence}`, patientId, amount: gross - discount, paid: 0, createdAt: now(), description: selected.map(charge => charge.description).join(", "), chargeIds, discount, status: "Draft", admissionId };
  return { ...data, invoices: [invoice, ...data.invoices], charges: data.charges.map(charge => chargeIds.includes(charge.id) ? { ...charge, invoiceId: invoice.id } : charge), activities: log(data, `Draft invoice ${invoice.id} created`, "billing", invoice.id) };
}
export function finalizeInvoice(data: DemoData, invoiceId: string) {
  const invoice = data.invoices.find(item => item.id === invoiceId); if (!invoice || invoice.status !== "Draft") throw new Error("Choose a draft invoice.");
  return { ...data, invoices: data.invoices.map(item => item.id === invoiceId ? { ...item, status: "Finalized" as const, finalizedAt: now() } : item), activities: log(data, `Invoice ${invoiceId} finalized`, "billing", invoiceId) };
}
export function recordPayment(data: DemoData, invoiceId: string, amount: number, method: PaymentMethod, kind: "Payment" | "Advance" = "Payment", reference = "") {
  const invoice = data.invoices.find(item => item.id === invoiceId); if (!invoice || invoice.status === "Cancelled") throw new Error("Choose an active invoice.");
  positive(amount, "payment amount"); if (amount > invoice.amount - invoice.paid) throw new Error("Payment exceeds the outstanding balance.");
  const payment = { id: id("PAY"), invoiceId, patientId: invoice.patientId, amount, method, kind, at: now(), reference };
  return { ...data, payments: [payment, ...data.payments], invoices: data.invoices.map(item => item.id === invoiceId ? { ...item, paid: item.paid + amount } : item), activities: log(data, `${kind} of ${amount} recorded for ${invoiceId}`, "billing", invoiceId) };
}
export function cancelInvoice(data: DemoData, invoiceId: string, refundMethod?: PaymentMethod) {
  const invoice = data.invoices.find(item => item.id === invoiceId); if (!invoice || invoice.status === "Cancelled") throw new Error("Invoice is already cancelled.");
  if (invoice.paid > 0 && !refundMethod) throw new Error("Choose a method for the recorded refund.");
  const refund = invoice.paid > 0 ? { id: id("PAY"), invoiceId, patientId: invoice.patientId, amount: invoice.paid, method: refundMethod!, kind: "Refund" as const, at: now() } : null;
  return { ...data, invoices: data.invoices.map(item => item.id === invoiceId ? { ...item, status: "Cancelled" as const, cancelledAt: now(), paid: 0 } : item), payments: refund ? [refund, ...data.payments] : data.payments, charges: data.charges.map(charge => charge.invoiceId === invoiceId ? { ...charge, invoiceId: undefined } : charge), activities: log(data, `Invoice ${invoiceId} cancelled${refund ? " and refund recorded" : ""}`, "billing", invoiceId) };
}
export function saveInsurance(data: DemoData, input: Omit<InsuranceCase, "id">, caseId?: string) {
  patientExists(data, input.patientId); nonNegative(input.estimatedApproved, "approved estimate");
  if (!input.provider.trim() || !input.policyNumber.trim()) throw new Error("Enter provider and policy details.");
  const record: InsuranceCase = { ...input, id: caseId ?? id("TPA") };
  return { ...data, insuranceCases: caseId ? data.insuranceCases.map(item => item.id === caseId ? record : item) : [record, ...data.insuranceCases], activities: log(data, `Insurance case updated for ${input.patientId}`, "billing", record.id) };
}
export function recordExpense(data: DemoData, input: Omit<Expense, "id" | "at">) {
  positive(input.amount, "expense amount"); if (!input.description.trim()) throw new Error("Enter an expense description.");
  const expense: Expense = { ...input, id: id("EXP"), at: now() };
  return { ...data, expenses: [expense, ...data.expenses], activities: log(data, `Expense recorded: ${expense.description}`, "billing", expense.id) };
}
export function saveDoctor(data: DemoData, input: DoctorProfile) {
  if (!input.name.trim() || !input.specialization.trim() || !input.department.trim() || !input.availableDays.length) throw new Error("Complete the doctor profile and working days.");
  nonNegative(input.consultationFee, "consultation fee");
  if (!Number.isInteger(input.durationMinutes) || input.durationMinutes < 10 || input.workStart >= input.workEnd || input.availableDays.some(day => !Number.isInteger(day) || day < 0 || day > 6) || input.unavailable.some(slot => slot.start >= slot.end)) throw new Error("Enter valid working hours and time slots.");
  if (data.doctors.some(item => item.id !== input.id && item.name.toLowerCase() === input.name.trim().toLowerCase())) throw new Error("A doctor with this name already exists.");
  const original = data.doctors.find(item => item.id === input.id);
  if (original && original.name !== input.name && data.appointments.some(item => item.doctor === original.name)) throw new Error("A doctor with appointments cannot be renamed.");
  const doctor = { ...input, id: input.id || id("DOC") };
  return { ...data, doctors: data.doctors.some(item => item.id === doctor.id) ? data.doctors.map(item => item.id === doctor.id ? doctor : item) : [doctor, ...data.doctors], activities: log(data, `Doctor schedule updated: ${doctor.name}`, "administration", doctor.id) };
}
export function saveStaff(data: DemoData, input: StaffMember) {
  if (!input.name.trim() || !input.department.trim() || !input.designation.trim()) throw new Error("Complete the staff record.");
  const staff = { ...input, id: input.id || id("EMP") };
  return { ...data, staff: data.staff.some(item => item.id === staff.id) ? data.staff.map(item => item.id === staff.id ? staff : item) : [staff, ...data.staff], activities: log(data, `Staff record updated: ${staff.name}`, "administration", staff.id) };
}
export function markAttendance(data: DemoData, staffId: string, date: string, present: boolean) {
  if (!data.staff.some(item => item.id === staffId)) throw new Error("Staff member not found.");
  return { ...data, staff: data.staff.map(item => item.id === staffId ? { ...item, attendance: [{ date, present }, ...item.attendance.filter(record => record.date !== date)] } : item), activities: log(data, `Attendance recorded for ${staffId}`, "administration", staffId) };
}
export function saveSettings(data: DemoData, settings: HospitalSettings) {
  if (!settings.name.trim() || !settings.invoicePrefix.trim()) throw new Error("Enter the hospital name and invoice prefix.");
  if (!settings.wards.length || settings.wards.some(ward => !Number.isInteger(settings.wardCapacity[ward]) || settings.wardCapacity[ward] < 1 || settings.wardCapacity[ward] > 100)) throw new Error("Enter each ward with 1 to 100 beds.");
  if (new Set(settings.wards.map(ward => ward.toLowerCase())).size !== settings.wards.length) throw new Error("Ward names must be unique.");
  if (settings.wards.some(ward => !/^[A-Za-z][A-Za-z ]*$/.test(ward))) throw new Error("Use letters and spaces for ward names.");
  if (data.admissions.some(admission => admission.status !== "Discharged" && (!settings.wardCapacity[admission.ward] || Number(admission.bed.split("-").at(-1)) > settings.wardCapacity[admission.ward]))) throw new Error("An occupied bed would be removed. Discharge or transfer that patient first.");
  return { ...data, settings, activities: log(data, "Hospital settings updated", "administration") };
}
export const stockQuantity = (item: StockItem) => item.batches.reduce((sum, batch) => sum + batch.quantity, 0);
export const isExpiring = (batch: StockBatch, days = 60) => !!batch.expiry && batch.expiry >= dateKey(new Date()) && batch.expiry <= dateKey(new Date(Date.now() + days * 86400000));
export function financialMetrics(data: DemoData, date = new Date()) {
  const today = dateKey(date), month = today.slice(0, 7);
  const active = data.invoices.filter(invoice => invoice.status !== "Cancelled");
  const collections = data.payments.filter(payment => dateKey(new Date(payment.at)) === today).reduce((sum, payment) => sum + (payment.kind === "Refund" ? -payment.amount : payment.amount), 0);
  const monthlyCollections = data.payments.filter(payment => payment.at.slice(0, 7) === month).reduce((sum, payment) => sum + (payment.kind === "Refund" ? -payment.amount : payment.amount), 0);
  const monthlyExpenses = data.expenses.filter(expense => expense.at.slice(0, 7) === month).reduce((sum, expense) => sum + expense.amount, 0);
  return { collections, monthlyCollections, monthlyExpenses, billed: active.reduce((sum, invoice) => sum + invoice.amount, 0), monthlyBilled: active.filter(invoice => invoice.createdAt.slice(0, 7) === month).reduce((sum, invoice) => sum + invoice.amount, 0), outstanding: active.reduce((sum, invoice) => sum + Math.max(0, invoice.amount - invoice.paid), 0), surplus: monthlyCollections - monthlyExpenses };
}
