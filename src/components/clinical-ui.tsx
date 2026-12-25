"use client";

import Link from "next/link";
import { Card, Input, Select } from "@/components/ui/primitives";

export function ClinicalHeading({ eyebrow, title, description, action, tour }: { eyebrow: string; title: string; description?: string; action?: React.ReactNode; tour?: string }) {
  return <div className="page-heading module-heading" data-demo-tour={tour}><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1>{description && <p>{description}</p>}</div>{action}</div>;
}
export function ClinicalCard({ title, children, tour }: { title: string; children: React.ReactNode; tour?: string }) { return <Card className="clinical-card" data-demo-tour={tour}><h2>{title}</h2>{children}</Card>; }
export function ClinicalField({ label, name, value, type = "text", required = false, options, rows }: { label: string; name: string; value?: string | number; type?: string; required?: boolean; options?: string[] | {value:string;label:string}[]; rows?: number }) {
  const id = `clinical-${name}`;
  return <label className="clinical-field" htmlFor={id}><span>{label}{required && " *"}</span>{options ? <Select id={id} name={name} defaultValue={value ?? ""} required={required}><option value="">Select</option>{options.map(item => typeof item === "string" ? <option key={item} value={item}>{item}</option> : <option key={item.value} value={item.value}>{item.label}</option>)}</Select> : rows ? <textarea id={id} name={name} defaultValue={value ?? ""} rows={rows} className="form-control" required={required}/> : <Input id={id} name={name} defaultValue={value ?? ""} type={type} required={required}/>}</label>;
}
export function ClinicalLink({ href, children }: {href:string;children:React.ReactNode}) { return <Link href={href} className="button-link-secondary">{children}</Link>; }
export function EmptyClinical({ children }: {children:React.ReactNode}) { return <p className="clinical-empty">{children}</p>; }
export const stringValue = (form: FormData, key: string) => String(form.get(key) ?? "").trim();
export const patientLabel = (name: string | undefined, id: string) => `${name ?? "Patient"} · ${id}`;
