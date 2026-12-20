import { useState } from 'react';
import { MapPin } from 'lucide-react';
import { osmEmbedUrl } from '../lib/business';
import { useI18n } from '../i18n';

/**
 * Carte chargée uniquement après clic : aucune requête tierce ni pénalité de performance au chargement.
 */
export function MapEmbed() {
  const { t } = useI18n();
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="map-box">
      {loaded ? (
        <iframe src={osmEmbedUrl} title={t.map.title} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
      ) : (
        <div className="map-box__placeholder">
          <MapPin aria-hidden="true" color="#9a4326" />
          <span>
            {t.map.line1}
            <br />
            <small>{t.map.line2}</small>
          </span>
          <button type="button" className="btn btn--outline btn--sm" onClick={() => setLoaded(true)}>
            {t.map.button}
          </button>
        </div>
      )}
    </div>
  );
}
