export const dateKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
export const atLocal = (dayOffset: number, hour: number, minute = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + dayOffset);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
};
export const isToday = (iso: string, now = new Date()) => dateKey(new Date(iso)) === dateKey(now);
export const formatCurrency = (value: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
export const formatDate = (iso: string, options?: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-IN", options ?? { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));
export const formatTime = (iso: string) => new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", hour12: true }).format(new Date(iso));
export const initials = (name: string) => name.split(" ").filter(Boolean).slice(0, 2).map(x => x[0].toUpperCase()).join("");
