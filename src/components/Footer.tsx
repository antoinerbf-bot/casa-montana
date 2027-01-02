import { Link } from './LocalLink';
import { ArrowRight, Instagram, Facebook, MapPin, Mail, Phone } from 'lucide-react';
import { business, mapsDirectionsUrl, shortAddress } from '../lib/business';
import { track } from '../lib/analytics';
import { ShareButton } from './ShareButton';
import { NAV_KEYS } from './Header';
import { useI18n, fmt } from '../i18n';

export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="site-foot" id="pied-de-page">
      <div className="container">
        <div className="site-foot__top">
          <div>
            <div className="foot-brand">
              <img className="foot-brand__logo" src="/brand/logo-320.png" alt={t.common.logoAlt} width={120} height={120} loading="lazy" />
              <p className="foot-brand__name">
                Casa <em>Montana</em>
              </p>
            </div>
            <p className="foot-signature">{t.footer.signature}</p>
          </div>
          <div className="foot-cta">
            <p>{t.footer.ctaText}</p>
            <div className="btn-row">
              <Link to="/reservation" className="btn btn--primary">
                {t.footer.ctaReserve} <ArrowRight aria-hidden="true" />
              </Link>
              <Link to="/la-carte" className="btn btn--outline-light">
                {t.footer.ctaMenu}
              </Link>
            </div>
          </div>
        </div>

        <div className="site-foot__cols">
          <div className="foot-col">
            <h4>{t.footer.findUs}</h4>
            <p>
              {business.name}
              <br />
              {shortAddress}
              <br />
              {business.address.country}
            </p>
            <p>
              <a href={mapsDirectionsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1" onClick={() => track('directions_click', { from: 'footer' })}>
                <MapPin width={14} height={14} aria-hidden="true" /> {t.common.directions}
              </a>
              {business.phone && (
                <>
                  <br />
                  <a href={`tel:${business.phone.replace(/\s+/g, '')}`} className="inline-flex items-center gap-1">
                    <Phone width={14} height={14} aria-hidden="true" /> {business.phone}
                  </a>
                </>
              )}
              {business.email && (
                <>
                  <br />
                  <a href={`mailto:${business.email}`} className="inline-flex items-center gap-1">
                    <Mail width={14} height={14} aria-hidden="true" /> {business.email}
                  </a>
                </>
              )}
            </p>
          </div>
          <div className="foot-col">
            <h4>{t.footer.hoursTitle}</h4>
            <p>
              {t.footer.hoursLines.map((line) => (
                <span key={line}>
                  {line}
                  <br />
                </span>
              ))}
            </p>
          </div>
          <div className="foot-col">
            <h4>{t.footer.explore}</h4>
            <ul>
              {NAV_KEYS.map((l) => (
                <li key={l.to}>
                  <Link to={l.to}>{t.nav[l.key]}</Link>
                </li>
              ))}
              <li>
                <Link to="/reservation">{t.footer.reserve}</Link>
              </li>
            </ul>
          </div>
          <div className="foot-col">
            <h4>{t.footer.follow}</h4>
            <div className="foot-social">
              <a href={business.social.instagram} target="_blank" rel="noopener noreferrer" onClick={() => track('instagram_click', { from: 'footer' })}>
                <Instagram aria-hidden="true" /> Instagram
              </a>
              <a href={business.social.facebook} target="_blank" rel="noopener noreferrer">
                <Facebook aria-hidden="true" /> Facebook
              </a>
              <ShareButton className="text-link" label={t.common.sharePage} showLabel />
            </div>
            <p className="mt-3 text-[0.78rem] opacity-80">{fmt(t.footer.photosCredit, { name: business.credits.photos })}</p>
          </div>
        </div>

        <div className="site-foot__bottom">
          <p>
            © {new Date().getFullYear()} {business.name} · {business.company} · {business.enterpriseNumber}
          </p>
          <div className="site-foot__legal">
            <Link to="/mentions-legales">{t.footer.legal}</Link>
            <Link to="/confidentialite">{t.footer.privacy}</Link>
            {business.credits.design && <span>{fmt(t.footer.designedBy, { name: business.credits.design })}</span>}
          </div>
        </div>
      </div>
    </footer>
  );
}
