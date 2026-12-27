import type { Metadata } from "next";
import { OrthopaedicsFrame } from "@/components/orthopaedics/frame";
import { OrthopaedicsProvider } from "@/lib/orthopaedics-store";

export const metadata: Metadata = { title: "Orthopaedics | Enclecta Healthcare Solutions Interactive Demo", robots: { index: false, follow: false } };
export default function Layout({ children }: { children: React.ReactNode }) { return <OrthopaedicsProvider><OrthopaedicsFrame>{children}</OrthopaedicsFrame></OrthopaedicsProvider>; }
