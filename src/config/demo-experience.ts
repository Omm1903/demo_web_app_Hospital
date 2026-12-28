import type { AppointmentStatus } from "@/lib/types";
import { ivfDemoRoute, maternityDemoRoute, orthopaedicsDemoRoute } from "@/config/specialties";

export type TourContext = { patientId: string; journeyId: string | null };
export type TourStep = {
  id: string;
  title: string;
  description: string;
  route: (context: TourContext) => string;
  target: string;
  actionStatus?: AppointmentStatus;
};

const appointmentRoute = () => "/modules/appointments";
const allDoctorSteps: TourStep[] = [
  { id: "dashboard", title: "Doctor's workspace", description: "Review today's care activity and open the patient workflows from your workspace.", route: () => maternityDemoRoute, target: '[data-demo-tour="role-dashboard"]' },
  { id: "register", title: "Register a patient", description: "Add a fictional patient here. You can also continue with a sample record.", route: () => "/modules/patients/new", target: '[data-demo-tour="patient-registration"] .form-section:first-child' },
  { id: "profile", title: "Patient profile", description: "Review patient details and visit history. Book a visit from this profile.", route: context => `/modules/patients/${context.patientId}`, target: '[data-demo-tour="patient-profile"]' },
  { id: "booking", title: "Book an appointment", description: "Choose a doctor and an open time. You may book a demo visit or continue.", route: context => `/modules/appointments/new?patient=${context.patientId}`, target: '[data-demo-tour="appointment-booking"] .form-section:first-child' },
  { id: "management", title: "Manage appointments", description: "Search, filter, reschedule and follow each appointment's progress here.", route: appointmentRoute, target: '[data-demo-tour="appointment-management"] .schedule-filters' },
  { id: "arrival", title: "Patient arrival", description: "Mark the patient as arrived. Try the highlighted action or select Next.", route: appointmentRoute, target: '[data-demo-tour="journey-action"]', actionStatus: "Arrived" },
  { id: "waiting", title: "Waiting queue", description: "Move the patient to the waiting queue for consultation.", route: appointmentRoute, target: '[data-demo-tour="journey-action"]', actionStatus: "Waiting" },
  { id: "consultation", title: "Start consultation", description: "Start the consultation when the doctor is ready.", route: appointmentRoute, target: '[data-demo-tour="journey-action"]', actionStatus: "In consultation" },
  { id: "complete", title: "Complete the visit", description: "Complete the appointment to finish this patient journey.", route: appointmentRoute, target: '[data-demo-tour="journey-action"]', actionStatus: "Completed" },
  { id: "opd", title: "Doctor queues", description: "See waiting patients and open a consultation from the OPD queue.", route: () => "/modules/opd", target: '[data-demo-tour="opd-queue"]' },
  { id: "consultation-notes", title: "Consultation workspace", description: "Review a fictional patient summary, notes and past consultations.", route: () => "/clinical/consultation/A-201", target: '[data-demo-tour="consultation-workspace"]' },
  { id: "digital-prescription", title: "Digital prescription", description: "Preview a doctor-entered prescription and print it with a demo watermark.", route: () => "/clinical/consultation/A-201", target: '[data-demo-tour="prescription-preview"]' },
  { id: "pregnancy-registration", title: "Pregnancy registration", description: "Register an existing maternity patient with recorded dates and a doctor.", route: () => "/modules/antenatal-care", target: '[data-demo-tour="pregnancy-registration"]' },
  { id: "antenatal-visit", title: "Antenatal visit", description: "Record observations and the next follow-up in a pregnancy record.", route: () => "/clinical/pregnancy/PR-101", target: '[data-demo-tour="antenatal-visit-form"]' },
  { id: "pregnancy-timeline", title: "Pregnancy timeline", description: "Follow recorded visits across the three trimesters.", route: () => "/clinical/pregnancy/PR-101", target: '[data-demo-tour="pregnancy-timeline"]' },
  { id: "admission", title: "Hospital admission", description: "Select an available ward bed and record the admission reason.", route: () => "/modules/ipd", target: '[data-demo-tour="admission-form"]' },
  { id: "beds", title: "Bed management", description: "See occupied and available beds by ward.", route: () => "/modules/ipd", target: '[data-demo-tour="bed-management"]' },
  { id: "delivery", title: "Delivery documentation", description: "Record doctor-entered delivery details for an admitted patient.", route: () => "/clinical/delivery/IP-301", target: '[data-demo-tour="delivery-form"]' },
  { id: "newborn", title: "Newborn registration", description: "Create linked newborn profiles after a delivery.", route: () => "/clinical/delivery/IP-304", target: '[data-demo-tour="newborn-registration"]' },
  { id: "discharge", title: "Discharge workflow", description: "Record the discharge summary and follow-up, then release the bed.", route: () => "/clinical/admission/IP-301", target: '[data-demo-tour="discharge-workflow"]' },
  { id: "laboratory", title: "Laboratory requests", description: "Request a test for a patient and follow it through collection and reporting.", route: () => "/modules/laboratory", target: '[data-demo-tour="lab-request"]' },
  { id: "lab-processing", title: "Test processing", description: "Update the sample and enter a result recorded by the care team.", route: () => "/modules/laboratory", target: '[data-demo-tour="lab-processing"]' },
  { id: "pharmacy", title: "Prescription dispensing", description: "Choose a doctor-recorded prescription and an in-stock batch.", route: () => "/modules/pharmacy", target: '[data-demo-tour="pharmacy-dispense"]' },
  { id: "inventory", title: "Inventory", description: "Receive stock and review movements by item and batch.", route: () => "/modules/inventory", target: '[data-demo-tour="inventory-movement"]' },
  { id: "billing", title: "Patient billing", description: "Select recorded services and prepare a patient invoice.", route: () => "/modules/billing-payments", target: '[data-demo-tour="patient-billing"]' },
  { id: "payments", title: "Payments", description: "Open an invoice to record a simulated payment and print a receipt.", route: () => "/modules/billing-payments", target: '[data-demo-tour="invoice-management"]' },
  { id: "reports", title: "Financial reports", description: "Compare billed revenue, collections, expenses and outstanding balances.", route: () => "/modules/reports-analytics", target: '[data-demo-tour="financial-reports"]' },
  { id: "doctor-schedules", title: "Doctor schedules", description: "Edit working hours, leave and consultation fees used for booking.", route: () => "/modules/doctors-staff", target: '[data-demo-tour="doctor-scheduling"]' },
  { id: "staff", title: "Staff management", description: "Review shifts, staff profiles and attendance.", route: () => "/modules/doctors-staff", target: '[data-demo-tour="staff-management"]' },
  { id: "roles", title: "Role switching", description: "Preview the hospital workspace for different demo roles.", route: () => "/modules/roles-permissions", target: '[data-demo-tour="role-switching"]' },
  { id: "settings", title: "Hospital settings", description: "Customize hospital details while Enclecta branding stays in place.", route: () => "/modules/settings", target: '[data-demo-tour="hospital-settings"]' }
];
export const tourSteps: TourStep[] = allDoctorSteps.filter(step => [
  "dashboard", "register", "profile", "booking", "management", "arrival", "waiting",
  "consultation", "complete", "pregnancy-timeline", "admission", "delivery", "newborn"
].includes(step.id));
export const ownerTourSteps: TourStep[] = [
  { id: "owner-overview", title: "Hospital overview", description: "See current visits, beds, collections and activity.", route: () => maternityDemoRoute, target: '[data-demo-tour="dashboard-overview"]' },
  { id: "owner-admissions", title: "Admissions and beds", description: "Review current admissions and bed availability by ward.", route: () => "/modules/ipd", target: '[data-demo-tour="bed-management"]' },
  { id: "owner-billing", title: "Patient billing", description: "Review recorded services and outstanding invoices.", route: () => "/modules/billing-payments", target: '[data-demo-tour="billing-overview"]' },
  { id: "owner-reports", title: "Financial visibility", description: "Compare billed revenue, collections and recorded expenses.", route: () => "/modules/reports-analytics", target: '[data-demo-tour="financial-reports"]' },
  { id: "owner-inventory", title: "Stock visibility", description: "Check low-stock items, purchases and stock movement.", route: () => "/modules/inventory", target: '[data-demo-tour="inventory-overview"]' },
  { id: "owner-staff", title: "People and schedules", description: "Review doctor availability, staff shifts and attendance.", route: () => "/modules/doctors-staff", target: '[data-demo-tour="doctors-staff-overview"]' },
  { id: "owner-settings", title: "Hospital administration", description: "Manage the hospital's demo identity and preferences.", route: () => "/modules/settings", target: '[data-demo-tour="hospital-settings"]' }
];
export const receptionistTourSteps: TourStep[] = [
  { id: "reception-registration", title: "Patient registration", description: "Register a fictional patient with clear contact details.", route: () => "/modules/patients/new", target: '[data-demo-tour="patient-registration"]' },
  { id: "reception-directory", title: "Patient directory", description: "Find a patient and open their visit history.", route: () => "/modules/patients", target: '[data-demo-tour="patient-directory"]' },
  { id: "reception-booking", title: "Appointment booking", description: "Choose an available doctor and time for a visit.", route: () => "/modules/appointments/new", target: '[data-demo-tour="appointment-booking"]' },
  { id: "reception-queue", title: "Daily appointment queue", description: "Record patient arrival and waiting status.", route: () => "/modules/appointments", target: '[data-demo-tour="appointment-management"]' },
  { id: "reception-billing", title: "Billing desk", description: "Review invoices and simulated payments.", route: () => "/modules/billing-payments", target: '[data-demo-tour="billing-overview"]' }
];

