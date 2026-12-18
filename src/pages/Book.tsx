// Multi-step booking: branch → department (or package) → doctor → date & time → patient → review.
// Sends a neatly formatted request to the hospital's WhatsApp. No server, no data stored on the site.
import { useEffect, useMemo, useState } from 'react';
import { Icon } from '../components/Icon';
import { DoctorAvatar, deptGradient } from '../components/Cards';
import { PageHero, useMounted } from '../components/ui';
import { Link, useQuery } from '../lib/router';
import { useI18n } from '../lib/i18n';
import { parseDays } from '../lib/hours';
import { C, H, branchById, branches, deptBySlug, departments, doctorById, doctors, packages, telHref, waLink } from '../lib/site';

type Form = { branch: string; dept: string; pkg: string; doctor: string; date: string; slot: string; name: string; phone: string; age: string; gender: string; visit: string; note: string };
const EMPTY: Form = { branch: '', dept: '', pkg: '', doctor: '', date: '', slot: '', name: '', phone: '', age: '', gender: '', visit: 'New patient', note: '' };
const SLOTS = [['Morning', '8 AM – 12 PM', 'sun'], ['Afternoon', '12 – 4 PM', 'clock'], ['Evening', '4 – 8 PM', 'moon']] as const;
const STEPS = ['Location', 'Department', 'Doctor', 'Date & time', 'Patient', 'Confirm'];

