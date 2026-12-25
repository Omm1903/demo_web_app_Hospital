import type { Metadata } from "next";
import { DentalFrame } from "@/components/dental/frame";
import { DentalProvider } from "@/lib/dental-store";

export const metadata: Metadata = { title: "Dental Clinic | Enclecta Healthcare Solutions Interactive Demo", robots: { index: false, follow: false } };
export default function Layout({ children }: { children: React.ReactNode }) { return <DentalProvider><DentalFrame>{children}</DentalFrame></DentalProvider>; }
