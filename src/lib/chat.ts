// Rule-based hospital assistant. Answers only from site.json — never invents facts, never gives
// medical advice. Emergencies → 108 / emergency line. Anything else → WhatsApp.
import { C, H, branches, branchAddress, departments, doctors, doctorsIn, faqs, fill, mapsUrl, packages, telHref, waLink, type Department } from './site';
import { openStatus } from './hours';

export type Action = { label: string; href: string; icon: string; tone?: 'wa' | 'danger' | 'primary' };
export type Reply = { text: string; actions?: Action[]; chips?: string[] };

const call: Action = { label: `Call ${C.phone}`, href: telHref(C.phone), icon: 'phone' };
const emergencyCall: Action = { label: `Emergency ${C.emergencyPhone}`, href: telHref(C.emergencyPhone), icon: 'siren', tone: 'danger' };
const wa = (m: string): Action => ({ label: 'Ask on WhatsApp', href: waLink(m), icon: 'whatsapp', tone: 'wa' });
const book = (dept?: Department): Action => ({ label: dept ? `Book in ${dept.name}` : 'Book appointment', href: dept ? `/book/?dept=${dept.slug}` : '/book/', icon: 'calendar', tone: 'primary' });

export const MAIN_CHIPS = ['Book appointment', 'Find a department', 'Timings', 'Locations', 'Health packages', 'Insurance', 'Emergency'];
export const WELCOME: Reply = {
  text: `Hello! 👋 I'm the ${H.shortName} assistant. I can help you find the right department, book a visit, check timings, packages and insurance.`,
  chips: MAIN_CHIPS,
};

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9\u0900-\u097F\u0C00-\u0C7F\s]/g, ' ').replace(/\s+/g, ' ').trim();
const has = (q: string, words: string[]) => words.some((w) => new RegExp(`(^|\\s)${w}`).test(q));
const STOP = new Set('the a an is are do you your i me my can what when where how for of to in on and or with have has does any there this that it be at need want about doctor hospital'.split(' '));
const words = (s: string) => norm(s).split(' ').filter((w) => w.length > 2 && !STOP.has(w));

/** Symptom / body-part keywords → department (navigation help only, not diagnosis). */
const HINTS: [string, string[]][] = [
  ['cardiology', ['heart', 'chest', 'bp', 'blood pressure', 'palpitation', 'cholesterol', 'cardiac', 'గుండె', 'दिल', 'हृदय']],
  ['neurology', ['brain', 'headache', 'migraine', 'stroke', 'seizure', 'fits', 'epilep', 'numb', 'paralys', 'spine', 'nerve', 'memory']],
  ['orthopaedics', ['bone', 'knee', 'joint', 'fracture', 'back pain', 'shoulder', 'hip', 'sprain', 'arthritis', 'ఎముక', 'కీళ్ల', 'हड्डी', 'घुटन']],
  ['obstetrics-gynaecology', ['pregnan', 'period', 'delivery', 'pcos', 'pcod', 'gyna', 'gyne', 'women', 'fertility', 'menopause', 'ప్రసూతి', 'गर्भ']],
  ['paediatrics', ['child', 'baby', 'kid', 'infant', 'newborn', 'vaccin', 'pediatric', 'paediatric', 'పిల్ల', 'बच्च']],
  ['general-medicine', ['fever', 'diabetes', 'sugar', 'thyroid', 'dengue', 'malaria', 'typhoid', 'weakness', 'cold', 'cough', 'జ్వరం', 'बुखार']],
  ['general-surgery', ['hernia', 'gallbladder', 'appendix', 'piles', 'fissure', 'lump', 'surgery', 'laparoscop']],
  ['nephrology-urology', ['kidney', 'urine', 'urinary', 'stone', 'prostate', 'dialysis', 'కిడ్నీ', 'किडनी']],
  ['gastroenterology', ['stomach', 'acidity', 'gas', 'liver', 'jaundice', 'vomit', 'constipation', 'loose motion', 'diarr', 'ulcer', 'endoscopy', 'కడుపు', 'पेट']],
  ['pulmonology', ['breath', 'asthma', 'lung', 'wheez', 'copd', 'tb', 'tuberculosis', 'snor', 'pneumonia']],
  ['ent', ['ear', 'nose', 'throat', 'sinus', 'tonsil', 'hearing', 'vertigo', 'voice']],
  ['dermatology', ['skin', 'rash', 'itch', 'acne', 'pimple', 'hair', 'eczema', 'psoriasis', 'allergy', 'చర్మ', 'त्वचा']],
  ['radiology', ['scan', 'x ray', 'xray', 'mri', 'ct ', 'ultrasound', 'imaging', 'doppler']],
];

