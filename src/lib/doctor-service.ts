import { dateKey } from "@/lib/format";
import type { Appointment } from "@/lib/types";

export type Doctor = { name: string; specialization: string; availableDays: number[]; workStart: string; workEnd: string; durationMinutes: number; unavailable: { start: string; end: string }[]; leaveDates?: string[]; active?: boolean };
export const doctors: Doctor[] = [
  { name: "Dr. Nandita Rao", specialization: "Obstetrics & Maternity", availableDays: [1,2,3,4,5,6], workStart: "09:00", workEnd: "17:00", durationMinutes: 30, unavailable: [{ start: "13:00", end: "14:00" }] },
  { name: "Dr. Rhea Kapoor", specialization: "Gynaecology", availableDays: [1,2,3,4,5,6], workStart: "09:00", workEnd: "17:00", durationMinutes: 30, unavailable: [{ start: "13:00", end: "14:00" }] },
  { name: "Dr. Asha Menon", specialization: "Obstetrics & Gynaecology", availableDays: [1,2,3,4,5], workStart: "10:00", workEnd: "16:00", durationMinutes: 30, unavailable: [{ start: "12:30", end: "13:30" }] }
];
export const consultationTypes = ["Gynaecology consultation", "Antenatal checkup", "Pregnancy follow-up", "Postnatal consultation", "General consultation"];
const minutes = (time: string) => { const [h,m] = time.split(":").map(Number); return h * 60 + m; };
const overlaps = (a: number, aLength: number, b: number, bLength: number) => a < b + bLength && b < a + aLength;
export function availableSlots(doctorName: string, day: string, appointments: Appointment[], excludeId?: string, profiles: readonly Doctor[] = doctors) {
  const doctor = profiles.find(d => d.name === doctorName);
  if (!doctor || !day || doctor.active === false || doctor.leaveDates?.includes(day)) return [];
  const selected = new Date(`${day}T12:00:00`);
  if (Number.isNaN(selected.getTime()) || !doctor.availableDays.includes(selected.getDay())) return [];
  const start = minutes(doctor.workStart), end = minutes(doctor.workEnd), length = doctor.durationMinutes;
  const booked = appointments.filter(a => a.doctor === doctorName && a.id !== excludeId && !["Cancelled", "No show"].includes(a.status) && dateKey(new Date(a.at)) === day);
  const slots: string[] = [];
  for (let cursor = start; cursor + length <= end; cursor += length) {
    const candidate = `${String(Math.floor(cursor / 60)).padStart(2,"0")}:${String(cursor % 60).padStart(2,"0")}`;
    if (new Date(`${day}T${candidate}:00`) < new Date()) continue;
    if (doctor.unavailable.some(u => overlaps(cursor, length, minutes(u.start), minutes(u.end)))) continue;
    if (booked.some(a => { const d = new Date(a.at); return overlaps(cursor, length, d.getHours() * 60 + d.getMinutes(), length); })) continue;
    slots.push(candidate);
  }
  return slots;
}
export function bookingError(input: Pick<Appointment,"doctor"|"at">, appointments: Appointment[], excludeId?: string, profiles: readonly Doctor[] = doctors) {
  const selected = new Date(input.at);
  if (Number.isNaN(selected.getTime())) return "Choose a valid appointment date and time.";
  if (selected < new Date()) return "Choose a future date and time.";
  const slot = `${String(selected.getHours()).padStart(2,"0")}:${String(selected.getMinutes()).padStart(2,"0")}`;
  if (!availableSlots(input.doctor, dateKey(selected), appointments, excludeId, profiles).includes(slot)) return "This time is unavailable. Choose an open slot.";
  return null;
}
