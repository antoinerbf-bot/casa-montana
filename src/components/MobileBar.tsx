import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Wine, CalendarCheck, Navigation } from 'lucide-react';
import { mapsDirectionsUrl } from '../lib/business';
import { setConsent, track } from '../lib/analytics';
import { useI18n } from '../i18n';

/** Barre de conversion mobile : pouce-friendly, respecte les zones de sécurité iOS. */
export function MobileBar() {
  const { t } = useI18n();
  return (
    <nav className="mobile-bar" aria-label={t.common.quickActions}>
      <div className="mobile-bar__inner">
        <Link to="/la-carte">
          <Wine aria-hidden="true" /> {t.nav.carte}
        </Link>
        <Link to="/reservation" className="is-primary">
          <CalendarCheck aria-hidden="true" /> {t.common.reserve}
        </Link>
        <a href={mapsDirectionsUrl} target="_blank" rel="noopener noreferrer" onClick={() => track('directions_click', { from: 'mobile_bar' })}>
          <Navigation aria-hidden="true" /> {t.common.directions}
        </a>
      </div>
    </nav>
  );
}

/** Bandeau de consentement minimal : la mesure d'audience reste désactivée sans accord. */
export function ConsentBanner() {
  const { t } = useI18n();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem('cm_consent_v1');
    } catch {
      stored = null;
    }
    if (stored !== 'granted' && stored !== 'denied') setVisible(true);

    const onChange = () => setVisible(false);
    window.addEventListener('cm:consent', onChange);
    return () => window.removeEventListener('cm:consent', onChange);
  }, []);

  if (!visible) return null;

  function choose(value: 'granted' | 'denied') {
    setConsent(value);
    setVisible(false);
  }

  return (
    <div className="consent" role="dialog" aria-label={t.consent.aria}>
      <p>
        {t.consent.text} <Link to="/confidentialite">{t.consent.link}</Link>
      </p>
      <div className="consent__actions">
        <button type="button" onClick={() => choose('denied')}>
          {t.consent.deny}
        </button>
        <button type="button" className="is-primary" onClick={() => choose('granted')}>
          {t.consent.accept}
        </button>
      </div>
    </div>
  );
}
