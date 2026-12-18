import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Icon } from './Icon';
import { Link } from '../lib/router';
import { isDemo, type Timing } from '../lib/site';
import { openStatus, type OpenStatus } from '../lib/hours';

export const delay = (s: number): CSSProperties => ({ animationDelay: `${s}s` });

export function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}

/** Dashed "to be filled" marker — demo mode only. */
export function Ph({ label, icon = 'text', className = '' }: { label: string; icon?: string; className?: string }) {
  if (!isDemo) return null;
  return <span className={`ph ${className}`} title="Placeholder — add in site.json"><Icon name={icon} className="size-3.5" />{label}</span>;
}
export function PhBlock({ label, icon = 'image', className = '' }: { label: string; icon?: string; className?: string }) {
  if (!isDemo) return null;
  return <div className={`ph-block ${className}`}><Icon name={icon} className="size-6" /><span>{label}</span></div>;
}
/** Value, or a placeholder in demo mode, or nothing in live mode. */
export function Val({ v, label, icon }: { v: ReactNode; label: string; icon?: string }) {
  if (v != null && v !== '') return <>{v}</>;
  return <Ph label={label} icon={icon} />;
}

/** Headline whose words rise in one by one. */
export function Words({ text, start = 0.1, step = 0.07, accent }: { text: string; start?: number; step?: number; accent?: (i: number, n: number) => boolean }) {
  const words = text.split(' ');
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className={`word ${accent?.(i, words.length) ? 'text-shimmer' : ''}`} style={delay(start + i * step)}>{w}</span>
          {i < words.length - 1 ? ' ' : ''}
        </Fragment>
      ))}
    </>
  );
}

export function CountUp({ value, suffix = '' }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(value); // real number in prerendered HTML
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / 1400);
        setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      setN(0);
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.5 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value]);
  return <span ref={ref}>{n}{suffix}</span>;
}

export function SectionHead({ eyebrow, title, intro, center = false, light = false, action }:
  { eyebrow?: string; title: ReactNode; intro?: ReactNode; center?: boolean; light?: boolean; action?: ReactNode }) {
  return (
    <div className={`reveal mb-10 flex flex-wrap items-end justify-between gap-4 md:mb-12 ${center ? 'flex-col items-center text-center' : ''}`}>
      <div className={center ? 'max-w-2xl' : 'max-w-2xl'}>
        {eyebrow && <p className={`eyebrow ${light ? '!bg-white/10 !text-white' : ''}`}><span className="size-1.5 rounded-full bg-accent" />{eyebrow}</p>}
        <h2 className={`mt-3 text-3xl font-extrabold sm:text-4xl ${light ? 'text-white' : 'text-ink'}`}>{title}</h2>
        {intro && <p className={`mt-3 text-lg ${light ? 'text-white/75' : 'text-muted'}`}>{intro}</p>}
      </div>
      {action}
    </div>
  );
}

export type Crumb = { label: string; to?: string };

/** Banner at the top of inner pages: animated gradient, breadcrumbs, title. */
export function PageHero({ title, intro, crumbs, children, icon }: { title: ReactNode; intro?: ReactNode; crumbs: Crumb[]; children?: ReactNode; icon?: string }) {
  return (
    <section className="relative isolate overflow-hidden bg-primary-dark text-white">
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div className="blob left-[-10%] top-[-40%] size-[420px] bg-sky-500" />
        <div className="blob right-[-5%] top-[10%] size-[360px] bg-teal-400" style={delay(-6)} />
        <div className="grid-bg absolute inset-0" />
      </div>
      {icon && <Icon name={icon} className="spin-slow pointer-events-none absolute -right-10 -top-10 size-64 text-white/[.06] md:size-96" />}
      <div className="wrap py-12 md:py-16">
        <nav aria-label="Breadcrumb" className="up text-sm text-white/70">
          <ol className="flex flex-wrap items-center gap-1.5">
            {crumbs.map((c, i) => (
              <li key={i} className="flex items-center gap-1.5">
                {c.to ? <Link to={c.to} className="hover:text-white">{c.label}</Link> : <span aria-current="page" className="text-white">{c.label}</span>}
                {i < crumbs.length - 1 && <Icon name="right" className="size-3.5" />}
              </li>
            ))}
          </ol>
        </nav>
        <h1 className="up mt-4 max-w-3xl text-3xl font-extrabold sm:text-5xl" style={delay(0.08)}>{title}</h1>
        {intro && <p className="up mt-4 max-w-2xl text-lg text-white/80" style={delay(0.16)}>{intro}</p>}
        {children && <div className="up mt-7" style={delay(0.24)}>{children}</div>}
      </div>
    </section>
  );
}

export function useOpen(timings: Timing[]): OpenStatus | null {
  const mounted = useMounted();
  const [s, setS] = useState<OpenStatus | null>(null);
  useEffect(() => {
    if (!mounted) return;
    const tick = () => setS(openStatus(timings));
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, [mounted, timings]);
  return s;
}

export function OpenBadge({ timings, className = '', labels }: { timings: Timing[]; className?: string; labels: [string, string] }) {
  const s = useOpen(timings);
  if (!s) return null;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${s.open ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'} ${className}`}>
      <span className={`size-2 rounded-full ${s.open ? 'ping bg-emerald-500' : 'bg-rose-500'}`} />
      {s.open ? labels[0] : labels[1]}{s.detail ? ` · ${s.detail}` : ''}
    </span>
  );
}
