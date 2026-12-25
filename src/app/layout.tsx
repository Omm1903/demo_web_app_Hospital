import type { Metadata } from "next";
import { DemoProvider } from "@/lib/demo-store";
import { DemoExperienceProvider } from "@/components/demo-experience";
import { hospital } from "@/config/hospital";
import "./globals.css";

export const metadata: Metadata = {
  title: "Enclecta Healthcare Solutions | Interactive Demo",
  description: "Explore specialty-focused hospital and clinic management solutions by Enclecta Ventures LLP.",
  icons: { icon: hospital.developerLogoPath! },
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  openGraph: {
    title: "Enclecta Healthcare Solutions | Interactive Demo",
    description: "Explore specialty-focused hospital and clinic management solutions by Enclecta Ventures LLP.",
    type: "website"
  },
  twitter: { card: "summary", title: "Enclecta Healthcare Solutions | Interactive Demo", description: "Explore specialty-focused hospital and clinic management solutions by Enclecta Ventures LLP." }
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body><DemoProvider><DemoExperienceProvider>{children}</DemoExperienceProvider></DemoProvider></body></html>; }
