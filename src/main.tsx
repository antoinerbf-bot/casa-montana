import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App, { ROUTE_LOADERS } from './App';
import { LanguageProvider } from './i18n';
import './styles/app.css';

async function start() {
  const container = document.getElementById('root');
  if (!container) return;
  // La page est découpée par route : on charge le fichier de la route courante
  // avant d'hydrater le HTML prérendu, pour que le contenu reste identique.
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  const load = ROUTE_LOADERS[path] ?? ROUTE_LOADERS['/404'];
  try {
    await load();
  } catch {
    /* le chargement à la demande réessaiera au rendu */
  }
  const app = (
    <StrictMode>
      <LanguageProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </LanguageProvider>
    </StrictMode>
  );
  if (container.hasChildNodes()) {
    hydrateRoot(container, app);
  } else {
    createRoot(container).render(app);
  }
}

void start();
