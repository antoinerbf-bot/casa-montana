import { useEffect, useRef, useState, type ReactNode } from 'react';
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

/** Rideau d'ouverture : le médaillon et le nom s'affichent une fois par session, puis le rideau se lève. */
function BrandIntro() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [out, setOut] = useState(false);
  useEffect(() => {
    let seen = true;
    try {
      seen = window.sessionStorage.getItem('cm_intro_v1') === '1';
      if (!seen) window.sessionStorage.setItem('cm_intro_v1', '1');
    } catch {
      seen = true;
    }
    if (seen) return;
    setOpen(true);
    const t1 = window.setTimeout(() => setOut(true), 1150);
    const t2 = window.setTimeout(() => setOpen(false), 1750);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);
  if (!open) return null;
  return (
    <div className={`brand-intro ${out ? 'is-out' : ''}`} aria-hidden="true" onClick={() => setOpen(false)}>
      <div className="brand-intro__inner">
        <span className="brand-intro__glow" />
        <img className="brand-intro__logo" src="/brand/logo-640.png" alt="" width={640} height={640} />
        <p className="brand-intro__name">Casa Montana</p>
        <p className="brand-intro__sub">{t.home.hero.eyebrow}</p>
      </div>
    </div>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  useDocumentSeo();
  const { t } = useI18n();
  return (
    <>
      <BrandIntro />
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
