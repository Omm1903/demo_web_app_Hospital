"use client";

import { Card } from "@/components/ui/primitives";
import { useDental } from "@/lib/dental-store";
import { dentalPatientLabel } from "@/lib/dental-service";

export function DentalHeading({ title, description, tour }: { title: string; description: string; tour?: string }) {
  return <div className="dental-heading" data-dental-tour={tour}><div><p className="eyebrow">DENTAL DEMO</p><h1>{title}</h1><p>{description}</p></div></div>;
}
export function DentalCard({ title, children, tour }: { title: string; children: React.ReactNode; tour?: string }) { return <Card className="dental-card" data-dental-tour={tour}><h2>{title}</h2>{children}</Card>; }
export function DentalPatientSelect({ value, onChange, label = "Patient" }: { value: string; onChange: (id: string) => void; label?: string }) {
  const { data } = useDental();
  return <label className="dental-field"><span>{label}</span><select value={value} onChange={event => onChange(event.target.value)}><option value="">Select patient</option>{data.patients.map(patient => <option key={patient.id} value={patient.id}>{dentalPatientLabel(data, patient.id)}</option>)}</select></label>;
}
export function DentalEmpty({ children }: { children: React.ReactNode }) { return <p className="dental-empty">{children}</p>; }
export const formText = (form: FormData, name: string) => String(form.get(name) ?? "").trim();
