import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { Parallax } from './Parallax';
import { Pic } from './Pic';

// Poussières lumineuses qui flottent devant la façade.
const DUST: CSSProperties[] = Array.from({ length: 10 }, (_, i) => ({
  '--x': `${(i * 29 + 7) % 100}%`,
  '--y': `${(i * 41 + 18) % 90}%`,
  '--s': `${(2 + (i % 3) * 1.2).toFixed(1)}px`,
  '--d': `${(11 + (i % 4) * 3).toFixed(1)}s`,
  '--dl': `${(-i * 1.9).toFixed(1)}s`,
  '--dx': `${(i % 2 ? 1 : -1) * (14 + ((i * 7) % 26))}px`,
  '--dy': `${-(20 + ((i * 11) % 40))}px`,
}) as CSSProperties);

interface FacadeSceneProps {
  children: ReactNode;
  id?: string;
  labelledBy?: string;
  /** Photo de fond de la scène (par défaut la façade). */
  image?: string;
}

/**
 * Section « CTA finale » transformée en scène 3D : la photo de la façade,
 * les halos de lumière, un faisceau lumineux, des poussières et le médaillon
 * du logo sont sur des plans de profondeur différents. La caméra suit le
 * pointeur (pointeur fin uniquement, désactivé si prefers-reduced-motion).
 */
export function FacadeScene({ children, id = 'reserver', labelledBy = 'final-title', image = 'casa-facade-2' }: FacadeSceneProps) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    const apply = () => {
      raf = 0;
      cx += (tx - cx) * 0.09;
      cy += (ty - cy) * 0.09;
      el.style.setProperty('--fx', cx.toFixed(3));
      el.style.setProperty('--fy', cy.toFixed(3));
      if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) raf = window.requestAnimationFrame(apply);
    };
    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
      ty = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
      if (!raf) raf = window.requestAnimationFrame(apply);
    };
    const onLeave = () => {
      tx = 0;
      ty = 0;
      if (!raf) raf = window.requestAnimationFrame(apply);
    };
    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className="s-final facade3d" id={id} aria-labelledby={labelledBy} ref={ref}>
      <div className="facade3d__camera" aria-hidden="true">
        <Parallax className="s-final__media" speed={34}>
          <Pic name={image} alt="" sizes="100vw" />
        </Parallax>
      </div>
      <div className="facade3d__world" aria-hidden="true">
        <span className="facade3d__glow facade3d__glow--a" />
        <span className="facade3d__glow facade3d__glow--b" />
        <span className="facade3d__sweep" />
        <div className="facade3d__dust">
          {DUST.map((s, i) => (
            <i key={i} style={s} />
          ))}
        </div>
        <div className="facade3d__badge">
          <img src="/brand/logo-640.png" alt="" width={640} height={640} loading="lazy" decoding="async" />
        </div>
      </div>
      {children}
    </section>
  );
}
