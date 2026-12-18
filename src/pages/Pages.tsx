import { useState } from 'react';
import { Icon } from '../components/Icon';
import { Accreditations, BranchCard, FaqList, Gallery, PackageCard } from '../components/Cards';
import { CountUp, PageHero, Ph, SectionHead, Val, delay } from '../components/ui';
import { Link } from '../lib/router';
import { useI18n } from '../lib/i18n';
import { C, H, branches, departments, facilities, faqs, galleryItems, isDemo, packages, site, telHref, waLink } from '../lib/site';

/* ── Packages ───────────────────────────────────────────── */
export function PackagesPage() {
  const { t } = useI18n();
  const [who, setWho] = useState('All');
  const groups = ['All', 'Adults', 'Women', 'Seniors', 'Heart & diabetes'];
  const match = (id: string) => who === 'All' || (who === 'Adults' && ['basic', 'comprehensive'].includes(id)) || (who === 'Women' && id === 'women') || (who === 'Seniors' && id === 'senior') || (who === 'Heart & diabetes' && ['heart', 'diabetes'].includes(id));
  const list = packages.filter((p) => match(p.id));
  return (
    <>
      <PageHero title={t('packages')} icon="clipboard" crumbs={[{ label: t('home'), to: '/' }, { label: t('packages') }]}
                intro="Preventive check-ups find silent problems like diabetes, high BP and cholesterol early. Every package includes a doctor’s consultation.">
        <div className="flex flex-wrap gap-2">
          {groups.map((g) => <button key={g} type="button" onClick={() => setWho(g)} className={`rounded-full px-4 py-2 text-sm font-bold transition ${who === g ? 'bg-white text-primary' : 'bg-white/10 text-white hover:bg-white/20'}`}>{g}</button>)}
        </div>
      </PageHero>
      <section className="wrap py-14 md:py-20">
        <div key={who} className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{list.map((p, i) => <PackageCard key={p.id} p={p} i={i} />)}</div>
        <div className="reveal mt-14 grid gap-4 rounded-3xl bg-surface p-6 sm:grid-cols-3 sm:p-8">
          {[['moon', 'Fast 10–12 hours', 'Water is allowed. Take regular medicines unless your doctor says otherwise.'], ['clipboard', 'Bring old reports', 'And a list of the medicines you take.'], ['clock', 'Plan 3–4 hours', 'Arrive early in the morning; reports are explained by a doctor.']].map(([icon, title, text]) => (
            <div key={title} className="flex gap-3"><Icon name={icon} className="size-7 shrink-0 text-primary" /><div><p className="font-bold text-ink">{title}</p><p className="mt-1 text-sm text-muted">{text}</p></div></div>
          ))}
        </div>
        <p className="mt-6 text-center text-sm text-muted">Corporate or family packages? <a href={waLink('Hello, I would like details of corporate / family health packages.')} target="_blank" rel="noopener" className="font-bold text-primary">Ask on WhatsApp</a></p>
      </section>
    </>
  );
}

