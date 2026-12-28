import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Clock, Instagram } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { Pic } from '../components/Pic';
import { Reveal } from '../components/Reveal';
import { CtaBand } from '../components/CtaBand';
import { Lightbox } from '../components/Lightbox';
import { events } from '../data/events';
import { galleryPhotos } from '../data/photos';
import { business } from '../lib/business';
import { track } from '../lib/analytics';
import { useI18n } from '../i18n';

const VIBE_IMAGES = ['music-duo', 'music-dj', 'people-crowd'];

export default function Evenements() {
  const { t } = useI18n();
  const c = t.events;
  const musicPhotos = useMemo(() => galleryPhotos.filter((p) => p.category === 'musique'), []);
  const [index, setIndex] = useState<number | null>(null);

  useEffect(() => {
    track('event_view', { page: 'evenements' });
  }, []);

  return (
    <>
      <PageHero
        image="music-duo"
        alt={c.hero.alt}
        title={
          <>
            {c.hero.title1} <em>{c.hero.title2}</em>
          </>
        }
        sub={c.hero.sub}
        crumb={c.hero.crumb}
      />

      <section className="section section--dark">
        <div className="container">
          <Reveal effect="3d">
            <div className="events-note">
              <div>
                <p className="eyebrow eyebrow--light">{c.note.eyebrow}</p>
                <h2>{c.note.title}</h2>
                <p>{events.length > 0 ? c.note.hasEvents : c.note.noEvents}</p>
              </div>
              <a
                href={business.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--primary"
                onClick={() => track('instagram_click', { from: 'evenements' })}
              >
                <Instagram aria-hidden="true" /> {business.social.instagramHandle}
              </a>
            </div>
          </Reveal>

          {events.length > 0 && (
            <div className="events-grid">
              {events.map((ev, i) => (
                <Reveal key={ev.id} as="article" className="event-card" delay={i * 70} effect="3d">
                  <figure className="event-card__media">
                    <Pic name={ev.image} alt={ev.imageAlt} sizes="(max-width: 760px) 92vw, 30vw" />
                  </figure>
                  <div className="event-card__body">
                    <p className="event-card__date">
                      <CalendarDays width={13} height={13} className="inline-block mr-1.5" aria-hidden="true" />
                      {ev.date} {ev.startTime && `· ${ev.startTime}`}
                      {ev.endTime ? ` – ${ev.endTime}` : ''}
                    </p>
                    <h3>{ev.title}</h3>
                    <p>{ev.description}</p>
                    {ev.bookingUrl && (
                      <Link to={ev.bookingUrl} className="btn btn--primary btn--sm" onClick={() => track('reservation_start', { from: 'event_card', event: ev.id })}>
                        <Clock aria-hidden="true" /> {t.common.reserve}
                      </Link>
                    )}
                  </div>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section section--cream">
        <div className="container">
          <Reveal className="section-head max-w-[42rem]" effect="3d">
            <p className="eyebrow">{c.vibes.eyebrow}</p>
            <h2 className="display h2">
              {c.vibes.title1} <em>{c.vibes.title2}</em>
            </h2>
          </Reveal>
          <div className="events-grid !mt-0">
            {c.vibes.items.map((v, i) => (
              <Reveal key={v.title} as="article" className="event-card !bg-[var(--ivory)] !border-[var(--line)]" delay={i * 80} effect="3d">
                <figure className="event-card__media">
                  <Pic name={VIBE_IMAGES[i]} alt={v.alt} sizes="(max-width: 760px) 92vw, 30vw" />
                </figure>
                <div className="event-card__body">
                  <h3 className="!text-[var(--espresso)]">{v.title}</h3>
                  <p className="!text-[var(--ink-soft)]">{v.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-8 max-w-[46rem] text-[0.84rem] leading-relaxed text-[var(--ink-soft)]">
            <p>{c.disclaimer}</p>
          </Reveal>
        </div>
      </section>

      <section className="section section--cream !pt-0">
        <div className="container">
          <Reveal className="mb-8" effect="3d">
            <p className="eyebrow">{c.gallery.eyebrow}</p>
            <h2 className="display h2">
              {c.gallery.title1} <em>{c.gallery.title2}</em>
            </h2>
          </Reveal>
          <div className="gallery-masonry">
            {musicPhotos.map((p, i) => {
              const pText = t.photos[p.name];
              return (
                <Reveal key={p.name} delay={(i % 4) * 50}>
                  <button type="button" className="gallery-masonry__item" aria-label={`${t.common.enlarge} : ${pText?.caption ?? p.name}`} onClick={() => setIndex(i)}>
                    <Pic name={p.name} alt={pText?.alt ?? ''} sizes="(max-width: 1080px) 33vw, 24vw" />
                  </button>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <Lightbox photos={musicPhotos} index={index} onClose={() => setIndex(null)} onNavigate={setIndex} />

      <CtaBand
        image="hero-2"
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
