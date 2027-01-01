import type { CSSProperties } from 'react';
import { Pic } from './Pic';
import { useI18n } from '../i18n';

// Photos réelles de la Casa, déjà présentes dans la galerie : la pellicule défile
// en continu (deux groupes identiques pour une boucle sans raccord).
const REEL_PHOTOS = [
  'spritz-red',
  'people-laugh',
  'casa-lamps',
  'music-guitar',
  'antipasti-table',
  'people-trio',
  'casa-terrace',
  'cocktail-pour',
  'people-applause',
  'music-dj',
];

export function PhotoReel() {
  const { t } = useI18n();
  const photo = (name: string) => t.photos[name] ?? { caption: '', alt: '' };
  return (
    <section className="reel" aria-hidden="true" data-chapter>
      <div className="reel__track">
        {[0, 1].map((group) => (
          <div className="reel__group" key={group}>
            {REEL_PHOTOS.map((name, i) => (
              <figure className="reel__card" key={`${group}-${name}`} style={{ '--rot': `${i % 2 ? 1.4 : -1.8}deg` } as CSSProperties}>
                <Pic name={name} alt="" sizes="(max-width: 760px) 44vw, 22vw" />
                <figcaption>{photo(name).caption}</figcaption>
              </figure>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
