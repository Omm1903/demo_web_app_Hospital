"use client";

import { useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { usePathname, useRouter } from "next/navigation";
import { Clipboard, HelpCircle, Send, X } from "lucide-react";
import { assistantQuickActions, contextHelp, findHelpTopic } from "@/config/demo-experience";
import { maternityDemoRoute } from "@/config/specialties";
import { Button, Select } from "@/components/ui/primitives";

const feedbackKey = "aarogya-demo-feedback-v1";
type Feedback = { kind: string; text: string; savedAt: string };

export function DemoAssistant({ open, onOpenChange, view, onViewChange, onTour, onOwnerTour, onReceptionistTour, onRestart, canResume, hidden }: {
  open: boolean; onOpenChange: (open: boolean) => void; view: "help" | "feedback"; onViewChange: (view: "help" | "feedback") => void;
  onTour: () => void; onOwnerTour: () => void; onReceptionistTour: () => void; onRestart: () => void; canResume: boolean; hidden: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [reply, setReply] = useState("");
  const [replyRoute, setReplyRoute] = useState<{ label: string; route: string } | null>(null);
  const [question, setQuestion] = useState("");
  const [kind, setKind] = useState("Requirement");
  const [feedback, setFeedback] = useState("");
  const [records, setRecords] = useState<Feedback[]>([]);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try { const stored = JSON.parse(localStorage.getItem(feedbackKey) || "[]"); if (Array.isArray(stored)) setRecords(stored); } catch { /* Ignore invalid local data. */ }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  const go = (route: string) => { router.push(route); onOpenChange(false); };
  const act = (id: string) => {
    const action = assistantQuickActions.find(item => item.id === id);
    if (!action) return;
    if (action.kind === "tour") { onOpenChange(false); onTour(); return; }
    if (action.kind === "owner-tour") { onOpenChange(false); onOwnerTour(); return; }
    if (action.kind === "receptionist-tour") { onOpenChange(false); onReceptionistTour(); return; }
    if (action.kind === "restart") { onOpenChange(false); onRestart(); return; }
    if (action.kind === "route" && action.route) { go(action.route); return; }
    if (action.kind === "feedback") { onViewChange("feedback"); return; }
    setReply("Patient Care, Maternity, Laboratory, Pharmacy, Inventory, Finance and Administration are interactive in this demo.");
    setReplyRoute({ label: "Open dashboard", route: maternityDemoRoute });
  };
  const answer = (event: React.FormEvent) => {
    event.preventDefault();
    if (!question.trim()) return;
    const topic = findHelpTopic(question);
    setReply(topic?.response ?? contextHelp(pathname));
    setReplyRoute(topic?.route && topic.routeLabel ? { route: topic.route, label: topic.routeLabel } : null);
    setQuestion("");
  };
  const save = (event: React.FormEvent) => {
    event.preventDefault();
    if (!feedback.trim()) return;
    const next = [{ kind, text: feedback.trim(), savedAt: new Date().toISOString() }, ...records];
    try { localStorage.setItem(feedbackKey, JSON.stringify(next)); setRecords(next); setFeedback(""); setNotice("Saved in this browser only. Not submitted to Enclecta."); }
    catch { setNotice("Could not save in this browser. Copy your text before closing."); }
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(records.map(item => `${item.kind} (${new Date(item.savedAt).toLocaleString()}): ${item.text}`).join("\n\n")); setNotice("Copied to clipboard. Nothing was submitted to Enclecta."); }
    catch { setNotice("Clipboard unavailable. You can select and copy your saved text below."); }
  };
  return <>
    {!hidden && <Button className="demo-assistant-trigger" onClick={() => { onViewChange("help"); onOpenChange(true); }} aria-label="Open Enclecta Demo Assistant"><HelpCircle size={20}/><span>Demo Assistant</span></Button>}
    <Dialog.Root open={open} onOpenChange={onOpenChange}><Dialog.Portal>
      <Dialog.Overlay className="demo-assistant-overlay" />
      <Dialog.Content className="demo-assistant-sheet">
        <header className="demo-assistant-header"><div><Dialog.Title>Enclecta Demo Assistant</Dialog.Title><Dialog.Description>Explore the fictional hospital demo</Dialog.Description></div><Dialog.Close asChild><Button variant="ghost" size="icon" aria-label="Close assistant"><X size={20}/></Button></Dialog.Close></header>
        <div className="demo-assistant-body">
          {view === "help" ? <>
            <p className="demo-assistant-greeting">Hello! How can I help you explore this hospital management system?</p>
            <p className="demo-assistant-context">{contextHelp(pathname)}</p>
            <div className="demo-assistant-actions" aria-label="Quick actions">{assistantQuickActions.map(action => <Button key={action.id} variant="secondary" onClick={() => act(action.id)}>{action.id === "guide" && canResume ? "Resume guided tour" : action.label}</Button>)}</div>
            {reply && <div className="demo-assistant-reply" role="status"><p>{reply}</p>{replyRoute && <Button variant="secondary" size="small" onClick={() => go(replyRoute.route)}>{replyRoute.label}</Button>}</div>}
            <form onSubmit={answer} className="demo-assistant-question"><label htmlFor="demo-question">Ask about the demo</label><div><input id="demo-question" value={question} onChange={event => setQuestion(event.target.value)} placeholder="e.g. How do I book a visit?"/><Button type="submit" size="icon" aria-label="Ask question"><Send size={18}/></Button></div></form>
          </> : <>
            <Button variant="ghost" size="small" onClick={() => onViewChange("help")}>← Back to assistant</Button>
            <h3>Share requirements</h3><p className="demo-assistant-context">Record a requirement, question or feedback for your team. Saved locally only; nothing is submitted to Enclecta.</p>
            <form className="demo-feedback-form" onSubmit={save}><label htmlFor="demo-feedback-kind">Type</label><Select id="demo-feedback-kind" value={kind} onChange={event => setKind(event.target.value)}><option>Requirement</option><option>Question</option><option>Feedback</option></Select><label htmlFor="demo-feedback-text">Details</label><textarea id="demo-feedback-text" value={feedback} onChange={event => setFeedback(event.target.value)} placeholder="What would your hospital need?" rows={4} required/><Button type="submit">Save locally</Button></form>
            {records.length > 0 && <div className="demo-saved-feedback"><div><strong>Saved notes ({records.length})</strong><Button variant="secondary" size="small" onClick={copy}><Clipboard size={15}/>Copy all</Button></div><ul>{records.map((item, index) => <li key={`${item.savedAt}-${index}`}><strong>{item.kind}</strong><p>{item.text}</p></li>)}</ul></div>}
            {notice && <p role="status" className="demo-assistant-notice">{notice}</p>}
          </>}
        </div>
      </Dialog.Content>
    </Dialog.Portal></Dialog.Root>
  </>;
}
