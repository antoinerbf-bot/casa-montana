import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Pic } from './Pic';
import { useI18n, fmt } from '../i18n';

export interface CoverflowSlide {
  name: string;
  alt: string;
  caption: string;
  sizes?: string;
}

const AUTOPLAY_MS = 5600;
const SWIPE_PX = 44;

/** Album 3D interactif : les photos tournent comme un carrousel en perspective.
 * Flèches, points, clavier et glissement tactile. Pause au survol et hors écran.
 */
export function Coverflow3D({ items, autoPlay = true }: { items: CoverflowSlide[]; autoPlay?: boolean }) {
  const { t } = useI18n();
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(true);
  const [hovered, setHovered] = useState(false);
  const regionRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{ x: number; id: number } | null>(null);
  const movedRef = useRef(false);
  const n = items.length;

  const go = useCallback((step: number) => setActive((a) => (a + step + n) % n), [n]);
  const goTo = useCallback((i: number) => setActive(((i % n) + n) % n), [n]);

  useEffect(() => {
    const el = regionRef.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!autoPlay || hovered || !inView) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => setActive((a) => (a + 1) % n), AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [autoPlay, hovered, inView, n]);

  const offsetFor = (i: number) => {
    let d = (i - active + n) % n;
    if (d > n / 2) d -= n;
    return d;
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    dragRef.current = { x: e.clientX, id: e.pointerId };
    movedRef.current = false;
  };
  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    dragRef.current = null;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > SWIPE_PX) {
      movedRef.current = true;
      go(dx < 0 ? 1 : -1);
    }
  };

  return (
    <div
      ref={regionRef}
      className="show3d"
      role="region"
      aria-roledescription="carrousel"
      aria-label={t.home.visages.aria}
      tabIndex={0}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          go(-1);
        }
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          go(1);
        }
      }}
    >
      <div
        className="show3d__stage"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          dragRef.current = null;
        }}
      >
        {items.map((item, i) => {
          const offset = offsetFor(i);
          const abs = Math.abs(offset);
          return (
            <figure
              key={item.name}
              className={`show3d__card${offset === 0 ? ' is-active' : ''}${abs > 2 ? ' is-far' : ''}`}
              style={{ '--offset': offset, '--abs': abs, zIndex: 10 - abs } as CSSProperties}
              aria-hidden={offset !== 0 ? true : undefined}
              onClick={() => {
                if (movedRef.current) {
                  movedRef.current = false;
                  return;
                }
                if (offset !== 0) goTo(i);
              }}
            >
              <div className="show3d__frame">
                <Pic name={item.name} alt={item.alt} sizes={item.sizes ?? '(max-width: 760px) 78vw, 520px'} />
              </div>
              <figcaption>{item.caption}</figcaption>
            </figure>
          );
        })}
      </div>

      <div className="show3d__controls">
        <button type="button" className="show3d__arrow" onClick={() => go(-1)} aria-label={t.common.prev}>
          <ChevronLeft aria-hidden="true" />
        </button>
        <div className="show3d__dots" role="group" aria-label={t.home.visages.aria}>
          {items.map((item, i) => (
            <button
              key={item.name}
              type="button"
              className={`show3d__dot${i === active ? ' is-active' : ''}`}
              aria-label={fmt(t.home.visages.goTo, { caption: item.caption || item.name })}
              aria-current={i === active ? 'true' : undefined}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
        <button type="button" className="show3d__arrow" onClick={() => go(1)} aria-label={t.common.next}>
          <ChevronRight aria-hidden="true" />
        </button>
      </div>
      <p className="show3d__hint" aria-hidden="true">
        {t.home.visages.hint}
      </p>
    </div>
  );
}
