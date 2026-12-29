import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App, { ROUTE_LOADERS } from './App';
import { LanguageProvider, isLang, langFromPath, localizedPath, stripLang } from './i18n';
import './styles/app.css';

async function start() {
  const container = document.getElementById('root');
  if (!container) return;

  // Anciens liens partagés avec ?lang=nl ou ?lang=en : on redirige vers l'adresse propre.
  try {
    const url = new URL(window.location.href);
    const query = url.searchParams.get('lang');
    if (isLang(query) && query !== langFromPath(url.pathname)) {
      url.searchParams.delete('lang');
      const next = localizedPath(stripLang(url.pathname), query) + url.search + url.hash;
      window.history.replaceState(null, '', next);
    }
  } catch {
    /* adresse illisible : on continue */
  }

  // La page est découpée par route : on charge le fichier de la route courante
  // avant d'hydrater le HTML prérendu, pour que le contenu reste identique.
  const basePath = stripLang(window.location.pathname);
  const load = ROUTE_LOADERS[basePath] ?? ROUTE_LOADERS['/404'];
  try {
    await load();
  } catch {
    /* le chargement à la demande réessaiera au rendu */
  }
  const app = (
    <StrictMode>
      <BrowserRouter>
        <LanguageProvider>
          <App />
        </LanguageProvider>
      </BrowserRouter>
    </StrictMode>
  );
  if (container.hasChildNodes()) {
    hydrateRoot(container, app);
  } else {
    createRoot(container).render(app);
  }
}

void start();