export const tourCompletionText = "You've explored the core hospital workflows. This system can be customized to suit your hospital's requirements.";

export type AssistantAction = { id: string; label: string; kind: "tour" | "owner-tour" | "receptionist-tour" | "route" | "modules" | "feedback" | "restart"; route?: string };
export const assistantQuickActions: AssistantAction[] = [
  { id: "guide", label: "Doctor's Journey", kind: "tour" },
  { id: "owner", label: "Hospital owner tour", kind: "owner-tour" },
  { id: "receptionist", label: "Receptionist tour", kind: "receptionist-tour" },
  { id: "register", label: "Register a patient", kind: "route", route: "/modules/patients/new" },
  { id: "book", label: "Book an appointment", kind: "route", route: "/modules/appointments/new" },
  { id: "modules", label: "Explore available modules", kind: "modules" },
  { id: "requirements", label: "Share requirements", kind: "feedback" },
  { id: "restart", label: "Restart guided tour", kind: "restart" }
];

export type HelpTopic = { keywords: string[]; response: string; route?: string; routeLabel?: string };
export const helpTopics: HelpTopic[] = [
  { keywords: ["symptom", "medication advice", "dose advice", "treatment advice", "diagnose", "medical advice"], response: "I can help you explore the software, but I can't provide medical advice." },
  { keywords: ["register", "new patient", "patient form"], response: "Open patient registration to add a fictional patient record.", route: "/modules/patients/new", routeLabel: "Open registration" },
  { keywords: ["prescription", "medicine entry"], response: "Doctors can enter medicines and print watermarked demo prescriptions from a consultation record.", route: "/modules/opd", routeLabel: "Open OPD" },
  { keywords: ["consultation", "opd", "doctor queue"], response: "The OPD queue shows waiting patients, drafts and completed consultations.", route: "/modules/opd", routeLabel: "Open OPD" },
  { keywords: ["pregnancy", "antenatal", "trimester", "follow-up visit"], response: "Antenatal Care tracks registered pregnancies, visits and follow-ups entered by the care team.", route: "/modules/antenatal-care", routeLabel: "Open antenatal care" },
  { keywords: ["admission", "bed", "inpatient", "ipd", "discharge"], response: "IPD shows ward beds, admissions and discharge records.", route: "/modules/ipd", routeLabel: "Open IPD" },
  { keywords: ["labour", "delivery", "birth"], response: "The Labour Room links delivery records to maternal admissions and newborn profiles.", route: "/modules/labour-room", routeLabel: "Open Labour Room" },
  { keywords: ["newborn", "baby", "vaccination", "feeding"], response: "Newborn Care shows profiles linked to maternal admissions and recorded follow-ups.", route: "/modules/newborn-care", routeLabel: "Open Newborn Care" },
  { keywords: ["postnatal", "maternal recovery"], response: "Postnatal Care stores recovery and nursing observations after delivery.", route: "/modules/postnatal-care", routeLabel: "Open Postnatal Care" },
  { keywords: ["lab", "test", "sample", "report result"], response: "Laboratory tracks requests, samples, manual results and patient report history.", route: "/modules/laboratory", routeLabel: "Open Laboratory" },
  { keywords: ["pharmacy", "dispense", "medicine stock"], response: "Pharmacy dispenses doctor-recorded prescriptions from available inventory batches and records charges.", route: "/modules/pharmacy", routeLabel: "Open Pharmacy" },
  { keywords: ["inventory", "stock", "supplier", "purchase"], response: "Inventory tracks item batches, suppliers, stock movements and low-stock alerts.", route: "/modules/inventory", routeLabel: "Open Inventory" },
  { keywords: ["bill", "invoice", "payment", "refund", "insurance"], response: "Billing brings recorded services into patient invoices and tracks simulated payments, refunds and insurance cases.", route: "/modules/billing-payments", routeLabel: "Open Billing" },
  { keywords: ["finance", "revenue", "expense", "report", "analytics"], response: "Reports separate billed revenue from collections and let you filter, print or export demo activity.", route: "/modules/reports-analytics", routeLabel: "Open Reports" },
  { keywords: ["staff", "shift", "attendance", "doctor schedule", "leave"], response: "Doctors & Staff manages schedules, leave, staff shifts and attendance.", route: "/modules/doctors-staff", routeLabel: "Open Doctors & Staff" },
  { keywords: ["role", "permission", "owner tour"], response: "Switch demo roles to preview the relevant hospital workspace and actions.", route: "/modules/roles-permissions", routeLabel: "Open Roles" },
  { keywords: ["setting", "hospital name", "branding", "logo"], response: "Hospital settings can be customized locally. The official Enclecta logo stays separate.", route: "/modules/settings", routeLabel: "Open Settings" },
  { keywords: ["book", "appointment", "schedule", "doctor", "slot"], response: "Choose a patient, doctor and available time to book an appointment.", route: "/modules/appointments/new", routeLabel: "Book an appointment" },
  { keywords: ["patient", "profile", "record"], response: "The Patients area lets you search records, open profiles and review visit history.", route: "/modules/patients", routeLabel: "Open Patients" },
  { keywords: ["dashboard", "overview", "statistics", "beds", "collections"], response: "The dashboard shows today's key hospital activity and quick actions.", route: maternityDemoRoute, routeLabel: "Open dashboard" },
  { keywords: ["module"], response: "Patient care, maternity, hospital services, finance and administration modules are interactive.", route: maternityDemoRoute, routeLabel: "Explore navigation" },
  { keywords: ["feedback", "requirement", "question", "customize"], response: "You can record requirements and questions locally in this assistant. They are not sent to Enclecta." },
  { keywords: ["tour", "guide", "help"], response: "Choose the Doctor's Journey or Hospital Owner's Journey to explore available workflows step by step." }
];

