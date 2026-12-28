import { useEffect, useRef, type ReactNode } from 'react';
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
  const sectionRef = useRef<HTMLElement | null>(null);

  // Profondeur 3D : la photo et le texte glissent à des vitesses différentes
  // avec le pointeur et le défilement (désactivé si reduced-motion).
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    const updateScroll = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const h = rect.height || 1;
      const p = Math.min(1, Math.max(0, -rect.top / h));
      el.style.setProperty('--sy', `${(p * 48).toFixed(1)}px`);
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(updateScroll);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    updateScroll();

    let onMove: ((e: PointerEvent) => void) | null = null;
    const onLeave = () => {
      el.style.setProperty('--mx', '0');
      el.style.setProperty('--my', '0');
    };
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      onMove = (e: PointerEvent) => {
        const rect = el.getBoundingClientRect();
        const mx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        const my = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        el.style.setProperty('--mx', Math.max(-1, Math.min(1, mx)).toFixed(3));
        el.style.setProperty('--my', Math.max(-1, Math.min(1, my)).toFixed(3));
      };
      el.addEventListener('pointermove', onMove, { passive: true });
      el.addEventListener('pointerleave', onLeave);
    }

    return () => {
      window.removeEventListener('scroll', onScroll);
      if (onMove) el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  const marquee = [...t.home.marquee, ...t.home.marquee, ...t.home.marquee];

  return (
    <>
    <section className="page-hero" ref={sectionRef}>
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
    <div className="marquee page-marquee" aria-hidden="true">
      <div className="marquee__track">
        {marquee.map((word, i) => (
          <span key={`${word}-${i}`} className="marquee__item">
            {word} <i>✦</i>
          </span>
        ))}
      </div>
    </div>
    </>
  );
}
