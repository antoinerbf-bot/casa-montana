import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';

interface LogoProps {
  variant?: 'light' | 'dark';
  className?: string;
  compact?: boolean;
}

/**
 * Logo provisoire : photographie recadrée de l'enseigne originale (IMG_5158.jpeg).
 * À remplacer par le fichier vectoriel officiel avant mise en ligne (public/brand/).
 */
export function Logo({ variant = 'light', className = '', compact = false }: LogoProps) {
  const { t } = useI18n();
  return (
    <Link to="/" className={`brand brand--${variant} ${compact ? 'brand--compact' : ''} ${className}`.trim()} aria-label={t.common.brandHome}>
      <img
        className="brand__mark"
        src={compact ? '/brand/logo-160.png' : '/brand/logo-320.png'}
        alt=""
        width={compact ? 40 : 52}
        height={compact ? 49 : 63}
      />
      <span className="brand__text">
        <span className="brand__name">Casa Montana</span>
        {!compact && <span className="brand__sub">Aperitivo Italiano · Wavre</span>}
      </span>
    </Link>
  );
}
