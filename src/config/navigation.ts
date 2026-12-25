import { Activity, Baby, BedDouble, CalendarDays, ChartNoAxesCombined, CreditCard, FlaskConical, Grid2X2, HeartPulse, LayoutDashboard, Package, Pill, Settings, ShieldCheck, Stethoscope, Users, UserRoundCog } from "lucide-react";
import { maternityDemoRoute } from "@/config/specialties";

export const navigationGroups = [
  { label: "OVERVIEW", items: [{ label: "Dashboard", href: maternityDemoRoute, icon: LayoutDashboard, live: true }, { label: "Explore Other Specialties", href: "/", icon: Grid2X2, live: true }] },
  { label: "PATIENT CARE", items: [{ label: "Patients", href: "/modules/patients", icon: Users, live: true }, { label: "Appointments", href: "/modules/appointments", icon: CalendarDays, live: true }, { label: "OPD", href: "/modules/opd", icon: Stethoscope, live: true }, { label: "IPD", href: "/modules/ipd", icon: BedDouble, live: true }] },
  { label: "MATERNITY & GYNAECOLOGY", items: [{ label: "Gynaecology", href: "/modules/gynaecology", icon: HeartPulse, live: true }, { label: "Antenatal Care", href: "/modules/antenatal-care", icon: Activity, live: true }, { label: "Labour Room", href: "/modules/labour-room", icon: Baby, live: true }, { label: "Postnatal Care", href: "/modules/postnatal-care", icon: Baby, live: true }, { label: "Newborn Care", href: "/modules/newborn-care", icon: Baby, live: true }] },
  { label: "HOSPITAL SERVICES", items: [{ label: "Laboratory", href: "/modules/laboratory", icon: FlaskConical, live: true }, { label: "Pharmacy", href: "/modules/pharmacy", icon: Pill, live: true }, { label: "Inventory", href: "/modules/inventory", icon: Package, live: true }] },
  { label: "FINANCE", items: [{ label: "Billing & Payments", href: "/modules/billing-payments", icon: CreditCard, live: true }, { label: "Reports & Analytics", href: "/modules/reports-analytics", icon: ChartNoAxesCombined, live: true }] },
  { label: "ADMINISTRATION", items: [{ label: "Doctors & Staff", href: "/modules/doctors-staff", icon: UserRoundCog, live: true }, { label: "Roles & Permissions", href: "/modules/roles-permissions", icon: ShieldCheck, live: true }, { label: "Settings", href: "/modules/settings", icon: Settings, live: true }] }
];
export const moduleNames: Record<string, string> = Object.fromEntries(navigationGroups.flatMap(g => g.items.filter(i => i.href.startsWith("/modules/")).map(i => [i.href.split("/").pop()!, i.label])));