export function findHelpTopic(input: string): HelpTopic | null {
  const text = input.trim().toLowerCase();
  return helpTopics.find(topic => topic.keywords.some(keyword => text.includes(keyword))) ?? null;
}

export function contextHelp(pathname: string) {
  if (pathname.startsWith("/modules/laboratory")) return "Request tests, record samples and enter manual laboratory results here.";
  if (pathname.startsWith("/modules/pharmacy")) return "Dispense recorded prescriptions from available stock batches here.";
  if (pathname.startsWith("/modules/inventory")) return "Receive and adjust stock, review suppliers and check low-stock items here.";
  if (pathname.startsWith("/modules/billing-payments")) return "Prepare patient bills and record simulated payments, insurance and expenses here.";
  if (pathname.startsWith("/modules/reports-analytics")) return "Filter, print or export hospital and financial reports here.";
  if (pathname.startsWith("/modules/doctors-staff")) return "Manage doctor availability, staff profiles, shifts and attendance here.";
  if (pathname.startsWith("/modules/roles-permissions")) return "Switch simulated roles to preview relevant navigation and actions.";
  if (pathname.startsWith("/modules/settings")) return "Customize hospital details and demo preferences here.";
  if (pathname.startsWith("/modules/opd") || pathname.startsWith("/clinical/consultation")) return "Here you can start or resume a consultation, enter medicines and print a demo prescription.";
  if (pathname.startsWith("/modules/antenatal-care") || pathname.startsWith("/clinical/pregnancy")) return "Here you can register a pregnancy, record antenatal visits and review follow-ups.";
  if (pathname.startsWith("/modules/ipd") || pathname.startsWith("/clinical/admission")) return "Here you can admit patients, manage beds and record discharges.";
  if (pathname.startsWith("/modules/labour-room") || pathname.startsWith("/clinical/delivery")) return "Here you can record deliveries and register linked newborns.";
  if (pathname.startsWith("/modules/newborn-care") || pathname.startsWith("/clinical/newborn")) return "Here you can review newborn profiles and update recorded care.";
  if (pathname.startsWith("/modules/postnatal-care") || pathname.startsWith("/clinical/postnatal")) return "Here you can record postnatal recovery and follow-up details.";
  if (pathname.startsWith("/modules/patients")) return "On this screen, you can register a patient, search records or open a patient profile.";
  if (pathname.startsWith("/modules/appointments")) return "On this screen, you can book visits and move patients through the appointment journey.";
  return "I can guide you through the dashboard, patient records and appointments. Try a quick action below.";
}

