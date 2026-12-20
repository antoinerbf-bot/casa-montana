import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import { LanguageProvider } from './i18n';
import { ROUTES, renderHeadTags, DEFAULT_SITE_URL } from './seo';

export function render(url: string): string {
  return renderToString(
    <StrictMode>
      <LanguageProvider>
        <MemoryRouter initialEntries={[url]}>
          <App />
        </MemoryRouter>
      </LanguageProvider>
    </StrictMode>,
  );
}

export { ROUTES, renderHeadTags, DEFAULT_SITE_URL };
