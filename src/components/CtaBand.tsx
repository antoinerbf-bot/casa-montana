import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck } from 'lucide-react';
import { Pic } from './Pic';
import { Parallax } from './Parallax';
import { Reveal } from './Reveal';
import { useI18n } from '../i18n';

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
    <section className="s-final" aria-labelledby="cta-final-title">
      <Parallax className="s-final__media" speed={34}>
        <Pic name={image} alt="" sizes="100vw" />
      </Parallax>
      <Reveal effect="3d" className="container s-final__content">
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
    </section>
  );
}
