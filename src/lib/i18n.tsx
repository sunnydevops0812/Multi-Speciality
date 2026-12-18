// English / Telugu / Hindi. Menus, buttons, headings and department names switch language;
// long descriptions stay in English (add more keys here to translate more).
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Department } from './site';

export type Lang = 'en' | 'te' | 'hi';
export const LANGS: { id: Lang; label: string; short: string }[] = [
  { id: 'en', label: 'English', short: 'EN' },
  { id: 'te', label: 'తెలుగు', short: 'తె' },
  { id: 'hi', label: 'हिन्दी', short: 'हि' },
];

const S = {
  home: ['Home', 'హోమ్', 'होम'],
  departments: ['Departments', 'విభాగాలు', 'विभाग'],
  doctors: ['Find a Doctor', 'డాక్టర్‌ను వెతకండి', 'डॉक्टर खोजें'],
  ourDoctors: ['Our doctors', 'మా డాక్టర్లు', 'हमारे डॉक्टर'],
  packages: ['Health Packages', 'హెల్త్ ప్యాకేజీలు', 'हेल्थ पैकेज'],
  insurance: ['Insurance', 'ఇన్సూరెన్స్', 'बीमा'],
  locations: ['Locations', 'మా శాఖలు', 'हमारी शाखाएँ'],
  about: ['About us', 'మా గురించి', 'हमारे बारे में'],
  blog: ['Health Library', 'ఆరోగ్య సమాచారం', 'स्वास्थ्य जानकारी'],
  careers: ['Careers', 'ఉద్యోగాలు', 'करियर'],
  contact: ['Contact', 'సంప్రదించండి', 'संपर्क करें'],
  book: ['Book Appointment', 'అపాయింట్‌మెంట్ బుక్ చేయండి', 'अपॉइंटमेंट बुक करें'],
  bookShort: ['Book', 'బుక్', 'बुक'],
  emergency: ['24×7 Emergency', '24×7 అత్యవసర సేవలు', '24×7 इमरजेंसी'],
  emergencyShort: ['Emergency', 'అత్యవసరం', 'इमरजेंसी'],
  ambulance: ['Ambulance', 'అంబులెన్స్', 'एम्बुलेंस'],
  call: ['Call', 'కాల్', 'कॉल'],
  callNow: ['Call now', 'ఇప్పుడే కాల్ చేయండి', 'अभी कॉल करें'],
  more: ['More', 'మరిన్ని', 'और'],
  viewAll: ['View all', 'అన్నీ చూడండి', 'सभी देखें'],
  learnMore: ['Learn more', 'మరింత తెలుసుకోండి', 'और जानें'],
  search: ['Search departments, doctors, treatments…', 'విభాగం, డాక్టర్ లేదా చికిత్స వెతకండి…', 'विभाग, डॉक्टर या इलाज खोजें…'],
  heroTitle: ['Advanced care, close to home', 'అధునాతన వైద్యం, మీ దగ్గరలోనే', 'उन्नत इलाज, आपके पास'],
  heroSub: [
    'Specialist doctors, 24×7 emergency care and diagnostics — all under one roof in Hyderabad.',
    'నిపుణులైన డాక్టర్లు, 24×7 అత్యవసర సేవలు, డయాగ్నస్టిక్స్ — అన్నీ హైదరాబాద్‌లో ఒకే చోట.',
    'विशेषज्ञ डॉक्टर, 24×7 इमरजेंसी और जाँच सुविधाएँ — हैदराबाद में सब एक ही जगह।',
  ],
  openNow: ['Open now', 'ఇప్పుడు తెరిచి ఉంది', 'अभी खुला है'],
  closedNow: ['Closed now', 'ఇప్పుడు మూసి ఉంది', 'अभी बंद है'],
  specialities: ['Our specialities', 'మా ప్రత్యేక విభాగాలు', 'हमारे विशेष विभाग'],
  directions: ['Get directions', 'దారి చూడండి', 'रास्ता देखें'],
  timings: ['Timings', 'సమయాలు', 'समय'],
  finder: ['Not sure which department?', 'ఏ విభాగం సరైనదో తెలియదా?', 'कौन-सा विभाग सही है, पता नहीं?'],
  facilities: ['Facilities', 'సౌకర్యాలు', 'सुविधाएँ'],
  gallery: ['Gallery', 'గ్యాలరీ', 'गैलरी'],
  faq: ['Questions & answers', 'ప్రశ్నలు & సమాధానాలు', 'सवाल और जवाब'],
  language: ['Language', 'భాష', 'भाषा'],
  whatsapp: ['WhatsApp', 'వాట్సాప్', 'व्हाट्सऐप'],
  quickBook: ['Book in under a minute', 'ఒక్క నిమిషంలో బుక్ చేయండి', 'एक मिनट में बुक करें'],
} as const;
export type Key = keyof typeof S;
const IDX: Record<Lang, number> = { en: 0, te: 1, hi: 2 };

type I18n = { lang: Lang; setLang: (l: Lang) => void; t: (k: Key) => string; dn: (d: Department) => string };
const Ctx = createContext<I18n>({ lang: 'en', setLang: () => {}, t: (k) => S[k][0], dn: (d) => d.name });

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en'); // prerendered HTML is English; saved choice applies after load
  useEffect(() => {
    try { const s = localStorage.getItem('lang') as Lang | null; if (s && s in IDX) setLangState(s); } catch { /* ignore */ }
  }, []);
  useEffect(() => { document.documentElement.lang = lang === 'en' ? 'en-IN' : lang === 'te' ? 'te-IN' : 'hi-IN'; }, [lang]);
  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try { localStorage.setItem('lang', l); } catch { /* ignore */ }
  }, []);
  const t = useCallback((k: Key) => S[k][IDX[lang]], [lang]);
  const dn = useCallback((d: Department) => (lang === 'te' ? d.te : lang === 'hi' ? d.hi : null) ?? d.name, [lang]);
  return <Ctx.Provider value={{ lang, setLang, t, dn }}>{children}</Ctx.Provider>;
}
export const useI18n = () => useContext(Ctx);
