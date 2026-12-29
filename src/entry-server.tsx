import { StrictMode } from 'react';
import { renderToPipeableStream } from 'react-dom/server';
import { Writable } from 'node:stream';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import { LanguageProvider } from './i18n';
import { ROUTES, renderHeadTags, DEFAULT_SITE_URL, SEO_LANGS, localizedRoutePath } from './seo';

/**
 * Rend une route en HTML complet. Les pages sont chargées à la demande
 * (React.lazy) : le rendu en flux attend que tous les morceaux soient prêts
 * avant de résoudre, ce qui donne un HTML complet pour le prérendu et le SEO.
 */
export function render(url: string): Promise<string> {
  return new Promise((resolve, reject) => {
    let html = '';
    let settled = false;
    const sink = new Writable({
      write(chunk, _encoding, callback) {
        html += String(chunk);
        callback();
      },
      final(callback) {
        callback();
        if (!settled) {
          settled = true;
          resolve(html);
        }
      },
    });
    const { pipe, abort } = renderToPipeableStream(
      <StrictMode>
        <MemoryRouter initialEntries={[url]}>
          <LanguageProvider>
            <App />
          </LanguageProvider>
        </MemoryRouter>
      </StrictMode>,
      {
        onAllReady() {
          pipe(sink);
        },
        onShellError(error) {
          if (!settled) {
            settled = true;
            reject(error);
          }
        },
        onError(error) {
          console.error('Erreur de rendu SSR :', error);
        },
      },
    );
    setTimeout(() => abort(), 15000);
  });
}

export { ROUTES, renderHeadTags, DEFAULT_SITE_URL, SEO_LANGS, localizedRoutePath };
