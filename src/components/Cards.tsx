import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from './Icon';
import { Link } from '../lib/router';
import { useI18n } from '../lib/i18n';
import { matchDepartment } from '../lib/chat';
import {
  C, branchAddress, branchById, deptBySlug, fill, galleryItems, initials, isDemo, mapsEmbed, mapsUrl, telHref,
  type Branch, type Department, type Doctor, type Faq, type Package,
} from '../lib/site';
import { OpenBadge, Ph, Val, delay } from './ui';

export const deptGradient = (d: Department) => `linear-gradient(135deg, hsl(${d.hue} 72% 56%), hsl(${d.hue} 66% 38%))`;

export function DeptCard({ d, i = 0 }: { d: Department; i?: number }) {
  const { dn, t } = useI18n();
  return (
    <Link to={`/departments/${d.slug}/`} className={`dept-card reveal ${['', 'reveal-2', 'reveal-3'][i % 3]} group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white p-5`}>
      <span aria-hidden="true" className="absolute -right-10 -top-10 size-32 rounded-full opacity-10 transition-transform duration-700 group-hover:scale-[2.2]" style={{ background: deptGradient(d) }} />
      <span className="dept-icon relative grid size-14 place-items-center rounded-2xl text-white shadow-lg" style={{ background: deptGradient(d) }}>
        <Icon name={d.icon} className="size-7" />
      </span>
      <h3 className="relative mt-4 text-lg font-bold text-ink">{dn(d)}</h3>
      <p className="relative mt-1.5 flex-1 text-sm leading-relaxed text-muted">{d.short}</p>
      <span className="relative mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-primary">{t('learnMore')}<Icon name="arrow" className="dept-arrow size-4" /></span>
    </Link>
  );
}

export function DoctorAvatar({ d, className = 'size-24' }: { d: Doctor; className?: string }) {
  const dept = deptBySlug(d.department);
  if (d.photo) return <img src={d.photo} alt={d.name ?? ''} loading="lazy" className={`${className} rounded-full object-cover`} />;
  return (
    <span className={`${className} relative grid place-items-center overflow-hidden rounded-full text-white`} style={{ background: dept ? deptGradient(dept) : 'var(--c-primary)' }}>
      {d.name ? <span className="text-2xl font-extrabold">{initials(d.name)}</span> : <Icon name="doctor" className="size-1/2 opacity-90" />}
      {!d.name && isDemo && <span className="absolute inset-x-0 bottom-1.5 text-center text-[9px] font-bold uppercase tracking-wider text-white/85">Photo</span>}
    </span>
  );
}

export function DoctorCard({ d, i = 0 }: { d: Doctor; i?: number }) {
  const { dn } = useI18n();
  const dept = deptBySlug(d.department);
  const br = branchById(d.branch);
  return (
    <article className={`lift reveal ${['', 'reveal-2', 'reveal-3'][i % 3]} flex h-full flex-col rounded-3xl border border-line bg-white p-5`}>
      <div className="flex items-start gap-4">
        <div className="shrink-0 rounded-full p-1" style={{ background: 'conic-gradient(from 210deg, var(--c-accent), var(--c-primary), var(--c-accent))' }}>
          <div className="rounded-full bg-white p-0.5"><DoctorAvatar d={d} className="size-20" /></div>
        </div>
        <div className="min-w-0 pt-1">
          <h3 className="text-lg font-bold leading-snug text-ink"><Val v={d.name} label="Doctor name" icon="user" /></h3>
          <p className="mt-1 text-sm text-muted"><Val v={d.qualification} label="Qualification" icon="award" /></p>
          {dept && <p className="mt-1.5 text-sm font-semibold text-accent-ink">{dn(dept)}</p>}
        </div>
      </div>
      <dl className="mt-4 grid flex-1 gap-2 text-sm">
        {(d.designation || isDemo) && <div className="flex items-center gap-2"><Icon name="badge" className="size-4 text-muted" /><dd><Val v={d.designation} label="Designation" /></dd></div>}
        {(d.experienceYears || isDemo) && <div className="flex items-center gap-2"><Icon name="award" className="size-4 text-muted" /><dd><Val v={d.experienceYears ? `${d.experienceYears}+ years experience` : null} label="Experience" /></dd></div>}
        {(d.languages || isDemo) && <div className="flex items-center gap-2"><Icon name="globe" className="size-4 text-muted" /><dd><Val v={d.languages} label="Languages" /></dd></div>}
        {(d.opd || isDemo) && <div className="flex items-center gap-2"><Icon name="clock" className="size-4 text-muted" /><dd><Val v={d.opd} label="OPD days & time" /></dd></div>}
        {br && <div className="flex items-center gap-2"><Icon name="pin" className="size-4 text-muted" /><dd>{br.area}</dd></div>}
      </dl>
      <div className="mt-5 grid grid-cols-2 gap-2">
        <Link to={`/doctors/${d.id}/`} className="btn btn-ghost !py-2.5 text-sm">Profile</Link>
        <Link to={`/book/?dept=${d.department}&doctor=${d.id}`} className="btn btn-primary !py-2.5 text-sm">Book</Link>
      </div>
    </article>
  );
}

