import { useState } from 'react';
import { Icon } from '../components/Icon';
import { DeptCard, DoctorCard, FaqList, deptGradient } from '../components/Cards';
import { PageHero, delay } from '../components/ui';
import { ArticleCard } from './Blog';
import { Link } from '../lib/router';
import { useI18n } from '../lib/i18n';
import { C, articles, branches, departments, doctorsIn, faqs, telHref, type Department } from '../lib/site';

export function DepartmentsPage() {
  const { t } = useI18n();
  const [q, setQ] = useState('');
  const list = departments.filter((d) => !q.trim() || [d.name, d.te, d.hi, d.short, ...d.conditions, ...d.treatments].join(' ').toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <>
      <PageHero title={t('departments')} icon="hospital" crumbs={[{ label: t('home'), to: '/' }, { label: t('departments') }]}
                intro={`${departments.length} specialities under one roof — medical, surgical, women & child care, emergency and diagnostics.`}>
        <div className="max-w-xl">
          <label htmlFor="dq" className="sr-only">Filter departments</label>
          <div className="flex items-center gap-3 rounded-2xl bg-white p-1.5 pl-4 text-ink shadow-xl">
            <Icon name="filter" className="size-5 text-primary" />
            <input id="dq" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter: knee, MRI, pregnancy, fever…" className="min-w-0 flex-1 bg-transparent py-2.5 text-[16px] outline-none" />
          </div>
        </div>
      </PageHero>
      <section className="wrap py-14 md:py-20">
        {list.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{list.map((d, i) => <DeptCard key={d.slug} d={d} i={i} />)}</div>
        ) : (
          <p className="rounded-3xl bg-surface p-10 text-center text-muted">No department matches “{q}”. Try another word or <a className="font-bold text-primary" href={telHref(C.phone)}>call us</a>.</p>
        )}
      </section>
    </>
  );
}

const STEPS = [
  ['calendar', 'Book', 'Choose a time online, on WhatsApp or by phone.'],
  ['clipboard', 'Register', 'Arrive 15 minutes early with ID and old reports.'],
  ['doctor', 'Consult', 'The specialist examines you and explains the plan.'],
  ['flask', 'Tests & care', 'Lab, scans and treatment in the same building.'],
] as const;