export function matchDepartment(input: string): Department | undefined {
  const q = norm(input);
  const byName = departments.find((d) => q.includes(norm(d.name)) || q.includes(norm(d.slug.replace(/-/g, ' '))) || (d.te && input.includes(d.te)) || (d.hi && input.includes(d.hi)));
  if (byName) return byName;
  for (const [slug, keys] of HINTS) if (keys.some((k) => q.includes(k) || input.includes(k))) return departments.find((d) => d.slug === slug);
  return departments.find((d) => [...d.conditions, ...d.treatments].some((x) => words(x).some((w) => w.length > 4 && q.includes(w))));
}

function deptReply(d: Department): Reply {
  const docs = doctorsIn(d.slug).filter((x) => x.name);
  return {
    text: `${d.name} — ${d.short}${docs.length ? `\n\nDoctors: ${docs.map((x) => x.name).join(', ')}` : ''}\n\nThe doctor will advise what's right for you after a consultation.`,
    actions: [book(d), { label: `About ${d.name}`, href: `/departments/${d.slug}/`, icon: d.icon }],
  };
}

export function reply(input: string): Reply {
  const q = norm(input);
  if (!q) return WELCOME;

  if (has(q, ['emergenc', 'urgent', 'bleeding', 'unconscious', 'faint', 'chest pain', 'accident', 'heart attack', 'stroke', 'seizure', 'fits', 'poison', 'snake', 'severe', 'can t breathe', 'cannot breathe', 'ambulance', 'casualty', '108', 'అత్యవసర', 'इमरजेंसी'])) {
    return {
      text: `🚨 If this is an emergency, call 108 or our 24×7 emergency line right now, or go to the nearest emergency department. Please don't wait for a chat reply.`,
      actions: [{ label: 'Call 108 (ambulance)', href: 'tel:108', icon: 'ambulance', tone: 'danger' }, emergencyCall],
    };
  }
  if (/^(hi+|hello|hey|namaste|namaskaram|good (morning|afternoon|evening))\b/.test(q)) return WELCOME;
  if (has(q, ['thank', 'ok', 'okay', 'great', 'super']) && q.split(' ').length <= 4) return { text: `You're welcome! 😊 Anything else?`, chips: MAIN_CHIPS };

  if (has(q, ['find a department', 'which department', 'department', 'speciality', 'specialities', 'specialist'])) {
    const d = matchDepartment(input);
    if (d) return deptReply(d);
    return { text: `Tell me the problem in a few words (for example "knee pain", "child fever", "pregnancy") and I'll point you to the right department — or pick one:`, chips: departments.slice(1, 9).map((x) => x.name) };
  }
  if (has(q, ['timing', 'time', 'hour', 'open', 'close', 'sunday', 'today', 'opd'])) {
    return {
      text: branches.map((b) => {
        const s = openStatus(b.timings);
        return `📍 ${b.name}${s ? (s.open ? ` — open now${s.detail ? ` (${s.detail})` : ''}` : ` — closed now${s.detail ? `, ${s.detail}` : ''}`) : ''}\n${b.timings.filter((t) => t.days && t.hours).map((t) => `   ${t.days}: ${t.hours}`).join('\n')}`;
      }).join('\n\n'),
      actions: [book()], chips: ['Locations', 'Emergency'],
    };
  }
  if (has(q, ['where', 'location', 'locations', 'address', 'direction', 'map', 'branch', 'near', 'parking', 'reach'])) {
    return {
      text: branches.map((b) => `📍 ${b.name}\n   ${branchAddress(b)}`).join('\n\n'),
      actions: [{ label: 'All locations & maps', href: '/locations/', icon: 'pin' }, { label: `Directions to ${branches[0]!.area}`, href: mapsUrl(branches[0]!), icon: 'directions' }],
    };
  }
  if (has(q, ['package', 'health check', 'checkup', 'check up', 'master health', 'full body'])) {
    return { text: `Health check packages:\n${packages.map((p) => `• ${p.name}${p.for ? ` — ${p.for}` : ''}`).join('\n')}`, actions: [{ label: 'See packages', href: '/packages/', icon: 'clipboard', tone: 'primary' }] };
  }
  if (has(q, ['insurance', 'cashless', 'tpa', 'mediclaim', 'claim', 'aarogyasri', 'scheme', 'policy'])) {
    return { text: `Please see the Insurance page for insurers, TPAs and the cashless process — or ask our insurance desk before your visit.`, actions: [{ label: 'Insurance & cashless', href: '/insurance/', icon: 'card', tone: 'primary' }, wa('Hello, is my insurance accepted? Insurer: ')] };
  }
  if (has(q, ['book', 'appointment', 'slot', 'consult', 'visit', 'reserve', 'opd ticket'])) {
    const d = matchDepartment(input);
    return { text: `You can book in under a minute: choose branch, department, doctor and time — we confirm on WhatsApp.`, actions: [book(d), call] };
  }
  if (has(q, ['cost', 'price', 'fee', 'charge', 'rate', 'expens', 'estimate', 'package price'])) {
    return { text: `Costs depend on the consultation, tests and treatment. Our team will share an estimate on WhatsApp or phone.`, actions: [wa(`Hello, I'd like a cost estimate for: ${input}`), call] };
  }
  if (has(q, ['job', 'career', 'vacanc', 'hiring', 'nurse job', 'resume', 'cv'])) {
    return { text: `See current openings and send your CV on the Careers page.`, actions: [{ label: 'Careers', href: '/careers/', icon: 'briefcase', tone: 'primary' }] };
  }
  if (has(q, ['report', 'result', 'lab report'])) {
    return { text: `For lab and scan reports, ask at the counter or message us on WhatsApp with the patient's name and date of test.`, actions: [wa('Hello, I would like my report. Patient name: , test date: ')] };
  }
  if (has(q, ['doctor', 'dr '])) {
    const d = matchDepartment(input);
    if (d) return deptReply(d);
    const named = doctors.filter((x) => x.name);
    return named.length
      ? { text: `You can search doctors by department, branch and language.`, actions: [{ label: 'Find a doctor', href: '/doctors/', icon: 'doctor', tone: 'primary' }] }
      : { text: `Please tell me the department or problem, and I'll guide you — or see Find a Doctor.`, actions: [{ label: 'Find a doctor', href: '/doctors/', icon: 'doctor', tone: 'primary' }] };
  }
  if (has(q, ['talk', 'human', 'person', 'call', 'phone', 'number', 'contact', 'whatsapp', 'reception'])) {
    return { text: `Reach our team directly:`, actions: [call, wa(`Hello ${H.name}, I have a question.`), emergencyCall] };
  }

  if (has(q, ['medicine', 'tablet', 'dose', 'should i', 'is it safe', 'side effect', 'treatment for', 'cure', 'home remedy', 'remedy', 'which drug', 'syrup', 'injection for'])) {
    const d = matchDepartment(input);
    return { text: `I'm an automated assistant, so I can't suggest medicines or treatment. Please consult a doctor${d ? ` — ${d.name} can help with this` : ''}.`, actions: [book(d), wa(`Hello, I have a question: ${input}`)] };
  }

  // department / symptom keywords
  const dept = matchDepartment(input);
  if (dept) return deptReply(dept);

  // FAQs
  let best: { s: number; a: string } | null = null;
  for (const f of faqs) {
    const fw = new Set(words(f.q)); const qw = words(input);
    const s = qw.length ? qw.filter((w) => fw.has(w)).length / qw.length : 0;
    if (s > (best?.s ?? 0)) best = { s, a: f.a };
  }
  if (best && best.s >= 0.5) return { text: fill(best.a), chips: MAIN_CHIPS.slice(0, 4) };

  return { text: `Sorry, I didn't get that. Our team can answer on WhatsApp — or pick a topic:`, actions: [wa(`Hello ${H.name}, ${input}`)], chips: MAIN_CHIPS };
}
