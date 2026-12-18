// Site frame: demo banner, emergency strip, header (mega menu, search, language), mobile drawer,
// footer, sticky mobile action bar, back-to-top, page transition and navigation progress bar.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './Icon';
import { SearchBox } from './SearchBox';
import { ChatBot } from './ChatBot';
import { Link, useRouter } from '../lib/router';
import { LANGS, useI18n } from '../lib/i18n';
import { C, H, branches, departments, isDemo, site, telHref, waHello, mainBranch } from '../lib/site';
import { useMounted } from './ui';

export function Logo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <Link to="/" className="group flex min-w-0 items-center gap-2.5" aria-label={`${H.name} — home`}>
      <svg viewBox="0 0 48 48" className="size-10 shrink-0 sm:size-11" aria-hidden="true">
        <defs>
          <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#14b8a6" /><stop offset="1" stopColor="#0b4f8f" /></linearGradient>
        </defs>
        <rect x="2" y="2" width="44" height="44" rx="14" fill="url(#lg)" />
        <path d="M20 11h8v9h9v8h-9v9h-8v-9h-9v-8h9z" fill="#fff" className="origin-center transition-transform duration-500 group-hover:rotate-90" style={{ transformBox: 'fill-box' }} />
      </svg>
      {!compact && (
        <span className="min-w-0 leading-tight">
          <span className={`block truncate text-[15px] font-extrabold sm:text-base ${light ? 'text-white' : 'text-ink'}`}>Premkumar</span>
          <span className={`block truncate text-[11px] font-semibold uppercase tracking-[.16em] ${light ? 'text-white/70' : 'text-accent-ink'}`}>Multi-Speciality Hospital</span>
        </span>
      )}
    </Link>
  );
}

function DemoBanner() {
  const mounted = useMounted();
  const [hidden, setHidden] = useState(false);
  useEffect(() => { try { setHidden(sessionStorage.getItem('demo-banner') === '0'); } catch { /* ignore */ } }, []);
  if (!isDemo || (mounted && hidden)) return null;
  return (
    <div className="bg-ink text-white">
      <div className="wrap flex items-center gap-3 py-2 text-[13px]">
        <span className="rounded bg-white/15 px-1.5 py-0.5 text-[11px] font-bold tracking-wider">DEMO</span>
        <p className="min-w-0 flex-1">Sample website for <b>{H.name}</b>. Dashed boxes are details still to be added.</p>
        <button type="button" aria-label="Hide demo notice" className="grid size-8 place-items-center rounded-full hover:bg-white/10"
                onClick={() => { setHidden(true); try { sessionStorage.setItem('demo-banner', '0'); } catch { /* ignore */ } }}>
          <Icon name="close" className="size-4" />
        </button>
      </div>
    </div>
  );
}

function LangSwitch({ dark = false }: { dark?: boolean }) {
  const { lang, setLang, t } = useI18n();
  return (
    <div role="group" aria-label={t('language')} className={`inline-flex items-center rounded-full p-0.5 ${dark ? 'bg-white/10' : 'bg-soft'}`}>
      <Icon name="globe" className={`mx-1.5 size-4 ${dark ? 'text-white/70' : 'text-primary'}`} />
      {LANGS.map((l) => (
        <button key={l.id} type="button" onClick={() => setLang(l.id)} aria-pressed={lang === l.id} title={l.label}
                className={`rounded-full px-2.5 py-1 text-xs font-bold transition ${lang === l.id ? (dark ? 'bg-white text-ink' : 'bg-primary text-white') : (dark ? 'text-white/80 hover:text-white' : 'text-primary hover:bg-white')}`}>
          {l.short}
        </button>
      ))}
    </div>
  );
}

function EmergencyStrip() {
  const { t } = useI18n();
  return (
    <div className="bg-gradient-to-r from-rose-700 via-rose-600 to-rose-700 text-white">
      <div className="wrap flex items-center justify-between gap-3 py-1.5 text-[13px]">
        <a href={telHref(C.emergencyPhone)} className="flex min-w-0 items-center gap-2 font-semibold">
          <span className="ping size-2 shrink-0 rounded-full bg-white" />
          <span className="truncate">{t('emergency')}: <span className="underline decoration-white/40 underline-offset-2">{C.emergencyPhone}</span></span>
        </a>
        <div className="flex shrink-0 items-center gap-4">
          <a href="tel:108" className="hidden items-center gap-1.5 font-semibold sm:flex"><Icon name="ambulance" className="size-4" />{t('ambulance')}: 108</a>
          <Link to="/locations/" className="hidden items-center gap-1.5 hover:underline md:flex"><Icon name="pin" className="size-4" />{branches.length} {t('locations')}</Link>
          <div className="hidden lg:block"><LangSwitch dark /></div>
        </div>
      </div>
    </div>
  );
}

