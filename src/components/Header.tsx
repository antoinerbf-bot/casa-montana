import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Link } from './LocalLink';
import { Logo } from './Logo';
import { ShareButton } from './ShareButton';
import { LanguageSwitcher } from './LanguageSwitcher';
import { stripLang, useI18n } from '../i18n';
import { shortAddress } from '../lib/business';

export const NAV_KEYS: { to: string; key: 'casa' | 'carte' | 'events' | 'galerie' | 'contact' }[] = [
  { to: '/la-casa', key: 'casa' },
  { to: '/la-carte', key: 'carte' },
  { to: '/evenements', key: 'events' },
  { to: '/galerie', key: 'galerie' },
  { to: '/contact', key: 'contact' },
];

const SUB_KEYS: Record<'casa' | 'carte' | 'events' | 'galerie' | 'contact', 'casaSub' | 'carteSub' | 'eventsSub' | 'galerieSub' | 'contactSub'> = {
  casa: 'casaSub',
  carte: 'carteSub',
  events: 'eventsSub',
  galerie: 'galerieSub',
  contact: 'contactSub',
};

export function Header() {
  const { pathname } = useLocation();
  const basePath = stripLang(pathname);
  const { t } = useI18n();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.classList.toggle('no-scroll', open);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('no-scroll');
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const isActive = (to: string) => basePath === to || basePath.startsWith(to + '/');

  return (
    <>
      <header className={`site-head ${scrolled || open ? 'is-solid' : ''} ${open ? 'is-menu-open' : ''}`}>
        <div className="container site-head__inner">
          <Logo variant={scrolled || open ? 'dark' : 'light'} compact />
          <nav className="site-nav" aria-label={t.common.mainNav}>
            {NAV_KEYS.map((l) => (
              <Link key={l.to} to={l.to} className={`site-nav__link ${isActive(l.to) ? 'is-active' : ''}`} aria-current={isActive(l.to) ? 'page' : undefined}>
                {t.nav[l.key]}
              </Link>
            ))}
          </nav>
          <div className="head-actions">
            <LanguageSwitcher />
            <ShareButton className="head-share" />
            <Link to="/reservation" className="btn btn--primary btn--sm head-cta">
              {t.common.reserve}
            </Link>
            <button
              type="button"
              className="nav-burger"
              aria-label={open ? t.common.menuClose : t.common.menuOpen}
              aria-expanded={open}
              aria-controls="nav-panel"
              onClick={() => setOpen((v) => !v)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      <div className={`nav-backdrop ${open ? 'is-open' : ''}`} onClick={() => setOpen(false)} aria-hidden="true" />

      <nav id="nav-panel" className={`nav-panel ${open ? 'is-open' : ''}`} aria-label={t.common.mobileNav} aria-hidden={!open} inert={!open}>
        <Link to="/" className={`nav-panel__link ${basePath === '/' ? 'is-active' : ''}`} onClick={() => setOpen(false)}>
          {t.nav.home} <small>{t.nav.homeSub}</small>
        </Link>
        {NAV_KEYS.map((l) => (
          <Link key={l.to} to={l.to} className={`nav-panel__link ${isActive(l.to) ? 'is-active' : ''}`} onClick={() => setOpen(false)}>
            {t.nav[l.key]} <small>{t.nav[SUB_KEYS[l.key]]}</small>
          </Link>
        ))}
        <Link to="/reservation" className="nav-panel__link" onClick={() => setOpen(false)}>
          {t.common.reserve} <small>{t.nav.reserveSub}</small>
        </Link>
        <div className="nav-panel__foot">
          <span>{shortAddress}</span>
          <span>{t.nav.closedLine}</span>
          <div className="nav-panel__lang">
            <LanguageSwitcher variant="panel" />
          </div>
          <div className="btn-row">
            <Link to="/reservation" className="btn btn--primary btn--sm" onClick={() => setOpen(false)}>
              {t.common.reserveTable}
            </Link>
            <Link to="/contact" className="btn btn--outline-light btn--sm" onClick={() => setOpen(false)}>
              {t.common.directions}
            </Link>
          </div>
        </div>
      </nav>
    </>
  );
}

