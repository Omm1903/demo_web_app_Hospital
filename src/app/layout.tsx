import type { Metadata } from "next";
import { DemoProvider } from "@/lib/demo-store";
import { DemoExperienceProvider } from "@/components/demo-experience";
import { hospital } from "@/config/hospital";
import "./globals.css";

export const metadata: Metadata = { title: `${hospital.shortName} | Operations`, description: "Fictional hospital operations demo by Enclecta Ventures LLP" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body><DemoProvider><DemoExperienceProvider>{children}</DemoExperienceProvider></DemoProvider></body></html>; }