export function DepartmentPage({ d }: { d: Department }) {
  const { t, dn } = useI18n();
  const docs = doctorsIn(d.slug);
  const related = departments.filter((x) => x.slug !== d.slug).sort((a, b) => Math.abs(a.hue - d.hue) - Math.abs(b.hue - d.hue)).slice(0, 4);
  const reads = articles.filter((a) => a.department === d.slug);
  const emergency = d.slug === 'emergency';
  return (
    <>
      <PageHero title={dn(d)} intro={d.short} icon={d.icon} crumbs={[{ label: t('home'), to: '/' }, { label: t('departments'), to: '/departments/' }, { label: d.name }]}>
        <div className="flex flex-wrap gap-3">
          {emergency
            ? <a href={telHref(C.emergencyPhone)} className="btn btn-danger shine !px-6 !py-3.5"><Icon name="siren" className="size-5" />{t('callNow')}: {C.emergencyPhone}</a>
            : <Link to={`/book/?dept=${d.slug}`} className="btn btn-accent shine !px-6 !py-3.5"><Icon name="calendar" className="size-5" />{t('book')}</Link>}
          <a href={telHref(C.phone)} className="btn btn-glass !px-6 !py-3.5"><Icon name="phone" className="size-5" />{C.phone}</a>
        </div>
      </PageHero>

      <div className="wrap grid gap-10 py-14 md:py-20 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-14">
          <section className="reveal">
            <h2 className="text-2xl font-extrabold text-ink">Overview</h2>
            <p className="mt-3 text-lg leading-relaxed text-ink/85">{d.about}</p>
          </section>

          <section>
            <h2 className="reveal text-2xl font-extrabold text-ink">Conditions we treat</h2>
            <ul className="mt-5 flex flex-wrap gap-2.5">
              {d.conditions.map((c, i) => (
                <li key={c} className="up rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-ink" style={delay(i * 0.05)}>
                  <Icon name="check-circle" className="mr-1.5 inline size-4 text-accent-ink" />{c}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="reveal text-2xl font-extrabold text-ink">Tests, treatments & procedures</h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {d.treatments.map((x, i) => (
                <li key={x} className={`lift reveal ${i % 2 ? 'reveal-2' : ''} flex items-center gap-3 rounded-2xl border border-line bg-white p-4 font-semibold text-ink`}>
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl text-white" style={{ background: deptGradient(d) }}><Icon name={d.icon} className="size-5" /></span>{x}
                </li>
              ))}
            </ul>
          </section>

          {docs.length > 0 && (
            <section>
              <h2 className="reveal text-2xl font-extrabold text-ink">{t('ourDoctors')}</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">{docs.map((x, i) => <DoctorCard key={x.id} d={x} i={i} />)}</div>
            </section>
          )}

          <section>
            <h2 className="reveal text-2xl font-extrabold text-ink">How your visit works</h2>
            <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map(([icon, title, text], i) => (
                <li key={title} className={`reveal ${['', 'reveal-2', 'reveal-3', 'reveal-3'][i]} relative rounded-3xl bg-surface p-5`}>
                  <span className="absolute right-4 top-3 text-4xl font-extrabold text-primary/10">0{i + 1}</span>
                  <Icon name={icon} className="size-7 text-primary" />
                  <p className="mt-3 font-bold text-ink">{title}</p>
                  <p className="mt-1 text-sm text-muted">{text}</p>
                </li>
              ))}
            </ol>
          </section>

          {reads.length > 0 && (
            <section>
              <h2 className="reveal text-2xl font-extrabold text-ink">From the health library</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">{reads.map((a, i) => <ArticleCard key={a.slug} a={a} i={i} />)}</div>
            </section>
          )}

          <section>
            <h2 className="reveal mb-5 text-2xl font-extrabold text-ink">{t('faq')}</h2>
            <FaqList items={faqs.slice(0, 4)} />
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
          <div className="reveal shine overflow-hidden rounded-3xl p-6 text-white shadow-xl" style={{ background: deptGradient(d) }}>
            <Icon name={d.icon} className="size-10" />
            <p className="mt-3 text-xl font-extrabold">{emergency ? 'Need emergency care?' : `Consult ${d.name}`}</p>
            <p className="mt-1 text-sm text-white/85">{emergency ? 'Open 24 hours, every day.' : 'Book online — we confirm on WhatsApp.'}</p>
            <div className="mt-5 grid gap-2">
              {emergency
                ? <><a href={telHref(C.emergencyPhone)} className="btn bg-white text-danger">{t('callNow')}</a><a href="tel:108" className="btn btn-glass">{t('ambulance')}: 108</a></>
                : <><Link to={`/book/?dept=${d.slug}`} className="btn bg-white text-primary">{t('book')}</Link><a href={telHref(C.phone)} className="btn btn-glass">{t('call')} {C.phone}</a></>}
            </div>
          </div>
          <div className="reveal rounded-3xl border border-line p-5">
            <p className="font-bold text-ink">Available at</p>
            <ul className="mt-3 space-y-2 text-sm">
              {branches.filter((b) => b.emergency || !emergency).map((b) => (
                <li key={b.id}><Link to="/locations/" className="flex items-center gap-2 text-ink hover:text-primary"><Icon name="pin" className="size-4 text-accent-ink" />{b.name}</Link></li>
              ))}
            </ul>
          </div>
          <div className="reveal rounded-3xl border border-line p-5">
            <p className="font-bold text-ink">Related departments</p>
            <ul className="mt-3 space-y-1">
              {related.map((x) => (
                <li key={x.slug}><Link to={`/departments/${x.slug}/`} className="flex items-center gap-3 rounded-xl p-2 text-sm font-semibold text-ink hover:bg-soft">
                  <span className="grid size-8 place-items-center rounded-lg text-white" style={{ background: deptGradient(x) }}><Icon name={x.icon} className="size-4" /></span>{dn(x)}</Link></li>
              ))}
            </ul>
          </div>
          {!emergency && (
            <p className="rounded-2xl bg-rose-50 p-4 text-sm text-rose-900"><b>Emergency?</b> Call <a className="font-bold underline" href={telHref(C.emergencyPhone)}>{C.emergencyPhone}</a> or 108.</p>
          )}
        </aside>
      </div>
    </>
  );
}