export default function BookPage() {
  const { t, dn } = useI18n();
  const mounted = useMounted();
  const query = useQuery();
  const [f, setF] = useState<Form>(EMPTY);
  const [step, setStep] = useState(0);
  const [touched, setTouched] = useState(false);
  const [sent, setSent] = useState(false);
  const set = (k: keyof Form, v: string) => setF((x) => ({ ...x, [k]: v }));

  // deep links: /book/?dept=cardiology&doctor=cardiology-1  or  ?package=heart
  useEffect(() => {
    if (!mounted) return;
    const dept = query.get('dept') ?? '', doctor = query.get('doctor') ?? '', pkg = query.get('package') ?? '';
    const doc = doctorById(doctor);
    setF((x) => ({ ...x, dept: deptBySlug(dept) ? dept : '', pkg: packages.some((p) => p.id === pkg) ? pkg : '', doctor: doc ? doc.id : '', branch: doc?.branch ?? '' }));
    if (doc?.branch) setStep(3); else if (doc || deptBySlug(dept) || pkg) setStep(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

  const branch = branchById(f.branch);
  const dept = deptBySlug(f.dept);
  const pkg = packages.find((p) => p.id === f.pkg);
  const doc = doctorById(f.doctor);
  const deptDocs = doctors.filter((d) => d.department === f.dept && (!f.branch || d.branch === f.branch));

  const days = useMemo(() => {
    if (!mounted) return [];
    const out: { iso: string; dow: string; day: string; mon: string; closed: boolean }[] = [];
    const now = new Date();
    for (let i = 0; i < 14; i++) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
      const open = (branch?.timings ?? []).filter((x) => x.days && x.hours && !/closed/i.test(x.hours)).flatMap((x) => parseDays(x.days!));
      out.push({
        iso: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
        dow: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en-IN', { weekday: 'short' }),
        day: String(d.getDate()), mon: d.toLocaleDateString('en-IN', { month: 'short' }),
        closed: branch ? !open.includes(d.getDay()) : false,
      });
    }
    return out;
  }, [mounted, branch]);

  const phoneOk = /^[6-9]\d{9}$/.test(f.phone.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, ''));
  const valid = [!!f.branch, !!(f.dept || f.pkg), true, !!(f.date && f.slot), !!(f.name.trim() && phoneOk), true];
  const next = () => { if (!valid[step]) { setTouched(true); return; } setTouched(false); setStep((s) => Math.min(s + 1, 5)); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const back = () => { setTouched(false); setStep((s) => Math.max(0, s - (step === 3 && pkg ? 2 : 1))); };
  // packages skip the doctor step
  useEffect(() => { if (step === 2 && pkg) setStep(3); }, [step, pkg]);

  const dateLabel = days.find((d) => d.iso === f.date);
  const message = [
    `Appointment request — ${H.name}`,
    ``,
    `Location: ${branch?.name ?? '-'}`,
    pkg ? `Health package: ${pkg.name}` : `Department: ${dept?.name ?? '-'}`,
    !pkg ? `Doctor: ${doc?.name ?? 'Any available doctor'}` : '',
    `Preferred date: ${dateLabel ? `${dateLabel.dow === 'Today' || dateLabel.dow === 'Tomorrow' ? dateLabel.dow + ', ' : ''}${dateLabel.day} ${dateLabel.mon}` : '-'} (${f.slot})`,
    ``,
    `Patient: ${f.name.trim()}${f.age ? `, ${f.age} yrs` : ''}${f.gender ? `, ${f.gender}` : ''}`,
    `Phone: ${f.phone}`,
    `Visit: ${f.visit}`,
    f.note.trim() ? `Note: ${f.note.trim()}` : '',
  ].filter((l, i, a) => l !== '' || (a[i - 1] ?? '') !== '').join('\n');

  const pct = ((step + (sent ? 1 : 0)) / 5) * 100;
  const err = (show: boolean, text: string) => touched && show ? <p className="pop mt-3 flex items-center gap-1.5 text-sm font-semibold text-danger"><Icon name="info" className="size-4" />{text}</p> : null;

  return (
    <>
      <PageHero title={t('book')} icon="calendar" crumbs={[{ label: t('home'), to: '/' }, { label: t('book') }]}
                intro="Choose a location, department and time. We confirm your appointment on WhatsApp or by phone." />
      <div className="wrap grid gap-8 py-10 md:py-14 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0">
          {/* progress */}
          <ol className="mb-3 hidden grid-cols-6 gap-2 text-xs font-bold sm:grid" aria-label="Steps">
            {STEPS.map((s, i) => (
              <li key={s} className={`flex items-center gap-1.5 ${i <= step ? 'text-primary' : 'text-muted'}`} aria-current={i === step ? 'step' : undefined}>
                <span className={`grid size-6 shrink-0 place-items-center rounded-full text-[11px] transition-colors ${i < step ? 'bg-primary text-white' : i === step ? 'bg-soft ring-2 ring-primary' : 'bg-surface'}`}>
                  {i < step ? <Icon name="check" className="size-3.5" /> : i + 1}
                </span><span className="truncate">{s}</span>
              </li>
            ))}
          </ol>
          <p className="mb-3 text-sm font-bold text-primary sm:hidden">Step {step + 1} of 6 · {STEPS[step]}</p>
          <div className="h-2 overflow-hidden rounded-full bg-surface"><div className="h-full rounded-full bg-gradient-to-r from-accent to-primary transition-[width] duration-500" style={{ width: `${Math.max(4, pct)}%` }} /></div>

          <div key={sent ? 'sent' : step} className="step-in mt-8">
            {sent ? (
              <div className="rounded-3xl border border-line p-8 text-center">
                <span className="pop mx-auto grid size-20 place-items-center rounded-full bg-emerald-100 text-emerald-600"><Icon name="check" className="size-10" /></span>
                <h2 className="mt-5 text-2xl font-extrabold text-ink">Request ready to send</h2>
                <p className="mx-auto mt-2 max-w-md text-muted">WhatsApp has opened with your details. Tap <b>Send</b> there — our team will confirm your time. If WhatsApp didn’t open, use the button below or call us.</p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <a href={waLink(message)} target="_blank" rel="noopener" className="btn btn-wa"><Icon name="whatsapp" className="size-5" />Open WhatsApp again</a>
                  <a href={telHref(C.phone)} className="btn btn-ghost"><Icon name="phone" className="size-4" />{C.phone}</a>
                  <button type="button" onClick={() => { setSent(false); setStep(0); setF(EMPTY); }} className="btn btn-ghost">New booking</button>
                </div>
              </div>
            ) : step === 0 ? (
              <section className="min-w-0">
                <h2 className="text-2xl font-extrabold text-ink">Where would you like to visit?</h2>
                <div className="mt-5 grid gap-3 md:grid-cols-3">
                  {branches.map((b) => (
                    <button key={b.id} type="button" onClick={() => { set('branch', b.id); setTouched(false); }} aria-pressed={f.branch === b.id}
                            className={`lift rounded-3xl border-2 p-5 text-left transition ${f.branch === b.id ? 'border-primary bg-soft' : 'border-line bg-white'}`}>
                      <span className="flex items-center justify-between"><Icon name="pin" className="size-6 text-primary" />{f.branch === b.id && <span className="pop grid size-6 place-items-center rounded-full bg-primary text-white"><Icon name="check" className="size-4" /></span>}</span>
                      <p className="mt-3 font-extrabold text-ink">{b.area}</p>
                      <p className="mt-1 text-sm text-muted">{b.kind}</p>
                      {b.emergency && <p className="mt-2 text-xs font-bold text-danger">24×7 Emergency</p>}
                    </button>
                  ))}
                </div>
                {err(!f.branch, 'Please choose a location.')}
              </section>
            ) : step === 1 ? (
              <section className="min-w-0">
                <h2 className="text-2xl font-extrabold text-ink">Which department?</h2>
                {pkg && <p className="mt-2 rounded-2xl bg-soft p-3 text-sm font-semibold text-primary">Booking health package: {pkg.name}. <button type="button" className="underline" onClick={() => set('pkg', '')}>Choose a department instead</button></p>}
                {!pkg && (
                  <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {departments.filter((d) => d.slug !== 'emergency').map((d) => (
                      <button key={d.slug} type="button" onClick={() => { set('dept', d.slug); set('doctor', ''); setTouched(false); }} aria-pressed={f.dept === d.slug}
                              className={`flex items-center gap-2.5 rounded-2xl border-2 p-3 text-left text-sm font-bold transition ${f.dept === d.slug ? 'border-primary bg-soft text-primary' : 'border-line bg-white text-ink hover:border-primary/40'}`}>
                        <span className="grid size-9 shrink-0 place-items-center rounded-xl text-white" style={{ background: deptGradient(d) }}><Icon name={d.icon} className="size-4" /></span>{dn(d)}
                      </button>
                    ))}
                  </div>
                )}
                {!pkg && (
                  <p className="mt-4 text-sm text-muted">Booking a check-up instead? <button type="button" className="font-bold text-primary" onClick={() => set('pkg', packages[1]?.id ?? packages[0]!.id)}>Choose a health package</button>
                    {' · '}Not sure? <Link to="/departments/" className="font-bold text-primary">Use the department finder</Link></p>
                )}
                {pkg && (
                  <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                    {packages.map((p) => (
                      <button key={p.id} type="button" onClick={() => set('pkg', p.id)} aria-pressed={f.pkg === p.id}
                              className={`flex items-center gap-3 rounded-2xl border-2 p-3 text-left font-bold ${f.pkg === p.id ? 'border-primary bg-soft text-primary' : 'border-line text-ink'}`}>
                        <Icon name={p.icon} className="size-5 shrink-0" />{p.name}
                      </button>
                    ))}
                  </div>
                )}
                {err(!f.dept && !f.pkg, 'Please choose a department.')}
              </section>
            ) : step === 2 ? (
              <section className="min-w-0">
                <h2 className="text-2xl font-extrabold text-ink">Choose a doctor <span className="text-base font-semibold text-muted">(optional)</span></h2>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <button type="button" onClick={() => set('doctor', '')} aria-pressed={!f.doctor}
                          className={`flex items-center gap-4 rounded-3xl border-2 p-4 text-left ${!f.doctor ? 'border-primary bg-soft' : 'border-line'}`}>
                    <span className="grid size-14 place-items-center rounded-full bg-primary text-white"><Icon name="user" className="size-7" /></span>
                    <span><span className="block font-extrabold text-ink">Any available doctor</span><span className="text-sm text-muted">Fastest appointment</span></span>
                  </button>
                  {deptDocs.map((d) => (
                    <button key={d.id} type="button" onClick={() => set('doctor', d.id)} aria-pressed={f.doctor === d.id}
                            className={`flex items-center gap-4 rounded-3xl border-2 p-4 text-left ${f.doctor === d.id ? 'border-primary bg-soft' : 'border-line'}`}>
                      <DoctorAvatar d={d} className="size-14" />
                      <span className="min-w-0"><span className="block font-extrabold text-ink">{d.name ?? <span className="ph">Doctor name</span>}</span>
                        <span className="block truncate text-sm text-muted">{d.qualification ?? dept?.name}</span></span>
                    </button>
                  ))}
                </div>
              </section>
            ) : step === 3 ? (
              <section className="min-w-0">
                <h2 className="text-2xl font-extrabold text-ink">Preferred date & time</h2>
                <div className="-mx-1 mt-5 flex gap-2 overflow-x-auto px-1 pb-2 [scrollbar-width:thin]">
                  {days.map((d, i) => (
                    <button key={d.iso} type="button" disabled={d.closed} onClick={() => { set('date', d.iso); setTouched(false); }} aria-pressed={f.date === d.iso}
                            className={`up flex w-[72px] shrink-0 flex-col items-center rounded-2xl border-2 py-3 transition disabled:cursor-not-allowed disabled:opacity-35 ${f.date === d.iso ? 'border-primary bg-primary text-white shadow-lg' : 'border-line bg-white text-ink hover:border-primary/40'}`}
                            style={{ animationDelay: `${i * 0.03}s` }}>
                      <span className="text-[11px] font-bold uppercase">{d.dow}</span>
                      <span className="text-2xl font-extrabold">{d.day}</span>
                      <span className="text-xs">{d.closed ? 'Closed' : d.mon}</span>
                    </button>
                  ))}
                </div>
                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  {SLOTS.map(([s, time, icon]) => (
                    <button key={s} type="button" onClick={() => { set('slot', s); setTouched(false); }} aria-pressed={f.slot === s}
                            className={`flex items-center gap-3 rounded-2xl border-2 p-4 text-left ${f.slot === s ? 'border-primary bg-soft' : 'border-line'}`}>
                      <Icon name={icon} className="size-6 text-primary" /><span><span className="block font-extrabold text-ink">{s}</span><span className="text-sm text-muted">{time}</span></span>
                    </button>
                  ))}
                </div>
                <p className="mt-3 text-sm text-muted">This is your preferred time — we’ll confirm the exact slot.</p>
                {err(!(f.date && f.slot), 'Please choose a date and a time of day.')}
              </section>
            ) : step === 4 ? (
              <section className="grid min-w-0 gap-4 sm:grid-cols-2">
                <h2 className="text-2xl font-extrabold text-ink sm:col-span-2">Patient details</h2>
                <div className="sm:col-span-2"><label htmlFor="bn" className="label">Patient name *</label>
                  <input id="bn" className="field" value={f.name} onChange={(e) => set('name', e.target.value)} autoComplete="name" />
                  {err(!f.name.trim(), 'Please enter the patient’s name.')}</div>
                <div><label htmlFor="bp" className="label">Mobile number *</label>
                  <input id="bp" className="field" inputMode="tel" value={f.phone} onChange={(e) => set('phone', e.target.value)} autoComplete="tel" placeholder="10-digit mobile" />
                  {err(!phoneOk, 'Please enter a valid 10-digit mobile number.')}</div>
                <div><label htmlFor="ba" className="label">Age</label>
                  <input id="ba" className="field" inputMode="numeric" value={f.age} onChange={(e) => set('age', e.target.value.replace(/\D/g, '').slice(0, 3))} /></div>
                <div><span className="label">Gender</span>
                  <div className="flex flex-wrap gap-2">{['Female', 'Male', 'Other'].map((g) => <button key={g} type="button" onClick={() => set('gender', f.gender === g ? '' : g)} className={`chip ${f.gender === g ? 'chip-on' : ''}`}>{g}</button>)}</div></div>
                <div><span className="label">Visit type</span>
                  <div className="flex flex-wrap gap-2">{['New patient', 'Follow-up'].map((g) => <button key={g} type="button" onClick={() => set('visit', g)} className={`chip ${f.visit === g ? 'chip-on' : ''}`}>{g}</button>)}</div></div>
                <div className="sm:col-span-2"><label htmlFor="bnote" className="label">Anything we should know? (optional)</label>
                  <textarea id="bnote" rows={3} className="field" value={f.note} onChange={(e) => set('note', e.target.value)} maxLength={300} placeholder="e.g. reason for visit, wheelchair needed" /></div>
              </section>
            ) : (
              <div>
                <h2 className="text-2xl font-extrabold text-ink">Review & send</h2>
                <dl className="mt-5 grid gap-3 sm:grid-cols-2">
                  {[['pin', 'Location', branch?.name, 0], [pkg ? 'clipboard' : 'hospital', pkg ? 'Package' : 'Department', pkg?.name ?? dept?.name, 1], ...(!pkg ? [['doctor', 'Doctor', doc?.name ?? 'Any available doctor', 2]] : []),
                    ['calendar', 'Date & time', dateLabel ? `${dateLabel.dow}, ${dateLabel.day} ${dateLabel.mon} · ${f.slot}` : '', 3], ['user', 'Patient', `${f.name}${f.age ? `, ${f.age}` : ''} · ${f.phone}`, 4]].map(([icon, label, v, s]) => (
                    <div key={label as string} className="flex items-start justify-between gap-3 rounded-2xl border border-line p-4">
                      <div className="flex gap-3"><Icon name={icon as string} className="mt-0.5 size-5 text-primary" />
                        <div><dt className="text-xs font-bold uppercase tracking-wider text-muted">{label}</dt><dd className="mt-0.5 font-semibold text-ink">{v}</dd></div></div>
                      <button type="button" onClick={() => setStep(s as number)} className="text-sm font-bold text-primary">Edit</button>
                    </div>
                  ))}
                </dl>
                <p className="mt-5 flex items-start gap-2 rounded-2xl bg-surface p-4 text-sm text-muted"><Icon name="lock" className="mt-0.5 size-4 shrink-0" />Your details go only to the hospital’s WhatsApp. Nothing is stored on this website. See our <Link to="/privacy/" className="font-bold text-primary">privacy policy</Link>.</p>
              </div>
            )}
          </div>

          {!sent && (
            <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-6">
              <button type="button" onClick={back} disabled={step === 0} className="btn btn-ghost disabled:invisible"><Icon name="left" className="size-4" />Back</button>
              {step < 5
                ? <button type="button" onClick={next} className="btn btn-primary !px-7">Continue<Icon name="arrow" className="size-4" /></button>
                : <a href={waLink(message)} target="_blank" rel="noopener" onClick={() => setSent(true)} className="btn btn-wa shine !px-7"><Icon name="whatsapp" className="size-5" />Send on WhatsApp</a>}
            </div>
          )}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-3xl bg-gradient-to-br from-primary to-primary-dark p-6 text-white">
            <p className="font-bold">Your appointment</p>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex gap-2"><Icon name="pin" className="size-4 shrink-0 text-accent" />{branch?.area ?? <span className="text-white/50">Location</span>}</li>
              <li className="flex gap-2"><Icon name={pkg?.icon ?? dept?.icon ?? 'hospital'} className="size-4 shrink-0 text-accent" />{pkg?.name ?? (dept ? dn(dept) : <span className="text-white/50">Department</span>)}</li>
              {!pkg && <li className="flex gap-2"><Icon name="doctor" className="size-4 shrink-0 text-accent" />{doc?.name ?? (f.dept ? 'Any available doctor' : <span className="text-white/50">Doctor</span>)}</li>}
              <li className="flex gap-2"><Icon name="calendar" className="size-4 shrink-0 text-accent" />{dateLabel ? `${dateLabel.day} ${dateLabel.mon}${f.slot ? ` · ${f.slot}` : ''}` : <span className="text-white/50">Date & time</span>}</li>
            </ul>
          </div>
          <div className="rounded-3xl border border-line p-5 text-sm">
            <p className="font-bold text-ink">Prefer to talk?</p>
            <a href={telHref(C.phone)} className="btn btn-ghost mt-3 w-full"><Icon name="phone" className="size-4" />{C.phone}</a>
          </div>
          <p className="rounded-2xl bg-rose-50 p-4 text-sm text-rose-900"><b>Emergency?</b> Don’t book — call <a className="font-bold underline" href={telHref(C.emergencyPhone)}>{C.emergencyPhone}</a> or 108.</p>
        </aside>
      </div>
    </>
  );
}
