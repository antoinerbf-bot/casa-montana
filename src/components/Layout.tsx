import { useEffect, type ReactNode } from 'react';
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
      <main id="contenu">{children}</main>
      <Footer />
      <MobileBar />
      <ConsentBanner />
    </>
  );
}
