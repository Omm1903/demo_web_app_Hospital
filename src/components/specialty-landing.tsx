"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowRight, Building2, X } from "lucide-react";
import { Button } from "@/components/ui/primitives";
import { ColorModeToggle } from "@/components/appearance-settings";
import { hospital } from "@/config/hospital";
import { maternityDemoRoute, specialties, type Specialty } from "@/config/specialties";

function SpecialtyCardContent({ specialty }: { specialty: Specialty }) {
  const Icon = specialty.icon;
  const available = specialty.status === "available";
  return <>
    <span className={`specialty-icon specialty-icon-${specialty.tone}`}><Icon size={23} strokeWidth={1.8} aria-hidden="true" /></span>
    <span className={`specialty-status ${available ? "specialty-status-live" : ""}`}>{available ? "Interactive Demo" : "Coming Soon"}</span>
    <strong className="specialty-name">{specialty.name}</strong>
    <span className="specialty-description">{specialty.description}</span>
    <span className={`specialty-card-action ${available ? "specialty-card-action-live" : ""}`}>{available ? "Explore Demo" : "View details"}<ArrowRight size={17} aria-hidden="true" /></span>
  </>;
}

export function SpecialtyLanding() {
  const [selected, setSelected] = useState<Specialty | null>(null);
  const ModalIcon = selected?.icon;
  return <div className="specialty-landing">
    <div className="specialty-container">
      <header className="specialty-header"><Link href="/" className="specialty-brand" aria-label="Enclecta Healthcare Solutions home"><Image src={hospital.developerLogoPath!} alt="Enclecta Ventures LLP" width={1254} height={1254} priority unoptimized /><span>Enclecta Healthcare Solutions</span></Link><ColorModeToggle showLabel/></header>
      <main><div className="specialty-hero"><p className="specialty-eyebrow">ENCLECTA HEALTHCARE SOLUTIONS</p><h1>Healthcare Solutions</h1><p className="specialty-intro">Explore interactive hospital and clinic demos designed around your care teams.</p><p className="specialty-demo-note">Fictional records only. Please do not enter real patient information.</p>
        <section className="specialty-featured" aria-labelledby="venus-demo-heading"><span className="specialty-featured-icon"><Building2 size={27} aria-hidden="true"/></span><div><p className="specialty-featured-label">INTEGRATED HOSPITAL DEMO</p><h2 id="venus-demo-heading">6Venus Fertility &amp; Urology Hospital</h2><p>Explore IVF, gynaecology, maternity, urology, diagnostics and hospital operations in one workspace.</p></div><Link href="/demo/6venus" className="button-link-primary specialty-featured-action">Open 6Venus Demo <ArrowRight size={17} aria-hidden="true"/></Link></section>
      </div>
        <section className="specialty-section" aria-labelledby="specialty-heading"><div className="specialty-section-head"><div><h2 id="specialty-heading">Select Your Specialty</h2><p>Choose a specialty to explore its software experience.</p></div></div>
          <div className="specialty-grid">{specialties.map(specialty => specialty.status === "available" && specialty.route ? <Link key={specialty.id} href={specialty.route} className="specialty-card specialty-card-live" aria-label={`${specialty.name}: Explore Demo`}><SpecialtyCardContent specialty={specialty}/></Link> : <button key={specialty.id} type="button" className="specialty-card" aria-haspopup="dialog" aria-label={`${specialty.name}: Coming Soon`} onClick={() => setSelected(specialty)}><SpecialtyCardContent specialty={specialty}/></button>)}</div>
        </section></main>
      <footer className="specialty-footer"><span>Developed by Enclecta Ventures LLP</span><span>Specialty focused healthcare software demos</span></footer>
    </div>
    <Dialog.Root open={!!selected} onOpenChange={open => { if (!open) setSelected(null); }}><Dialog.Portal><Dialog.Overlay className="specialty-modal-overlay" /><Dialog.Content className="specialty-modal"><div className="specialty-modal-top"><span className={`specialty-icon specialty-icon-${selected?.tone ?? "teal"}`}>{ModalIcon && <ModalIcon size={24} strokeWidth={1.8} aria-hidden="true" />}</span><Dialog.Close asChild><Button variant="ghost" size="icon" aria-label="Close specialty details"><X size={20}/></Button></Dialog.Close></div><span className="specialty-status">Coming Soon</span><Dialog.Title>{selected?.name} Management System</Dialog.Title><Dialog.Description>Our specialized interactive demo is coming soon. Enclecta can develop a customized solution based on your hospital or clinic&apos;s requirements.</Dialog.Description><div className="specialty-modal-actions"><Link href={maternityDemoRoute} className="button-link-primary" onClick={() => setSelected(null)}>Explore Available Demo<ArrowRight size={17}/></Link><Dialog.Close asChild><Button variant="secondary">Back to Specialties</Button></Dialog.Close></div></Dialog.Content></Dialog.Portal></Dialog.Root>
  </div>;
}
