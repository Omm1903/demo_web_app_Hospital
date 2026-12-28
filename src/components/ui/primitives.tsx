"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { cva, type VariantProps } from "class-variance-authority";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { X } from "lucide-react";
import type { ButtonHTMLAttributes, HTMLAttributes, InputHTMLAttributes, SelectHTMLAttributes } from "react";

export const cn = (...values: Parameters<typeof clsx>) => twMerge(clsx(values));
const buttonStyle = cva("ui-button inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-focus)] disabled:cursor-not-allowed disabled:opacity-50", {
  variants: { variant: { primary: "border border-[var(--theme-border)] bg-teal text-themeOnPrimary hover:bg-[var(--theme-primary-hover)] active:bg-[var(--theme-primary-pressed)]", secondary: "ui-button-secondary border border-[#D9E2E8] bg-white text-navy hover:border-[var(--theme-border)] hover:bg-[var(--theme-soft)]", ghost: "ui-button-ghost text-[#455F70] hover:bg-[var(--theme-soft)]", danger: "bg-[#B23B49] text-white hover:bg-[#982E3B]" }, size: { default: "px-4", icon: "w-11 px-0", small: "min-h-11 px-3" } },
  defaultVariants: { variant: "primary", size: "default" }
});
export function Button({ className, variant, size, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonStyle>) { return <button className={cn(buttonStyle({ variant, size }), className)} {...props} />; }
export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) { return <div className={cn("ui-card rounded-2xl border border-[#E2E9ED] bg-white shadow-[0_2px_10px_rgba(23,59,84,.035)]", className)} {...props} />; }
export function Badge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "success" | "warning" | "info" | "danger" }) { return <span className={cn("ui-badge inline-flex items-center rounded-full px-2.5 py-1 text-sm font-semibold", { neutral: "ui-badge-neutral bg-[#F1F4F6] text-[#4D6270]", success: "ui-badge-success bg-[#E7F4ED] text-[#146344]", warning: "ui-badge-warning bg-[#FFF2DC] text-[#875700]", info: "ui-badge-info bg-[#E7F2F7] text-[#245B78]", danger: "ui-badge-danger bg-[#FBEAED] text-[#9B3543]" }[tone])}>{children}</span>; }
export function Field({ label, error, children, htmlFor, hint }: { label: string; error?: string; children: React.ReactNode; htmlFor: string; hint?: string }) { return <div className="space-y-1.5"><label htmlFor={htmlFor} className="block text-sm font-semibold text-navy">{label}</label>{children}{hint && <p className="text-sm text-[#647987]">{hint}</p>}{error && <p role="alert" className="text-sm text-[#A3283B]">{error}</p>}</div>; }
export function Input(props: InputHTMLAttributes<HTMLInputElement>) { return <input className={cn("form-control", props.className)} {...props} />; }
export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) { return <select className={cn("form-control", props.className)} {...props} />; }
export function Modal({ open, onOpenChange, title, description, children }: { open: boolean; onOpenChange: (open: boolean) => void; title: string; description?: string; children: React.ReactNode }) { return <Dialog.Root open={open} onOpenChange={onOpenChange}><Dialog.Portal><Dialog.Overlay className="fixed inset-0 z-50 bg-[#102B3D]/55 data-[state=open]:animate-in" /><Dialog.Content className="ui-modal fixed inset-x-3 top-1/2 z-50 max-h-[calc(100dvh-24px)] -translate-y-1/2 overflow-y-auto rounded-2xl bg-white p-5 shadow-xl sm:inset-x-auto sm:left-1/2 sm:w-[min(560px,calc(100vw-32px))] sm:-translate-x-1/2 sm:p-6"><div className="mb-5 flex items-start justify-between gap-4"><div><Dialog.Title className="text-xl font-bold text-navy">{title}</Dialog.Title>{description && <Dialog.Description className="mt-1 text-sm text-[#627887]">{description}</Dialog.Description>}</div><Dialog.Close asChild><Button variant="ghost" size="icon" aria-label="Close dialog"><X size={20} /></Button></Dialog.Close></div>{children}</Dialog.Content></Dialog.Portal></Dialog.Root>; }
