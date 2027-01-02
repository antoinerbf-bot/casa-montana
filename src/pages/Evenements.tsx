import { useEffect, useMemo, useState } from 'react';
import { Link } from '../components/LocalLink';
import { CalendarCheck, CalendarDays, Clock, Instagram } from 'lucide-react';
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
const HERO_IMAGE = 'music-duo-2';

export default function Evenements() {
  const { t } = useI18n();
  const c = t.events;
  // La galerie du bas ne reprend pas les photos déjà montrées plus haut (hero et cartes).
  const musicPhotos = useMemo(
    () => galleryPhotos.filter((p) => p.category === 'musique' && p.name !== HERO_IMAGE && !VIBE_IMAGES.includes(p.name)),
    [],
  );
  const [index, setIndex] = useState<number | null>(null);

  useEffect(() => {
    track('event_view', { page: 'evenements' });
  }, []);

  // Données structurées des événements confirmés (Google, réseaux sociaux).
  useEffect(() => {
    if (events.length === 0) return;
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': events.map((ev) => ({
        '@type': 'Event',
        name: ev.title,
        startDate: `${ev.date}T${ev.startTime}`,
        ...(ev.endTime ? { endDate: `${ev.date}T${ev.endTime}` } : {}),
        description: ev.description,
        image: `${window.location.origin}/images/${ev.image}-1080.webp`,
        location: {
          '@type': 'Place',
          name: business.name,
          address: { '@type': 'PostalAddress', streetAddress: business.address.street, postalCode: business.address.postalCode, addressLocality: business.address.city, addressCountry: business.address.countryCode },
        },
        url: window.location.href,
      })),
    });
    document.head.appendChild(script);
    return () => script.remove();
  }, []);

  return (
    <>
      <PageHero
        image={HERO_IMAGE}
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

      <section className="section section--olive privatisation" id="privatisations" aria-labelledby="privatisation-title">
        <div className="container">
          <Reveal className="section-head max-w-[44rem]" effect="3d">
            <p className="eyebrow eyebrow--light">{c.privatisation.eyebrow}</p>
            <h2 id="privatisation-title" className="display display--light h2">
              {c.privatisation.title1} <em>{c.privatisation.title2}</em>
            </h2>
            <p className="body-text body-text--light mt-5">{c.privatisation.lead}</p>
          </Reveal>
          <div className="privatisation__grid">
            {c.privatisation.cards.map((card, i) => (
              <Reveal key={card.title} as="article" className="privatisation__card" delay={i * 90} effect="3d">
                <span className="privatisation__num">0{i + 1}</span>
                <h3>{card.title}</h3>
                <p>{card.text}</p>
                <ul>
                  {card.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
          <Reveal className="privatisation__foot" effect="3d">
            <p>{c.privatisation.note}</p>
            <div className="btn-row">
              <Link
                to="/reservation?occasion=celebrer&people=group"
                className="btn btn--primary"
                onClick={() => track('reservation_start', { from: 'evenements_privatisation', occasion: 'celebrer' })}
              >
                <CalendarCheck aria-hidden="true" /> {c.privatisation.cta1}
              </Link>
              <a
                href={business.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--outline-light"
                onClick={() => track('instagram_click', { from: 'evenements_privatisation' })}
              >
                <Instagram aria-hidden="true" /> {c.privatisation.cta2}
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section section--cream">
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
