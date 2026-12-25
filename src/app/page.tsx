import type { Metadata } from "next";
import { SpecialtyLanding } from "@/components/specialty-landing";

export const metadata: Metadata = { title: "Enclecta Healthcare Solutions", description: "Explore specialty focused healthcare software demos by Enclecta Ventures LLP." };
export default function Home() { return <SpecialtyLanding />; }
