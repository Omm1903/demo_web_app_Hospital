import type { AppointmentStatus } from "@/lib/types";
import { maternityDemoRoute } from "@/config/specialties";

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
export const tourSteps: TourStep[] = [
  { id: "dashboard", title: "Hospital dashboard", description: "See today's appointments, patients, beds and collections in one place.", route: () => maternityDemoRoute, target: '[data-demo-tour="dashboard-overview"]' },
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
  { id: "discharge", title: "Discharge workflow", description: "Record the discharge summary and follow-up, then release the bed.", route: () => "/clinical/admission/IP-301", target: '[data-demo-tour="discharge-workflow"]' }
];

export const tourCompletionText = "You've explored the core hospital workflows. This system can be customized to suit your hospital's requirements.";

export type AssistantAction = { id: string; label: string; kind: "tour" | "route" | "modules" | "feedback" | "restart"; route?: string };
export const assistantQuickActions: AssistantAction[] = [
  { id: "guide", label: "Guide me through the system", kind: "tour" },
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
  { keywords: ["book", "appointment", "schedule", "doctor", "slot"], response: "Choose a patient, doctor and available time to book an appointment.", route: "/modules/appointments/new", routeLabel: "Book an appointment" },
  { keywords: ["patient", "profile", "record"], response: "The Patients area lets you search records, open profiles and review visit history.", route: "/modules/patients", routeLabel: "Open Patients" },
  { keywords: ["dashboard", "overview", "statistics", "beds", "collections"], response: "The dashboard shows today's key hospital activity and quick actions.", route: maternityDemoRoute, routeLabel: "Open dashboard" },
  { keywords: ["module", "laboratory", "pharmacy", "billing", "inventory"], response: "Patient Care and Maternity modules are interactive. Laboratory, Pharmacy, Billing and administration remain planned.", route: maternityDemoRoute, routeLabel: "Explore navigation" },
  { keywords: ["feedback", "requirement", "question", "customize"], response: "You can record requirements and questions locally in this assistant. They are not sent to Enclecta." },
  { keywords: ["tour", "guide", "help"], response: "Use the guided tour to explore the dashboard, patients and appointments step by step." }
];

export function findHelpTopic(input: string): HelpTopic | null {
  const text = input.trim().toLowerCase();
  return helpTopics.find(topic => topic.keywords.some(keyword => text.includes(keyword))) ?? null;
}

export function contextHelp(pathname: string) {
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
