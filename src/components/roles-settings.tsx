"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { AppearanceSettings } from "@/components/appearance-settings";
import { ClinicalCard, ClinicalHeading, stringValue } from "@/components/clinical-ui";
import { Badge, Button, Card, Input } from "@/components/ui/primitives";
import { hospital } from "@/config/hospital";
import { rolePermissions, roles } from "@/config/permissions";
import { useDemo } from "@/lib/demo-store";
import { formatDate } from "@/lib/format";

export function RolesDashboard() {
  const { data, setRole } = useDemo();
  return <AppShell><div className="clinical-page"><ClinicalHeading eyebrow="ADMINISTRATION" title="Roles & Permissions" description="Preview how the demo changes for each hospital role." tour="role-switching" />
    <Card className="clinical-card"><h2>Simulated access only</h2><p>Role switching changes this browser&apos;s visible navigation and available demo actions. It is not production authentication or authorization.</p></Card>
    <ClinicalCard title="Switch demo role"><div className="phase-role-grid">{roles.map(role => <button type="button" key={role} className={`phase-role-card ${data.role === role ? "phase-role-active" : ""}`} onClick={() => setRole(role)} aria-pressed={data.role === role}><strong>{role}</strong><span>{rolePermissions[role].map(value => value.replaceAll("_", " ")).join(" · ")}</span><Badge tone={data.role === role ? "success" : "neutral"}>{data.role === role ? "Current role" : "Preview role"}</Badge></button>)}</div></ClinicalCard>
    <ClinicalCard title="Recent demo activity" tour="activity-history"><div className="clinical-list">{data.activities.slice(0, 35).map(item => <div className="clinical-row" key={item.id}><div><strong>{item.text}</strong><span>{formatDate(item.at)} · {item.actor ?? "Demo staff"} · {item.role ?? "Unspecified role"}{item.recordId ? ` · ${item.recordId}` : ""}</span></div></div>)}</div></ClinicalCard>
  </div></AppShell>;
}

export function SettingsDashboard() {
  const { data, services } = useDemo();
  const [logoPath, setLogoPath] = useState(data.settings.logoPath);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const save = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); const values = new FormData(event.currentTarget); const departments = stringValue(values, "departments").split("\n").map(value => value.trim()).filter(Boolean); const wardEntries = stringValue(values, "wards").split("\n").map(value => value.trim()).filter(Boolean).map(value => value.split(":").map(part => part.trim())); const wards = wardEntries.map(entry => entry[0]); const wardCapacity = Object.fromEntries(wardEntries.map(entry => [entry[0], Number(entry[1])])); try { services.saveSettings({ name: stringValue(values, "name"), logoPath, phone: stringValue(values, "phone"), email: stringValue(values, "email"), address: stringValue(values, "address"), departments, wards, wardCapacity, invoicePrefix: stringValue(values, "invoicePrefix"), invoiceNote: stringValue(values, "invoiceNote"), notifications: values.get("notifications") === "on", demoNotice: values.get("demoNotice") === "on" }); setError(""); setMessage("Hospital settings saved in this browser."); } catch (cause) { setMessage(""); setError(cause instanceof Error ? cause.message : "Unable to save settings."); } };
  const uploadLogo = (file?: File) => { if (!file) return; if (file.size > 300_000) { setError("Choose a logo under 300 KB for local storage."); return; } const reader = new FileReader(); reader.onload = () => { if (typeof reader.result === "string") { setLogoPath(reader.result); setError(""); } }; reader.readAsDataURL(file); };
  return <AppShell><div className="clinical-page"><ClinicalHeading eyebrow="ADMINISTRATION" title="Hospital Settings" description="Customize the fictional hospital while preserving Enclecta branding." tour="hospital-settings" />
    {message && <p className="clinical-success" role="status">{message}</p>}{error && <p className="form-error" role="alert">{error}</p>}
    <div className="clinical-two"><ClinicalCard title="Hospital identity and preferences"><form className="clinical-form" onSubmit={save}><div className="clinical-form-grid"><label className="clinical-field"><span>Hospital name</span><Input name="name" defaultValue={data.settings.name} required /></label><label className="clinical-field"><span>Hospital logo (local image)</span><Input type="file" accept="image/png,image/jpeg,image/svg+xml" onChange={event => uploadLogo(event.target.files?.[0])} /></label><label className="clinical-field"><span>Phone</span><Input name="phone" type="tel" defaultValue={data.settings.phone} /></label><label className="clinical-field"><span>Email</span><Input name="email" type="email" defaultValue={data.settings.email} /></label><label className="clinical-field"><span>Address</span><Input name="address" defaultValue={data.settings.address} /></label><label className="clinical-field"><span>Invoice prefix</span><Input name="invoicePrefix" defaultValue={data.settings.invoicePrefix} required /></label><label className="clinical-field"><span>Invoice note</span><Input name="invoiceNote" defaultValue={data.settings.invoiceNote} /></label><label className="clinical-field"><span>Departments (one per line)</span><textarea name="departments" className="form-control" rows={5} defaultValue={data.settings.departments.join("\n")} /></label><label className="clinical-field"><span>Wards and beds (Ward: count per line)</span><textarea name="wards" className="form-control" rows={5} defaultValue={data.settings.wards.map(ward => `${ward}: ${data.settings.wardCapacity[ward]}`).join("\n")} /></label></div><label className="clinical-checkbox"><input type="checkbox" name="notifications" defaultChecked={data.settings.notifications} />Show demo notifications</label><label className="clinical-checkbox"><input type="checkbox" name="demoNotice" defaultChecked={data.settings.demoNotice} />Show fictional data notice</label><Button type="submit">Save settings</Button></form></ClinicalCard>
      <ClinicalCard title="Branding and linked settings"><div className="phase-brand-preview"><strong>Hospital identity</strong>{logoPath ? <Image src={logoPath} alt="Custom hospital logo preview" width={90} height={90} unoptimized /> : <span className="phase-logo-placeholder">{data.settings.name.charAt(0)}</span>}<span>{data.settings.name}</span></div><div className="phase-brand-preview"><strong>Official developer identity</strong><Image src={hospital.developerLogoPath!} alt="Enclecta Ventures LLP" width={160} height={90} unoptimized /><span>{hospital.developer}</span></div><p>The official Enclecta Ventures LLP logo is separate from hospital branding and cannot be changed here.</p><div className="clinical-actions phase-extra-form"><Link href="/modules/doctors-staff" className="button-link-secondary">Doctor schedules and fees</Link><Link href="/modules/billing-payments" className="button-link-secondary">Service rate card</Link></div></ClinicalCard></div>
    <ClinicalCard title="Appearance"><AppearanceSettings/></ClinicalCard>
  </div></AppShell>;
}
