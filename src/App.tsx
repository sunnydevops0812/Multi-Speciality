import { useEffect } from 'react';
import { Layout } from './components/Layout';
import { I18nProvider } from './lib/i18n';
import { RouterProvider, useRouter } from './lib/router';
import { resolve } from './routes';

function Page() {
  const { path } = useRouter();
  const r = resolve(path);
  useEffect(() => {
    document.title = r.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', r.description);
  }, [r.title, r.description]);
  return <Layout>{r.el}</Layout>;
}

export default function App({ url }: { url?: string }) {
  return (
    <RouterProvider url={url}>
      <I18nProvider>
        <Page />
      </I18nProvider>
    </RouterProvider>
  );
}
