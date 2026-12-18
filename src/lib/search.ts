// Site search over departments (all 3 languages, conditions, treatments), doctors, packages, articles and pages.
import { articles, departments, doctors, packages, deptBySlug } from './site';

export type Hit = { label: string; sub: string; to: string; icon: string; hay: string };

const lc = (s: string) => s.toLowerCase();
const index: Hit[] = [
  ...departments.map((d) => ({
    label: d.name, sub: 'Department', to: `/departments/${d.slug}/`, icon: d.icon,
    hay: lc([d.name, d.te, d.hi, d.short, ...d.conditions, ...d.treatments].join(' ')),
  })),
  ...departments.flatMap((d) => [...d.conditions, ...d.treatments].map((x) => ({
    label: x, sub: d.name, to: `/departments/${d.slug}/`, icon: d.icon, hay: lc(x),
  }))),
  ...doctors.filter((d) => d.name).map((d) => ({
    label: d.name!, sub: deptBySlug(d.department)?.name ?? 'Doctor', to: `/doctors/${d.id}/`, icon: 'doctor',
    hay: lc([d.name, d.qualification, d.designation, deptBySlug(d.department)?.name].join(' ')),
  })),
  ...packages.map((p) => ({ label: p.name, sub: 'Health package', to: `/packages/#${p.id}`, icon: p.icon, hay: lc([p.name, ...p.tests].join(' ')) })),
  ...articles.map((a) => ({ label: a.title, sub: 'Health Library', to: `/blog/${a.slug}/`, icon: 'book', hay: lc(a.title + ' ' + a.summary) })),
  { label: 'Book an appointment', sub: 'Page', to: '/book/', icon: 'calendar', hay: 'book appointment booking consult opd slot' },
  { label: 'Insurance & cashless', sub: 'Page', to: '/insurance/', icon: 'card', hay: 'insurance cashless tpa claim mediclaim aarogyasri scheme' },
  { label: 'Locations & timings', sub: 'Page', to: '/locations/', icon: 'pin', hay: 'location branch address map timings directions near' },
  { label: 'Careers', sub: 'Page', to: '/careers/', icon: 'briefcase', hay: 'career job jobs vacancy nurse hiring' },
  { label: 'Emergency', sub: '24×7', to: '/departments/emergency/', icon: 'siren', hay: 'emergency ambulance accident casualty 108 trauma' },
];

export function search(q: string, limit = 8): Hit[] {
  const words = lc(q).trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const scored = index
    .map((h) => {
      let s = 0;
      for (const w of words) {
        if (lc(h.label).startsWith(w)) s += 3;
        else if (lc(h.label).includes(w)) s += 2;
        else if (h.hay.includes(w)) s += 1;
        else return null;
      }
      return { h, s: s + (h.sub === 'Department' ? 0.5 : 0) };
    })
    .filter((x): x is { h: Hit; s: number } => !!x)
    .sort((a, b) => b.s - a.s);
  const seen = new Set<string>();
  return scored.filter(({ h }) => { const k = h.label + h.to; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, limit).map((x) => x.h);
}
