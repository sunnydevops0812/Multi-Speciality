// "Open now / Closed now" from free-text timings, always in Asia/Kolkata time.
// Understands e.g. days: "Mon – Sat", "Sunday", "Mon, Wed, Fri", "Daily", "Weekdays"
//                  hours: "8:00 AM – 10:30 PM", "10 AM – 1 PM, 5 PM – 9 PM", "Closed", "24 hours"
import type { Timing } from './site';

const DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

function dayIndex(word: string): number {
  return DAY_KEYS.indexOf(word.trim().slice(0, 3));
}

export function parseDays(text: string): number[] {
  // A label before a colon is ignored: "OPD: Mon – Sat" → "Mon – Sat"
  const t = text.toLowerCase().replace(/^[^:]*:/, '').replace(/[–—]/g, '-').replace(/\s+to\s+/g, '-');
  if (/daily|all days|every ?day|7 days|all week/.test(t)) return [0, 1, 2, 3, 4, 5, 6];
  if (/weekdays/.test(t)) return [1, 2, 3, 4, 5];
  if (/weekends?/.test(t)) return [0, 6];
  const days = new Set<number>();
  for (const part of t.split(/,|&|\band\b/)) {
    const [a, b] = part.split('-').map((s) => s.trim());
    const start = dayIndex(a ?? '');
    if (start < 0) continue;
    if (b === undefined) { days.add(start); continue; }
    const end = dayIndex(b);
    if (end < 0) continue;
    for (let d = start; ; d = (d + 1) % 7) { days.add(d); if (d === end) break; }
  }
  return [...days];
}

function parseTime(text: string): number | null {
  const m = text.trim().match(/^(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)?$/i);
  if (!m) return null;
  let h = Number(m[1]);
  const min = Number(m[2] ?? 0);
  const ap = m[3]?.toLowerCase().replace(/\./g, '');
  if (ap === 'pm' && h < 12) h += 12;
  if (ap === 'am' && h === 12) h = 0;
  if (h > 24 || min > 59) return null;
  return h * 60 + min;
}

/** Returns minute ranges [start, end) in the day, [] if closed, null if not understood. */
export function parseHours(text: string): [number, number][] | null {
  const t = text.toLowerCase().replace(/[–—]/g, '-').replace(/\s+to\s+/g, '-');
  if (/closed|holiday/.test(t)) return [];
  if (/24\s*(hours|hrs|x\s*7)/.test(t)) return [[0, 1440]];
  const ranges: [number, number][] = [];
  for (const part of t.split(/,|&|\band\b/)) {
    if (!part.trim()) continue;
    const [a, b] = part.split('-');
    if (a === undefined || b === undefined) return null;
    const s = parseTime(a);
    const e = parseTime(b);
    if (s === null || e === null) return null;
    ranges.push([s, e <= s ? 1440 : e]);
  }
  return ranges.length ? ranges : null;
}

export function kolkataNow(): { day: number; minutes: number } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  return {
    day: dayIndex(get('weekday').toLowerCase()),
    minutes: (Number(get('hour')) % 24) * 60 + Number(get('minute')),
  };
}

function fmt(min: number): string {
  const h = Math.floor(min / 60) % 24;
  const m = min % 60;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}${m ? ':' + String(m).padStart(2, '0') : ''} ${h < 12 ? 'AM' : 'PM'}`;
}

export type OpenStatus = { open: boolean; detail: string };

/** null when timings are unknown or cannot be understood — then no badge is shown. */
export function openStatus(timings: Timing[] | null | undefined): OpenStatus | null {
  if (!timings?.length) return null;
  const week: [number, number][][] = Array.from({ length: 7 }, () => []);
  let understood = false;
  for (const row of timings) {
    if (!row.days || !row.hours) continue;
    const days = parseDays(row.days);
    const hours = parseHours(row.hours);
    if (!days.length || hours === null) continue;
    understood = true;
    for (const d of days) week[d]!.push(...hours);
  }
  if (!understood) return null;

  const { day, minutes } = kolkataNow();
  const today = week[day]!.slice().sort((a, b) => a[0] - b[0]);
  const current = today.find(([s, e]) => minutes >= s && minutes < e);
  if (current) {
    if (current[0] === 0 && current[1] >= 1440) return { open: true, detail: '24 hours' };
    return { open: true, detail: current[1] >= 1440 ? 'until midnight' : `until ${fmt(current[1])}` };
  }
  const later = today.find(([s]) => s > minutes);
  if (later) return { open: false, detail: `opens ${fmt(later[0])}` };
  for (let i = 1; i <= 7; i++) {
    const d = (day + i) % 7;
    const first = week[d]!.slice().sort((a, b) => a[0] - b[0])[0];
    if (first) {
      const when = i === 1 ? 'tomorrow' : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d];
      return { open: false, detail: `opens ${when} ${fmt(first[0])}` };
    }
  }
  return { open: false, detail: '' };
}

/** How many days a week the clinic is open (null if timings unknown/unparseable). */
export function openDaysCount(timings: Timing[] | null | undefined): number | null {
  if (!timings?.length) return null;
  const open = new Set<number>();
  let understood = false;
  for (const row of timings) {
    if (!row.days || !row.hours) continue;
    const days = parseDays(row.days);
    const hours = parseHours(row.hours);
    if (!days.length || hours === null) continue;
    understood = true;
    if (hours.length) days.forEach((d) => open.add(d));
  }
  return understood ? open.size : null;
}

/** Is this timings row about today (for highlighting the table)? */
export function isToday(row: Timing): boolean {
  return !!row.days && parseDays(row.days).includes(kolkataNow().day);
}
