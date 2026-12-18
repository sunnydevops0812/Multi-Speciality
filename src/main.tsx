import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { norm } from './lib/router';
import { resolve } from './routes';

const root = document.getElementById('root')!;
const app = <StrictMode><App /></StrictMode>;
// Built pages are prerendered → hydrate, but only if the HTML was made for this URL
// (a server that answers unknown URLs with another page's HTML gets a clean render instead).
const here = norm(location.pathname);
const made = root.dataset.path;
const matches = made === here || (made === '/404/' && !!resolve(here).notFound);
if (root.hasChildNodes() && matches) hydrateRoot(root, app);
else { root.textContent = ''; createRoot(root).render(app); }
