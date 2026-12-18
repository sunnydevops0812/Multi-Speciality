// Loads src/data/site.json, turns "PLACEHOLDER" / "" into null, and derives helpers.
import raw from '../data/site.json';

type N = string | null;
export type Timing = { days: N; hours: N };
export type Branch = { id: string; name: string; area: string; address: N; phone: N; kind: N; emergency: boolean; timings: Timing[] };
export type Department = {
  slug: string; icon: string; hue: number; name: string; te: N; hi: N;
  short: string; about: string; conditions: string[]; treatments: string[];
};
export type Doctor = {
  id: string; department: string; name: N; qualification: N; designation: N; experienceYears: N;
  languages: N; opd: N; branch: N; photo: N; regNo: N; gender: N;
};
export type Package = { id: string; name: string; for: N; icon: string; price: N; fasting?: boolean; popular?: boolean; tests: string[] };
export type Article = {
  slug: string; title: string; department: string; minutes: number; date: string; reviewedBy: N; summary: string;
  body: (string)[][];
};
export type Faq = { q: string; a: string };

const PH = 'PLACEHOLDER';
function clean<T>(v: T): T {
  if (typeof v === 'string') return (v.trim() === '' || v.trim() === PH ? null : v.trim()) as T;
  if (Array.isArray(v)) return v.map(clean) as T;
  if (v && typeof v === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v)) if (!k.startsWith('_')) out[k] = clean(x);
    return out as T;
  }
  return v;
}
const data = clean(raw) as unknown as {
  isDemo: boolean; siteUrl: N;
  hospital: { name: string; shortName: string; tagline: string; intro: string; yearEstablished: N; beds: N; icuBeds: N; accreditations: N[]; registrationNo: N };
  contact: { phone: string; emergencyPhone: string; whatsapp: string; email: N; careersEmail: N };
  social: Record<string, N>;
  branches: Branch[]; departments: Department[]; doctors: Doctor[]; packages: Package[];
  insurance: { insurers: N[]; schemes: N[]; corporates: N };
  facilities: { title: string; icon: string; text: string }[];
  gallery: (string | { src: N; caption: N })[];
  faqs: Faq[]; careers: { openings: { title: N; department: N; type: N }[] }; articles: Article[];
};

export const site = data;
export const isDemo = data.isDemo;
export const H = data.hospital;
export const C = data.contact;
export const branches = data.branches;
export const departments = data.departments;
export const packages = data.packages;
export const articles = data.articles;
export const facilities = data.facilities;
export const faqs = data.faqs;
/** In demo mode placeholder doctors are shown as dashed "Doctor name" cards; in live mode only named doctors. */
export const doctors = data.doctors.filter((d) => isDemo || d.name);

export const deptBySlug = (s: string | null | undefined) => departments.find((d) => d.slug === s);
export const branchById = (id: string | null | undefined) => branches.find((b) => b.id === id);
export const doctorById = (id: string | null | undefined) => doctors.find((d) => d.id === id);
export const doctorsIn = (slug: string) => doctors.filter((d) => d.department === slug);
export const mainBranch = branches.find((b) => b.emergency) ?? branches[0]!;

export const galleryItems = data.gallery
  .map((g) => (typeof g === 'string' ? { src: g, caption: null as N } : g ? { src: g.src, caption: g.caption } : null))
  .filter((g): g is { src: string; caption: N } => !!g?.src);

export function telHref(phone: string) { return 'tel:' + phone.replace(/[^\d+]/g, ''); }
export function waLink(text?: string) { return `https://wa.me/${C.whatsapp}` + (text ? `?text=${encodeURIComponent(text)}` : ''); }
export const waHello = waLink(`Hello ${H.name}, I would like to book an appointment.`);
export const city = 'Hyderabad';
export const branchAddress = (b: Branch) => b.address ?? `${b.area}, ${city}`;
export const mapsUrl = (b: Branch) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${H.name}, ${branchAddress(b)}`)}`;
export const mapsEmbed = (b: Branch) => `https://www.google.com/maps?q=${encodeURIComponent(`${H.name}, ${branchAddress(b)}`)}&output=embed`;
export const fill = (s: string) => s.replace(/\{phone\}/g, C.phone).replace(/\{emergency\}/g, C.emergencyPhone).replace(/\{name\}/g, H.name);
export const doctorLabel = (d: Doctor) => d.name ?? 'Doctor name';
export function initials(name: string) {
  return name.replace(/^dr\.?\s+/i, '').split(/\s+/).filter((w) => /^[A-Za-z]/.test(w)).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('');
}
export const fmtDate = (iso: string) => new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