const MORE = [['about', '/about/', 'hospital'], ['blog', '/blog/', 'book'], ['careers', '/careers/', 'briefcase'], ['contact', '/contact/', 'phone']] as const;

function MegaMenu({ onClose }: { onClose: () => void }) {
  const { t, dn } = useI18n();
  return (
    <div className="drop absolute inset-x-0 top-full z-40 hidden pt-3 lg:block" onMouseLeave={onClose}>
      <div className="wrap">
        <div className="grid grid-cols-[1fr_280px] gap-6 rounded-3xl bg-white p-6 shadow-2xl ring-1 ring-line">
          <ul className="grid grid-cols-3 gap-1">
            {departments.map((d, i) => (
              <li key={d.slug} className="up" style={{ animationDelay: `${i * 0.02}s`, animationDuration: '.4s' }}>
                <Link to={`/departments/${d.slug}/`} onClick={onClose} className="group flex items-center gap-3 rounded-2xl p-2.5 hover:bg-soft">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl text-white transition-transform group-hover:scale-110"
                        style={{ background: `linear-gradient(135deg, hsl(${d.hue} 70% 55%), hsl(${d.hue} 65% 40%))` }}>
                    <Icon name={d.icon} className="size-5" />
                  </span>
                  <span className="text-sm font-semibold text-ink group-hover:text-primary">{dn(d)}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="shine flex flex-col justify-between rounded-2xl bg-gradient-to-br from-primary to-primary-dark p-5 text-white">
            <div>
              <Icon name="calendar" className="size-8 text-accent" />
              <p className="mt-3 text-lg font-bold">{t('quickBook')}</p>
              <p className="mt-1 text-sm text-white/75">Pick a department, doctor and time — we confirm on WhatsApp.</p>
            </div>
            <div className="mt-5 grid gap-2">
              <Link to="/book/" onClick={onClose} className="btn btn-accent">{t('book')}</Link>
              <Link to="/departments/" onClick={onClose} className="btn btn-glass !py-2.5 text-sm">{t('viewAll')} {t('departments').toLowerCase()}</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Drawer({ onClose }: { onClose: () => void }) {
  const { t, dn } = useI18n();
  const [deptOpen, setDeptOpen] = useState(false);
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', k); };
  }, [onClose]);
  const item = 'flex items-center gap-3 rounded-2xl px-3 py-3 text-[17px] font-semibold text-ink hover:bg-soft';
  // Portal to <body>: the header's backdrop blur would otherwise trap this fixed panel inside the header.
  return createPortal(
    <div className="fixed inset-0 z-[70] lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
      <div className="fade absolute inset-0 bg-ink/50 backdrop-blur-sm" onClick={onClose} />
      <div className="slide-in absolute inset-y-0 right-0 flex w-[88%] max-w-sm flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-line p-4">
          <Logo />
          <button type="button" onClick={onClose} aria-label="Close menu" className="grid size-11 place-items-center rounded-full bg-soft"><Icon name="close" className="size-5" /></button>
        </div>
        <nav className="flex-1 overflow-y-auto p-3">
          <SearchBox onDone={onClose} />
          <div className="mt-3">
            <button type="button" className={`${item} w-full`} aria-expanded={deptOpen} onClick={() => setDeptOpen((o) => !o)}>
              <Icon name="hospital" className="size-5 text-primary" />{t('departments')}
              <Icon name="chevron" className={`ml-auto size-5 transition-transform ${deptOpen ? 'rotate-180' : ''}`} />
            </button>
            {deptOpen && (
              <ul className="drop mb-2 ml-3 grid gap-0.5 border-l-2 border-soft pl-3">
                {departments.map((d) => (
                  <li key={d.slug}><Link to={`/departments/${d.slug}/`} onClick={onClose} className="flex items-center gap-2.5 rounded-xl px-2 py-2 text-[15px] text-ink hover:bg-soft">
                    <Icon name={d.icon} className="size-4 text-accent-ink" />{dn(d)}</Link></li>
                ))}
              </ul>
            )}
            <Link to="/doctors/" onClick={onClose} className={item}><Icon name="doctor" className="size-5 text-primary" />{t('doctors')}</Link>
            <Link to="/packages/" onClick={onClose} className={item}><Icon name="clipboard" className="size-5 text-primary" />{t('packages')}</Link>
            <Link to="/insurance/" onClick={onClose} className={item}><Icon name="card" className="size-5 text-primary" />{t('insurance')}</Link>
            <Link to="/locations/" onClick={onClose} className={item}><Icon name="pin" className="size-5 text-primary" />{t('locations')}</Link>
            {MORE.map(([k, to, icon]) => <Link key={k} to={to} onClick={onClose} className={item}><Icon name={icon} className="size-5 text-primary" />{t(k)}</Link>)}
          </div>
          <div className="mt-4 px-3"><LangSwitch /></div>
        </nav>
        <div className="grid gap-2 border-t border-line p-4">
          <Link to="/book/" onClick={onClose} className="btn btn-primary">{t('book')}</Link>
          <a href={telHref(C.emergencyPhone)} className="btn btn-danger"><Icon name="siren" className="size-5" />{t('emergency')}</a>
        </div>
      </div>
    </div>,
    document.body,
  );
}

function Header() {
  const { t, lang } = useI18n();
  const en = lang === 'en';
  // Telugu / Hindi words are longer: Insurance moves into "More" until very wide screens.
  const insShow = en ? 'hidden xl:flex' : 'hidden 2xl:flex';
  const insMore = en ? 'xl:hidden' : '2xl:hidden';
  const { path, navKey } = useRouter();
  const [mega, setMega] = useState(false);
  const [more, setMore] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const timer = useRef<number>(0);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 30);
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => { setMega(false); setMore(false); setDrawer(false); setSearchOpen(false); }, [navKey]);
  const enter = (fn: (v: boolean) => void) => { window.clearTimeout(timer.current); fn(true); };
  const leave = (fn: (v: boolean) => void) => { timer.current = window.setTimeout(() => fn(false), 160); };
  const active = (p: string) => path.startsWith(p);
  const navCls = (on: boolean) => `relative flex items-center gap-1 whitespace-nowrap rounded-full py-2 font-semibold ${en ? 'px-3.5 text-[15px]' : 'px-2.5 text-[14px]'} transition hover:bg-soft hover:text-primary ${on ? 'text-primary' : 'text-ink/80'}`;

  return (
    <header className={`sticky top-0 z-50 border-b transition-all duration-300 ${scrolled ? 'border-line bg-white/90 shadow-[0_8px_30px_-18px_rgba(11,27,46,.35)] backdrop-blur-lg' : 'border-transparent bg-white'}`}>
      <div className="scroll-bar absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-accent to-primary" aria-hidden="true" style={{ transform: 'scaleX(0)' }} />
      <div className={`wrap flex items-center gap-3 transition-all ${scrolled ? 'h-16' : 'h-[72px]'}`}>
        <Logo />
        <nav aria-label="Main" className="ml-auto hidden items-center lg:flex">
          <div onMouseEnter={() => enter(setMega)} onMouseLeave={() => leave(setMega)}>
            <button type="button" className={navCls(active('/departments'))} aria-expanded={mega} onClick={() => setMega((m) => !m)}>
              {t('departments')}<Icon name="chevron" className={`size-4 transition-transform ${mega ? 'rotate-180' : ''}`} />
            </button>
            {mega && <MegaMenu onClose={() => setMega(false)} />}
          </div>
          <Link to="/doctors/" className={navCls(active('/doctors'))}>{t('doctors')}</Link>
          <Link to="/packages/" className={navCls(active('/packages'))}>{t('packages')}</Link>
          <Link to="/insurance/" className={`${navCls(active('/insurance'))} ${insShow}`}>{t('insurance')}</Link>
          <Link to="/locations/" className={navCls(active('/locations'))}>{t('locations')}</Link>
          <div className="relative" onMouseEnter={() => enter(setMore)} onMouseLeave={() => leave(setMore)}>
            <button type="button" className={navCls(false)} aria-expanded={more} onClick={() => setMore((m) => !m)}>
              {t('more')}<Icon name="chevron" className={`size-4 transition-transform ${more ? 'rotate-180' : ''}`} />
            </button>
            {more && (
              <div className="drop absolute right-0 top-full z-40 w-60 pt-3">
                <ul className="rounded-2xl bg-white p-2 shadow-2xl ring-1 ring-line">
                  {[['insurance', '/insurance/', 'card'] as const, ...MORE].map(([k, to, icon]) => (
                    <li key={k} className={k === 'insurance' ? insMore : ''}><Link to={to} className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-semibold text-ink hover:bg-soft hover:text-primary">
                      <Icon name={icon} className="size-5 text-accent-ink" />{t(k)}</Link></li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </nav>
        <div className="ml-auto flex items-center gap-1.5 lg:ml-2">
          <button type="button" onClick={() => setSearchOpen((s) => !s)} aria-label="Search" aria-expanded={searchOpen}
                  className="grid size-11 place-items-center rounded-full text-ink hover:bg-soft">
            <Icon name={searchOpen ? 'close' : 'search'} className="size-5" />
          </button>
          <Link to="/book/" className="btn btn-primary shine hidden !px-5 !py-2.5 sm:inline-flex">
            <Icon name="calendar" className="size-4" />{en ? t('book') : t('bookShort')}
          </Link>
          <button type="button" onClick={() => setDrawer(true)} aria-label="Open menu" className="grid size-11 place-items-center rounded-full bg-soft text-primary lg:hidden">
            <Icon name="menu" className="size-5" />
          </button>
        </div>
      </div>
      {searchOpen && (
        <div className="drop absolute inset-x-0 top-full border-b border-line bg-white/95 py-4 backdrop-blur-lg">
          <div className="wrap max-w-3xl"><SearchBox autoFocus onDone={() => setSearchOpen(false)} /></div>
        </div>
      )}
      {drawer && <Drawer onClose={() => setDrawer(false)} />}
    </header>
  );
}

function Footer() {
  const { t, dn } = useI18n();
  const social = Object.entries(site.social).filter(([k, v]) => v && k !== 'googleReviews') as [string, string][];
  return (
    <footer className="relative overflow-hidden bg-ink pb-28 pt-12 text-white/80 lg:pb-10">
      <div aria-hidden="true" className="blob -left-40 top-0 size-[420px] bg-primary opacity-30" />
      <div className="wrap relative">
        <div className="reveal mb-12 rounded-3xl bg-gradient-to-r from-primary to-accent-ink p-6 text-white shadow-2xl sm:p-8">
          <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
            <div>
              <p className="text-2xl font-extrabold sm:text-3xl">{t('quickBook')}</p>
              <p className="mt-1 text-white/80">Choose a branch, department and doctor. We confirm on WhatsApp or by phone.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/book/" className="btn bg-white text-primary hover:bg-soft">{t('book')}</Link>
              <a href={telHref(C.phone)} className="btn btn-glass"><Icon name="phone" className="size-4" />{C.phone}</a>
            </div>
          </div>
        </div>
        <div className="grid gap-10 pb-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <Logo light />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/65">{H.intro}</p>
            {social.length > 0 && (
              <div className="mt-5 flex gap-2">
                {social.map(([k, v]) => <a key={k} href={v} target="_blank" rel="noopener" aria-label={k} className="grid size-10 place-items-center rounded-full bg-white/10 hover:bg-white/20"><Icon name={k} className="size-5" /></a>)}
              </div>
            )}
          </div>
          <div>
            <p className="font-bold text-white">{t('departments')}</p>
            <ul className="mt-4 space-y-2 text-sm">
              {departments.slice(0, 7).map((d) => <li key={d.slug}><Link to={`/departments/${d.slug}/`} className="hover:text-white">{dn(d)}</Link></li>)}
              <li><Link to="/departments/" className="font-semibold text-accent hover:text-white">{t('viewAll')} →</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-bold text-white">Patients</p>
            <ul className="mt-4 space-y-2 text-sm">
              {([['doctors', '/doctors/'], ['book', '/book/'], ['packages', '/packages/'], ['insurance', '/insurance/'], ['blog', '/blog/'], ['careers', '/careers/'], ['about', '/about/']] as const).map(([k, to]) => (
                <li key={k}><Link to={to} className="hover:text-white">{t(k)}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-bold text-white">{t('contact')}</p>
            <ul className="mt-4 space-y-3 text-sm">
              <li><a href={telHref(C.emergencyPhone)} className="flex items-center gap-2 font-semibold text-rose-300 hover:text-white"><Icon name="siren" className="size-4" />{t('emergency')}: {C.emergencyPhone}</a></li>
              <li><a href={telHref(C.phone)} className="flex items-center gap-2 hover:text-white"><Icon name="phone" className="size-4" />{C.phone}</a></li>
              <li><a href={waHello} target="_blank" rel="noopener" className="flex items-center gap-2 hover:text-white"><Icon name="whatsapp" className="size-4" />WhatsApp</a></li>
              {C.email && <li><a href={`mailto:${C.email}`} className="flex items-center gap-2 hover:text-white"><Icon name="mail" className="size-4" />{C.email}</a></li>}
              <li className="flex items-start gap-2"><Icon name="pin" className="mt-0.5 size-4 shrink-0" />{mainBranch.name}</li>
            </ul>
          </div>
        </div>
        <div className="space-y-2 border-t border-white/10 pt-6 text-xs leading-relaxed text-white/50">
          <p><b className="text-white/70">Medical emergency?</b> Call 108 or go to the nearest emergency department. Information on this website is general and not a substitute for a consultation with a doctor.</p>
          <p><b className="text-white/70">PC & PNDT Act:</b> Determination or disclosure of the sex of the foetus is prohibited by law and is not done at this hospital.</p>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <p>© {H.name}{H.registrationNo ? ` · Reg. No. ${H.registrationNo}` : ''}</p>
            <p className="flex gap-4"><Link to="/privacy/" className="hover:text-white">Privacy policy</Link><Link to="/terms/" className="hover:text-white">Terms of use</Link></p>
          </div>
        </div>
      </div>
    </footer>
  );
}

function MobileBar() {
  const { t } = useI18n();
  const cell = 'flex flex-col items-center justify-center gap-0.5 rounded-2xl py-2 text-[11px] font-bold';
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-2 pt-2 backdrop-blur-lg lg:hidden" style={{ paddingBottom: 'max(.5rem, env(safe-area-inset-bottom))' }}>
      <div className="grid grid-cols-4 gap-1.5">
        <a href={telHref(C.phone)} className={`${cell} text-primary`}><Icon name="phone" className="size-5" />{t('call')}</a>
        <a href={telHref(C.emergencyPhone)} className={`${cell} bg-rose-50 text-danger`}><Icon name="siren" className="size-5" />{t('emergencyShort')}</a>
        <Link to="/book/" className={`${cell} bg-primary text-white`}><Icon name="calendar" className="size-5" />{t('bookShort')}</Link>
        <a href={waHello} target="_blank" rel="noopener" className={`${cell} text-wa-dark`}><Icon name="whatsapp" className="size-5" />{t('whatsapp')}</a>
      </div>
    </div>
  );
}

function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > 900);
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  if (!show) return null;
  return (
    <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top"
            className="pop fixed bottom-6 left-6 z-40 hidden size-12 place-items-center rounded-full bg-white text-primary shadow-xl ring-1 ring-line hover:-translate-y-0.5 lg:grid">
      <Icon name="up" className="size-5" />
    </button>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const { navKey, path } = useRouter();
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[90] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow">Skip to content</a>
      {navKey > 0 && <div key={navKey} className="nav-progress" aria-hidden="true" />}
      <DemoBanner />
      <EmergencyStrip />
      <Header />
      <main id="main" key={path} className={navKey > 0 ? 'page-in' : ''}>{children}</main>
      <Footer />
      <MobileBar />
      <BackToTop />
      <a href={waHello} target="_blank" rel="noopener" aria-label="WhatsApp us"
         className="fixed bottom-6 right-6 z-40 hidden size-14 place-items-center rounded-full bg-wa text-white shadow-lg ring-4 ring-white transition-transform hover:scale-105 lg:grid">
        <Icon name="whatsapp" className="size-7" />
      </a>
      <ChatBot />
    </>
  );
}