export type DentalTourStep = { id: string; title: string; description: string; route: string; target: string };
export type OrthopaedicsTourStep = { title: string; description: string; route: string; target: string };
export type IvfTourStep = { title: string; description: string; route: string; target: string };
export const ivfTours = {
  doctor: [
    { title: "Fertility dashboard", description: "Review today's visits, active cycles and pending records.", route: ivfDemoRoute, target: "overview" },
    { title: "Cycle timeline", description: "Open a patient cycle and review milestones recorded by the team.", route: `${ivfDemoRoute}/cycles`, target: "cycles" },
    { title: "Procedure records", description: "Review linked planned and recorded procedures.", route: `${ivfDemoRoute}/procedures`, target: "procedures" }
  ],
  owner: [
    { title: "Centre activity", description: "Review operational metrics calculated from fictional records.", route: ivfDemoRoute, target: "overview" },
    { title: "Appointments", description: "Inspect specialist schedules and patient visits.", route: `${ivfDemoRoute}/appointments`, target: "appointments" },
    { title: "Billing", description: "Review linked invoices and simulated collections.", route: `${ivfDemoRoute}/billing`, target: "billing" }
  ],
  receptionist: [
    { title: "Patient registration", description: "Add a fictional profile and search existing records.", route: `${ivfDemoRoute}/patients`, target: "patients" },
    { title: "Book a visit", description: "Choose a patient, specialist and available time.", route: `${ivfDemoRoute}/appointments`, target: "appointments" }
  ],
  ivf: [
    { title: "Patient and cycle", description: "See how every cycle stays linked to a patient.", route: `${ivfDemoRoute}/cycles`, target: "cycles" },
    { title: "Embryology verification", description: "Follow entered observations and human verification history.", route: `${ivfDemoRoute}/embryology`, target: "embryology" },
    { title: "Scheduled procedures", description: "Review recorded milestones and upcoming procedures.", route: `${ivfDemoRoute}/procedures`, target: "procedures" }
  ]
} satisfies Record<string, IvfTourStep[]>;
export const ivfHelpTopics = [
  { words: ["patient", "register"], answer: "Register a fictional patient and search existing profiles here.", route: `${ivfDemoRoute}/patients` },
  { words: ["appointment", "book", "schedule"], answer: "Appointments checks specialist booking conflicts and follows the visit journey.", route: `${ivfDemoRoute}/appointments` },
  { words: ["cycle", "timeline", "milestone"], answer: "Cycles show clinician-entered milestones linked to each patient.", route: `${ivfDemoRoute}/cycles` },
  { words: ["embryology", "verify", "observation"], answer: "Embryology records preserve the entry and human verification history.", route: `${ivfDemoRoute}/embryology` },
  { words: ["procedure"], answer: "Procedures are linked to cycles and updated by staff.", route: `${ivfDemoRoute}/procedures` },
  { words: ["bill", "invoice", "payment"], answer: "Billing creates invoices from recorded procedures and stores simulated payments.", route: `${ivfDemoRoute}/billing` }
];

