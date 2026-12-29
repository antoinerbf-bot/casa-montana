import { lazy, Suspense, type ComponentType } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';

const loadHome = () => import('./pages/Home');
const loadLaCasa = () => import('./pages/LaCasa');
const loadLaCarte = () => import('./pages/LaCarte');
const loadEvenements = () => import('./pages/Evenements');
const loadGalerie = () => import('./pages/Galerie');
const loadReservation = () => import('./pages/Reservation');
const loadContact = () => import('./pages/Contact');
const loadMentionsLegales = () => import('./pages/MentionsLegales');
const loadConfidentialite = () => import('./pages/Confidentialite');
const loadNotFound = () => import('./pages/NotFound');

/** Une page = un fichier JavaScript chargé à la demande (code splitting par route). */
export const ROUTE_LOADERS: Record<string, () => Promise<{ default: ComponentType }>> = {
  '/': loadHome,
  '/la-casa': loadLaCasa,
  '/la-carte': loadLaCarte,
  '/evenements': loadEvenements,
  '/galerie': loadGalerie,
  '/reservation': loadReservation,
  '/contact': loadContact,
  '/mentions-legales': loadMentionsLegales,
  '/confidentialite': loadConfidentialite,
  '/404': loadNotFound,
};

const Home = lazy(loadHome);
const LaCasa = lazy(loadLaCasa);
const LaCarte = lazy(loadLaCarte);
const Evenements = lazy(loadEvenements);
const Galerie = lazy(loadGalerie);
const Reservation = lazy(loadReservation);
const Contact = lazy(loadContact);
const MentionsLegales = lazy(loadMentionsLegales);
const Confidentialite = lazy(loadConfidentialite);
const NotFound = lazy(loadNotFound);

const PAGES: { path: string; Component: ComponentType }[] = [
  { path: '/', Component: Home },
  { path: '/la-casa', Component: LaCasa },
  { path: '/la-carte', Component: LaCarte },
  { path: '/evenements', Component: Evenements },
  { path: '/galerie', Component: Galerie },
  { path: '/reservation', Component: Reservation },
  { path: '/contact', Component: Contact },
  { path: '/mentions-legales', Component: MentionsLegales },
  { path: '/confidentialite', Component: Confidentialite },
];

// Le français est à la racine ; le néerlandais et l'anglais ont leur propre adresse (/nl, /en).
const PREFIXES = ['', '/nl', '/en'] as const;

export default function App() {
  return (
    <Layout>
      <Suspense fallback={<div className="route-loading" aria-hidden="true" />}>
        <Routes>
          {PREFIXES.flatMap((prefix) =>
            PAGES.map(({ path, Component }) => {
              const full = prefix + (path === '/' ? '' : path) || '/';
              return <Route key={full} path={full} element={<Component />} />;
            }),
          )}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </Layout>
  );
}
