import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Pic } from './Pic';
import { ShareButton } from './ShareButton';
import { ChevronRight } from 'lucide-react';
import { useI18n } from '../i18n';

interface PageHeroProps {
  image: string;
  alt: string;
  title: ReactNode;
  sub?: ReactNode;
  crumb?: string;
  sizes?: string;
}

export function PageHero({ image, alt, title, sub, crumb, sizes = '100vw' }: PageHeroProps) {
  const { t } = useI18n();
  return (
    <section className="page-hero">
      <div className="page-hero__media parallax-hero" aria-hidden="true">
        <Pic name={image} alt={alt} sizes={sizes} priority />
      </div>
      <div className="container page-hero__content">
        <p className="page-hero__crumb">
          <Link to="/">{t.common.home}</Link> <ChevronRight width={12} height={12} className="inline-block align-middle" aria-hidden="true" /> {crumb ?? ''}
        </p>
        <h1 className="page-hero__title">{title}</h1>
        {sub && <p className="page-hero__sub">{sub}</p>}
        <div className="mt-6">
          <ShareButton className="btn btn--ghost btn--sm" showLabel label={t.common.sendToFriend} />
        </div>
      </div>
    </section>
  );
}
