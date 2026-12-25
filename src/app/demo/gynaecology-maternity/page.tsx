import type { Metadata } from "next";
import { Dashboard } from "@/components/dashboard";
import { hospital } from "@/config/hospital";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: `${hospital.shortName} | Interactive Demo` };
export default function GynaecologyDemo() { return <Dashboard />; }
