// Route table: page component + SEO title/description + structured data for every URL.
import type { ReactNode } from 'react';
import Home from './pages/Home';
import BookPage from './pages/Book';
import { DepartmentPage, DepartmentsPage } from './pages/Departments';
import { DoctorPage, DoctorsPage } from './pages/Doctors';
import { ArticlePage, BlogPage } from './pages/Blog';
import { AboutPage, CareersPage, ContactPage, InsurancePage, LegalPage, LocationsPage, NotFoundPage, PackagesPage } from './pages/Pages';
import { C, H, articles, branchAddress, branches, departments, deptBySlug, doctors, faqs, fill, site } from './lib/site';

export type Route = { el: ReactNode; title: string; description: string; jsonld?: object[]; notFound?: boolean };

const base = (site.siteUrl ?? '').replace(/\/$/, '');
const crumbs = (items: [string, string][]) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: base + path })),
});
const hospitalLd = {
  '@context': 'https://schema.org', '@type': 'Hospital', name: H.name, url: base + '/', telephone: C.phone,
  ...(C.email ? { email: C.email } : {}),
  medicalSpecialty: departments.map((d) => d.name),
  availableService: departments.map((d) => ({ '@type': 'MedicalSpecialty', name: d.name })),
  address: { '@type': 'PostalAddress', streetAddress: branchAddress(branches[0]!), addressLocality: 'Hyderabad', addressRegion: 'Telangana', addressCountry: 'IN' },
  department: branches.slice(1).map((b) => ({ '@type': 'MedicalClinic', name: `${H.name} — ${b.area}`, address: { '@type': 'PostalAddress', streetAddress: branchAddress(b), addressLocality: 'Hyderabad', addressCountry: 'IN' } })),
};
const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: fill(f.a) } })) };

const S = (title: string) => `${title} | ${H.name}`;

export function resolve(path: string): Route {
  const p = path.split('/').filter(Boolean);
  const [a, b] = p;
  if (!a) return { el: <Home />, title: `${H.name} — Hyderabad | 24×7 Emergency, ${departments.length} Specialities`, description: H.intro, jsonld: [hospitalLd, faqLd] };
  if (a === 'departments' && !b) return { el: <DepartmentsPage />, title: S('Departments & Specialities'), description: `${departments.length} specialities at ${H.name}: ${departments.slice(0, 6).map((d) => d.name).join(', ')} and more.`, jsonld: [crumbs([['Home', '/'], ['Departments', '/departments/']])] };
  if (a === 'departments' && b) {
    const d = deptBySlug(b);
    if (d) return { el: <DepartmentPage d={d} />, title: S(`${d.name} in Hyderabad`), description: `${d.short} ${d.conditions.slice(0, 4).join(', ')} and more. Book at ${H.name}.`,
      jsonld: [crumbs([['Home', '/'], ['Departments', '/departments/'], [d.name, `/departments/${d.slug}/`]]), { '@context': 'https://schema.org', '@type': 'MedicalWebPage', name: d.name, about: { '@type': 'MedicalSpecialty', name: d.name }, url: `${base}/departments/${d.slug}/` }] };
  }
  if (a === 'doctors' && !b) return { el: <DoctorsPage />, title: S('Find a Doctor'), description: `Search specialists at ${H.name} by department, location and language, and book an appointment.` };
  if (a === 'doctors' && b) {
    const d = doctors.find((x) => x.id === b);
    if (d) {
      const dept = deptBySlug(d.department);
      return { el: <DoctorPage d={d} />, title: S(d.name ? `${d.name}${dept ? ` — ${dept.name}` : ''}` : `${dept?.name ?? 'Doctor'} specialist`),
        description: `${d.name ?? 'Doctor'}${d.qualification ? `, ${d.qualification}` : ''}${dept ? ` — ${dept.name}` : ''} at ${H.name}. Book an appointment online.`,
        jsonld: d.name ? [{ '@context': 'https://schema.org', '@type': 'Physician', name: d.name, medicalSpecialty: dept?.name, worksFor: { '@type': 'Hospital', name: H.name } }] : undefined };
    }
  }
  if (a === 'book') return { el: <BookPage />, title: S('Book an Appointment'), description: `Book an appointment at ${H.name} in under a minute — choose location, department, doctor and time.` };
  if (a === 'packages') return { el: <PackagesPage />, title: S('Health Check-up Packages'), description: `Preventive health check-up packages at ${H.name}: ${site.packages.map((x) => x.name).join(', ')}.` };
  if (a === 'insurance') return { el: <InsurancePage />, title: S('Insurance & Cashless Treatment'), description: `How cashless treatment works at ${H.name}, insurers and TPAs, and documents to bring.` };
  if (a === 'locations') return { el: <LocationsPage />, title: S('Locations & Timings'), description: `${H.name} locations in Hyderabad: ${branches.map((x) => x.area).join(', ')}. Timings, directions and phone numbers.` };
  if (a === 'about') return { el: <AboutPage />, title: S('About Us'), description: H.intro };
  if (a === 'careers') return { el: <CareersPage />, title: S('Careers'), description: `Jobs at ${H.name} — doctors, nurses and staff. Apply online.` };
  if (a === 'contact') return { el: <ContactPage />, title: S('Contact Us'), description: `Contact ${H.name}: emergency ${C.emergencyPhone}, appointments ${C.phone}, WhatsApp and locations.`, jsonld: [faqLd] };
  if (a === 'blog' && !b) return { el: <BlogPage />, title: S('Health Library'), description: `Health tips and guides from the doctors at ${H.name}.` };
  if (a === 'blog' && b) {
    const art = articles.find((x) => x.slug === b);
    if (art) return { el: <ArticlePage a={art} />, title: S(art.title), description: art.summary,
      jsonld: [{ '@context': 'https://schema.org', '@type': 'MedicalWebPage', headline: art.title, description: art.summary, datePublished: art.date, publisher: { '@type': 'Hospital', name: H.name }, ...(art.reviewedBy ? { reviewedBy: { '@type': 'Physician', name: art.reviewedBy } } : {}) }] };
  }
  if (a === 'privacy') return { el: <LegalPage kind="privacy" />, title: S('Privacy Policy'), description: `How ${H.name} handles your personal data.` };
  if (a === 'terms') return { el: <LegalPage kind="terms" />, title: S('Terms of Use'), description: `Terms of use for the ${H.name} website.` };
  return { el: <NotFoundPage />, title: S('Page not found'), description: H.intro, notFound: true };
}

/** Every URL to prerender. */
export const ALL_PATHS = [
  '/', '/departments/', ...departments.map((d) => `/departments/${d.slug}/`), '/doctors/', ...doctors.map((d) => `/doctors/${d.id}/`),
  '/book/', '/packages/', '/insurance/', '/locations/', '/about/', '/careers/', '/contact/', '/blog/', ...articles.map((a) => `/blog/${a.slug}/`),
  '/privacy/', '/terms/',
];
