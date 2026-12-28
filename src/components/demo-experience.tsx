"use client";

import { createContext, useContext, useEffect, useState } from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { Button, Modal } from "@/components/ui/primitives";
import { DemoAssistant } from "@/components/demo-assistant";
import { AppearanceSettings } from "@/components/appearance-settings";
import { useTheme } from "@/components/theme-provider";
import { hospital } from "@/config/hospital";
import { ownerTourSteps, receptionistTourSteps, tourCompletionText, tourSteps, type TourContext } from "@/config/demo-experience";
import { useDemo } from "@/lib/demo-store";
import type { AppointmentStatus } from "@/lib/types";

const welcomeKey = "aarogya-demo-welcome-v1";
const tourKey = "aarogya-guided-tour-v1";
type TourStatus = "idle" | "active" | "paused" | "completed";
type TourState = TourContext & { status: TourStatus; index: number; mode: "core" | "owner" | "receptionist" };
const initialTour: TourState = { status: "idle", index: 0, patientId: "P-1046", journeyId: null, mode: "core" };
type TourApi = { journeyId: string | null; active: boolean; onAppointmentAdvanced: (id: string, status: AppointmentStatus) => void };
const TourContextValue = createContext<TourApi | null>(null);
export function useDemoTour() { const value = useContext(TourContextValue); if (!value) throw new Error("DemoExperienceProvider is missing"); return value; }