/* ── Insurance ──────────────────────────────────────────── */
export function InsurancePage() {
  const { t } = useI18n();
  const insurers = site.insurance.insurers.filter(Boolean) as string[];
  const schemes = site.insurance.schemes.filter(Boolean) as string[];
  const [q, setQ] = useState('');
  const shown = insurers.filter((x) => x.toLowerCase().includes(q.toLowerCase()));
  const steps = [
    ['card', 'Show your card', 'At admission, give your insurance / TPA card and a photo ID at the insurance desk.'],
    ['clipboard', 'Pre-authorisation', 'We send the doctor’s treatment plan and estimate to your insurer for approval.'],
    ['check-circle', 'Approval', 'Once approved, treatment is cashless up to the approved amount, as per your policy.'],
    ['shield', 'Discharge', 'We send the final bill to the insurer. You pay only what the policy doesn’t cover.'],
  ];
  return (
    <>
      <PageHero title={t('insurance')} icon="card" crumbs={[{ label: t('home'), to: '/' }, { label: t('insurance') }]}
                intro="Cashless treatment with empanelled insurers and TPAs. Our insurance desk helps you from admission to discharge." />
      <section className="wrap py-14 md:py-20">
        <SectionHead eyebrow="Cashless in 4 steps" title="How cashless treatment works" />
        <ol className="relative grid gap-4 md:grid-cols-4">
          <div aria-hidden="true" className="reveal-x absolute left-[12%] right-[12%] top-8 hidden h-0.5 bg-gradient-to-r from-accent to-primary md:block" />
          {steps.map(([icon, title, text], i) => (
            <li key={title} className={`reveal ${['', 'reveal-2', 'reveal-3', 'reveal-3'][i]} relative rounded-3xl border border-line bg-white p-6 text-center`}>
              <span className="relative mx-auto grid size-16 place-items-center rounded-full bg-gradient-to-br from-accent to-primary text-white shadow-lg ring-8 ring-white"><Icon name={icon} className="size-7" /></span>
              <p className="mt-4 text-xs font-extrabold uppercase tracking-wider text-accent-ink">Step {i + 1}</p>
              <p className="mt-1 font-bold text-ink">{title}</p>
              <p className="mt-2 text-sm text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="bg-surface py-14 md:py-20">
        <div className="wrap">
          <SectionHead eyebrow="Empanelled" title="Insurers & TPAs we work with"
                       action={insurers.length > 6 ? <input aria-label="Search insurer" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search your insurer" className="field !w-64 !rounded-full" /> : undefined} />
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {(insurers.length ? shown : isDemo ? Array.from({ length: 8 }, () => null) : []).map((x, i) => (
              <li key={i} className={`lift reveal ${['', 'reveal-2', 'reveal-3'][i % 3]} grid h-24 place-items-center rounded-2xl bg-white p-4 text-center font-bold text-ink ring-1 ring-line`}>{x ?? <span className="ph">Insurer / TPA name</span>}</li>
            ))}
          </ul>
          {(schemes.length > 0 || isDemo) && (
            <div className="reveal mt-10">
              <p className="font-bold text-ink">Government & corporate schemes</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {(schemes.length ? schemes : [null, null]).map((s, i) => <li key={i} className="rounded-full bg-white px-4 py-2 text-sm font-semibold ring-1 ring-line">{s ?? <span className="ph">Scheme name</span>}</li>)}
              </ul>
            </div>
          )}
          <div className="reveal mt-10 flex flex-col items-start justify-between gap-4 rounded-3xl bg-gradient-to-r from-primary to-accent-ink p-6 text-white sm:flex-row sm:items-center">
            <div><p className="text-xl font-extrabold">Is my policy accepted?</p><p className="text-white/80">Send your insurer name and policy type — our desk will check before you visit.</p></div>
            <a href={waLink('Hello, is my insurance accepted? Insurer: , Policy type: ')} target="_blank" rel="noopener" className="btn bg-white text-primary"><Icon name="whatsapp" className="size-5" />Check on WhatsApp</a>
          </div>
        </div>
      </section>
      <section className="wrap py-14 md:py-20">
        <SectionHead title="Documents to bring" />
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {['Insurance / TPA card', 'Photo ID (Aadhaar, PAN etc.)', 'Policy copy', 'Doctor’s advice & previous reports'].map((x, i) => (
            <li key={x} className={`reveal ${['', 'reveal-2', 'reveal-3', 'reveal-3'][i]} flex items-center gap-3 rounded-2xl border border-line p-4 font-semibold text-ink`}><Icon name="check-circle" className="size-5 text-accent-ink" />{x}</li>
          ))}
        </ul>
      </section>
    </>
  );
}

/* ── Locations ──────────────────────────────────────────── */
export function LocationsPage() {
  const { t } = useI18n();
  return (
    <>
      <PageHero title={t('locations')} icon="pin" crumbs={[{ label: t('home'), to: '/' }, { label: t('locations') }]}
                intro="A main hospital with 24×7 emergency, plus clinics and diagnostics across Hyderabad. Maps load when you tap them to save mobile data." />
      <section className="wrap py-14 md:py-20">
        <div className="grid gap-5 lg:grid-cols-3">{branches.map((b, i) => <BranchCard key={b.id} b={b} i={i} map />)}</div>
      </section>
    </>
  );
}

/* ── About ──────────────────────────────────────────────── */
export function AboutPage() {
  const { t } = useI18n();
  const values = [
    ['heart', 'Care with respect', 'We explain every step in simple words, in your language.'],
    ['shield', 'Safety first', 'Clear protocols for infection control, medicines and surgery.'],
    ['clock', 'No long waits', 'Online booking and coordinated tests save your time.'],
    ['check-circle', 'Honest advice', 'Treatment you need, explained with costs before you start.'],
  ];
  return (
    <>
      <PageHero title={t('about')} icon="hospital" crumbs={[{ label: t('home'), to: '/' }, { label: t('about') }]} intro={H.intro} />
      <section className="wrap grid items-center gap-10 py-14 md:py-20 lg:grid-cols-2">
        <div className="reveal">
          <p className="eyebrow"><span className="size-1.5 rounded-full bg-accent" />Who we are</p>
          <h2 className="mt-3 text-3xl font-extrabold text-ink sm:text-4xl">{H.tagline}</h2>
          <p className="mt-4 text-lg leading-relaxed text-ink/85">{H.intro}</p>
          <p className="mt-4 text-muted">Established: <Val v={H.yearEstablished} label="Year" /></p>
          <div className="mt-6"><Accreditations items={H.accreditations} /></div>
        </div>
        <ul className="grid grid-cols-2 gap-4">
          {[
            { v: <CountUp value={departments.length} />, l: 'Specialities' },
            { v: <CountUp value={branches.length} />, l: 'Locations' },
            { v: H.beds ? <CountUp value={Number(H.beds)} /> : <Ph label="Beds" />, l: 'Beds' },
            { v: H.icuBeds ? <CountUp value={Number(H.icuBeds)} /> : <Ph label="ICU beds" />, l: 'ICU beds' },
          ].map((s, i) => (
            <li key={s.l} className={`reveal ${['', 'reveal-2', 'reveal-3', 'reveal-3'][i]} rounded-3xl bg-gradient-to-br from-soft to-white p-6 ring-1 ring-line`}>
              <p className="text-4xl font-extrabold text-primary">{s.v}</p><p className="mt-1 font-semibold text-muted">{s.l}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className="bg-surface py-14 md:py-20">
        <div className="wrap">
          <SectionHead center eyebrow="Our promise" title="What patients can expect" />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {values.map(([icon, title, text], i) => (
              <li key={title} className={`lift reveal ${['', 'reveal-2', 'reveal-3', 'reveal-3'][i]} rounded-3xl bg-white p-6 ring-1 ring-line`}>
                <Icon name={icon} className="size-8 text-primary" /><p className="mt-3 font-bold text-ink">{title}</p><p className="mt-1.5 text-sm text-muted">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="wrap py-14 md:py-20">
        <SectionHead eyebrow={t('facilities')} title="Facilities" />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {facilities.map((f, i) => (
            <li key={f.title} className={`reveal ${['', 'reveal-2', 'reveal-3'][i % 3]} flex gap-4 rounded-3xl border border-line p-5`}>
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-soft text-primary"><Icon name={f.icon} className="size-6" /></span>
              <div><p className="font-bold text-ink">{f.title}</p><p className="mt-1 text-sm text-muted">{f.text}</p></div>
            </li>
          ))}
        </ul>
      </section>
      {(galleryItems.length > 0 || isDemo) && (
        <section className="bg-surface py-14 md:py-20"><div className="wrap"><SectionHead eyebrow={t('gallery')} title="Inside the hospital" /><Gallery /></div></section>
      )}
    </>
  );
}

/* ── Careers ────────────────────────────────────────────── */
export function CareersPage() {
  const { t } = useI18n();
  const openings = site.careers.openings.filter((o) => o.title || isDemo);
  const [f, setF] = useState({ name: '', phone: '', role: '', exp: '' });
  const msg = `Job application — ${H.name}\nName: ${f.name}\nPhone: ${f.phone}\nRole: ${f.role}\nExperience: ${f.exp}\n(I will share my CV here.)`;
  return (
    <>
      <PageHero title={t('careers')} icon="briefcase" crumbs={[{ label: t('home'), to: '/' }, { label: t('careers') }]}
                intro="Join a team of doctors, nurses and staff who care. We value skill, kindness and teamwork." />
      <section className="wrap grid gap-10 py-14 md:py-20 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <h2 className="reveal text-2xl font-extrabold text-ink">Current openings</h2>
          <ul className="mt-5 space-y-3">
            {openings.map((o, i) => (
              <li key={i} className={`lift reveal ${i % 2 ? 'reveal-2' : ''} flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line p-5`}>
                <div>
                  <p className="font-bold text-ink"><Val v={o.title} label="Job title" /></p>
                  <p className="mt-1 flex flex-wrap gap-3 text-sm text-muted"><span><Val v={o.department} label="Department" /></span><span><Val v={o.type} label="Full-time / part-time" /></span></p>
                </div>
                <button type="button" onClick={() => setF((x) => ({ ...x, role: o.title ?? '' }))} className="btn btn-ghost !py-2 text-sm">Apply</button>
              </li>
            ))}
            {!openings.length && <li className="rounded-2xl bg-surface p-6 text-muted">No openings right now — send your CV and we’ll contact you when a role opens.</li>}
          </ul>
        </div>
        <form className="reveal reveal-2 h-fit rounded-3xl bg-surface p-6" onSubmit={(e) => { e.preventDefault(); window.open(waLink(msg), '_blank', 'noopener'); }}>
          <p className="text-xl font-extrabold text-ink">Apply in a minute</p>
          <p className="mt-1 text-sm text-muted">Fill this, then attach your CV on WhatsApp{C.careersEmail ? ` or email ${C.careersEmail}` : ''}.</p>
          <div className="mt-5 grid gap-3">
            <div><label className="label" htmlFor="cn">Full name *</label><input id="cn" required className="field" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
            <div><label className="label" htmlFor="cp">Mobile *</label><input id="cp" required inputMode="tel" className="field" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></div>
            <div><label className="label" htmlFor="cr">Role *</label><input id="cr" required className="field" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })} placeholder="e.g. Staff Nurse" /></div>
            <div><label className="label" htmlFor="ce">Experience</label><input id="ce" className="field" value={f.exp} onChange={(e) => setF({ ...f, exp: e.target.value })} placeholder="e.g. 3 years, ICU" /></div>
            <button type="submit" className="btn btn-wa mt-2"><Icon name="whatsapp" className="size-5" />Send on WhatsApp</button>
          </div>
        </form>
      </section>
    </>
  );
}

/* ── Contact ────────────────────────────────────────────── */
export function ContactPage() {
  const { t } = useI18n();
  const [f, setF] = useState({ name: '', phone: '', topic: 'General enquiry', msg: '' });
  const topics = ['General enquiry', 'Appointment', 'Reports', 'Insurance', 'Feedback', 'International patient'];
  const text = `${f.topic} — ${H.name}\nName: ${f.name}\nPhone: ${f.phone}\n\n${f.msg}`;
  const cards = [
    { icon: 'siren', title: t('emergency'), v: C.emergencyPhone, href: telHref(C.emergencyPhone), tone: 'bg-rose-50 text-danger' },
    { icon: 'phone', title: 'Appointments & enquiries', v: C.phone, href: telHref(C.phone), tone: 'bg-soft text-primary' },
    { icon: 'whatsapp', title: 'WhatsApp', v: 'Chat with us', href: waLink(`Hello ${H.name}`), tone: 'bg-emerald-50 text-wa-dark' },
    { icon: 'mail', title: 'Email', v: C.email, href: C.email ? `mailto:${C.email}` : undefined, tone: 'bg-amber-50 text-amber-700' },
  ];
  return (
    <>
      <PageHero title={t('contact')} icon="phone" crumbs={[{ label: t('home'), to: '/' }, { label: t('contact') }]} intro="We’re here to help — call, WhatsApp or send a message." />
      <section className="wrap py-14 md:py-20">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((c, i) => (
            <li key={c.title} className="up" style={delay(i * 0.06)}>
              <a href={c.href} {...(c.href?.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {})} className="lift flex h-full flex-col rounded-3xl border border-line bg-white p-6">
                <span className={`grid size-12 place-items-center rounded-2xl ${c.tone}`}><Icon name={c.icon} className="size-6" /></span>
                <p className="mt-4 text-sm font-semibold text-muted">{c.title}</p>
                <p className="mt-1 text-lg font-extrabold text-ink"><Val v={c.v} label="Email address" /></p>
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-12 grid gap-10 lg:grid-cols-2">
          <form className="reveal rounded-3xl bg-surface p-6 sm:p-8" onSubmit={(e) => { e.preventDefault(); window.open(waLink(text), '_blank', 'noopener'); }}>
            <h2 className="text-2xl font-extrabold text-ink">Send a message</h2>
            <div className="mt-5 flex flex-wrap gap-2">{topics.map((x) => <button key={x} type="button" onClick={() => setF({ ...f, topic: x })} className={`chip ${f.topic === x ? 'chip-on' : ''}`}>{x}</button>)}</div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div><label className="label" htmlFor="mn">Name *</label><input id="mn" required className="field" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
              <div><label className="label" htmlFor="mp">Mobile *</label><input id="mp" required inputMode="tel" className="field" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></div>
              <div className="sm:col-span-2"><label className="label" htmlFor="mm">Message *</label><textarea id="mm" required rows={4} className="field" value={f.msg} onChange={(e) => setF({ ...f, msg: e.target.value })} /></div>
            </div>
            <button type="submit" className="btn btn-wa mt-5"><Icon name="whatsapp" className="size-5" />Send on WhatsApp</button>
            <p className="mt-3 text-xs text-muted">Please don’t share medical emergencies here — call 108.</p>
          </form>
          <div className="space-y-4">{branches.map((b, i) => <BranchCard key={b.id} b={b} i={i} />)}</div>
        </div>
      </section>
      <section className="bg-surface py-14"><div className="wrap max-w-3xl"><FaqList items={faqs} /></div></section>
    </>
  );
}

/* ── Legal ──────────────────────────────────────────────── */
export function LegalPage({ kind }: { kind: 'privacy' | 'terms' }) {
  const { t } = useI18n();
  const privacy = kind === 'privacy';
  const title = privacy ? 'Privacy policy' : 'Terms of use';
  const sections: [string, string[]][] = privacy ? [
    ['What we collect', ['When you book or send a message, the details you type (name, mobile number, age, preferred time and your note) are placed into a WhatsApp message on your own phone. You choose whether to send it.', 'This website does not store your details, does not use advertising trackers and does not sell data.']],
    ['How we use it', ['Only to respond to you: confirm appointments, answer questions, share reports and process insurance — as you ask.']],
    ['Your rights', ['Under India’s Digital Personal Data Protection Act, 2023, you can ask us to access, correct or delete your personal data, and withdraw consent. Contact us using the details below.']],
    ['Medical records', ['Medical records created during treatment are kept confidential as required by law and are shared only with you, your authorised representative, your insurer (with consent) or as required by law.']],
    ['Contact for privacy', [`Call ${C.phone}${C.email ? ` or email ${C.email}` : ''}.`]],
  ] : [
    ['General information only', ['Content on this website is general information and is not a substitute for a consultation with a qualified doctor.']],
    ['Appointments', ['Booking requests are confirmed by the hospital. The time you choose is a preference; the exact slot depends on availability.']],
    ['Emergencies', ['Do not use this website, chat or WhatsApp for emergencies. Call 108 or the hospital’s emergency number, or go to the nearest emergency department.']],
    ['Chat assistant', ['The chat assistant is automated. It shares information from this website only and does not give medical advice.']],
    ['PC & PNDT Act', ['Determination or disclosure of the sex of the foetus is prohibited by law and is not done at this hospital.']],
  ];
  return (
    <>
      <PageHero title={title} icon="lock" crumbs={[{ label: t('home'), to: '/' }, { label: title }]} />
      <section className="wrap max-w-3xl py-14 md:py-20">
        {isDemo && <p className="ph mb-8 !flex !p-3">Sample text — have the hospital’s legal team review before going live.</p>}
        {sections.map(([h, ps]) => (
          <div key={h} className="reveal mb-8">
            <h2 className="text-xl font-extrabold text-ink">{h}</h2>
            {ps.map((p) => <p key={p} className="mt-2 leading-relaxed text-muted">{p}</p>)}
          </div>
        ))}
        <p className="text-sm text-muted">{H.name}</p>
      </section>
    </>
  );
}

export function NotFoundPage() {
  return (
    <section className="wrap grid min-h-[60vh] place-items-center py-20 text-center">
      <div>
        <p className="pop text-8xl font-extrabold text-primary/15">404</p>
        <h1 className="mt-2 text-3xl font-extrabold text-ink">Page not found</h1>
        <p className="mt-3 text-muted">The page may have moved. Try the links below.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn btn-primary">Home</Link><Link to="/departments/" className="btn btn-ghost">Departments</Link><Link to="/book/" className="btn btn-ghost">Book</Link>
        </div>
      </div>
    </section>
  );
}