export function PackageCard({ p, i = 0, compact = false }: { p: Package; i?: number; compact?: boolean }) {
  const [more, setMore] = useState(false);
  const shown = compact || !more ? p.tests.slice(0, 6) : p.tests;
  return (
    <article id={p.id} className={`lift reveal ${['', 'reveal-2', 'reveal-3'][i % 3]} relative flex h-full scroll-mt-28 flex-col overflow-hidden rounded-3xl border bg-white p-6 ${p.popular ? 'border-primary shadow-xl shadow-primary/10' : 'border-line'}`}>
      {p.popular && <span className="shine absolute right-0 top-0 rounded-bl-2xl bg-primary px-3.5 py-1.5 text-xs font-bold text-white">Most chosen</span>}
      <span className="grid size-12 place-items-center rounded-2xl bg-soft text-primary"><Icon name={p.icon} className="size-6" /></span>
      <h3 className="mt-4 text-xl font-extrabold text-ink">{p.name}</h3>
      {p.for && <p className="mt-1 text-sm font-semibold text-accent-ink">{p.for}</p>}
      <p className="mt-4 text-3xl font-extrabold text-ink"><Val v={p.price ? `₹${p.price}` : null} label="Price" icon="card" /></p>
      <p className="mt-1 text-xs text-muted">{p.tests.length} tests & consultations{p.fasting ? ' · 10–12 h fasting' : ''}</p>
      <ul className="mt-5 flex-1 space-y-2 text-sm">
        {shown.map((x) => <li key={x} className="flex gap-2"><Icon name="check-circle" className="mt-0.5 size-4 shrink-0 text-accent-ink" />{x}</li>)}
      </ul>
      {!compact && p.tests.length > 6 && (
        <button type="button" onClick={() => setMore((m) => !m)} className="mt-3 self-start text-sm font-bold text-primary">
          {more ? 'Show less' : `+ ${p.tests.length - 6} more`}
        </button>
      )}
      <Link to={`/book/?package=${p.id}`} className={`btn mt-6 ${p.popular ? 'btn-primary' : 'btn-ghost'}`}>Book this package</Link>
    </article>
  );
}

