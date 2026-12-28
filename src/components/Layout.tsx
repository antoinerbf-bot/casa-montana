import { useEffect, useRef, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { MobileBar, ConsentBanner } from './MobileBar';
import { ScrollProgress } from './ScrollProgress';
import { useDocumentSeo } from './Seo';
import { useI18n } from '../i18n';

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const id = hash.slice(1);
      window.setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        else window.scrollTo(0, 0);
      }, 60);
      return;
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

/** Transition de page en 3D : chaque nouvelle page entre en perspective.
 * Pas d'animation au premier chargement (le HTML pré-rendu s'affiche tout de suite).
 */
function PageTransition({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const loads = useRef(0);
  useEffect(() => {
    loads.current += 1;
  }, [pathname]);
  return (
    <main id="contenu" key={pathname} className={loads.current > 0 ? 'page-enter' : undefined}>
      {children}
    </main>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  useDocumentSeo();
  const { t } = useI18n();
  return (
    <>
      <ScrollProgress />
      <ScrollManager />
      <a className="skip-link" href="#contenu">
        {t.common.skip}
      </a>
      <Header />
      <PageTransition>{children}</PageTransition>
      <Footer />
      <MobileBar />
      <ConsentBanner />
    </>
  );
}
