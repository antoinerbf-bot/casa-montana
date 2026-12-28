import { useMemo, useState } from 'react';
import { PageHero } from '../components/PageHero';
import { Pic } from '../components/Pic';
import { Reveal } from '../components/Reveal';
import { CtaBand } from '../components/CtaBand';
import { Lightbox } from '../components/Lightbox';
import { galleryPhotos, type GalleryCategory } from '../data/photos';
import { business } from '../lib/business';
import { useI18n, fmt } from '../i18n';

const FILTER_IDS: ('tout' | GalleryCategory)[] = ['tout', 'aperitivo', 'casa', 'visages', 'musique'];

export default function Galerie() {
  const { t } = useI18n();
  const c = t.galerie;
  const [filter, setFilter] = useState<'tout' | GalleryCategory>('tout');
  const [index, setIndex] = useState<number | null>(null);

  const filtered = useMemo(() => (filter === 'tout' ? galleryPhotos : galleryPhotos.filter((p) => p.category === filter)), [filter]);

  const counts = useMemo(() => {
    const result: Record<string, number> = { tout: galleryPhotos.length };
    galleryPhotos.forEach((p) => {
      result[p.category] = (result[p.category] ?? 0) + 1;
    });
    return result;
  }, []);

  return (
    <>
      <PageHero
        image="hero-3"
        alt={c.hero.alt}
        title={
          <>
            {c.hero.title1} <em>{c.hero.title2}</em>
          </>
        }
        sub={c.hero.sub}
        crumb={c.hero.crumb}
      />

      <section className="section section--cream">
        <div className="container">
          <Reveal className="max-w-[42rem] mb-8" effect="3d">
            <p className="eyebrow">{c.intro.eyebrow}</p>
            <h2 className="display h2">
              {c.intro.title1} <em>{c.intro.title2}</em>
            </h2>
            <p className="body-text mt-5">{c.intro.text}</p>
          </Reveal>

          <div className="gallery-filters" role="group" aria-label={c.filtersAria}>
            {FILTER_IDS.map((id) => (
              <button key={id} type="button" aria-pressed={filter === id} onClick={() => { setFilter(id); setIndex(null); }}>
                {c.filters[id]} <span>{counts[id] ?? 0}</span>
              </button>
            ))}
          </div>

          <p className="gallery-count" aria-live="polite">
            {fmt(filtered.length > 1 ? c.countPlural : c.count, { n: filtered.length })}
          </p>

          <div className="gallery-masonry">
            {filtered.map((p, i) => {
              const pText = t.photos[p.name];
              return (
                <Reveal key={p.name} delay={(i % 4) * 45}>
                  <button type="button" className="gallery-masonry__item" aria-label={`${t.common.enlarge} : ${pText?.caption ?? p.name}`} onClick={() => setIndex(i)}>
                    <Pic name={p.name} alt={pText?.alt ?? ''} sizes="(max-width: 760px) 48vw, (max-width: 1080px) 33vw, 24vw" />
                    {pText?.caption && <span className="gallery-masonry__cap">{pText.caption}</span>}
                  </button>
                </Reveal>
              );
            })}
          </div>

          <Reveal className="mt-10 max-w-[46rem] text-[0.82rem] leading-relaxed text-[var(--ink-soft)]">
            <p>{fmt(c.credits, { name: business.credits.photos })}</p>
          </Reveal>
        </div>
      </section>

      <Lightbox photos={filtered} index={index} onClose={() => setIndex(null)} onNavigate={setIndex} />

      <CtaBand
        image="casa-interior"
        title={
          <>
            {c.cta.title1} <em>{c.cta.title2}</em>
          </>
        }
        text={c.cta.text}
      />
    </>
  );
}
