"use client";

import { useState } from "react";
import { Card } from "@/components/ui/primitives";
import { useOrthopaedics } from "@/lib/orthopaedics-store";

export const formText = (form: FormData, key: string) => String(form.get(key) ?? "").trim();
export function useOrthopaedicsAction() {
  const [feedback, setFeedback] = useState("");
  const run = (action: () => void, success: string) => {
    try { action(); setFeedback(success); return true; }
    catch (error) { setFeedback(error instanceof Error ? error.message : "Could not save this demo record."); return false; }
  };
  return { feedback, run };
}
export function OrthopaedicsNotice({ message }: { message: string }) { return message ? <p className="dental-feedback" role="status">{message}</p> : null; }
export function OrthopaedicsHeading({ title, description, tour }: { title: string; description: string; tour?: string }) { return <div className="dental-heading" data-ortho-tour={tour}><div><p className="eyebrow">ORTHOPAEDICS DEMO</p><h1>{title}</h1><p>{description}</p></div></div>; }
export function OrthopaedicsCard({ title, children, tour }: { title: string; children: React.ReactNode; tour?: string }) { return <Card className="dental-card" data-ortho-tour={tour}><h2>{title}</h2>{children}</Card>; }
export function OrthopaedicsPatientSelect({ name = "patientId", value, onChange }: { name?: string; value?: string; onChange?: (value: string) => void }) {
  const { data } = useOrthopaedics();
  return <label className="dental-field"><span>Patient</span><select name={name} value={value} onChange={event => onChange?.(event.target.value)} required><option value="">Select patient</option>{data.patients.map(item => <option value={item.id} key={item.id}>{item.name} · {item.id}</option>)}</select></label>;
}
