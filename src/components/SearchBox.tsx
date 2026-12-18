// Live search with keyboard support. Used in the hero and in the header search panel.
import { useId, useState, type KeyboardEvent } from 'react';
import { Icon } from './Icon';
import { useRouter } from '../lib/router';
import { useI18n } from '../lib/i18n';
import { search } from '../lib/search';

export function SearchBox({ big = false, autoFocus = false, onDone }: { big?: boolean; autoFocus?: boolean; onDone?: () => void }) {
  const { t } = useI18n();
  const { navigate } = useRouter();
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const [focus, setFocus] = useState(false);
  const id = useId();
  const hits = search(q);
  const go = (to: string) => { setQ(''); onDone?.(); navigate(to); };
  const key = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, hits.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    if (e.key === 'Enter' && hits[active]) { e.preventDefault(); go(hits[active]!.to); }
    if (e.key === 'Escape') { setQ(''); onDone?.(); }
  };
  const open = focus && q.trim().length > 0;
  return (
    <div className="relative">
      <div className={`flex items-center gap-3 rounded-2xl bg-white text-ink shadow-xl ring-1 ring-black/5 transition focus-within:ring-4 focus-within:ring-accent/30 ${big ? 'p-2 pl-5' : 'p-1.5 pl-4'}`}>
        <Icon name="search" className={`${big ? 'size-6' : 'size-5'} shrink-0 text-primary`} />
        <label htmlFor={id} className="sr-only">Search</label>
        <input
          id={id} value={q} autoFocus={autoFocus} autoComplete="off" role="combobox" aria-expanded={open} aria-controls={`${id}-list`}
          onChange={(e) => { setQ(e.target.value); setActive(0); }} onKeyDown={key}
          onFocus={() => setFocus(true)} onBlur={() => setTimeout(() => setFocus(false), 150)}
          placeholder={t('search')}
          className={`min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted ${big ? 'py-2.5 text-[17px]' : 'py-2 text-[16px]'}`}
        />
        {big && <span className="btn btn-primary hidden !py-3 sm:inline-flex" aria-hidden="true"><Icon name="search" className="size-4" />Search</span>}
      </div>
      {open && (
        <ul id={`${id}-list`} role="listbox" className="drop absolute inset-x-0 top-full z-50 mt-2 max-h-[60vh] overflow-auto rounded-2xl bg-white p-2 text-ink shadow-2xl ring-1 ring-line">
          {hits.length ? hits.map((h, i) => (
            <li key={h.label + h.to} role="option" aria-selected={i === active}>
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => go(h.to)} onMouseEnter={() => setActive(i)}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left ${i === active ? 'bg-soft' : ''}`}>
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-soft text-primary"><Icon name={h.icon} className="size-5" /></span>
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{h.label}</span>
                  <span className="block truncate text-xs text-muted">{h.sub}</span>
                </span>
                <Icon name="arrow" className="ml-auto size-4 shrink-0 text-muted" />
              </button>
            </li>
          )) : (
            <li className="px-3 py-4 text-sm text-muted">No matches. Try “knee”, “fever”, “MRI” or “heart”.</li>
          )}
        </ul>
      )}
    </div>
  );
}
