import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

interface TiltProps {
  children: ReactNode;
  className?: string;
  /** Inclinaison maximale en degrés. */
  max?: number;
  /** Élévation 3D en pixels. */
  lift?: number;
  as?: 'div' | 'figure';
  style?: CSSProperties;
  /** Reflet lumineux qui suit le pointeur sur la carte. */
  glare?: boolean;
}

/** Effet 3D au survol : la carte s'incline vers le curseur avec une légère élévation,
 * une ombre portée et un reflet lumineux (classe .tilt__glare).
 * Actif uniquement sur les appareils à pointeur fin et sans reduced-motion.
 */
export function Tilt({ children, className = '', max = 6, lift = 12, as = 'div', style, glare = true }: TiltProps) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduced) return;

    let raf = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const apply = () => {
      raf = 0;
      currentX += (targetX - currentX) * 0.15;
      currentY += (targetY - currentY) * 0.15;
      el.style.setProperty('--tilt-x', `${currentX.toFixed(2)}deg`);
      el.style.setProperty('--tilt-y', `${currentY.toFixed(2)}deg`);
      if (Math.abs(targetX - currentX) > 0.02 || Math.abs(targetY - currentY) > 0.02) {
        raf = window.requestAnimationFrame(apply);
      }
    };
    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(apply);
    };
    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      targetY = (px - 0.5) * 2 * max;
      targetX = -(py - 0.5) * 2 * max;
      el.style.setProperty('--tilt-gx', `${(px * 100).toFixed(1)}%`);
      el.style.setProperty('--tilt-gy', `${(py * 100).toFixed(1)}%`);
      el.classList.add('is-tilting');
      schedule();
    };
    const onLeave = () => {
      targetX = 0;
      targetY = 0;
      el.classList.remove('is-tilting');
      schedule();
    };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [max]);

  const Tag = as as 'div';
  // La variable --tilt-lift est consommée par src/styles/app.css
  const tiltStyle = { ...style, '--tilt-lift': `${lift}px` } as CSSProperties;

  return (
    <Tag
      ref={ref as React.Ref<HTMLDivElement>}
      className={`tilt ${className}`.trim()}
      style={tiltStyle}
    >
      {children}
      {glare && <span className="tilt__glare" aria-hidden="true" />}
    </Tag>
  );
}
