import type { ReactNode } from 'react';
import { Link } from './LocalLink';
import { ArrowRight, CalendarCheck } from 'lucide-react';
import { Reveal } from './Reveal';
import { FacadeScene } from './FacadeScene';
import { Seal } from './Seal';
import { useI18n } from '../i18n';

/** Bandeau d'appel à l'action des pages secondaires : même scène 3D que l'accueil. */
export function CtaBand({
  image = 'casa-facade-2',
  title,
  text,
}: {
  image?: string;
  title?: ReactNode;
  text?: string;
}) {
  const { t } = useI18n();
  return (
    <FacadeScene id="cta-final" labelledBy="cta-final-title" image={image}>
      <Reveal effect="3d" className="container s-final__content">
        <Seal className="s-final__seal" />
        <p className="eyebrow eyebrow--light eyebrow--plain justify-center">{t.home.final.eyebrow}</p>
        <h2 id="cta-final-title" className="display display--light h2">
          {title ?? (
            <>
              {t.home.final.title1} <em>{t.home.final.title2}</em>
            </>
          )}
        </h2>
        <p>{text ?? t.casa.cta.title1 + ' ' + t.casa.cta.title2}</p>
        <div className="s-final__actions">
          <Link to="/reservation" className="btn btn--primary">
            <CalendarCheck aria-hidden="true" /> {t.common.reserveTable}
          </Link>
          <Link to="/contact" className="btn btn--ghost">
            {t.home.final.cta2} <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </Reveal>
    </FacadeScene>
  );
}
