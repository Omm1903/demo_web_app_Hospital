import type { Metadata } from "next";
import { VenusFrame } from "@/components/venus/workspace";
import { VenusProvider } from "@/lib/venus-store";

export const metadata: Metadata = { title: "6Venus Hospital Proposal | Enclecta Healthcare Solutions", robots: { index: false, follow: false } };
export default function Layout({ children }: { children: React.ReactNode }) { return <VenusProvider><VenusFrame>{children}</VenusFrame></VenusProvider>; }