export const venusGuideJourneys = {
  ivf: { label: "IVF Patient Journey", steps: [
    { route: "/demo/6venus/patients", target: "venus-patients", title: "Patient profile", description: "Register a fictional patient. The new ID connects every subsequent record.", watch: "patients" },
    { route: "/demo/6venus/consultations", target: "venus-consult-form", title: "Consultation", description: "Enter a fictional clinician consultation.", watch: "records" },
    { route: "/demo/6venus/diagnostics", target: "venus-report-form", title: "Investigations", description: "Add a linked fictional investigation report.", watch: "records" },
    { route: "/demo/6venus/cycles", target: "venus-cycle-form", title: "Cycle registration", description: "Choose a patient and record a cycle. Staff decide and enter every milestone.", watch: "cycles" },
    { route: "/demo/6venus/cycles", target: "venus-milestone-form", title: "Monitoring and outcome", description: "Record a clinician milestone, then review the timeline.", watch: "milestones" },
    { route: "/demo/6venus/billing", target: "venus-procedure-form", title: "Procedure documentation", description: "Enter a fictional staff-documented fertility procedure.", watch: "procedures" },
    { route: "/demo/6venus/embryology", target: "venus-embryology-form", title: "Embryology", description: "Enter an observation and inspect human verification history.", watch: "embryology" },
    { route: "/demo/6venus/embryology", target: "venus-cryo-form", title: "Cryostorage movement", description: "Log a fictional item location and movement through an explicit staff entry.", watch: "records" },
    { route: "/demo/6venus/appointments", target: "venus-appointments", title: "Follow-up", description: "Book a fictional follow-up visit.", watch: "appointments" },
    { route: "/demo/6venus/consultations", target: "venus-consult-form", title: "Recorded outcome", description: "Choose Outcome and enter the clinician-recorded result.", watch: "records" },
    { route: "/demo/6venus/billing", target: "venus-billing", title: "Package billing", description: "Create an invoice from a documented procedure.", watch: "invoices" },
    { route: "/demo/6venus/billing", target: "venus-billing", title: "Payment history", description: "Record a simulated payment and review the connected history.", watch: "payments" }
  ] },
  male: { label: "Male Fertility & Urology", steps: [
    { route: "/demo/6venus/urology", target: "venus-urology-form", title: "Urology documentation", description: "Record a simulated clinician consultation or male fertility note.", watch: "records" },
    { route: "/demo/6venus/diagnostics", target: "venus-report-form", title: "Investigation report", description: "Link a semen analysis, DFI or other report to a patient.", watch: "records" },
    { route: "/demo/6venus/day-care", target: "venus-daycare-form", title: "Day-care", description: "Document a staff-scheduled procedure and follow its status.", watch: "dayCare" }
  ] },
  doctor: { label: "Doctor Consultation", steps: [
    { route: "/demo/6venus/appointments", target: "venus-appointments", title: "Visit queue", description: "Review the shared appointment journey.", watch: "appointments" },
    { route: "/demo/6venus/consultations", target: "venus-consult-form", title: "Record consultation", description: "Enter a fictional clinician observation and follow-up.", watch: "records" }
  ] },
  daycare: { label: "Day-care Procedure", steps: [
    { route: "/demo/6venus/day-care", target: "venus-daycare-form", title: "Schedule procedure", description: "Create a fictional day-care booking.", watch: "dayCare" },
    { route: "/demo/6venus/day-care", target: "venus-daycare-list", title: "Admission and discharge", description: "Record admission, then discharge with staff-entered notes.", watch: "dayCareStatus" }
  ] },
  billing: { label: "Hospital Billing", steps: [
    { route: "/demo/6venus/billing", target: "venus-procedure-form", title: "Document procedure", description: "Record a fictional procedure and charge.", watch: "procedures" },
    { route: "/demo/6venus/billing", target: "venus-billing", title: "Create invoice", description: "Create the linked invoice.", watch: "invoices" },
    { route: "/demo/6venus/billing", target: "venus-billing", title: "Simulated payment", description: "Enter a partial payment against that invoice.", watch: "payments" }
  ] },
  owner: { label: "Hospital Owner Dashboard", steps: [{ route: "/demo/6venus", target: "venus-dashboard", title: "Hospital overview", description: "Filter live figures by department and open a record list.", watch: "overview" }] },
  ivfMaternity: { label: "IVF Consultation to Pregnancy Follow-up", steps: [
    { route: "/demo/6venus/consultations", target: "venus-consult-form", title: "IVF consultation", description: "Record a fictional clinician consultation for a patient with an IVF cycle.", watch: "records" },
    { route: "/demo/6venus/maternity", target: "venus-confirm-pregnancy", title: "Explicit pregnancy confirmation", description: "A simulated clinician must record pregnancy confirmation for that patient and cycle.", watch: "pregnancyConfirmations" },
    { route: "/demo/6venus/antenatal", target: "venus-pregnancy-form", title: "Create antenatal record", description: "Choose the confirmed cycle and preserve the original patient ID.", watch: "pregnancies" },
    { route: "/demo/6venus/antenatal", target: "venus-antenatal-form", title: "Pregnancy follow-up", description: "Record an antenatal visit and its follow-up date.", watch: "antenatalVisits" }
  ] },
  antenatal: { label: "Antenatal Registration & Visit", steps: [
    { route: "/demo/6venus/antenatal", target: "venus-pregnancy-form", title: "Register pregnancy", description: "Select a fictional patient and enter recorded LMP, EDD and history.", watch: "pregnancies" },
    { route: "/demo/6venus/antenatal", target: "venus-antenatal-form", title: "Record visit", description: "Enter clinician observations, reports and a follow-up.", watch: "antenatalVisits" }
  ] },
  maternity: { label: "Maternity Admission & Delivery", steps: [
    { route: "/demo/6venus/labour-room", target: "venus-admission-form", title: "Allocate a bed", description: "Admit a fictional antenatal patient to an available maternity bed.", watch: "admissions" },
    { route: "/demo/6venus/labour-room", target: "venus-delivery-form", title: "Record delivery", description: "Enter maternal, fetal, team and delivery details manually.", watch: "deliveries" }
  ] },
  newborn: { label: "Newborn Registration & Discharge", steps: [
    { route: "/demo/6venus/postnatal", target: "venus-newborn-form", title: "Register newborn", description: "Choose the fictional delivery VEN-D-102 and register its linked newborn.", watch: "newborns" },
    { route: "/demo/6venus/postnatal", target: "venus-postnatal-form", title: "Maternal recovery", description: "Choose active admission VEN-IP-103 and enter a staff-recorded recovery note.", watch: "postnatalRecords" },
    { route: "/demo/6venus/postnatal", target: "venus-maternity-discharge", title: "Document discharge", description: "Choose VEN-IP-103 and enter a clinician discharge summary and follow-up date.", watch: "dischargedAdmissions" }
  ] }
} as const;