export function BranchCard({ b, i = 0, map = false }: { b: Branch; i?: number; map?: boolean }) {
  const { t } = useI18n();
  return (
    <article className={`reveal ${['', 'reveal-2', 'reveal-3'][i % 3]} flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white`}>
      {map && <LazyMap b={b} />}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-2">
          {b.emergency && <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-bold text-danger"><span className="ping size-2 rounded-full bg-danger" />24×7 Emergency</span>}
          <OpenBadge timings={b.timings} labels={[t('openNow'), t('closedNow')]} />
        </div>
        <h3 className="mt-3 text-xl font-extrabold text-ink">{b.name}</h3>
        {b.kind && <p className="mt-1 text-sm text-muted">{b.kind}</p>}
        <p className="mt-4 flex items-start gap-2 text-sm text-ink"><Icon name="pin" className="mt-0.5 size-4 shrink-0 text-primary" />
          <span>{b.address ?? <>{branchAddress(b)} <Ph label="Full address" icon="pin" /></>}</span></p>
        <table className="mt-4 w-full text-sm"><tbody>
          {b.timings.filter((x) => x.days).map((x, k) => (
            <tr key={k} className="border-t border-line first:border-0"><th scope="row" className="py-2 pr-3 text-left font-medium text-muted">{x.days}</th><td className="py-2 text-right font-semibold text-ink">{x.hours}</td></tr>
          ))}
        </tbody></table>
        <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
          <a href={mapsUrl(b)} target="_blank" rel="noopener" className="btn btn-ghost !py-2.5 text-sm"><Icon name="directions" className="size-4" />{t('directions')}</a>
          {b.phone && <a href={telHref(b.phone)} className="btn btn-primary !py-2.5 text-sm"><Icon name="phone" className="size-4" />{t('call')}</a>}
        </div>
      </div>
    </article>
  );
}

/** Google map that loads only when tapped (saves data on 4G). */
export function LazyMap({ b }: { b: Branch }) {
  const [on, setOn] = useState(false);
  return on ? (
    <iframe title={`Map: ${b.name}`} src={mapsEmbed(b)} loading="lazy" className="h-56 w-full border-0" referrerPolicy="no-referrer-when-downgrade" />
  ) : (
    <button type="button" onClick={() => setOn(true)} className="group relative grid h-56 w-full place-items-center overflow-hidden bg-soft">
      <svg aria-hidden="true" className="absolute inset-0 size-full text-primary/10" viewBox="0 0 400 220" preserveAspectRatio="none">
        <path d="M0 150 Q100 120 200 160 T400 130 M0 60 Q120 90 220 50 T400 80 M80 0 L120 220 M260 0 L300 220" stroke="currentColor" strokeWidth="14" fill="none" />
      </svg>
      <span className="relative flex flex-col items-center gap-2">
        <span className="float grid size-12 place-items-center rounded-full bg-primary text-white shadow-xl"><Icon name="pin" className="size-6" /></span>
        <span className="rounded-full bg-white px-3 py-1 text-sm font-bold text-primary shadow">Tap to load map</span>
      </span>
    </button>
  );
}

export function FaqList({ items }: { items: Faq[] }) {
  return (
    <div className="space-y-3">
      {items.map((f, i) => (
        <details key={i} className="reveal group rounded-2xl border border-line bg-white open:shadow-lg open:shadow-primary/5">
          <summary className="flex items-center justify-between gap-4 p-5 text-left font-bold text-ink">
            {f.q}
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-soft text-primary transition-transform duration-300 group-open:rotate-45"><Icon name="plus" className="size-4" /></span>
          </summary>
          <p className="fade px-5 pb-5 leading-relaxed text-muted">{fill(f.a)}</p>
        </details>
      ))}
    </div>
  );
}

/* ── "Not sure which department?" — navigation help, not diagnosis ── */
const AREAS: [string, string, string][] = [
  ['Heart & chest', 'heart-pulse', 'cardiology'], ['Brain & nerves', 'brain', 'neurology'], ['Bones & joints', 'bone', 'orthopaedics'],
  ['Women & pregnancy', 'mother', 'obstetrics-gynaecology'], ['Children', 'baby', 'paediatrics'], ['Fever, sugar, BP', 'stethoscope', 'general-medicine'],
  ['Stomach & liver', 'stomach', 'gastroenterology'], ['Kidney & urine', 'kidney', 'nephrology-urology'], ['Breathing & lungs', 'lungs', 'pulmonology'],
  ['Ear, nose, throat', 'ear', 'ent'], ['Skin & hair', 'sparkle', 'dermatology'], ['Scans & X-ray', 'scan', 'radiology'],
];
export function DeptFinder() {
  const { dn, t } = useI18n();
  const [sel, setSel] = useState<Department | null>(null);
  const [q, setQ] = useState('');
  const [miss, setMiss] = useState(false);
  const pick = (d?: Department) => { setSel(d ?? null); setMiss(!d); };
  return (
    <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
      <div>
        <form onSubmit={(e) => { e.preventDefault(); pick(matchDepartment(q)); }} className="flex gap-2">
          <label htmlFor="finder" className="sr-only">Describe the problem</label>
          <input id="finder" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type a problem, e.g. knee pain, child fever" className="field !rounded-full" />
          <button type="submit" className="btn btn-primary shrink-0">Find</button>
        </form>
        <p className="mt-5 text-sm font-semibold text-muted">Or tap an area:</p>
        <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {AREAS.map(([label, icon, slug], i) => (
            <li key={slug} className="reveal" style={delay(i * 0.02)}>
              <button type="button" onClick={() => pick(deptBySlug(slug))}
                      className={`flex w-full items-center gap-2.5 rounded-2xl border p-3 text-left text-sm font-semibold transition ${sel?.slug === slug ? 'border-primary bg-primary text-white shadow-lg' : 'border-line bg-white text-ink hover:border-primary'}`}>
                <Icon name={icon} className={`size-5 shrink-0 ${sel?.slug === slug ? 'text-white' : 'text-accent-ink'}`} />{label}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="relative flex min-h-[260px] flex-col overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-primary-dark p-6 text-white">
        <div aria-hidden="true" className="blob -right-20 -top-20 size-64 bg-accent opacity-40" />
        {sel ? (
          <div key={sel.slug} className="pop relative flex flex-1 flex-col">
            <span className="grid size-14 place-items-center rounded-2xl text-white shadow-lg ring-4 ring-white/20" style={{ background: deptGradient(sel) }}><Icon name={sel.icon} className="size-7" /></span>
            <p className="mt-4 text-sm font-semibold text-white/70">Suggested department</p>
            <p className="text-2xl font-extrabold">{dn(sel)}</p>
            <p className="mt-2 text-sm text-white/80">{sel.short}</p>
            <div className="mt-auto flex flex-wrap gap-2 pt-5">
              <Link to={`/book/?dept=${sel.slug}`} className="btn btn-accent">{t('book')}</Link>
              <Link to={`/departments/${sel.slug}/`} className="btn btn-glass">{t('learnMore')}</Link>
            </div>
          </div>
        ) : (
          <div className="relative flex flex-1 flex-col justify-center">
            <Icon name="search" className="float size-12 text-accent" />
            <p className="mt-4 text-xl font-bold">{miss ? 'We couldn’t match that' : t('finder')}</p>
            <p className="mt-2 text-sm text-white/75">{miss ? 'Try different words, tap an area, or call us — our team will guide you.' : 'Describe the problem or tap a body area. We’ll suggest the department to visit.'}</p>
            {miss && <a href={telHref(C.phone)} className="btn btn-glass mt-4 self-start"><Icon name="phone" className="size-4" />Call us</a>}
          </div>
        )}
        <p className="relative mt-4 rounded-xl bg-white/10 p-3 text-xs text-white/80"><b>Chest pain, breathlessness, sudden weakness or heavy bleeding?</b> Call 108 now. This tool only helps you choose a department — it is not a diagnosis.</p>
      </div>
    </div>
  );
}

/* ── Gallery with lightbox ─────────────────────────────────────── */
const SHAPES = ['col-span-2 row-span-2', '', '', 'row-span-2', '', 'col-span-2 md:col-span-1'];
const GAL_PH: [string, string][] = [['Hospital building', 'hospital'], ['Reception & lobby', 'user'], ['ICU', 'heart-pulse'], ['Operation theatre', 'scalpel'], ['Patient room', 'bed'], ['Imaging centre', 'scan']];

export function Gallery() {
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const move = useCallback((d: number) => setOpen((i) => (i == null ? i : (i + d + galleryItems.length) % galleryItems.length)), []);
  const grid = 'grid grid-cols-2 gap-3 auto-rows-[130px] sm:auto-rows-[170px] md:grid-cols-4 md:gap-4 md:auto-rows-[190px] [grid-auto-flow:dense]';
  if (!galleryItems.length) {
    if (!isDemo) return null;
    return (
      <ul className={grid}>
        {GAL_PH.map(([cap, icon], i) => (
          <li key={cap} className={`reveal gal-tile gal-ph ${SHAPES[i]} rounded-3xl border-2 border-dashed border-white`} role="img" aria-label={`${cap} photo (to be added)`}>
            <div className="flex size-full flex-col items-center justify-center gap-2 p-3 text-center">
              <span className="grid size-12 place-items-center rounded-2xl bg-white/80 text-primary shadow-sm"><Icon name={icon} className="size-6" /></span>
              <span className="text-sm font-bold text-ink/80">{cap}</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/70 px-2 py-0.5 text-[11px] font-semibold text-muted"><Icon name="camera" className="size-3" />Add photo</span>
            </div>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <>
      <ul className={grid}>
        {galleryItems.map((g, i) => (
          <li key={g.src} className={`reveal ${SHAPES[i % 6]}`}>
            <button type="button" onClick={() => setOpen(i)} className="gal-tile block size-full rounded-3xl bg-soft" aria-label={`Open photo: ${g.caption ?? i + 1}`}>
              <img src={g.src} alt={g.caption ?? `Hospital photo ${i + 1}`} loading="lazy" className="size-full object-cover" />
              {g.caption && <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 pt-8 text-left text-sm font-semibold text-white">{g.caption}</span>}
            </button>
          </li>
        ))}
      </ul>
      {open != null && <Lightbox i={open} onClose={close} onMove={move} />}
    </>
  );
}

function Lightbox({ i, onClose, onMove }: { i: number; onClose: () => void; onMove: (d: number) => void }) {
  const item = galleryItems[i]!;
  const closeRef = useRef<HTMLButtonElement>(null);
  const x0 = useRef<number | null>(null);
  useEffect(() => {
    closeRef.current?.focus();
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); if (e.key === 'ArrowRight') onMove(1); if (e.key === 'ArrowLeft') onMove(-1); };
    window.addEventListener('keydown', k);
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = prev; };
  }, [onClose, onMove]);
  return (
    <div role="dialog" aria-modal="true" aria-label={`Photo ${i + 1} of ${galleryItems.length}`} className="fade fixed inset-0 z-[85] flex flex-col bg-black/90"
         onTouchStart={(e) => { x0.current = e.touches[0]?.clientX ?? null; }}
         onTouchEnd={(e) => { const a = x0.current, b = e.changedTouches[0]?.clientX; if (a != null && b != null && Math.abs(b - a) > 50) onMove(b < a ? 1 : -1); }}>
      <div className="flex items-center justify-between p-4 text-white">
        <span className="text-sm text-white/70">{i + 1} / {galleryItems.length}</span>
        <button ref={closeRef} type="button" onClick={onClose} aria-label="Close" className="grid size-11 place-items-center rounded-full bg-white/10 hover:bg-white/20"><Icon name="close" className="size-6" /></button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-3 pb-4 sm:px-20" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <img key={item.src} src={item.src} alt={item.caption ?? ''} className="pop max-h-full max-w-full rounded-xl object-contain" />
        {galleryItems.length > 1 && <>
          <button type="button" onClick={() => onMove(-1)} aria-label="Previous" className="absolute left-2 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/25 sm:left-5"><Icon name="left" className="size-6" /></button>
          <button type="button" onClick={() => onMove(1)} aria-label="Next" className="absolute right-2 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/25 sm:right-5"><Icon name="right" className="size-6" /></button>
        </>}
      </div>
      {item.caption && <p className="pb-6 text-center text-white/90">{item.caption}</p>}
    </div>
  );
}

/** Accreditation badges (placeholders in demo). */
export function Accreditations({ items, light = false }: { items: (string | null)[]; light?: boolean }) {
  const real = items.filter(Boolean) as string[];
  if (!real.length && !isDemo) return null;
  return (
    <ul className="flex flex-wrap gap-3">
      {(real.length ? real : items.map(() => null)).map((a, i) => (
        <li key={i} className={`flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold ${light ? 'bg-white/10 text-white' : 'bg-white text-ink ring-1 ring-line'}`}>
          <Icon name="award" className={`size-5 ${light ? 'text-accent' : 'text-accent-ink'}`} />
          {a ?? <span className={light ? 'rounded border border-dashed border-white/40 px-2 text-xs font-medium text-white/70' : 'ph'}>Accreditation</span>}
        </li>
      ))}
    </ul>
  );
}
