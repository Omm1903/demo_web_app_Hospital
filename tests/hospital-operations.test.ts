import assert from "node:assert/strict";
import test from "node:test";
import { seedDemoData } from "../src/lib/demo-service";
import { cancelInvoice, createInvoice, dispenseMedicine, editCharge, finalizeInvoice, financialMetrics, moveStock, recordExpense, recordPayment, requestLab, saveRate, stockIn, syncRecordedCharges, updateLab } from "../src/lib/hospital-operations";

test("laboratory request follows sample, processing and manual reporting", () => {
  let data = seedDemoData();
  data = requestLab(data, { patientId: "P-1044", testId: "TEST-CBC" });
  const report = data.labReports[0];
  assert.equal(report.status, "Requested");
  data = updateLab(data, report.id, "Sample Collected", "Sample received");
  data = updateLab(data, report.id, "Processing");
  assert.throws(() => updateLab(data, report.id, "Completed"), /result/i);
  data = updateLab(data, report.id, "Completed", "Doctor-entered demonstration result");
  assert.equal(data.labReports.find(item => item.id === report.id)?.result, "Doctor-entered demonstration result");
  data = syncRecordedCharges(data);
  assert.equal(data.charges.filter(charge => charge.sourceKey === `lab:${report.id}`).length, 1);
  assert.equal(syncRecordedCharges(data).charges.length, data.charges.length);
});

test("pharmacy and inventory share batches and prevent negative or expired dispensing", () => {
  let data = seedDemoData();
  const prescribedName = data.consultations.find(entry => entry.id === "C-101")?.medicines[0]?.name;
  const item = data.stockItems.find(entry => entry.name === prescribedName)!;
  const batch = item.batches[0];
  const before = batch.quantity;
  data = dispenseMedicine(data, { patientId: "P-1042", consultationId: "C-101", itemId: item.id, batchId: batch.id, quantity: 3 });
  assert.equal(data.stockItems.find(entry => entry.id === item.id)?.batches[0].quantity, before - 3);
  assert.equal(data.charges.find(charge => charge.sourceKey === `pharmacy:${data.pharmacySales[0].id}`)?.quantity, 3);
  assert.throws(() => dispenseMedicine(data, { patientId: "P-1042", consultationId: "C-101", itemId: item.id, batchId: batch.id, quantity: before }), /Insufficient/);
  assert.throws(() => moveStock(data, { itemId: item.id, batchId: batch.id, quantity: before, type: "Stock out" }), /Insufficient/);
  data = stockIn(data, { itemId: item.id, code: "NEW-BATCH", expiry: "2028-01-01", quantity: 10, purchasePrice: 5, sellingPrice: 9 });
  assert.equal(data.stockItems.find(entry => entry.id === item.id)?.batches.find(entry => entry.code === "NEW-BATCH")?.quantity, 10);
});

test("draft invoices consolidate unique charges and payments change collections", () => {
  let data = seedDemoData();
  const charges = data.charges.filter(charge => charge.patientId === "P-1044" && !charge.invoiceId).slice(0, 2);
  assert.equal(charges.length, 2);
  data = createInvoice(data, "P-1044", charges.map(charge => charge.id), 100);
  const invoice = data.invoices[0];
  assert.equal(invoice.amount, charges.reduce((sum, charge) => sum + charge.quantity * charge.unitPrice, 0) - 100);
  assert.throws(() => createInvoice(data, "P-1044", [charges[0].id]), /unbilled/i);
  data = finalizeInvoice(data, invoice.id);
  data = recordPayment(data, invoice.id, 250, "UPI");
  assert.equal(data.invoices.find(item => item.id === invoice.id)?.paid, 250);
  assert.throws(() => recordPayment(data, invoice.id, invoice.amount, "Cash"), /outstanding/i);
});

test("rate changes leave historical charges intact and partial payments stay outstanding", () => {
  let data = seedDemoData();
  const oldCharge = data.charges.find(charge => charge.sourceKey === "consultation:C-101")!;
  const oldPrice = oldCharge.unitPrice;
  const oldRate = data.serviceRates.find(rate => rate.id === oldCharge.serviceId)!;
  data = saveRate(data, { name: oldRate.name, department: oldRate.department, category: oldRate.category, price: oldRate.price + 500 }, oldRate.id);
  assert.equal(data.charges.find(charge => charge.id === oldCharge.id)?.unitPrice, oldPrice);
  data = createInvoice(data, oldCharge.patientId, [oldCharge.id]);
  const invoice = data.invoices[0];
  data = editCharge(data, oldCharge.id, { description: "Reviewed consultation", quantity: 1, unitPrice: oldPrice + 100 });
  assert.equal(data.invoices.find(item => item.id === invoice.id)?.amount, oldPrice + 100);
  data = finalizeInvoice(data, invoice.id);
  assert.throws(() => editCharge(data, oldCharge.id, { description: "Late edit", quantity: 1, unitPrice: 1 }), /Finalized/);
  data = recordPayment(data, invoice.id, 200, "Card");
  assert.equal(data.invoices.find(item => item.id === invoice.id)!.amount - data.invoices.find(item => item.id === invoice.id)!.paid, oldPrice - 100);
  assert.ok(financialMetrics(data).outstanding > 0);
  data = recordExpense(data, { category: "Operations", description: "Demo utility expense", amount: 50, method: "Cash" });
  assert.equal(financialMetrics(data).monthlyExpenses, 50);
  data = cancelInvoice(data, invoice.id, "Cash");
  assert.equal(data.payments.find(payment => payment.invoiceId === invoice.id && payment.kind === "Refund")?.amount, 200);
  assert.equal(data.invoices.find(item => item.id === invoice.id)?.status, "Cancelled");
});