export const venusHelpTopics = [
  { words: ["ivf", "cycle", "monitor"], response: "Open IVF cycles to create a patient-linked cycle and enter milestones manually.", route: "/demo/6venus/cycles" },
  { words: ["urology", "semen", "dfi"], response: "Urology records and investigations connect through the same fictional patient ID.", route: "/demo/6venus/urology" },
  { words: ["bill", "payment", "invoice"], response: "Billing records simulated invoices and payments from documented procedures.", route: "/demo/6venus/billing" },
  { words: ["theme", "colour", "logo"], response: "Change Theme is in the header. Hospital name and logo are in Settings.", route: "/demo/6venus/settings" },
  { words: ["pregnancy", "antenatal", "lmp", "edd"], response: "Antenatal Care registers pregnancies and shows staff-entered trimester visits, reports and follow-ups.", route: "/demo/6venus/antenatal" },
  { words: ["labour", "delivery", "bed", "admission"], response: "Labour Room shows maternity beds, admissions, observations and manually recorded deliveries.", route: "/demo/6venus/labour-room" },
  { words: ["newborn", "postnatal", "feeding", "vaccination"], response: "Postnatal & Newborn Care links birth, recovery, feeding, vaccination and discharge records.", route: "/demo/6venus/postnatal" }
];
export const orthopaedicsTours = {
  doctor: [
    { title: "Today's clinical work", description: "Review the fictional queue and open a patient record.", route: orthopaedicsDemoRoute, target: "overview" },
    { title: "Patient history", description: "Search for a patient and review linked visits and records.", route: `${orthopaedicsDemoRoute}/patients`, target: "patients" },
    { title: "Consultation", description: "Record a clinician-entered examination and follow-up.", route: `${orthopaedicsDemoRoute}/consultations`, target: "consultations" },
    { title: "Procedure progress", description: "Track a procedure recorded by the care team without automated treatment advice.", route: `${orthopaedicsDemoRoute}/procedures`, target: "procedures" },
    { title: "Recovery milestones", description: "Track the milestones entered by the care team.", route: `${orthopaedicsDemoRoute}/recovery`, target: "recovery" }
  ],
  owner: [
    { title: "Clinic overview", description: "See today's visits, recovery work and outstanding payments.", route: orthopaedicsDemoRoute, target: "overview" },
    { title: "Appointments", description: "Inspect doctor bookings and the patient queue.", route: `${orthopaedicsDemoRoute}/appointments`, target: "appointments" },
    { title: "Billing", description: "Review consultation invoices and simulated payments.", route: `${orthopaedicsDemoRoute}/billing`, target: "billing" }
  ],
  receptionist: [
    { title: "Register a patient", description: "Add a fictional patient and search existing records.", route: `${orthopaedicsDemoRoute}/patients`, target: "patients" },
    { title: "Book a visit", description: "Choose an open doctor slot, then manage arrival and waiting status.", route: `${orthopaedicsDemoRoute}/appointments`, target: "appointments" },
    { title: "Record a payment", description: "Open a simulated invoice and enter a payment.", route: `${orthopaedicsDemoRoute}/billing`, target: "billing" }
  ]
} satisfies Record<string, OrthopaedicsTourStep[]>;
export const orthopaedicsHelpTopics = [
  { words: ["patient", "register", "history"], answer: "Use Patients to register fictional records and inspect linked visits.", route: `${orthopaedicsDemoRoute}/patients` },
  { words: ["appointment", "book", "queue", "arrive"], answer: "Appointments checks doctor availability and follows the scheduled-to-completed visit journey.", route: `${orthopaedicsDemoRoute}/appointments` },
  { words: ["consult", "examination", "assessment"], answer: "Clinicians can save an examination and assessment. The demo does not generate clinical advice.", route: `${orthopaedicsDemoRoute}/consultations` },
  { words: ["procedure", "operation"], answer: "Procedure records show clinician-entered details and progress.", route: `${orthopaedicsDemoRoute}/procedures` },
  { words: ["recovery", "milestone", "follow-up"], answer: "Recovery plans display milestones recorded by the care team and their progress.", route: `${orthopaedicsDemoRoute}/recovery` },
  { words: ["bill", "invoice", "payment"], answer: "Billing creates consultation invoices and records simulated payments.", route: `${orthopaedicsDemoRoute}/billing` }
];
export const dentalDentistTour: DentalTourStep[] = [
  { id: "patient", title: "Patient profile", description: "Review a fictional patient's dental and medical history.", route: "/demo/dental/patients", target: "patient-profile" },
  { id: "chart", title: "Dental chart", description: "Select FDI tooth numbers and record clinician-entered observations.", route: "/demo/dental/chart", target: "odontogram" },
  { id: "consultation", title: "Consultation", description: "Document examination, findings and a follow-up without automated advice.", route: "/demo/dental/consultations", target: "dental-consultation" },
  { id: "plan", title: "Treatment plan", description: "Add procedures and record patient approval before treatment.", route: "/demo/dental/treatments", target: "treatment-plan" },
  { id: "procedure", title: "Procedure record", description: "Track a visit and mark a planned procedure in progress or complete.", route: "/demo/dental/treatments", target: "procedure-record" },
  { id: "follow-up", title: "Follow-up", description: "Book the next visit with a dentist and an available chair.", route: "/demo/dental/appointments", target: "follow-up" }
];
export const dentalOwnerTour: DentalTourStep[] = [
  { id: "dashboard", title: "Clinic dashboard", description: "See today's appointments, treatment progress and collections.", route: "/demo/dental", target: "dental-dashboard" },
  { id: "chairs", title: "Chair management", description: "Review allocations, schedules and maintenance status.", route: "/demo/dental/chairs", target: "chairs" },
  { id: "billing", title: "Billing", description: "Prepare a demo invoice and track partial payments.", route: "/demo/dental/billing", target: "billing" },
  { id: "inventory", title: "Inventory", description: "Check stock batches, purchases and low-stock items.", route: "/demo/dental/inventory", target: "inventory" },
  { id: "reports", title: "Financial reports", description: "Compare billed revenue, collections, expenses and outstanding balances.", route: "/demo/dental/reports", target: "reports" }
];
export const dentalReceptionistTour: DentalTourStep[] = [
  { id: "patients", title: "Patient registration", description: "Add a fictional patient and review the profile.", route: "/demo/dental/patients", target: "patient-profile" },
  { id: "appointments", title: "Book a visit", description: "Choose a dentist, chair and open time for a visit.", route: "/demo/dental/appointments", target: "follow-up" },
  { id: "billing", title: "Billing desk", description: "Review invoices and record a simulated payment.", route: "/demo/dental/billing", target: "billing" }
];
export const dentalHelpTopics = [
  { words: ["patient", "register", "history"], answer: "Use Patients to register fictional records and review their dental and medical history.", route: "/demo/dental/patients" },
  { words: ["tooth", "chart", "odontogram"], answer: "The chart records observations against FDI tooth numbers. Select one or more teeth, then save a note.", route: "/demo/dental/chart" },
  { words: ["appointment", "follow-up", "chair booking"], answer: "Appointments checks dentist hours and chair conflicts before saving a visit.", route: "/demo/dental/appointments" },
  { words: ["treatment", "procedure", "plan"], answer: "Treatment Plans tracks proposed procedures, approval, visits and completion entered by the dentist.", route: "/demo/dental/treatments" },
  { words: ["chair", "maintenance"], answer: "Chairs shows scheduled visits and manually recorded maintenance status.", route: "/demo/dental/chairs" },
  { words: ["image", "x-ray", "laboratory", "crown"], answer: "Imaging and Lab stores fictional assets and work orders without interpreting images.", route: "/demo/dental/lab" },
  { words: ["bill", "invoice", "payment", "receipt"], answer: "Billing creates invoices from completed services and records simulated partial payments.", route: "/demo/dental/billing" },
  { words: ["stock", "inventory", "sterilization"], answer: "Inventory tracks batches and staff-entered sterilization logs. The logs do not verify compliance.", route: "/demo/dental/inventory" },
  { words: ["report", "revenue", "expense"], answer: "Reports summarizes recorded appointments, procedures, billing and inventory.", route: "/demo/dental/reports" }
];
