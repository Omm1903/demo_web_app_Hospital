import type { AppointmentStatus } from "@/lib/types";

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
  { id: "dashboard", title: "Hospital dashboard", description: "See today's appointments, patients, beds and collections in one place.", route: () => "/", target: '[data-demo-tour="dashboard-overview"]' },
  { id: "register", title: "Register a patient", description: "Add a fictional patient here. You can also continue with a sample record.", route: () => "/modules/patients/new", target: '[data-demo-tour="patient-registration"] .form-section:first-child' },
  { id: "profile", title: "Patient profile", description: "Review patient details and visit history. Book a visit from this profile.", route: context => `/modules/patients/${context.patientId}`, target: '[data-demo-tour="patient-profile"]' },
  { id: "booking", title: "Book an appointment", description: "Choose a doctor and an open time. You may book a demo visit or continue.", route: context => `/modules/appointments/new?patient=${context.patientId}`, target: '[data-demo-tour="appointment-booking"] .form-section:first-child' },
  { id: "management", title: "Manage appointments", description: "Search, filter, reschedule and follow each appointment's progress here.", route: appointmentRoute, target: '[data-demo-tour="appointment-management"] .schedule-filters' },
  { id: "arrival", title: "Patient arrival", description: "Mark the patient as arrived. Try the highlighted action or select Next.", route: appointmentRoute, target: '[data-demo-tour="journey-action"]', actionStatus: "Arrived" },
  { id: "waiting", title: "Waiting queue", description: "Move the patient to the waiting queue for consultation.", route: appointmentRoute, target: '[data-demo-tour="journey-action"]', actionStatus: "Waiting" },
  { id: "consultation", title: "Start consultation", description: "Start the consultation when the doctor is ready.", route: appointmentRoute, target: '[data-demo-tour="journey-action"]', actionStatus: "In consultation" },
  { id: "complete", title: "Complete the visit", description: "Complete the appointment to finish this patient journey.", route: appointmentRoute, target: '[data-demo-tour="journey-action"]', actionStatus: "Completed" }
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
  { keywords: ["symptom", "medicine", "medication", "dose", "treatment", "diagnosis", "diagnose", "prescription", "medical advice"], response: "I can help you explore the software, but I can't provide medical advice." },
  { keywords: ["register", "new patient", "patient form"], response: "Open patient registration to add a fictional patient record.", route: "/modules/patients/new", routeLabel: "Open registration" },
  { keywords: ["book", "appointment", "schedule", "doctor", "slot"], response: "Choose a patient, doctor and available time to book an appointment.", route: "/modules/appointments/new", routeLabel: "Book an appointment" },
  { keywords: ["patient", "profile", "record"], response: "The Patients area lets you search records, open profiles and review visit history.", route: "/modules/patients", routeLabel: "Open Patients" },
  { keywords: ["dashboard", "overview", "statistics", "beds", "collections"], response: "The dashboard shows today's key hospital activity and quick actions.", route: "/", routeLabel: "Open dashboard" },
  { keywords: ["module", "laboratory", "pharmacy", "billing", "inventory", "opd", "ipd"], response: "The dashboard, Patients and Appointments are interactive now. Other modules are marked as coming soon.", route: "/", routeLabel: "Explore navigation" },
  { keywords: ["feedback", "requirement", "question", "customize"], response: "You can record requirements and questions locally in this assistant. They are not sent to Enclecta." },
  { keywords: ["tour", "guide", "help"], response: "Use the guided tour to explore the dashboard, patients and appointments step by step." }
];

export function findHelpTopic(input: string): HelpTopic | null {
  const text = input.trim().toLowerCase();
  return helpTopics.find(topic => topic.keywords.some(keyword => text.includes(keyword))) ?? null;
}

export function contextHelp(pathname: string) {
  if (pathname.startsWith("/modules/patients")) return "On this screen, you can register a patient, search records or open a patient profile.";
  if (pathname.startsWith("/modules/appointments")) return "On this screen, you can book visits and move patients through the appointment journey.";
  return "I can guide you through the dashboard, patient records and appointments. Try a quick action below.";
}
