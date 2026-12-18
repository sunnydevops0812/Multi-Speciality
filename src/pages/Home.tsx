import { Icon } from '../components/Icon';
import { SearchBox } from '../components/SearchBox';
import { Accreditations, BranchCard, DeptCard, DeptFinder, DoctorCard, FaqList, Gallery, PackageCard, deptGradient } from '../components/Cards';
import { CountUp, SectionHead, Val, Words, delay } from '../components/ui';
import { ArticleCard } from './Blog';
import { Link } from '../lib/router';
import { useI18n } from '../lib/i18n';
import { C, H, articles, branches, departments, doctors, facilities, faqs, galleryItems, isDemo, packages, site, telHref } from '../lib/site';

function HeroVisual() {
  const ring = departments.filter((d) => d.slug !== 'emergency').slice(0, 8);
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[520px]" aria-hidden="true">
      <svg viewBox="0 0 200 200" className="spin-slow absolute inset-0 size-full text-white/25">
        <circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" strokeWidth=".6" strokeDasharray="2 4" />
        <circle cx="100" cy="100" r="70" fill="none" stroke="currentColor" strokeWidth=".4" />
      </svg>
      <div className="orbit absolute inset-[4%]">
        {ring.map((d, i) => {
          const a = (i / ring.length) * Math.PI * 2;
          return (
            <span key={d.slug} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${50 + 46 * Math.cos(a)}%`, top: `${50 + 46 * Math.sin(a)}%` }}>
              <span className="counter grid size-11 place-items-center rounded-2xl text-white shadow-xl ring-2 ring-white/30 sm:size-14" style={{ background: deptGradient(d) }}>
                <Icon name={d.icon} className="size-5 sm:size-7" />
              </span>
            </span>
          );
        })}
      </div>
      <div className="absolute inset-[24%] grid place-items-center rounded-full bg-gradient-to-br from-white/20 to-white/5 shadow-[0_0_120px_-10px_rgba(20,184,166,.6)] ring-1 ring-white/30 backdrop-blur-sm">
        <svg viewBox="0 0 120 120" className="size-[78%]">
          <defs>
            <linearGradient id="hg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5eead4" /><stop offset="1" stopColor="#38bdf8" /></linearGradient>
          </defs>
          <path className="beat" d="M60 100S18 74 12 50A24 24 0 0 1 60 32a24 24 0 0 1 48 18C102 74 60 100 60 100z" fill="url(#hg)" opacity=".95" />
          <path className="ecg" d="M2 62h30l6-14 8 30 8-44 8 36 5-8h51" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="float absolute left-[-4%] top-[14%] rounded-2xl bg-white/95 p-3 pr-4 text-ink shadow-2xl sm:left-[-8%]">
        <div className="flex items-center gap-2.5">
          <span className="grid size-10 place-items-center rounded-xl bg-rose-100 text-danger"><Icon name="siren" className="size-5" /></span>
          <div><p className="text-xs text-muted">Emergency</p><p className="font-extrabold">Open 24×7</p></div>
        </div>
      </div>
      <div className="float-2 absolute bottom-[12%] right-[-2%] rounded-2xl bg-white/95 p-3 pr-4 text-ink shadow-2xl">
        <div className="flex items-center gap-2.5">
          <span className="grid size-10 place-items-center rounded-xl bg-teal-100 text-accent-ink"><Icon name="calendar" className="size-5" /></span>
          <div><p className="text-xs text-muted">Appointments</p><p className="font-extrabold">Book in 1 minute</p></div>
        </div>
      </div>
      <div className="float-3 absolute bottom-[2%] left-[6%] rounded-2xl bg-white/95 px-4 py-3 text-ink shadow-2xl">
        <p className="text-2xl font-extrabold text-primary">{departments.length}</p>
        <p className="text-xs font-semibold text-muted">Specialities</p>
      </div>
    </div>
  );
}

function Hero() {
  const { t } = useI18n();
  return (
    <section className="relative isolate overflow-hidden bg-primary-dark text-white">
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div className="blob left-[-15%] top-[-30%] size-[560px] bg-sky-500" />
        <div className="blob right-[-10%] top-[20%] size-[480px] bg-teal-400" style={delay(-5)} />
        <div className="blob bottom-[-40%] left-[30%] size-[420px] bg-indigo-500" style={delay(-10)} />
        <div className="grid-bg absolute inset-0" />
      </div>
      <div className="wrap grid items-center gap-10 pb-28 pt-12 md:pt-16 lg:grid-cols-[1.1fr_1fr] lg:pb-36">
        <div>
          <p className="up inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-sm font-semibold ring-1 ring-white/20">
            <span className="ping size-2 rounded-full bg-emerald-400" />{H.name}
          </p>
          <h1 className="mt-5 text-4xl font-extrabold leading-[1.05] sm:text-6xl">
            <Words text={t('heroTitle')} accent={(i, n) => i >= n - 2} />
          </h1>
          <p className="up mt-5 max-w-xl text-lg text-white/80 sm:text-xl" style={delay(0.5)}>{t('heroSub')}</p>
          <div className="up mt-8 max-w-xl" style={delay(0.6)}><SearchBox big /></div>
          <div className="up mt-6 flex flex-wrap gap-3" style={delay(0.7)}>
            <Link to="/book/" className="btn btn-accent shine !px-6 !py-3.5"><Icon name="calendar" className="size-5" />{t('book')}</Link>
            <Link to="/doctors/" className="btn btn-glass !px-6 !py-3.5"><Icon name="doctor" className="size-5" />{t('doctors')}</Link>
            <a href={telHref(C.emergencyPhone)} className="btn btn-danger !px-6 !py-3.5"><Icon name="siren" className="size-5" />{t('emergencyShort')}</a>
          </div>
          <ul className="up mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/75" style={delay(0.8)}>
            {['24×7 emergency & ICU', `${departments.length} specialities`, `${branches.length} locations in Hyderabad`, 'Cashless insurance desk'].map((x) => (
              <li key={x} className="flex items-center gap-1.5"><Icon name="check-circle" className="size-4 text-accent" />{x}</li>
            ))}
          </ul>
        </div>
        <div className="up hidden sm:block" style={delay(0.3)}><HeroVisual /></div>
      </div>
      <svg aria-hidden="true" viewBox="0 0 1440 80" preserveAspectRatio="none" className="absolute -bottom-px left-0 h-12 w-full text-white md:h-20">
        <path d="M0 80V40c240 30 480 40 720 20S1200-10 1440 30v50z" fill="currentColor" />
      </svg>
    </section>
  );
}

function QuickActions() {
  const { t } = useI18n();
  const items = [
    { k: 'book', to: '/book/', icon: 'calendar', c: 'from-sky-500 to-blue-700' },
    { k: 'doctors', to: '/doctors/', icon: 'doctor', c: 'from-teal-400 to-teal-700' },
    { k: 'packages', to: '/packages/', icon: 'clipboard', c: 'from-violet-500 to-indigo-700' },
    { k: 'emergency', to: '/departments/emergency/', icon: 'siren', c: 'from-rose-500 to-rose-700' },
    { k: 'locations', to: '/locations/', icon: 'pin', c: 'from-amber-400 to-orange-600' },
    { k: 'insurance', to: '/insurance/', icon: 'card', c: 'from-emerald-400 to-emerald-700' },
  ] as const;
  return (
    <div className="wrap relative z-10 -mt-20 lg:-mt-24">
      <ul className="grid grid-cols-3 gap-2.5 rounded-3xl bg-white p-2.5 shadow-2xl ring-1 ring-line sm:gap-3 sm:p-3 lg:grid-cols-6">
        {items.map((x, i) => (
          <li key={x.k} className="up" style={delay(0.8 + i * 0.06)}>
            <Link to={x.to} className="group flex h-full flex-col items-center gap-2.5 rounded-2xl p-3 text-center transition hover:bg-soft sm:p-4">
              <span className={`grid size-12 place-items-center rounded-2xl bg-gradient-to-br ${x.c} text-white shadow-lg transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-6 sm:size-14`}>
                <Icon name={x.icon} className="size-6 sm:size-7" />
              </span>
              <span className="text-[13px] font-bold leading-tight text-ink sm:text-sm">{t(x.k)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Stats() {
  const named = doctors.filter((d) => d.name).length;
  const stats = [
    { v: <CountUp value={departments.length} suffix="+" />, l: 'Specialities', icon: 'hospital' },
    { v: <CountUp value={branches.length} />, l: 'Locations', icon: 'pin' },
    { v: '24×7', l: 'Emergency & pharmacy', icon: 'siren' },
    H.beds ? { v: <CountUp value={Number(H.beds)} suffix="+" />, l: 'Beds', icon: 'bed' } : named ? { v: <CountUp value={named} suffix="+" />, l: 'Doctors', icon: 'doctor' } : { v: null, l: 'Beds', icon: 'bed' },
  ];
  return (
    <section className="wrap py-14 md:py-20">
      <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s, i) => (
          <li key={s.l} className={`reveal ${['', 'reveal-2', 'reveal-3', 'reveal-3'][i]} relative overflow-hidden rounded-3xl bg-surface p-6`}>
            <Icon name={s.icon} className="absolute -right-3 -top-3 size-24 text-primary/[.06]" />
            <p className="text-4xl font-extrabold text-primary sm:text-5xl">{s.v ?? <span className="text-base"><Val v={null} label="Bed count" /></span>}</p>
            <p className="mt-2 font-semibold text-muted">{s.l}</p>
          </li>
        ))}
      </ul>
      {(H.accreditations.some(Boolean) || isDemo) && (
        <div className="reveal mt-8 flex flex-wrap items-center gap-4">
          <p className="text-sm font-bold uppercase tracking-wider text-muted">Accredited by</p>
          <Accreditations items={H.accreditations} />
        </div>
      )}
    </section>
  );
}

function SpecialityMarquee() {
  const { dn } = useI18n();
  const row = [...departments, ...departments];
  return (
    <div className="overflow-hidden border-y border-line bg-surface py-5" aria-hidden="true">
      <div className="marquee gap-10">
        {row.map((d, i) => (
          <span key={i} className="flex shrink-0 items-center gap-3 text-xl font-extrabold text-ink/70 sm:text-2xl">
            <Icon name={d.icon} className="size-6 text-accent" />{dn(d)}
          </span>
        ))}
      </div>
    </div>
  );
}

function EmergencyBand() {
  const { t } = useI18n();
  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-br from-rose-600 via-rose-700 to-rose-900 text-white">
      <svg aria-hidden="true" viewBox="0 0 1200 120" preserveAspectRatio="none" className="absolute inset-x-0 top-1/2 -z-10 h-32 w-full -translate-y-1/2 opacity-25">
        <path className="ecg" style={{ strokeDasharray: 1600, strokeDashoffset: 1600, animationDuration: '4s' }} d="M0 60h300l20-40 30 80 30-110 30 100 20-30h220l20-40 30 80 30-110 30 100 20-30h420" fill="none" stroke="#fff" strokeWidth="4" />
      </svg>
      <div className="wrap grid items-center gap-8 py-14 md:grid-cols-[1.4fr_1fr] md:py-16">
        <div className="reveal">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-[.14em]"><span className="ping size-2 rounded-full bg-white" />{t('emergency')}</p>
          <h2 className="mt-4 text-3xl font-extrabold sm:text-4xl">In an emergency, every minute counts.</h2>
          <p className="mt-3 max-w-xl text-white/85">Our emergency team at {branches.find((b) => b.emergency)?.area ?? 'the main hospital'} is ready day and night for accidents, chest pain, stroke symptoms, breathing difficulty and critical illness.</p>
        </div>
        <div className="reveal reveal-2 grid gap-3">
          <a href={telHref(C.emergencyPhone)} className="btn shine bg-white !py-4 text-lg text-danger hover:bg-rose-50"><Icon name="phone" className="size-5" />{C.emergencyPhone}</a>
          <a href="tel:108" className="btn btn-glass !py-4 text-lg"><Icon name="ambulance" className="size-6" />{t('ambulance')}: 108</a>
        </div>
      </div>
    </section>
  );
}

function Facilities() {
  const { t } = useI18n();
  return (
    <section className="relative overflow-hidden bg-ink py-16 text-white md:py-24">
      <div aria-hidden="true" className="blob -right-40 top-0 size-[480px] bg-primary opacity-40" />
      <div className="wrap relative">
        <SectionHead light eyebrow={t('facilities')} title="Everything you need, under one roof" intro="From the emergency room to the pharmacy, care stays in one place — fewer trips, faster decisions." />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {facilities.map((f, i) => (
            <li key={f.title} className={`reveal ${['', 'reveal-2', 'reveal-3'][i % 3]} group rounded-3xl bg-white/[.06] p-6 ring-1 ring-white/10 transition hover:bg-white/[.1]`}>
              <span className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-accent to-sky-500 text-white transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-110"><Icon name={f.icon} className="size-6" /></span>
              <h3 className="mt-4 text-lg font-bold">{f.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-white/65">{f.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function Home() {
  const { t } = useI18n();
  const insurers = site.insurance.insurers.filter(Boolean) as string[];
  const showDoctors = doctors.slice(0, 4);
  return (
    <>
      <Hero />
      <QuickActions />
      <Stats />
      <SpecialityMarquee />

      <section className="wrap py-16 md:py-24">
        <SectionHead eyebrow={t('specialities')} title="Centres of excellence" intro="Specialists across medicine and surgery, supported by round-the-clock emergency care, ICU and imaging."
                     action={<Link to="/departments/" className="btn btn-ghost">{t('viewAll')}<Icon name="arrow" className="size-4" /></Link>} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {departments.slice(0, 8).map((d, i) => <DeptCard key={d.slug} d={d} i={i} />)}
        </div>
      </section>

      <section className="bg-surface py-16 md:py-24">
        <div className="wrap">
          <SectionHead eyebrow="Department finder" title={t('finder')} intro="Describe the problem in simple words — we'll point you to the right specialist." />
          <DeptFinder />
        </div>
      </section>

      <EmergencyBand />

      {showDoctors.length > 0 && (
        <section className="wrap py-16 md:py-24">
          <SectionHead eyebrow={t('ourDoctors')} title="Meet our specialists" intro="Search by department, location and language, then book directly."
                       action={<Link to="/doctors/" className="btn btn-ghost">{t('doctors')}<Icon name="arrow" className="size-4" /></Link>} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{showDoctors.map((d, i) => <DoctorCard key={d.id} d={d} i={i} />)}</div>
        </section>
      )}

      <Facilities />

      <section className="wrap py-16 md:py-24">
        <SectionHead eyebrow={t('packages')} title="Preventive health check-ups" intro="Find problems early — packages for every age, with a doctor's consultation included."
                     action={<Link to="/packages/" className="btn btn-ghost">{t('viewAll')}<Icon name="arrow" className="size-4" /></Link>} />
        <div className="grid gap-5 md:grid-cols-3">{packages.slice(0, 3).map((p, i) => <PackageCard key={p.id} p={p} i={i} compact />)}</div>
      </section>

      <section className="bg-surface py-14">
        <div className="wrap grid items-center gap-8 lg:grid-cols-[1fr_1.4fr]">
          <div className="reveal">
            <p className="eyebrow"><span className="size-1.5 rounded-full bg-accent" />{t('insurance')}</p>
            <h2 className="mt-3 text-3xl font-extrabold text-ink">Cashless treatment, made simple</h2>
            <p className="mt-3 text-muted">Our insurance desk helps with pre-authorisation, documents and claims, so you can focus on recovery.</p>
            <Link to="/insurance/" className="btn btn-primary mt-6">Check insurance<Icon name="arrow" className="size-4" /></Link>
          </div>
          <ul className="reveal reveal-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {(insurers.length ? insurers : isDemo ? Array.from({ length: 8 }, () => null) : []).map((x, i) => (
              <li key={i} className="lift grid h-20 place-items-center rounded-2xl bg-white p-3 text-center text-sm font-bold text-ink ring-1 ring-line">
                {x ?? <span className="ph">Insurer logo</span>}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wrap py-16 md:py-24">
        <SectionHead eyebrow={t('locations')} title="Care across Hyderabad" intro="One main hospital with 24×7 emergency, plus clinics and diagnostics closer to you."
                     action={<Link to="/locations/" className="btn btn-ghost">{t('viewAll')}<Icon name="arrow" className="size-4" /></Link>} />
        <div className="grid gap-5 md:grid-cols-3">{branches.map((b, i) => <BranchCard key={b.id} b={b} i={i} />)}</div>
      </section>

      {(galleryItems.length > 0 || isDemo) && (
        <section className="bg-surface py-16 md:py-24">
          <div className="wrap">
            <SectionHead eyebrow={t('gallery')} title="A look inside" intro={galleryItems.length ? 'Tap a photo to view it full screen.' : 'Photos of the hospital will appear here.'} />
            <Gallery />
          </div>
        </section>
      )}

      <section className="wrap py-16 md:py-24">
        <SectionHead eyebrow={t('blog')} title="Health tips from our doctors" action={<Link to="/blog/" className="btn btn-ghost">{t('viewAll')}<Icon name="arrow" className="size-4" /></Link>} />
        <div className="grid gap-5 md:grid-cols-3">{articles.slice(0, 3).map((a, i) => <ArticleCard key={a.slug} a={a} i={i} />)}</div>
      </section>

      <section className="bg-surface py-16 md:py-24">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.5fr]">
          <SectionHead eyebrow="FAQ" title={t('faq')} intro={<>Still have a question? <a href={telHref(C.phone)} className="font-bold text-primary">Call {C.phone}</a> or use the chat assistant.</>} />
          <FaqList items={faqs} />
        </div>
      </section>
    </>
  );
}
