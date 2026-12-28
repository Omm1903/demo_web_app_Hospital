"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Bell, CalendarDays, ChevronDown, ChevronLeft, ChevronRight, FlaskConical, Menu, Search, X, RotateCcw } from "lucide-react";
import { hospital } from "@/config/hospital";
import { AppearanceTrigger, ColorModeToggle } from "@/components/appearance-settings";
import { navigationGroups } from "@/config/navigation";
import { canAccess, moduleCapability, roles } from "@/config/permissions";
import { useDemo } from "@/lib/demo-store";
import { dashboardMetrics } from "@/lib/demo-service";
import { formatDate, initials } from "@/lib/format";
import { Button, Card, cn, Modal } from "@/components/ui/primitives";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data, ready, reset, setRole } = useDemo();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [closedGroups, setClosedGroups] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [showDemoNotice, setShowDemoNotice] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<string | null>(null);
  const role = data.role;
  const slug = pathname.startsWith("/modules/") ? pathname.split("/")[2] : "";
  const capability = pathname.startsWith("/clinical/") ? "clinical" : moduleCapability[slug];
  const allowed = !capability || canAccess(role, capability);
  const visibleGroups = navigationGroups.map(group => ({ ...group, items: group.items.filter(item => { const moduleSlug = item.href.startsWith("/modules/") ? item.href.split("/")[2] : ""; const required = moduleCapability[moduleSlug]; return !required || canAccess(role, required); }) })).filter(group => group.items.length);
  const results = useMemo(() => search.trim().length > 1 ? data.patients.filter(p => `${p.name} ${p.id} ${p.phone}`.toLowerCase().includes(search.trim().toLowerCase())).slice(0, 6) : [], [search, data.patients]);
  const metrics = dashboardMetrics(data);
  const patient = data.patients.find(p => p.id === selectedPatient);
  const toggleGroup = (label: string) => setClosedGroups(g => g.includes(label) ? g.filter(x => x !== label) : [...g, label]);
  useEffect(() => { const timer = window.setTimeout(() => setShowDemoNotice(localStorage.getItem("aarogya-demo-notice-dismissed") !== "1"), 0); return () => window.clearTimeout(timer); }, []);
  return <div className="app-frame">
    {mobileOpen && <button className="fixed inset-0 z-30 bg-[#102B3D]/40 lg:hidden" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
    <aside className={cn("sidebar", collapsed && "sidebar-collapsed", mobileOpen && "sidebar-mobile-open")} aria-label="Main navigation">
      <div className="sidebar-brand">{data.settings.logoPath ? <Image className="phase-hospital-logo" src={data.settings.logoPath} alt={`${data.settings.name} logo`} width={44} height={44} unoptimized /> : <div className="brand-mark">{data.settings.name.charAt(0)}<span /></div>}<div className="brand-copy"><strong>{data.settings.name.split(" ")[0]}</strong><small>HOSPITAL DEMO</small></div><Button className="ml-auto lg:hidden" variant="ghost" size="icon" aria-label="Close menu" onClick={() => setMobileOpen(false)}><X size={20} /></Button></div>
      <div className="sidebar-scroll">
        <div className="sidebar-section-title">WORKSPACE</div>
        {visibleGroups.map(group => <div className="nav-group" key={group.label}><button type="button" className="nav-group-heading" onClick={() => toggleGroup(group.label)} aria-expanded={!closedGroups.includes(group.label)}><span>{group.label}</span><ChevronDown size={14} className={cn("transition-transform", closedGroups.includes(group.label) && "-rotate-90")} /></button>{!closedGroups.includes(group.label) && <div className="nav-items">{group.items.map(item => { const Icon = item.icon; const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(`${item.href}/`)); return <Link key={item.href} href={item.href} title={item.label} onClick={() => setMobileOpen(false)} className={cn("nav-link", active && "nav-link-active")} aria-current={active ? "page" : undefined}><Icon size={18} strokeWidth={1.9} /><span>{item.label}</span>{!("live" in item) && <span className="nav-planned" aria-label="Planned module">Soon</span>}</Link>; })}</div>}</div>)}
      </div>
      <div className="sidebar-bottom"><div className="sidebar-demo"><span className="demo-dot" /> <span>{hospital.demoIndicator}</span></div>{hospital.developerLogoPath && <Image className="developer-logo" src={hospital.developerLogoPath} alt="Enclecta Ventures LLP" width={1254} height={1254} unoptimized />}<div className="powered"><strong>{hospital.developerLabel}</strong></div></div>
      <button type="button" className="collapse-toggle hidden lg:flex" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} onClick={() => setCollapsed(!collapsed)}>{collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}</button>
    </aside>
    <div className={cn("main-area", collapsed && "main-area-expanded")}>
      <header className="topbar"><div className="topbar-left"><Button className="lg:hidden" variant="ghost" size="icon" aria-label="Open menu" onClick={() => setMobileOpen(true)}><Menu size={22} /></Button><div className="topbar-identity"><span className="mobile-brand-mark lg:hidden">{data.settings.name.charAt(0)}</span><div><strong>{data.settings.name}</strong><small>{data.settings.address}</small></div></div><span className="interactive-pill"><span className="demo-dot"/>{hospital.demoIndicator}</span></div>
        <div className="topbar-right"><ColorModeToggle/><div className={cn("global-search", mobileSearchOpen && "mobile-search-open")}><button type="button" className="search-trigger md:hidden" aria-label="Search patients" onClick={() => { setMobileSearchOpen(!mobileSearchOpen); setSearchOpen(true); }}><Search size={19} /></button><Search size={18} className="search-desktop-icon" /><input aria-label="Search patients" placeholder="Search patient name, ID or phone" value={search} onChange={e => { setSearch(e.target.value); setSearchOpen(true); }} onFocus={() => setSearchOpen(true)} onKeyDown={e => { if (e.key === "Escape") { setSearchOpen(false); setMobileSearchOpen(false); } }} />{search && <button aria-label="Clear search" onClick={() => setSearch("")}><X size={16} /></button>}{searchOpen && search.trim().length > 1 && <div className="search-popover" role="listbox">{results.length ? results.map(p => <button key={p.id} role="option" aria-selected={false} onClick={() => { setSelectedPatient(p.id); setSearchOpen(false); setMobileSearchOpen(false); }}><span className="avatar-small">{initials(p.name)}</span><span><strong>{p.name}</strong><small>{p.id} · {p.type}</small></span></button>) : <p>No patients found</p>}</div>}</div><div className="topbar-date hidden xl:flex"><CalendarDays size={17} />{formatDate(new Date().toISOString(), { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</div><div className="header-popover-wrap"><Button variant="ghost" size="icon" aria-label="Notifications" aria-expanded={noticeOpen} disabled={!data.settings.notifications} onClick={() => { setNoticeOpen(!noticeOpen); setProfileOpen(false); }}><Bell size={20} />{metrics.pendingLabs.length > 0 && <span className="notification-dot" />}</Button>{noticeOpen && <Card className="header-popover"><div className="popover-heading"><strong>Notifications</strong><span>{metrics.pendingLabs.length} pending</span></div>{metrics.pendingLabs.length ? metrics.pendingLabs.map(l => <div className="notice-row" key={l.id}><FlaskConical size={17} /><span><strong>Lab report pending</strong><small>{data.patients.find(p => p.id === l.patientId)?.name} · {l.test}</small></span></div>) : <p className="empty-popover">You&apos;re all caught up.</p>}</Card>}</div><div className="header-popover-wrap"><button className="profile-trigger" aria-label="User profile" aria-expanded={profileOpen} onClick={() => { setProfileOpen(!profileOpen); setNoticeOpen(false); }}><span className="profile-avatar">AS</span><span className="profile-text"><strong>Aditi Shah</strong><small>{role}</small></span><ChevronDown size={15} /></button>{profileOpen && <Card className="header-popover profile-popover"><div className="popover-heading"><strong>Demo profile</strong></div><p className="px-4 pb-2 text-sm text-[#627887]">Switch role to preview the staff context.</p><div className="profile-appearance"><ColorModeToggle showLabel/><AppearanceTrigger/></div>{roles.map(r => <button key={r} className={cn("role-option", role === r && "role-option-active")} onClick={() => { setRole(r); setProfileOpen(false); }}>{r}{role === r && <span>Current</span>}</button>)}{role === "Administrator" && <button className="role-option border-t border-[#E9EEF1] text-[#A33D4A]" onClick={() => { setProfileOpen(false); setResetOpen(true); }}><RotateCcw size={16} />Reset demo data</button>}</Card>}</div></div>
      </header>
      {showDemoNotice && data.settings.demoNotice && <div className="global-demo-notice" role="status"><span>{hospital.demoNotice}</span><button aria-label="Dismiss demo notice" onClick={() => { localStorage.setItem("aarogya-demo-notice-dismissed","1"); setShowDemoNotice(false); }}><X size={18}/></button></div>}
      <main className="content-area">{allowed ? children : <Card className="clinical-card"><h1>Access limited in this demo role</h1><p>Switch to a role with access to this module to explore its workflows.</p><Button variant="secondary" onClick={() => setRole("Administrator")}>Switch to Administrator</Button></Card>}</main>
    </div>
    <Modal open={!!patient} onOpenChange={() => setSelectedPatient(null)} title={patient?.name ?? "Patient"} description="Fictional demonstration record"><div className="patient-detail-grid"><div><span>Patient ID</span><strong>{patient?.id}</strong></div><div><span>Age</span><strong>{patient?.age} years</strong></div><div><span>Department</span><strong>{patient?.type}</strong></div><div><span>Phone</span><strong>{patient?.phone}</strong></div></div><div className="mt-5 flex justify-end gap-2"><Button variant="secondary" onClick={() => setSelectedPatient(null)}>Close</Button>{patient && <Link className="button-link-primary" href={`/modules/patients/${patient.id}`} onClick={() => setSelectedPatient(null)}>View profile</Link>}</div></Modal>
    <Modal open={resetOpen} onOpenChange={setResetOpen} title="Reset demo data?" description="This will replace all changes made in this browser with the original fictional records."><div className="flex justify-end gap-2"><Button variant="secondary" onClick={() => setResetOpen(false)}>Keep changes</Button><Button variant="danger" onClick={() => { reset(); setResetOpen(false); }}>Reset data</Button></div></Modal>
    {!ready && <span className="sr-only" role="status">Loading demo data</span>}
  </div>;
}