export function DemoExperienceProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const theme = useTheme();
  const pathname = usePathname();
  const inDemo = pathname !== "/" && !pathname.startsWith("/demo/dental") && !pathname.startsWith("/demo/orthopaedics") && !pathname.startsWith("/demo/ivf-fertility") && !pathname.startsWith("/demo/6venus");
  const { data, ready, setRole } = useDemo();
  const [hydrated, setHydrated] = useState(false);
  const [welcome, setWelcome] = useState(false);
  const [tour, setTour] = useState<TourState>(initialTour);
  const steps = tour.mode === "owner" ? ownerTourSteps : tour.mode === "receptionist" ? receptionistTourSteps : tourSteps;
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistantView, setAssistantView] = useState<"help" | "feedback">("help");
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const [targetFound, setTargetFound] = useState(false);
  const [tourNotice, setTourNotice] = useState("");
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        setWelcome(localStorage.getItem(welcomeKey) !== "seen");
        const stored = JSON.parse(localStorage.getItem(tourKey) || "null");
        if (stored && typeof stored.index === "number" && stored.index >= 0 && stored.index < (stored.mode === "owner" ? ownerTourSteps.length : stored.mode === "receptionist" ? receptionistTourSteps.length : tourSteps.length) && typeof stored.patientId === "string" && ["active", "paused", "completed"].includes(stored.status)) setTour({ ...stored, mode: stored.mode === "owner" ? "owner" : stored.mode === "receptionist" ? "receptionist" : "core", status: stored.status === "active" ? "paused" : stored.status });
      } catch { setWelcome(true); }
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  useEffect(() => { if (hydrated) { try { localStorage.setItem(tourKey, JSON.stringify(tour)); } catch { /* Storage can be unavailable. */ } } }, [tour, hydrated]);
  useEffect(() => { if (inDemo || tour.status !== "active") return; const timer = window.setTimeout(() => setTour(current => ({ ...current, status: "paused" })), 0); return () => window.clearTimeout(timer); }, [inDemo, tour.status]);
  const dismissWelcome = () => { theme.restore(); setWelcome(false); try { localStorage.setItem(welcomeKey, "seen"); } catch { /* Storage can be unavailable. */ } };
  const pickJourney = (patientId: string) => data.appointments.find(a => a.patientId === patientId && a.status === "Scheduled")?.id ?? data.appointments.find(a => a.status === "Scheduled")?.id ?? null;
  const openStep = (index: number, base = tour) => {
    const currentSteps = base.mode === "owner" ? ownerTourSteps : base.mode === "receptionist" ? receptionistTourSteps : tourSteps;
    if (index >= currentSteps.length) { setTour({ ...base, status: "completed", index: currentSteps.length - 1 }); return; }
    const journeyId = base.mode === "core" && index >= 5 && !base.journeyId ? pickJourney(base.patientId) : base.journeyId;
    const next = { ...base, index, journeyId, status: "active" as const };
    setTour(next);
    setTourNotice("");
    const route = currentSteps[index].route(next);
    if (pathname !== route.split("?")[0]) router.push(route);
  };
  const start = (restart = false, mode: "core" | "owner" | "receptionist" = "core") => {
    dismissWelcome(); setAssistantOpen(false);
    if (!restart && tour.status === "paused") { openStep(tour.index); return; }
    if (mode === "owner" && data.role !== "Administrator") setRole("Administrator");
    if (mode === "receptionist" && data.role !== "Receptionist") setRole("Receptionist");
    if (mode === "core" && data.role !== "Doctor") setRole("Doctor");
    openStep(0, { ...initialTour, mode, patientId: data.appointments.find(a => a.status === "Scheduled")?.patientId ?? data.patients[0]?.id ?? "P-1046" });
  };
  const onAppointmentAdvanced = (id: string, status: AppointmentStatus) => {
    const step = steps[tour.index];
    if (tour.status === "active" && id === tour.journeyId && step.actionStatus === status) openStep(tour.index + 1);
  };
  // A saved patient or appointment moves the tour forward without intercepting the form.
  useEffect(() => {
    if (!ready || tour.status !== "active" || tour.mode !== "core") return;
    if (tour.index === 1 && /^\/modules\/patients\/[^/]+$/.test(pathname)) {
      const patientId = pathname.split("/").at(-1)!;
      const timer = window.setTimeout(() => openStep(2, { ...tour, patientId }), 0);
      return () => window.clearTimeout(timer);
    }
    if (tour.index === 2 && pathname === "/modules/appointments/new") {
      const timer = window.setTimeout(() => openStep(3), 0);
      return () => window.clearTimeout(timer);
    }
    if (tour.index === 3 && pathname === "/modules/appointments") {
      const timer = window.setTimeout(() => openStep(4, { ...tour, journeyId: pickJourney(tour.patientId) }), 0);
      return () => window.clearTimeout(timer);
    }
  // Only route changes should trigger this effect.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, ready]);
  useEffect(() => {
    if (tour.status !== "active") return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setTour(current => ({ ...current, status: "paused" })); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tour.status]);
  const step = steps[tour.index];
  const expectedPath = step.route(tour).split("?")[0];
  const onScreen = pathname === expectedPath;
  useEffect(() => {
    if (tour.status !== "active") return;
    const locate = (scroll = false) => {
      const element = onScreen ? document.querySelector(step.target) : null;
      if (element && scroll) element.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "center" });
      setTargetFound(!!element);
      setTargetRect(element?.getBoundingClientRect() ?? null);
    };
    const timers = [0, 250, 750, 1500].map((delay, index) => window.setTimeout(() => locate(index === 1), delay));
    const onMove = () => locate();
    window.addEventListener("scroll", onMove, true);
    window.addEventListener("resize", onMove);
    return () => { timers.forEach(window.clearTimeout); window.removeEventListener("scroll", onMove, true); window.removeEventListener("resize", onMove); };
  }, [tour.status, tour.index, pathname, onScreen, step.target]);
  const next = () => {
    if (step.actionStatus && tour.journeyId) {
      const appointment = data.appointments.find(a => a.id === tour.journeyId);
      if (appointment && appointment.status !== step.actionStatus) {
        setTourNotice("Use the highlighted appointment action to continue, or skip this step if it is unavailable."); return;
      }
    }
    openStep(tour.index + 1);
  };
  const skipStep = () => openStep(tour.index + 1);
  const share = () => { setAssistantView("feedback"); setAssistantOpen(true); };
  const tooltipStyle: React.CSSProperties = targetRect && onScreen ? {
    top: Math.max(12, Math.min(window.innerHeight - 310, targetRect.top)),
    left: window.innerWidth - targetRect.right >= 356 ? targetRect.right + 12 : targetRect.left >= 356 ? targetRect.left - 352 : Math.max(12, Math.min(window.innerWidth - 352, targetRect.left))
  } : { top: 12, left: 12 };
  return <TourContextValue.Provider value={{ journeyId: tour.status === "active" ? tour.journeyId : null, active: tour.status === "active", onAppointmentAdvanced }}>
    {children}
    {hydrated && inDemo && <>
      <Modal open={welcome} onOpenChange={open => { if (!open) dismissWelcome(); }} title="Explore the Enclecta interactive demo" description="Choose a guided journey or explore the hospital workspace at your own pace.">
        <div className="demo-welcome-brand"><Image src={hospital.developerLogoPath!} alt="Enclecta Ventures LLP" width={1254} height={1254} unoptimized priority /></div>
        <p className="demo-welcome-notice">All records are fictional. Please do not enter real patient information.</p>
        <details className="appearance-welcome"><summary>Choose appearance</summary><AppearanceSettings compact/></details>
        <div className="demo-welcome-actions"><Button onClick={() => start(true)}>Explore as Doctor</Button><Button variant="secondary" onClick={() => start(true, "owner")}>Explore as Hospital Owner</Button><Button variant="secondary" onClick={() => start(true, "receptionist")}>Explore as Receptionist</Button><Button variant="ghost" onClick={dismissWelcome}>Explore Independently</Button></div>
      </Modal>
      {tour.status === "active" && !welcome && <div className="demo-tour-layer">
        {targetRect && onScreen && <div className="demo-tour-highlight" aria-hidden="true" style={{ top: Math.max(4, targetRect.top - 6), left: Math.max(4, targetRect.left - 6), width: Math.min(window.innerWidth - 8, targetRect.width + 12), height: targetRect.height + 12 }} />}
        <section className="demo-tour-tooltip" style={tooltipStyle} aria-label={`Guided tour: ${step.title}`} aria-live="polite">
          <div className="demo-tour-progress"><span>Step {tour.index + 1} of {steps.length}</span><button onClick={() => setTour(current => ({ ...current, status: "paused" }))}>Pause tour</button></div>
          <div className="demo-tour-track"><span style={{ width: `${(tour.index + 1) / steps.length * 100}%` }}/></div>
          <h2>{step.title}</h2><p>{step.description}</p>
          {!onScreen ? <Button variant="secondary" size="small" onClick={() => router.push(step.route(tour))}>Open this screen</Button> : !targetFound ? <p className="demo-tour-hint">This item is unavailable right now. You can continue.</p> : null}
          {tourNotice && <p className="demo-tour-hint" role="status">{tourNotice}</p>}
          <div className="demo-tour-controls"><Button variant="ghost" onClick={() => tour.index > 0 ? openStep(tour.index - 1) : setTour(current => ({ ...current, status: "paused" }))}><ArrowLeft size={16}/>{tour.index ? "Back" : "Skip tour"}</Button><Button variant="secondary" onClick={skipStep}>Skip step</Button><Button onClick={next}>{tour.index === steps.length - 1 ? "Finish" : "Next"}<ArrowRight size={16}/></Button></div>
        </section>
      </div>}
      <Modal open={tour.status === "completed"} onOpenChange={open => { if (!open) setTour(current => ({ ...current, status: "idle" })); }} title="Tour complete" description={tourCompletionText}>
        <div className="demo-welcome-actions"><Button onClick={() => setTour(current => ({ ...current, status: "idle" }))}>Continue Exploring</Button><Button variant="secondary" onClick={() => { setTour(current => ({ ...current, status: "idle" })); share(); }}>Share Requirements</Button></div>
      </Modal>
      <DemoAssistant open={assistantOpen} onOpenChange={setAssistantOpen} view={assistantView} onViewChange={setAssistantView} onTour={() => start()} onOwnerTour={() => start(true, "owner")} onReceptionistTour={() => start(true, "receptionist")} onRestart={() => start(true)} canResume={tour.status === "paused"} hidden={welcome || tour.status === "active" || tour.status === "completed"}/>
      {tour.status === "paused" && !welcome && !assistantOpen && <Button variant="secondary" className="demo-tour-resume" onClick={() => start()}><RotateCcw size={16}/>Resume tour</Button>}
    </>}
  </TourContextValue.Provider>;
}
