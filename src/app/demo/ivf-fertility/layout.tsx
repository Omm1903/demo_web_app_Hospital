import type { Metadata } from "next";
import { IvfFrame } from "@/components/ivf/frame";
import { IvfProvider } from "@/lib/ivf-store";

export const metadata: Metadata = { title: "IVF & Fertility | Enclecta Healthcare Solutions Interactive Demo", robots: { index: false, follow: false } };
export default function Layout({ children }: { children: React.ReactNode }) { return <IvfProvider><IvfFrame>{children}</IvfFrame></IvfProvider>; }
