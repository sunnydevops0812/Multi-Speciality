// Tiny client router: real URLs (each page is prerendered to its own index.html for Google),
// instant in-app navigation with history.pushState, scroll restoration and a top progress bar.
import { createContext, useCallback, useContext, useEffect, useState, type AnchorHTMLAttributes, type MouseEvent, type ReactNode } from 'react';

export const norm = (p: string) => {
  const path = p.split(/[?#]/)[0] || '/';
  return path.endsWith('/') ? path : path + '/';
};

type Loc = { path: string; search: string };
type Router = Loc & { navigate: (to: string, opts?: { replace?: boolean }) => void; navKey: number };
const Ctx = createContext<Router>({ path: '/', search: '', navigate: () => {}, navKey: 0 });

export function RouterProvider({ url, children }: { url?: string; children: ReactNode }) {
  const initial: Loc = typeof window !== 'undefined' && !url
    ? { path: norm(location.pathname), search: location.search }
    : { path: norm(url ?? '/'), search: url?.includes('?') ? '?' + url.split('?')[1] : '' };
  const [loc, setLoc] = useState<Loc>(initial);
  const [navKey, setNavKey] = useState(0);

  useEffect(() => {
    const onPop = () => { setLoc({ path: norm(location.pathname), search: location.search }); setNavKey((k) => k + 1); };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((to: string, opts?: { replace?: boolean }) => {
    const u = new URL(to, location.href);
    if (u.origin !== location.origin) { location.href = to; return; }
    const samePage = norm(u.pathname) === norm(location.pathname) && u.search === location.search;
    history[opts?.replace ? 'replaceState' : 'pushState'](null, '', norm(u.pathname) + u.search + u.hash);
    setLoc({ path: norm(u.pathname), search: u.search });
    if (!samePage) setNavKey((k) => k + 1);
    requestAnimationFrame(() => {
      const el = u.hash ? document.getElementById(decodeURIComponent(u.hash.slice(1))) : null;
      if (el) el.scrollIntoView({ behavior: samePage ? 'smooth' : 'auto' });
      else if (!samePage) window.scrollTo(0, 0);
    });
  }, []);

  return <Ctx.Provider value={{ ...loc, navigate, navKey }}>{children}</Ctx.Provider>;
}

export const useRouter = () => useContext(Ctx);
export const useQuery = () => new URLSearchParams(useRouter().search);

/** <a> that navigates in-app for internal links. */
export function Link({ to, onClick, children, ...rest }: { to: string; children: ReactNode } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const { navigate } = useRouter();
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || rest.target) return;
    if (!to.startsWith('/')) return;
    e.preventDefault();
    navigate(to);
  };
  return <a href={to} onClick={handle} {...rest}>{children}</a>;
}
