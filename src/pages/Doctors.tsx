import { useMemo, useState } from 'react';
import { Icon } from '../components/Icon';
import { DoctorAvatar, DoctorCard, deptGradient } from '../components/Cards';
import { PageHero, Ph, Val, useMounted } from '../components/ui';
import { Link, useQuery } from '../lib/router';
import { useI18n } from '../lib/i18n';
import { C, branchById, branches, deptBySlug, departments, doctors, isDemo, telHref, type Doctor } from '../lib/site';

export function DoctorsPage() {
  const { t, dn } = useI18n();
  const query = useQuery();
  const mounted = useMounted();
  const [q, setQ] = useState('');
  const [dept, setDept] = useState<string>('');
  const [branch, setBranch] = useState('');
  const [lang, setLang] = useState('');
  const [gender, setGender] = useState('');
  const deptFromUrl = mounted ? query.get('dept') ?? '' : '';
  const activeDept = dept || deptFromUrl;
  const langs = useMemo(() => [...new Set(doctors.flatMap((d) => (d.languages ?? '').split(/,|\//).map((x) => x.trim()).filter(Boolean)))], []);
  const genders = useMemo(() => [...new Set(doctors.map((d) => d.gender).filter(Boolean))] as string[], []);
  const list = doctors.filter((d) =>
    (!activeDept || d.department === activeDept) && (!branch || d.branch === branch) &&
    (!lang || (d.languages ?? '').toLowerCase().includes(lang.toLowerCase())) && (!gender || d.gender === gender) &&
    (!q.trim() || [d.name, d.qualification, d.designation, deptBySlug(d.department)?.name].join(' ').toLowerCase().includes(q.trim().toLowerCase())));
  const reset = () => { setQ(''); setDept(''); setBranch(''); setLang(''); setGender(''); };
  const sel = 'field !py-2.5 !rounded-full';
  return (
    <>
      <PageHero title={t('doctors')} icon="doctor" crumbs={[{ label: t('home'), to: '/' }, { label: t('doctors') }]}
                intro="Search our specialists by name, department, location and language — then book in a few taps." />
      <section className="wrap -mt-8 relative z-10">
        <div className="grid gap-3 rounded-3xl bg-white p-4 shadow-2xl ring-1 ring-line sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_auto]">
          <div className="flex items-center gap-2 rounded-full border border-line px-4 focus-within:border-primary">
            <Icon name="search" className="size-5 text-primary" />
            <label htmlFor="docq" className="sr-only">Doctor name</label>
            <input id="docq" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Doctor name or speciality" className="min-w-0 flex-1 bg-transparent py-2.5 text-[16px] outline-none" />
          </div>
          <select aria-label="Department" value={activeDept} onChange={(e) => setDept(e.target.value)} className={sel}>
            <option value="">All departments</option>
            {departments.map((d) => <option key={d.slug} value={d.slug}>{dn(d)}</option>)}
          </select>
          <select aria-label="Location" value={branch} onChange={(e) => setBranch(e.target.value)} className={sel}>
            <option value="">All locations</option>
            {branches.map((b) => <option key={b.id} value={b.id}>{b.area}</option>)}
          </select>
          <select aria-label="Language" value={lang} onChange={(e) => setLang(e.target.value)} className={sel} disabled={!langs.length}>
            <option value="">{langs.length ? 'Any language' : 'Language (add in data)'}</option>
            {langs.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
          <button type="button" onClick={reset} className="btn btn-ghost !py-2.5">Reset</button>
        </div>
        {genders.length > 1 && (
          <div className="mt-3 flex gap-2">
            {['', ...genders].map((g) => <button key={g || 'any'} type="button" onClick={() => setGender(g)} className={`chip ${gender === g ? 'chip-on' : ''}`}>{g || 'Any gender'}</button>)}
          </div>
        )}
      </section>
      <section className="wrap py-12 md:py-16">
        <p className="mb-6 text-sm font-semibold text-muted" aria-live="polite">{list.length} {list.length === 1 ? 'doctor' : 'doctors'}{activeDept ? ` in ${deptBySlug(activeDept)?.name}` : ''}</p>
        {list.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{list.map((d, i) => <DoctorCard key={d.id} d={d} i={i} />)}</div>
        ) : (
          <div className="rounded-3xl bg-surface p-10 text-center">
            <p className="text-lg font-bold text-ink">No doctors match these filters.</p>
            <p className="mt-2 text-muted">Reset the filters, or call <a className="font-bold text-primary" href={telHref(C.phone)}>{C.phone}</a> — we’ll find the right specialist for you.</p>
          </div>
        )}
        {isDemo && <p className="mt-8 text-center text-sm text-muted">Doctor names, photos and timings are added from the hospital’s details. Only real, verified information is shown.</p>}
      </section>
    </>
  );
}

export function DoctorPage({ d }: { d: Doctor }) {
  const { t, dn } = useI18n();
  const dept = deptBySlug(d.department);
  const br = branchById(d.branch);
  const title = d.name ?? 'Doctor profile';
  const rows: [string, string, string | null, string][] = [
    ['award', 'Qualification', d.qualification, 'Qualification'],
    ['badge', 'Designation', d.designation, 'Designation'],
    ['clock', 'Experience', d.experienceYears ? `${d.experienceYears}+ years` : null, 'Years of experience'],
    ['globe', 'Languages', d.languages, 'Languages spoken'],
    ['calendar', 'OPD timings', d.opd, 'OPD days & time'],
    ['shield', 'Medical registration', d.regNo, 'Registration no.'],
  ];
  return (
    <>
      <PageHero title={<>{d.name ?? <span className="rounded-xl border-2 border-dashed border-white/40 px-3">Doctor name</span>}</>} icon={dept?.icon}
                crumbs={[{ label: t('home'), to: '/' }, { label: t('doctors'), to: '/doctors/' }, { label: title }]}
                intro={dept ? dn(dept) : undefined} />
      <div className="wrap grid gap-8 py-12 md:py-16 lg:grid-cols-[360px_1fr]">
        <div className="reveal lg:sticky lg:top-28 lg:self-start">
          <div className="overflow-hidden rounded-3xl border border-line bg-white">
            <div className="relative grid place-items-center py-10" style={{ background: dept ? deptGradient(dept) : 'var(--c-primary)' }}>
              <div className="rounded-full bg-white/25 p-1.5"><DoctorAvatar d={d} className="size-40" /></div>
            </div>
            <div className="grid gap-2 p-5">
              <Link to={`/book/?dept=${d.department}&doctor=${d.id}`} className="btn btn-primary shine"><Icon name="calendar" className="size-4" />{t('book')}</Link>
              <a href={telHref(br?.phone ?? C.phone)} className="btn btn-ghost"><Icon name="phone" className="size-4" />{t('call')}</a>
            </div>
          </div>
        </div>
        <div className="min-w-0">
          <dl className="grid gap-3 sm:grid-cols-2">
            {rows.filter(([, , v]) => v || isDemo).map(([icon, label, v, ph], i) => (
              <div key={label} className={`reveal ${i % 2 ? 'reveal-2' : ''} rounded-2xl border border-line bg-white p-4`}>
                <dt className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted"><Icon name={icon} className="size-4 text-accent-ink" />{label}</dt>
                <dd className="mt-1.5 font-semibold text-ink"><Val v={v} label={ph} /></dd>
              </div>
            ))}
            {br && (
              <div className="reveal rounded-2xl border border-line bg-white p-4 sm:col-span-2">
                <dt className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted"><Icon name="pin" className="size-4 text-accent-ink" />Location</dt>
                <dd className="mt-1.5 font-semibold text-ink"><Link to="/locations/" className="hover:text-primary">{br.name}</Link></dd>
              </div>
            )}
          </dl>
          <section className="reveal mt-8 rounded-3xl bg-surface p-6">
            <h2 className="text-xl font-extrabold text-ink">About the doctor</h2>
            <p className="mt-2 text-muted"><Ph label="Short profile — training, special interests (facts only)" /></p>
            {dept && (
              <>
                <h3 className="mt-6 font-bold text-ink">Treats conditions such as</h3>
                <ul className="mt-3 flex flex-wrap gap-2">{dept.conditions.map((c) => <li key={c} className="rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-ink ring-1 ring-line">{c}</li>)}</ul>
                <Link to={`/departments/${dept.slug}/`} className="mt-6 inline-flex items-center gap-1.5 font-bold text-primary">{dn(dept)}<Icon name="arrow" className="size-4" /></Link>
              </>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
