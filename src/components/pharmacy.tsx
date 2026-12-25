"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { ClinicalCard, ClinicalHeading, EmptyClinical } from "@/components/clinical-ui";
import { Badge, Button, Card, Input, Select } from "@/components/ui/primitives";
import { stockQuantity, isExpiring } from "@/lib/hospital-operations";
import { useDemo } from "@/lib/demo-store";
import { dateKey, formatCurrency, formatDate } from "@/lib/format";

export function PharmacyDashboard() {
  const { data, services } = useDemo();
  const [consultationId, setConsultationId] = useState("");
  const [itemId, setItemId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const run = (action: () => void, success: string) => { try { action(); setError(""); setMessage(success); } catch (cause) { setMessage(""); setError(cause instanceof Error ? cause.message : "Unable to save this record."); } };
  const consultation = data.consultations.find(item => item.id === consultationId);
  const prescribed = data.stockItems.filter(item => item.category === "Medicine" && consultation?.medicines.some(medicine => medicine.name.toLowerCase() === item.name.toLowerCase()));
  const item = data.stockItems.find(entry => entry.id === itemId);
  const medicines = data.stockItems.filter(entry => entry.category === "Medicine");
  const today = dateKey(new Date());
  const pending = data.consultations.filter(entry => entry.medicines.length && !entry.medicines.every(medicine => data.pharmacySales.some(sale => sale.consultationId === entry.id && data.stockItems.find(stock => stock.id === sale.itemId)?.name.toLowerCase() === medicine.name.toLowerCase())));
  const stats = [
    ["Pending prescriptions", pending.length],
    ["Today's sales", formatCurrency(data.pharmacySales.filter(sale => sale.at.slice(0, 10) === today).reduce((sum, sale) => sum + sale.quantity * sale.unitPrice, 0))],
    ["Low-stock medicines", medicines.filter(entry => stockQuantity(entry) <= entry.reorderLevel).length],
    ["Expiring medicines", medicines.filter(entry => entry.batches.some(batch => isExpiring(batch))).length]
  ] as const;
  const dispense = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); const form = event.currentTarget; const values = new FormData(form); run(() => services.dispenseMedicine({ patientId: consultation?.patientId ?? "", consultationId, itemId, batchId: String(values.get("batchId") ?? ""), quantity: Number(values.get("quantity")) }), "Medicine dispensed and stock deducted. The charge is ready for billing."); form.reset(); };
  return <AppShell><div className="clinical-page"><ClinicalHeading eyebrow="HOSPITAL SERVICES" title="Pharmacy" description="Dispense doctor-recorded prescriptions from available batches." tour="pharmacy-overview" action={<Link href="/modules/inventory" className="button-link-secondary">Manage medicine stock</Link>} />
    <div className="clinical-stats">{stats.map(([label, value]) => <Card key={label}><span>{label}</span><strong>{value}</strong></Card>)}</div>
    {message && <p className="clinical-success" role="status">{message}</p>}{error && <p className="form-error" role="alert">{error}</p>}
    <div className="clinical-two"><ClinicalCard title="Dispense prescription" tour="pharmacy-dispense"><form className="clinical-form" onSubmit={dispense}><div className="clinical-form-grid"><label className="clinical-field"><span>Prescription</span><Select value={consultationId} onChange={event => { setConsultationId(event.target.value); setItemId(""); }} required><option value="">Select consultation</option>{data.consultations.filter(entry => entry.medicines.length).map(entry => <option key={entry.id} value={entry.id}>{entry.id} · {data.patients.find(patient => patient.id === entry.patientId)?.name}</option>)}</Select></label><label className="clinical-field"><span>Prescribed medicine</span><Select value={itemId} onChange={event => setItemId(event.target.value)} required><option value="">Select medicine</option>{prescribed.map(entry => <option key={entry.id} value={entry.id}>{entry.name}</option>)}</Select></label><label className="clinical-field"><span>Available batch</span><Select name="batchId" key={itemId} required><option value="">Select batch</option>{item?.batches.filter(batch => batch.quantity > 0 && (!batch.expiry || batch.expiry >= today)).map(batch => <option key={batch.id} value={batch.id}>{batch.code} · {batch.quantity} in stock · {formatCurrency(batch.sellingPrice)}</option>)}</Select></label><label className="clinical-field"><span>Quantity</span><Input name="quantity" type="number" min="1" step="1" required /></label></div><Button type="submit">Dispense and record charge</Button></form><p>Only medicines entered by the doctor can be dispensed. The selected batch determines the selling price.</p></ClinicalCard>
      <ClinicalCard title="Medicine catalogue"><div className="clinical-list">{medicines.map(entry => <div className="clinical-row" key={entry.id}><div><strong>{entry.name}</strong><span>{stockQuantity(entry)} {entry.unit} available · reorder at {entry.reorderLevel}</span><span>{entry.batches.map(batch => `${batch.code}: ${batch.quantity}${batch.expiry ? ` · expires ${batch.expiry}` : ""}`).join(" | ")}</span></div><Badge tone={stockQuantity(entry) <= entry.reorderLevel ? "warning" : "success"}>{stockQuantity(entry) <= entry.reorderLevel ? "Low stock" : "In stock"}</Badge></div>)}</div></ClinicalCard></div>
    <ClinicalCard title="Pending prescriptions"><div className="clinical-list">{pending.map(entry => <div className="clinical-row" key={entry.id}><div><strong>{data.patients.find(patient => patient.id === entry.patientId)?.name} · {entry.id}</strong><span>{entry.medicines.map(medicine => medicine.name).join(", ")}</span></div><Link className="button-link-secondary" href={`/clinical/consultation/${entry.appointmentId}`}>View consultation</Link></div>)}{!pending.length && <EmptyClinical>No pending prescriptions.</EmptyClinical>}</div></ClinicalCard>
    <ClinicalCard title="Medicine sales history" tour="pharmacy-sales"><div className="clinical-list">{data.pharmacySales.map(sale => { const stock = data.stockItems.find(entry => entry.id === sale.itemId); const charge = data.charges.find(entry => entry.sourceKey === `pharmacy:${sale.id}`); return <div className="clinical-row" key={sale.id}><div><strong>{stock?.name} · {sale.quantity} {stock?.unit}</strong><span>{data.patients.find(patient => patient.id === sale.patientId)?.name} · {formatDate(sale.at)} · {sale.id}</span></div><strong>{formatCurrency(sale.quantity * sale.unitPrice)}</strong>{charge && !charge.invoiceId && <Button size="small" variant="secondary" onClick={() => run(() => services.createInvoice(sale.patientId, [charge.id]), "Draft pharmacy invoice created.")}>Create invoice</Button>}{charge?.invoiceId && <Link href="/modules/billing-payments" className="button-link-secondary">View billing</Link>}</div>; })}{!data.pharmacySales.length && <EmptyClinical>No medicines dispensed yet.</EmptyClinical>}</div></ClinicalCard>
    <p className="phase-note">Fictional demonstration records only. This screen does not suggest medicines, substitutions or dosages.</p>
  </div></AppShell>;
}
