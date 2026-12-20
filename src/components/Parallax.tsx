import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

interface ParallaxProps {
  children: ReactNode;
  className?: string;
  /** Amplitude en pixels (positif : l'image monte plus lentement que le scroll). */
  speed?: number;
  as?: 'div' | 'figure' | 'span';
  style?: CSSProperties;
}

/** Parallaxe douce au défilement : met à jour une variable CSS --parallax
 * consommée par l'image enfant. Désactivée si prefers-reduced-motion.
 */
export function Parallax({ children, className = '', speed = 28, as = 'div', style }: ParallaxProps) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      // Only apply when element is in viewport
      if (rect.bottom < -100 || rect.top > vh + 100) return;
      const progress = (rect.top + rect.height / 2 - vh / 2) / vh; // -1 … 1
      el.style.setProperty('--parallax', `${(-progress * speed).toFixed(2)}px`);
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [speed]);

  const Tag = as as 'div';
  return (
    <Tag ref={ref as React.Ref<HTMLDivElement>} className={`parallax ${className}`.trim()} style={style}>
      {children}
    </Tag>
  );
}