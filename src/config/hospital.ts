export const hospital = {
  name: "Aarogya Women's & Maternity Hospital",
  shortName: "Aarogya Hospital",
  initials: "A",
  developer: "Enclecta Ventures LLP",
  developerLabel: "Developed by Enclecta Ventures LLP",
  developerLogoPath: "/enclecta-ventures-logo.png" as string | null,
  demoIndicator: "Interactive Demo",
  demoNotice: "Interactive demo with fictional records. Please do not enter real patient information.",
  phone: "+91 80 4000 2200",
  email: "hello@aarogyahospital.example",
  location: "Bengaluru, Karnataka",
  demoLabel: "Fictional demo data"
} as const;

export const dentalHospital = {
  name: "Aarogya Dental & Implant Centre",
  phone: "+91 80 4000 2260",
  email: "hello@aarogyadental.example",
  location: "Bengaluru, Karnataka",
  demoNotice: "Interactive dental demo with fictional records. Please do not enter real patient information."
} as const;
