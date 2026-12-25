"use client";

import Link from "next/link";
import { Card } from "@/components/ui/primitives";
import { useDemo } from "@/lib/demo-store";
import { formatDate } from "@/lib/format";

export function PatientClinicalHistory({ patientId }: { patientId:string }) {
  const {data}=useDemo();const consultations=data.consultations.filter(c=>c.patientId===patientId);const pregnancies=data.pregnancies.filter(p=>p.patientId===patientId);const admissions=data.admissions.filter(a=>a.patientId===patientId);const newborns=data.newborns.filter(n=>n.motherId===patientId);
  return <>
    <Card className="profile-section"><h2>Consultations & prescriptions</h2>{consultations.map(c=><Link className="clinical-mini clinical-mini-link" key={c.id} href={`/clinical/consultation/${c.appointmentId}`}><strong>{formatDate(c.startedAt)} · {c.doctor} · {c.status}</strong><span>{c.diagnosis||c.complaints||"Draft"} · {c.medicines.length} medicine entries</span></Link>)}{!consultations.length&&<p className="record-empty">No consultation records yet.</p>}</Card>
    {pregnancies.length>0&&<Card className="profile-section"><h2>Pregnancy & antenatal history</h2>{pregnancies.map(p=><Link className="clinical-mini clinical-mini-link" key={p.id} href={`/clinical/pregnancy/${p.id}`}><strong>{p.id} · {p.status} · EDD {p.edd}</strong><span>{data.antenatalVisits.filter(v=>v.pregnancyId===p.id).length} visits · {p.highRisk?"Doctor-marked high risk":"No high-risk mark"}</span></Link>)}</Card>}
    <Card className="profile-section"><h2>Admission, delivery & newborn history</h2>{admissions.map(a=><div className="clinical-mini" key={a.id}><Link href={`/clinical/admission/${a.id}`}>{a.id} · {a.ward} · {a.status??"Active"}</Link><span>Admitted {formatDate(a.admittedAt)}{a.dischargeAt?` · Discharged ${formatDate(a.dischargeAt)}`:""}</span>{data.deliveries.filter(d=>d.admissionId===a.id).map(d=><Link key={d.id} href={`/clinical/delivery/${a.id}`}>Delivery {d.id} · {d.mode}</Link>)}</div>)}{newborns.map(n=><Link className="clinical-mini clinical-mini-link" key={n.id} href={`/clinical/newborn/${n.id}`}><strong>Newborn {n.id} · {n.gender}</strong><span>Born {formatDate(n.bornAt)} · {n.birthWeight}</span></Link>)}{!admissions.length&&<p className="record-empty">No admissions recorded yet.</p>}</Card>
  </>;
}
