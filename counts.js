// The counts: what each phrase has today, what was said each day and over the Hijri month,
// the month's count when it was set by hand, and every count starting over when a new day begins. No browser code in here, so it can be
// tested with plain Node.
import { DAWN, hijri } from './suggestions.js';

const DAYS_KEPT = 400;

/** The day `date` belongs to, as 2026-12-11. A day runs from dawn to dawn. */
export function dayOf(date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate(), date.getHours() - DAWN);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((part) => String(part).padStart(2, '0')).join('-');
}

/** Sets every phrase back to 0 if its count is from another day. Says whether any was. */
export function renew(state, date) {
  const day = dayOf(date);
  let changed = false;
  for (const phrase of state.phrases) {
    if (phrase.day === day) continue;
    if (phrase.count) changed = true;
    phrase.count = 0;
    phrase.day = day;
  }
  return changed;
}

/** Adds `by` to a phrase's count and to the day's. Taking away never goes under 0. */
export function gain(state, phrase, by, date) {
  const day = dayOf(date);
  phrase.count = by < 0 ? Math.max(0, phrase.count + by) : phrase.count + by;
  state.days ??= {};
  const said = (state.days[day] ??= {});
  said[phrase.id] = Math.max(0, (said[phrase.id] ?? 0) + by);
  for (const old of Object.keys(state.days).sort().slice(0, -DAYS_KEPT)) delete state.days[old];
}

/** How many were said on the day of `date`, of one phrase or of all. */
export function saidOn(state, date, id) {
  const said = state.days?.[dayOf(date)] ?? {};
  return id ? said[id] ?? 0 : Object.values(said).reduce((sum, count) => sum + count, 0);
}

/** The last seven days, oldest first: { date, total }, of one phrase or of all. */
export function week(state, date, id) {
  return [6, 5, 4, 3, 2, 1, 0].map((ago) => {
    const day = new Date(date.getFullYear(), date.getMonth(), date.getDate() - ago, date.getHours());
    return { date: day, total: saidOn(state, day, id) };
  });
}

const months = new Map(); // of each day, as 1448-7, by day and shift

/** The Hijri month that the day of `date` is in: { year, month }. */
export function monthOf(date, shift) {
  return monthOfDay(dayOf(date), shift);
}

function monthOfDay(day, shift) {
  const key = `${day} ${shift}`;
  if (!months.has(key)) {
    const [year, month, number] = day.split('-').map(Number);
    const { year: hijriYear, month: hijriMonth } = hijri(new Date(year, month - 1, number, 12), shift);
    months.set(key, { year: hijriYear, month: hijriMonth });
  }
  return months.get(key);
}

const monthKey = ({ year, month }) => `${year}-${month}`;

/**
 * How many of one phrase were said in the Hijri month of `date`, up to that day, with the
 * change made to the month's count by hand, if there was one.
 */
export function saidInMonth(state, date, shift, id) {
  const fix = state.monthFix?.[monthKey(monthOf(date, shift))]?.[id] ?? 0;
  return Math.max(0, heardInMonth(state, date, shift, id) + fix);
}

/**
 * Makes one phrase's count for the Hijri month of `date` `value`, to set it right after a
 * slip or to start it again from 0. The days keep what was said on each; what is said after
 * this still adds to the month. Only the month of `date` keeps such a change.
 */
export function setMonth(state, date, shift, id, value) {
  const key = monthKey(monthOf(date, shift));
  const fixes = { ...state.monthFix?.[key], [id]: value - heardInMonth(state, date, shift, id) };
  if (!fixes[id]) delete fixes[id];
  state.monthFix = { [key]: fixes };
}

function heardInMonth(state, date, shift, id) {
  const today = dayOf(date);
  const { year, month } = monthOfDay(today, shift);
  const longAgo = dayOf(new Date(date.getFullYear(), date.getMonth(), date.getDate() - 31, date.getHours()));
  let sum = 0;
  for (const [day, said] of Object.entries(state.days ?? {})) {
    if (day <= longAgo || day > today || !said[id]) continue;
    const other = monthOfDay(day, shift);
    if (other.year === year && other.month === month) sum += said[id];
  }
  return sum;
}
