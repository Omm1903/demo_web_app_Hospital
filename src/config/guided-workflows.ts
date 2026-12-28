export type GuideScope = "maternity" | "dental" | "ivf";
export type GuideAction = "observe" | "click" | "input" | "verify";
export type GuideStep = { route: string; target: string; instruction: string; action: GuideAction; verifyKey?: string };
export type GuidedTask = {
  id: string; scope: GuideScope; title: string; description: string; steps: GuideStep[];
  resultKey?: string; nextTask?: string; role?: "Doctor" | "Hospital Owner" | "Receptionist" | "Dental Specialist" | "IVF Specialist";
};
const step = (route: string, target: string, instruction: string, action: GuideAction = "observe", verifyKey?: string): GuideStep => ({ route, target, instruction, action, verifyKey });
const maternity = "/demo/gynaecology-maternity";
const dental = "/demo/dental";
const ivf = "/demo/ivf-fertility";

export const guidedTasks: GuidedTask[] = [
  { id: "m-register", scope: "maternity", title: "Register a maternity patient", description: "Create a fictional patient and open the new profile.", role: "Receptionist", resultKey: "patients", nextTask: "m-book", steps: [
    step("/modules/patients", 'a[href="/modules/patients/new"]', "Select Register patient in the patient directory.", "click"),
    step("/modules/patients/new", "#p-name", "Enter a fictional full name.", "input"),
    step("/modules/patients/new", "#p-age", "Enter the fictional patient's age.", "input"),
    step("/modules/patients/new", "#p-phone", "Enter a fictional 10-digit mobile number.", "input"),
    step("/modules/patients/new", "#p-doctor", "Choose the assigned demo doctor.", "input"),
    step("/modules/patients/new", '[data-demo-tour="patient-registration"] button[type="submit"]', "Save the patient. Correct any validation message shown beside the form.", "verify", "patients"),
    step("/modules/patients", '[data-demo-tour="patient-directory"]', "The new record is saved. Open it from the directory to review its profile.")
  ] },
  { id: "m-book", scope: "maternity", title: "Book an appointment", description: "Choose a patient, doctor and available visit time.", role: "Receptionist", resultKey: "appointments", steps: [
    step("/modules/appointments/new", "#a-patient", "Select a fictional patient.", "input"),
    step("/modules/appointments/new", "#a-reason", "Enter a brief demo reason for the visit.", "input"),
    step("/modules/appointments/new", "#a-doctor", "Choose a doctor with available hours.", "input"),
    step("/modules/appointments/new", "#a-day", "Choose an appointment date.", "input"),
    step("/modules/appointments/new", "#a-slot", "Select an open time slot.", "input"),
    step("/modules/appointments/new", '[data-demo-tour="appointment-booking"] button[type="submit"]', "Book the visit. The guide checks that an appointment was saved.", "verify", "appointments")
  ] },
  { id: "m-reschedule", scope: "maternity", title: "Reschedule an appointment", description: "Open a scheduled visit and save a different available time.", resultKey: "appointmentTimes", steps: [
    step("/modules/appointments", '[data-demo-tour="appointment-management"]', "Find a scheduled visit and choose its reschedule action."),
    step("/modules/appointments", 'a[href*="/edit"]', "Open the visit's edit form.", "click"),
    step("/modules/appointments", '#a-slot', "Choose another available time, then save the new time.", "verify", "appointmentTimes")
  ] },
  { id: "m-arrival", scope: "maternity", title: "Mark a patient as arrived", description: "Update a scheduled visit in the reception queue.", role: "Receptionist", resultKey: "appointmentStatuses", steps: [
    step("/modules/appointments", '[data-demo-tour="appointment-management"]', "Find a scheduled visit in the appointment list."),
    step("/modules/appointments", '[data-demo-tour="journey-action"]', "Select Mark arrived. The guide checks the saved visit status.", "verify", "appointmentStatuses")
  ] },
  { id: "m-consult", scope: "maternity", title: "Record consultation notes", description: "Open an OPD consultation and save doctor-entered notes.", role: "Doctor", resultKey: "consultations", steps: [
    step("/modules/opd", '[data-demo-tour="opd-queue"]', "Choose a waiting patient and open a consultation."),
    step("/clinical/consultation/A-201", '[data-demo-tour="consultation-workspace"]', "Enter observations and save the consultation. Use a different active visit if this example is complete.", "verify", "consultations")
  ] },
  { id: "m-prescription", scope: "maternity", title: "Create a demo prescription", description: "Record medicines manually in a consultation and review the watermarked preview.", role: "Doctor", resultKey: "consultations", steps: [
    step("/modules/opd", '[data-demo-tour="opd-queue"]', "Open an active consultation."),
    step("/clinical/consultation/A-201", '[data-demo-tour="prescription-preview"]', "Enter the doctor's demo prescription and save the consultation to update the preview.", "verify", "consultations")
  ] },
  { id: "m-pregnancy", scope: "maternity", title: "Create a pregnancy record", description: "Link a fictional maternity patient to a pregnancy record.", resultKey: "pregnancies", steps: [
    step("/modules/antenatal-care", '[data-demo-tour="pregnancy-registration"]', "Choose a maternity patient, enter the recorded dates and save the pregnancy.", "verify", "pregnancies")
  ] },
  { id: "m-antenatal", scope: "maternity", title: "Record an antenatal visit", description: "Add care team observations and a follow-up date.", resultKey: "antenatalVisits", steps: [
    step("/modules/antenatal-care", '[data-demo-tour="pregnancy-registration"]', "Open a pregnancy record from Antenatal Care."),
    step("/clinical/pregnancy/PR-101", '[data-demo-tour="antenatal-visit-form"]', "Enter fictional observations and save the visit.", "verify", "antenatalVisits"),
    step("/clinical/pregnancy/PR-101", '[data-demo-tour="pregnancy-timeline"]', "Review the newly recorded visit on the timeline.")
  ] },
  { id: "m-timeline", scope: "maternity", title: "View a pregnancy timeline", description: "Review recorded visits and trimester history.", steps: [step("/clinical/pregnancy/PR-101", '[data-demo-tour="pregnancy-timeline"]', "Review the clinician-entered visits on the timeline.")] },
  { id: "m-admit", scope: "maternity", title: "Admit a patient and allocate a bed", description: "Select an available ward bed for a fictional admission.", resultKey: "admissions", steps: [
    step("/modules/ipd", '[data-demo-tour="bed-management"]', "Check bed availability in the chosen ward."),
    step("/modules/ipd", '[data-demo-tour="admission-form"]', "Choose the patient and an available bed, then save the admission.", "verify", "admissions")
  ] },
  { id: "m-delivery", scope: "maternity", title: "Record delivery details", description: "Document a clinician-entered delivery linked to an admission.", resultKey: "deliveries", steps: [step("/clinical/delivery/IP-301", '[data-demo-tour="delivery-form"]', "Enter fictional delivery details and save the record.", "verify", "deliveries")] },
  { id: "m-newborn", scope: "maternity", title: "Register a newborn", description: "Create a newborn record linked to a maternal admission.", resultKey: "newborns", steps: [step("/clinical/delivery/IP-304", '[data-demo-tour="newborn-registration"]', "Enter fictional newborn details and save the linked record.", "verify", "newborns")] },
  { id: "m-discharge", scope: "maternity", title: "Record discharge", description: "Save a discharge summary and release the bed.", resultKey: "admissionStatuses", steps: [step("/clinical/admission/IP-301", '[data-demo-tour="discharge-workflow"]', "Enter the discharge summary and save the change.", "verify", "admissionStatuses")] },
  { id: "m-bill", scope: "maternity", title: "Generate a bill", description: "Create an invoice from recorded demo charges.", resultKey: "invoices", steps: [step("/modules/billing-payments", '[data-demo-tour="patient-billing"]', "Select recorded services and create an invoice.", "verify", "invoices")] },
  { id: "m-pay", scope: "maternity", title: "Record a simulated payment", description: "Apply a partial payment to an existing demo invoice.", resultKey: "payments", steps: [step("/modules/billing-payments", '[data-demo-tour="invoice-management"]', "Open an outstanding invoice and record a simulated payment.", "verify", "payments")] },
  { id: "m-reports", scope: "maternity", title: "Review hospital reports", description: "Explore figures calculated from the current fictional records.", role: "Hospital Owner", steps: [step("/modules/reports-analytics", '[data-demo-tour="financial-reports"]', "Review the report filters, collections and outstanding amounts.")] },

  { id: "d-register", scope: "dental", title: "Register a dental patient", description: "Create a fictional dental profile and review its history.", role: "Receptionist", resultKey: "patients", nextTask: "d-book", steps: [
    step(`${dental}/patients`, '[data-guide="dental-register-form"] input[name="name"]', "Enter a fictional patient name.", "input"),
    step(`${dental}/patients`, '[data-guide="dental-register-form"] input[name="age"]', "Enter the patient's fictional age.", "input"),
    step(`${dental}/patients`, '[data-guide="dental-register-form"] input[name="phone"]', "Enter a fictional contact number.", "input"),
    step(`${dental}/patients`, '[data-guide="dental-register-form"] button[type="submit"]', "Register the patient. The new profile appears when the record is saved.", "verify", "patients")
  ] },
  { id: "d-book", scope: "dental", title: "Book a dental visit and chair", description: "Choose a patient, dentist, chair and open time.", role: "Receptionist", resultKey: "appointments", steps: [
    step(`${dental}/appointments`, '[data-dental-tour="follow-up"] select', "Choose the fictional patient, dentist and chair.", "input"),
    step(`${dental}/appointments`, '[data-dental-tour="follow-up"] input[type="datetime-local"]', "Choose an available date and time.", "input"),
    step(`${dental}/appointments`, '[data-dental-tour="follow-up"] button[type="submit"]', "Book the visit. The guide checks that it was saved.", "verify", "appointments")
  ] },
  { id: "d-chart", scope: "dental", title: "Record a tooth finding", description: "Select an FDI tooth and save a dentist-entered observation.", role: "Dental Specialist", resultKey: "teeth", steps: [
    step(`${dental}/chart`, '[data-dental-tour="odontogram"] .dental-tooth', "Select a tooth on the FDI odontogram.", "click"),
    step(`${dental}/chart`, '[data-dental-tour="odontogram"] textarea', "Enter a fictional clinician observation.", "input"),
    step(`${dental}/chart`, '[data-dental-tour="odontogram"] button[type="submit"]', "Save the tooth record. The guide checks for a new observation.", "verify", "teeth")
  ] },
  { id: "d-plan", scope: "dental", title: "Create a treatment plan", description: "Create a multi-visit plan linked to a patient.", role: "Dental Specialist", resultKey: "plans", nextTask: "d-procedure", steps: [
    step(`${dental}/treatments`, '[data-guide="dental-plan-form"] input[name="title"]', "Enter a fictional plan title.", "input"),
    step(`${dental}/treatments`, '[data-guide="dental-plan-form"] button[type="submit"]', "Create the plan. The guide checks the saved record.", "verify", "plans")
  ] },
  { id: "d-procedure", scope: "dental", title: "Add a planned procedure", description: "Add a dentist-entered procedure to a treatment plan.", resultKey: "procedures", steps: [
    step(`${dental}/treatments`, '[data-dental-tour="treatment-plan"]', "Select or create a treatment plan."),
    step(`${dental}/treatments`, '[data-guide="dental-procedure-form"]', "Select the procedure, charge and visit date, then add it to the plan.", "verify", "procedures")
  ] },
  { id: "d-invoice", scope: "dental", title: "Generate a treatment invoice", description: "Bill completed procedures in this fictional demo.", resultKey: "invoices", steps: [step(`${dental}/billing`, '[data-guide="dental-invoice-form"]', "Choose a patient and completed unbilled services, then create an invoice.", "verify", "invoices")] },
  { id: "d-payment", scope: "dental", title: "Record a partial payment", description: "Record a simulated payment against an invoice.", resultKey: "payments", steps: [step(`${dental}/billing`, '[data-guide="dental-payment-area"]', "Open an invoice and record a simulated partial payment.", "verify", "payments")] },
  { id: "d-chairs", scope: "dental", title: "Review chair availability", description: "Inspect dentist and chair schedules before booking.", steps: [step(`${dental}/chairs`, '[data-dental-tour="chairs"]', "Review available chairs, allocations and maintenance status.")] },
  { id: "d-reports", scope: "dental", title: "Review dental reports", description: "View collections, outstanding invoices and treatment activity.", role: "Hospital Owner", steps: [step(`${dental}/reports`, '[data-dental-tour="reports"]', "Review the figures derived from current demo records.")] },

  { id: "i-register", scope: "ivf", title: "Register a fertility patient", description: "Create a fictional patient profile for a cycle.", role: "Receptionist", resultKey: "patients", nextTask: "i-cycle", steps: [
    step(`${ivf}/patients`, '[data-guide="ivf-patient-form"] input[name="name"]', "Enter a fictional patient name.", "input"),
    step(`${ivf}/patients`, '[data-guide="ivf-patient-form"] input[name="age"]', "Enter the fictional patient's age.", "input"),
    step(`${ivf}/patients`, '[data-guide="ivf-patient-form"] input[name="phone"]', "Enter a fictional contact number.", "input"),
    step(`${ivf}/patients`, '[data-guide="ivf-patient-form"] button[type="submit"]', "Save the patient. The guide checks that the record was created.", "verify", "patients")
  ] },
  { id: "i-cycle", scope: "ivf", title: "Create an IVF cycle record", description: "Link a new cycle to a fictional patient.", role: "IVF Specialist", resultKey: "cycles", nextTask: "i-milestone", steps: [
    step(`${ivf}/cycles`, '[data-guide="ivf-cycle-patient"] select', "Choose the patient whose cycle you are documenting.", "input"),
    step(`${ivf}/cycles`, '[data-guide="ivf-cycle-form"] input[name="title"]', "Enter a cycle title.", "input"),
    step(`${ivf}/cycles`, '[data-guide="ivf-cycle-form"] button[type="submit"]', "Create the cycle. The guide checks the linked record.", "verify", "cycles")
  ] },
  { id: "i-milestone", scope: "ivf", title: "Record a cycle milestone", description: "Add a care team milestone to an existing cycle.", resultKey: "milestones", steps: [
    step(`${ivf}/cycles`, '[data-ivf-tour="cycles"]', "Select a patient and an existing cycle."),
    step(`${ivf}/cycles`, '[data-guide="ivf-milestone-form"]', "Enter a fictional milestone and save it.", "verify", "milestones")
  ] },
  { id: "i-embryology", scope: "ivf", title: "Review embryology records", description: "Review clinician-entered observations and verification history.", steps: [step(`${ivf}/embryology`, '[data-ivf-tour="embryology"]', "Review recorded observations and their human verification history.")] },
  { id: "i-followup", scope: "ivf", title: "Document an IVF follow-up", description: "Book a follow-up visit linked to the patient or cycle.", resultKey: "appointments", steps: [step(`${ivf}/appointments`, '[data-guide="ivf-appointment-form"]', "Choose a patient, specialist and date, then book the follow-up.", "verify", "appointments")] },
  { id: "i-billing", scope: "ivf", title: "Review cycle billing", description: "Review recorded procedures, invoices and simulated balances.", steps: [step(`${ivf}/billing`, '[data-ivf-tour="billing"]', "Review invoices linked to recorded cycle procedures.")] }
];

export function tasksForScope(scope: GuideScope) { return guidedTasks.filter(task => task.scope === scope); }
export function taskForIntent(scope: GuideScope, input: string): GuidedTask | null {
  const words = input.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(word => word.length > 2 && !["how", "can", "the", "through", "guide", "please", "with"].includes(word));
  return tasksForScope(scope).map(task => ({ task, score: words.filter(word => `${task.title} ${task.description}`.toLowerCase().includes(word)).length })).sort((a, b) => b.score - a.score)[0]?.score ? tasksForScope(scope).map(task => ({ task, score: words.filter(word => `${task.title} ${task.description}`.toLowerCase().includes(word)).length })).sort((a, b) => b.score - a.score)[0].task : null;
}
