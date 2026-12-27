"use client";

import { useState } from "react";
import { Badge, Button } from "@/components/ui/primitives";
import { useOrthopaedics } from "@/lib/orthopaedics-store";
import { dateKey, formatDate } from "@/lib/format";
import { formText, OrthopaedicsCard, OrthopaedicsHeading, OrthopaedicsNotice, useOrthopaedicsAction } from "@/components/orthopaedics/ui";

export function OrthopaedicsProcedures() {
  const { data, actions } = useOrthopaedics(); const { feedback, run } = useOrthopaedicsAction();
  const [patientId, setPatientId] = useState(data.patients[0]?.id ?? "");
  const consultations = data.consultations.filter(item => item.patientId === patientId);
  const create = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const form = new FormData(event.currentTarget);
    if (run(() => actions.procedure({ patientId, doctorId: formText(form, "doctorId"), consultationId: formText(form, "consultationId") || undefined, title: formText(form, "title"), scheduledAt: new Date(`${formText(form, "scheduledAt")}T12:00:00`).toISOString(), note: formText(form, "note") }), "Procedure record created.")) event.currentTarget.reset();
  };
  return <div className="dental-page" data-ortho-tour="procedures"><OrthopaedicsHeading title="Procedure records" description="Track procedures entered by the care team. This demo does not suggest or interpret treatments."/><OrthopaedicsNotice message={feedback}/>
    <OrthopaedicsCard title="Record a planned procedure"><form className="dental-form" onSubmit={create}><div className="dental-form-grid"><label className="dental-field"><span>Patient</span><select value={patientId} onChange={event => setPatientId(event.target.value)} required>{data.patients.map(item => <option value={item.id} key={item.id}>{item.name} · {item.id}</option>)}</select></label><label className="dental-field"><span>Doctor</span><select name="doctorId" required>{data.doctors.map(item => <option value={item.id} key={item.id}>{item.name}</option>)}</select></label><label className="dental-field"><span>Related consultation</span><select name="consultationId" key={patientId}><option value="">No consultation linked</option>{consultations.map(item => <option value={item.id} key={item.id}>{item.id} · {formatDate(item.at)}</option>)}</select></label><label className="dental-field"><span>Recorded date</span><input name="scheduledAt" type="date" defaultValue={dateKey(new Date())} required/></label><label className="dental-field dental-full"><span>Clinician-entered procedure name</span><input name="title" required/></label><label className="dental-field dental-full"><span>Record note</span><textarea name="note" rows={2}/></label></div><Button type="submit">Save procedure</Button></form></OrthopaedicsCard>
    <OrthopaedicsCard title="Procedure progress"><div className="dental-list">{data.procedures.toReversed().map(item => <article className="dental-record" key={item.id}><div className="dental-row"><div><strong>{item.title} · {item.id}</strong><p>{data.patients.find(patient => patient.id === item.patientId)?.name} · {data.doctors.find(doctor => doctor.id === item.doctorId)?.name} · {formatDate(item.scheduledAt)}</p></div><Badge tone={item.status === "Completed" ? "success" : item.status === "In progress" ? "warning" : "info"}>{item.status}</Badge></div><p>{item.note || "No progress note entered."}</p>{item.consultationId && <p className="dental-help-text">Linked consultation: {item.consultationId}</p>}{item.status === "Planned" && <Button variant="secondary" onClick={() => run(() => actions.procedureStatus(item.id, "In progress", item.note), "Procedure marked in progress.")}>Start recorded procedure</Button>}{item.status === "In progress" && <form className="dental-form" onSubmit={event => { event.preventDefault(); const form = new FormData(event.currentTarget); run(() => actions.procedureStatus(item.id, "Completed", formText(form, "note")), "Procedure completed."); }}><label className="dental-field"><span>Clinician completion note</span><textarea name="note" rows={2} required/></label><Button type="submit">Mark completed</Button></form>}</article>)}</div></OrthopaedicsCard>
  </div>;
}
