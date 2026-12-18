import { Icon } from '../components/Icon';
import { deptGradient } from '../components/Cards';
import { PageHero, Val } from '../components/ui';
import { Link } from '../lib/router';
import { useI18n } from '../lib/i18n';
import { C, articles, deptBySlug, fmtDate, telHref, type Article } from '../lib/site';

export function ArticleCard({ a, i = 0 }: { a: Article; i?: number }) {
  const d = deptBySlug(a.department);
  return (
    <Link to={`/blog/${a.slug}/`} className={`lift reveal ${['', 'reveal-2', 'reveal-3'][i % 3]} group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white`}>
      <div className="relative h-40 overflow-hidden" style={{ background: d ? deptGradient(d) : 'var(--c-primary)' }}>
        <Icon name={d?.icon ?? 'book'} className="absolute -bottom-6 -right-6 size-40 text-white/20 transition-transform duration-700 group-hover:rotate-12 group-hover:scale-110" />
        <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-ink">{d?.name ?? 'Health'}</span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold text-muted">{fmtDate(a.date)} · {a.minutes} min read</p>
        <h3 className="mt-2 text-lg font-bold leading-snug text-ink group-hover:text-primary">{a.title}</h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{a.summary}</p>
        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-primary">Read<Icon name="arrow" className="size-4 transition-transform group-hover:translate-x-1" /></span>
      </div>
    </Link>
  );
}

export function BlogPage() {
  const { t } = useI18n();
  return (
    <>
      <PageHero title={t('blog')} icon="book" crumbs={[{ label: t('home'), to: '/' }, { label: t('blog') }]} intro="Simple, reliable health information from our doctors. Always consult a doctor for advice about your own health." />
      <section className="wrap py-14 md:py-20">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{articles.map((a, i) => <ArticleCard key={a.slug} a={a} i={i} />)}</div>
      </section>
    </>
  );
}

export function ArticlePage({ a }: { a: Article }) {
  const { t } = useI18n();
  const d = deptBySlug(a.department);
  const more = articles.filter((x) => x.slug !== a.slug).slice(0, 2);
  return (
    <>
      <PageHero title={a.title} icon={d?.icon ?? 'book'} crumbs={[{ label: t('home'), to: '/' }, { label: t('blog'), to: '/blog/' }, { label: a.title }]}>
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/75">
          <span>{fmtDate(a.date)}</span><span>{a.minutes} min read</span>
          <span className="flex items-center gap-1.5"><Icon name="shield" className="size-4" />Medically reviewed by: <Val v={a.reviewedBy} label="Doctor name" /></span>
        </p>
      </PageHero>
      <div className="wrap grid gap-10 py-12 md:py-16 lg:grid-cols-[1fr_300px]">
        <article className="prose-a max-w-3xl">
          <p className="text-xl font-medium leading-relaxed text-ink">{a.summary}</p>
          {a.body.map(([kind, ...rest], i) =>
            kind === 'h' ? <h2 key={i} className="reveal">{rest[0]}</h2>
            : kind === 'ul' ? <ul key={i} className="reveal">{rest.map((x) => <li key={x}>{x}</li>)}</ul>
            : <p key={i} className="reveal">{rest[0]}</p>)}
          <p className="mt-10 rounded-2xl bg-surface p-4 text-sm text-muted">This article is general information, not medical advice. For your own health, please consult a doctor. In an emergency call 108.</p>
        </article>
        <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
          {d && (
            <div className="rounded-3xl p-6 text-white" style={{ background: deptGradient(d) }}>
              <Icon name={d.icon} className="size-9" />
              <p className="mt-3 text-lg font-extrabold">Talk to our {d.name} team</p>
              <Link to={`/book/?dept=${d.slug}`} className="btn mt-4 w-full bg-white text-primary">{t('book')}</Link>
            </div>
          )}
          <a href={telHref(C.emergencyPhone)} className="flex items-center gap-3 rounded-3xl bg-rose-50 p-5 font-bold text-danger"><Icon name="siren" className="size-6" />{t('emergency')}: {C.emergencyPhone}</a>
          {more.map((x) => (
            <Link key={x.slug} to={`/blog/${x.slug}/`} className="lift block rounded-2xl border border-line p-4">
              <p className="text-xs font-semibold text-muted">{x.minutes} min read</p>
              <p className="mt-1 font-bold text-ink">{x.title}</p>
            </Link>
          ))}
        </aside>
      </div>
    </>
  );
}
