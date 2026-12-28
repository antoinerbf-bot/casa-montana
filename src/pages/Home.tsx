import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, CalendarCheck, ChevronDown, ChevronRight, Instagram, MapPin, Music2, Navigation, Sparkles } from 'lucide-react';
import { Pic } from '../components/Pic';
import { Reveal } from '../components/Reveal';
import { Parallax } from '../components/Parallax';
import { Tilt } from '../components/Tilt';
import { Coverflow3D } from '../components/Coverflow3D';
import { HoursList } from '../components/HoursList';
import { MapEmbed } from '../components/MapEmbed';
import { ShareButton } from '../components/ShareButton';
import { occasions } from '../data/occasions';
import { menuCategories } from '../data/menu';
import { business, mapsDirectionsUrl } from '../lib/business';
import { track } from '../lib/analytics';
import { useI18n, fmt } from '../i18n';

const RAIL_ITEMS: { name: string; shape: 'wide' | 'tall' }[] = [
  { name: 'people-trio', shape: 'wide' },
  { name: 'people-couple', shape: 'tall' },
  { name: 'people-smiling', shape: 'wide' },
  { name: 'people-women', shape: 'tall' },
  { name: 'people-applause', shape: 'wide' },
  { name: 'hero-2', shape: 'wide' },
  { name: 'people-bar', shape: 'tall' },
  { name: 'people-table', shape: 'wide' },
];

const JOURNAL_ITEMS: { name: string; cls: string }[] = [
  { name: 'people-trio', cls: 'journal-item--a' },
  { name: 'spritz-red', cls: 'journal-item--b' },
  { name: 'music-dj', cls: 'journal-item--c' },
  { name: 'antipasti-table', cls: 'journal-item--d' },
  { name: 'music-guitar-2', cls: 'journal-item--e' },
  { name: 'people-couple', cls: 'journal-item--f' },
];

const APERITIVO_MOSAIC: { name: string; cls: string; sizes: string; caption?: boolean }[] = [
  { name: 'spritz-red', cls: 'editorial-mosaic__item--a', sizes: '(max-width: 760px) 48vw, 34vw', caption: true },
  { name: 'cocktail-amber', cls: 'editorial-mosaic__item--b', sizes: '(max-width: 760px) 48vw, 26vw' },
  { name: 'antipasti-plating', cls: 'editorial-mosaic__item--c', sizes: '(max-width: 760px) 48vw, 28vw' },
  { name: 'spritz-green', cls: 'editorial-mosaic__item--d', sizes: '(max-width: 760px) 90vw, 48vw', caption: true },
];

const ALBUM_ITEMS: { name: string; cls: string; sizes: string }[] = [
  { name: 'people-trio', cls: 'album__photo--1', sizes: '(max-width: 760px) 82vw, 38vw' },
  { name: 'people-couple', cls: 'album__photo--2', sizes: '(max-width: 760px) 82vw, 24vw' },
  { name: 'people-bar', cls: 'album__photo--3', sizes: '(max-width: 760px) 66vw, 20vw' },
  { name: 'people-smiling', cls: 'album__photo--4', sizes: '(max-width: 760px) 82vw, 36vw' },
  { name: 'people-women', cls: 'album__photo--5', sizes: '(max-width: 760px) 72vw, 20vw' },
];

// Auto-advancing hero images
const HERO_IMAGES = ['hero-1', 'hero-2', 'hero-3'] as const;

// Braises dorées qui montent dans le hero (profondeur, mouvement lent).
const EMBERS: CSSProperties[] = Array.from({ length: 14 }, (_, i) => ({
  '--x': `${(i * 37 + 11) % 100}%`,
  '--s': `${(3 + (i % 4) * 1.5).toFixed(1)}px`,
  '--d': `${12 + (i % 5) * 3}s`,
  '--dl': `${(-i * 2.3).toFixed(1)}s`,
  '--drift': `${(i % 2 ? 1 : -1) * (30 + ((i * 13) % 60))}px`,
}) as CSSProperties);

export default function Home() {
  const { t } = useI18n();
  const [occasionId, setOccasionId] = useState(occasions[0].id);
  const occasion = occasions.find((o) => o.id === occasionId) ?? occasions[0];
  const occasionText = t.occasions[occasion.id];
  const heroRef = useRef<HTMLElement | null>(null);
  const [heroIndex, setHeroIndex] = useState(0);
  const photo = (name: string) => t.photos[name] ?? { caption: '', alt: '' };

  // Auto-transition hero images every 8 seconds (off when reduced motion is requested)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const interval = window.setInterval(() => {
      setHeroIndex((i) => (i + 1) % HERO_IMAGES.length);
    }, 8000);
    return () => window.clearInterval(interval);
  }, []);

  // Parallax du hero : la photo et le médaillon glissent à des vitesses différentes.
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const h = window.innerHeight || 1;
      const p = Math.min(1.2, y / h);
      el.style.setProperty('--hero-shift', `${(p * 86).toFixed(1)}px`);
      el.style.setProperty('--hero-brand-shift', `${(p * 150).toFixed(1)}px`);
      el.style.setProperty('--hero-fade', Math.max(0, 1 - p * 0.75).toFixed(2));
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  // Profondeur 3D du hero : la photo, les halos, le médaillon et le texte
  // réagissent au pointeur à des vitesses différentes (--mx / --my dans [-1, 1]).
  useEffect(() => {
    const el = heroRef.current;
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
      el.style.setProperty('--mx', cx.toFixed(3));
      el.style.setProperty('--my', cy.toFixed(3));
      if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) raf = window.requestAnimationFrame(apply);
    };
    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / (window.innerWidth || 1) - 0.5) * 2;
      ty = (e.clientY / (window.innerHeight || 1) - 0.5) * 2;
      if (!raf) raf = window.requestAnimationFrame(apply);
    };
    const onLeave = () => {
      tx = 0;
      ty = 0;
      if (!raf) raf = window.requestAnimationFrame(apply);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  const marquee = [...t.home.marquee, ...t.home.marquee, ...t.home.marquee];
  const albumSlides = ALBUM_ITEMS.map((a) => {
    const p = photo(a.name);
    return { name: a.name, alt: p.alt ?? '', caption: p.caption ?? '', sizes: a.sizes };
  });

  return (
    < >
      {/* ============ 1. HERO ============ */}
      <section className="hero" aria-labelledby="hero-title" ref={heroRef}>
        <div className="hero__media" aria-hidden="true">
          {HERO_IMAGES.map((name, i) => (
            <div key={name} className={`hero__slide ${i === heroIndex ? 'is-active' : ''}`}>
              <Pic name={name} alt="" sizes="100vw" priority={i === 0} />
            </div>
          ))}
        </div>
        <div className="hero__mobile-media" aria-hidden="true">
          <Pic name="hero-mobile" alt="" sizes="100vw" />
        </div>
        <div className="hero__glows" aria-hidden="true">
          <span className="hero__glow hero__glow--a" />
          <span className="hero__glow hero__glow--b" />
        </div>
        <span className="hero__spot" aria-hidden="true" />
        <div className="hero__embers" aria-hidden="true">
          {EMBERS.map((s, i) => (
            <i key={i} style={s} />
          ))}
        </div>

        <div className="hero__brand" aria-hidden="true">
          <div className="brand-medallion">
            <img className="brand-medallion__logo" src="/brand/logo-640.png" alt={t.home.hero.brandAlt} width={640} height={640} />
          </div>
        </div>

        <div className="container hero__content">
          <p className="hero__eyebrow">{t.home.hero.eyebrow}</p>
          <h1 id="hero-title" className="hero__title">
            {t.home.hero.title1} <em>{t.home.hero.title2}</em>
          </h1>
          <p className="hero__sub">{t.home.hero.sub}</p>
          <div className="hero__actions">
            <Link to="/reservation" className="btn btn--primary">
              <CalendarCheck aria-hidden="true" /> {t.home.hero.cta1}
            </Link>
            <Link to="/la-casa" className="btn btn--ghost">
              {t.home.hero.cta2} <ArrowRight aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="hero__chapters">
          <div className="container hero__chapters-inner">
            {t.home.hero.chapters.map((c) => (
              <span key={c.time}>
                <b>{c.time}</b> {c.label}
              </span>
            ))}
            <a href="#benvenuti" className="hero__scroll" aria-label={t.home.hero.scrollAria}>
              <span>{t.home.hero.scroll}</span>
              <ChevronDown aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* ============ MARQUEE ============ */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee__track">
          {marquee.map((word, i) => (
            <span key={`${word}-${i}`} className="marquee__item">
              {word} <i>✦</i>
            </span>
          ))}
        </div>
      </div>

      {/* ============ 2. BENVENUTI A CASA ============ */}
      <section className="section s-benvenuti" id="benvenuti" aria-labelledby="benvenuti-title">
        <span className="ambient-orb ambient-orb--terra" aria-hidden="true" />
        <div className="container s-benvenuti__grid">
          <Reveal className="editorial-media" effect="3d">
            <Tilt className="editorial-media__tilt" max={6} lift={10}>
              <Parallax as="figure" className="editorial-media__main" speed={26}>
                <Pic name="casa-logo-wall" alt={t.home.benvenuti.imgMainAlt} sizes="(max-width: 920px) 72vw, 36vw" />
              </Parallax>
              <span className="editorial-media__stamp" aria-hidden="true">
                <span>{t.home.benvenuti.stamp[0]}</span>
                <i>{t.home.benvenuti.stamp[1]}</i>
                <span>{t.home.benvenuti.stamp[2]}</span>
              </span>
              <Parallax as="figure" className="editorial-media__detail" speed={-18}>
                <Pic name="casa-lamps" alt={t.home.benvenuti.imgDetailAlt} sizes="(max-width: 920px) 40vw, 20vw" />
              </Parallax>
            </Tilt>
          </Reveal>

          <Reveal className="s-benvenuti__copy" effect="3d">
            <p className="eyebrow">{t.home.benvenuti.eyebrow}</p>
            <h2 id="benvenuti-title" className="display h2">
              {t.home.benvenuti.title1} <em>{t.home.benvenuti.title2}</em>
            </h2>
            <p className="lead">{t.home.benvenuti.lead}</p>
            <p className="hand s-benvenuti__hand">{t.home.benvenuti.hand}</p>
            <Link to="/la-casa" className="link-arrow">
              {t.home.benvenuti.link} <ArrowRight aria-hidden="true" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ============ 3. L'HEURE DE L'APERITIVO ============ */}
      <section className="section s-aperitivo" id="aperitivo" aria-labelledby="aperitivo-title">
        <div className="container">
          <Reveal className="s-aperitivo__head" effect="3d">
            <div>
              <p className="eyebrow">{t.home.aperitivo.eyebrow}</p>
              <h2 id="aperitivo-title" className="display h2">
                {t.home.aperitivo.title1} <em>{t.home.aperitivo.title2}</em>
              </h2>
            </div>
            <Link to="/la-carte" className="link-arrow s-aperitivo__link">
              {t.home.aperitivo.link} <ArrowRight aria-hidden="true" />
            </Link>
          </Reveal>

          <div className="editorial-mosaic">
            {APERITIVO_MOSAIC.map((m, i) => {
              const p = photo(m.name);
              return (
                <Reveal as="figure" key={m.name} className={`editorial-mosaic__item ${m.cls}`} delay={i * 70} effect="3d">
                  <Tilt max={7} lift={8}>
                    <Parallax speed={i % 2 === 0 ? 22 : -16}>
                      <Pic name={m.name} alt={p.alt ?? ''} sizes={m.sizes} />
                    </Parallax>
                  </Tilt>
                  {m.caption && <figcaption>{p.caption}</figcaption>}
                </Reveal>
              );
            })}
          </div>

          <Reveal className="s-aperitivo__cats" aria-label={t.home.aperitivo.catsAria}>
            {menuCategories.map((c) => (
              <Link key={c.id} to={`/la-carte#${c.id}`} className="cat-chip">
                {t.menu.categories[c.id].title} <small>{t.menu.categories[c.id].subtitle}</small>
              </Link>
            ))}
          </Reveal>
        </div>
      </section>

      {/* ============ 4. UNE CASA QUI VIT ============ */}
      <section className="section s-vivante" id="vivante" aria-labelledby="vivante-title">
        <div className="container s-vivante__head">
          <Reveal effect="3d">
            <p className="eyebrow">{t.home.vivante.eyebrow}</p>
            <h2 id="vivante-title" className="display h2">
              {t.home.vivante.title1} <em>{t.home.vivante.title2}</em>
            </h2>
            <p className="body-text mt-5 max-w-[30rem]">{t.home.vivante.sub}</p>
          </Reveal>
          <Reveal className="s-vivante__hint" delay={120}>
            {t.home.vivante.hint} <ChevronRight aria-hidden="true" />
          </Reveal>
        </div>

        <div className="rail" role="region" aria-label={t.home.vivante.railAria} tabIndex={0}>
          {RAIL_ITEMS.slice(0, 2).map((item) => (
            <RailFigure key={item.name} item={item} photo={photo(item.name)} />
          ))}
          <Reveal as="div" className="rail__quote">
            <p>{t.home.vivante.quote}</p>
            <span>{t.home.vivante.quoteBy}</span>
          </Reveal>
          {RAIL_ITEMS.slice(2).map((item) => (
            <RailFigure key={item.name} item={item} photo={photo(item.name)} />
          ))}
        </div>

        <div className="s-vivante__cta">
          <Link to="/la-casa" className="btn btn--primary">
            {t.home.vivante.cta} <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* ============ 5. LA CASA LIVE ============ */}
      <section className="section s-live" id="live" aria-labelledby="live-title">
        <div className="container s-live__grid">
          <Reveal className="s-live__copy" effect="3d">
            <p className="eyebrow eyebrow--light">{t.home.live.eyebrow}</p>
            <h2 id="live-title" className="display display--light h2">
              {t.home.live.title1} <em>{t.home.live.title2}</em>
            </h2>
            <p className="body-text body-text--light">{t.home.live.text}</p>
            <p className="s-live__notice">
              <Music2 width={18} height={18} aria-hidden="true" /> {t.home.live.notice}
            </p>
            <div className="btn-row">
              <a
                href={business.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--primary btn--sm"
                onClick={() => track('instagram_click', { from: 'home_live' })}
              >
                <Instagram aria-hidden="true" /> {business.social.instagramHandle}
              </a>
              <Link to="/evenements" className="btn btn--outline-light btn--sm">
                {t.home.live.cta} <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          <Reveal className="s-live__collage">
            <Tilt as="figure" className="c1" max={6} lift={8}>
              <Parallax speed={20}>
                <Pic name="music-guitar" alt={t.home.live.alts[0]} sizes="(max-width: 920px) 50vw, 30vw" />
              </Parallax>
            </Tilt>
            <Tilt as="figure" className="c2" max={8} lift={8}>
              <Parallax speed={-14}>
                <Pic name="music-duo" alt={t.home.live.alts[1]} sizes="(max-width: 920px) 40vw, 22vw" />
              </Parallax>
            </Tilt>
            <Tilt as="figure" className="c3" max={8} lift={8}>
              <Parallax speed={14}>
                <Pic name="music-dj" alt={t.home.live.alts[2]} sizes="(max-width: 920px) 40vw, 22vw" />
              </Parallax>
            </Tilt>
          </Reveal>
        </div>
      </section>

      {/* ============ 6. LES VISAGES ============ */}
      <section className="section s-visages" id="visages" aria-labelledby="visages-title">
        <div className="container">
          <Reveal className="s-visages__head" effect="3d">
            <div>
              <p className="eyebrow eyebrow--light">{t.home.visages.eyebrow}</p>
              <h2 id="visages-title" className="display display--light h2">
                {t.home.visages.title1} <em>{t.home.visages.title2}</em>
              </h2>
            </div>
          </Reveal>

          <Coverflow3D items={albumSlides} />
        </div>
      </section>

      {/* ============ 7. OCCASIONS ============ */}
      <section className="section s-occasions" id="occasions" aria-labelledby="occasions-title">
        <div className="container">
          <Reveal className="max-w-[40rem]" effect="3d">
            <p className="eyebrow eyebrow--light">{t.home.occasions.eyebrow}</p>
            <h2 id="occasions-title" className="display display--light h2">
              {t.home.occasions.title1} <em>{t.home.occasions.title2}</em>
            </h2>
          </Reveal>

          <div className="s-occasions__grid">
            <Tilt className="occasion-visual" max={5} lift={0}>
              <div className="occasion-visual__inner" aria-live="polite">
                <Pic key={occasion.image} name={occasion.image} alt="" sizes="(max-width: 920px) 92vw, 44vw" />
                <div className="occasion-visual__caption">
                  <p>{occasionText.label}</p>
                  <span>{fmt(t.home.occasions.people, { n: occasion.people })}</span>
                </div>
              </div>
            </Tilt>

            <div>
              <div className="occasion-list" role="group" aria-label={t.home.occasions.aria}>
                {occasions.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    className="occasion-btn"
                    aria-pressed={occasionId === o.id}
                    onClick={() => {
                      setOccasionId(o.id);
                      track('reservation_start', { from: 'home_occasion_picker', occasion: o.id });
                    }}
                  >
                    {t.occasions[o.id].label}
                    <ArrowUpRight aria-hidden="true" />
                  </button>
                ))}
              </div>
              <div className="occasion-detail">
                <p className="occasion-detail__text">{occasionText.text}</p>
                <Link to={`/reservation?occasion=${occasion.id}&people=${occasion.people}`} className="btn btn--primary">
                  <Sparkles aria-hidden="true" />
                  {occasion.id === 'celebrer' ? t.home.occasions.groupCta : t.home.occasions.cta}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ 8. JOURNAL ============ */}
      <section className="section s-journal" id="journal" aria-labelledby="journal-title">
        <div className="container">
          <Reveal className="s-journal__head" effect="3d">
            <div>
              <p className="eyebrow">{t.home.journal.eyebrow}</p>
              <h2 id="journal-title" className="display h2">
                {t.home.journal.title1} <em>{t.home.journal.title2}</em>
              </h2>
            </div>
          </Reveal>

          <div className="journal-grid">
            {JOURNAL_ITEMS.map((j, i) => {
              const p = photo(j.name);
              return (
                <Reveal key={j.name} delay={i * 60}>
                  <a
                    href={business.social.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`journal-item tilt ${j.cls}`}
                    onClick={() => track('instagram_click', { from: 'home_journal' })}
                    aria-label={`${p.caption || j.name} — ${t.common.viewOnInstagram}`}
                  >
                    <Parallax speed={14}>
                      <Pic name={j.name} alt={p.alt ?? ''} sizes="(max-width: 760px) 48vw, 30vw" />
                    </Parallax>
                    <span className="journal-item__cap">
                      {p.caption} <Instagram aria-hidden="true" />
                    </span>
                  </a>
                </Reveal>
              );
            })}
          </div>

          <Reveal className="s-journal__foot">
            <a
              href={business.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--outline"
              onClick={() => track('instagram_click', { from: 'home_journal_cta' })}
            >
              <Instagram aria-hidden="true" /> {fmt(t.home.journal.follow, { handle: business.social.instagramHandle })}
            </a>
          </Reveal>
        </div>
      </section>

      {/* ============ 9. RÉSERVATION FINALE ============ */}
      <section className="s-final" id="reserver" aria-labelledby="final-title">
        <Parallax className="s-final__media" speed={34}>
          <Pic name="casa-facade-2" alt="" sizes="100vw" />
        </Parallax>
        <Reveal className="container s-final__content" effect="3d">
          <p className="eyebrow eyebrow--light eyebrow--plain justify-center">{t.home.final.eyebrow}</p>
          <h2 id="final-title" className="display display--light h2">
            {t.home.final.title1} <em>{t.home.final.title2}</em>
          </h2>
          <p>{t.home.final.text}</p>
          <div className="s-final__actions">
            <Link to="/reservation" className="btn btn--primary">
              <CalendarCheck aria-hidden="true" /> {t.common.reserveTable}
            </Link>
            <Link to="/contact" className="btn btn--ghost">
              {t.home.final.cta2} <ArrowRight aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-6 flex justify-center">
            <ShareButton className="btn btn--outline-light btn--sm" showLabel label={t.common.sendToFriend} />
          </div>
        </Reveal>
      </section>

      {/* ============ 10. ADRESSE ============ */}
      <section className="section s-adresse" id="adresse" aria-labelledby="adresse-title">
        <div className="container s-adresse__grid">
          <Tilt as="figure" className="s-adresse__photo" max={5} lift={8}>
            <Parallax speed={18}>
              <Pic name="casa-facade" alt={t.home.adresse.imgAlt} sizes="(max-width: 920px) 92vw, 45vw" />
            </Parallax>
            <figcaption>
              <MapPin aria-hidden="true" /> {t.home.adresse.caption}
            </figcaption>
          </Tilt>

          <Reveal className="s-adresse__copy" effect="3d">
            <p className="eyebrow">{t.home.adresse.eyebrow}</p>
            <h2 id="adresse-title" className="display h2">
              {t.home.adresse.title1} <em>{t.home.adresse.title2}</em>
            </h2>
            <address>
              {business.name}
              <br />
              {business.address.street}
              <br />
              {business.address.postalCode} {business.address.city}, {business.address.country}
            </address>
            <div className="mt-6">
              <HoursList showNote />
            </div>
            <MapEmbed />
            <div className="s-adresse__actions">
              <a
                className="btn btn--primary"
                href={mapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track('directions_click', { from: 'home_adresse' })}
              >
                <Navigation aria-hidden="true" /> {t.common.directionsGoogle}
              </a>
              <Link to="/contact" className="btn btn--outline">
                {t.home.adresse.cta} <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </ >
  );
}

function RailFigure({ item, photo }: { item: { name: string; shape: 'wide' | 'tall' }; photo: { alt?: string; caption?: string } }) {
  return (
    <Reveal as="figure" className={`rail__item ${item.shape === 'wide' ? 'rail__item--wide' : 'rail__item--tall'}`} effect="3d">
      <Tilt max={7} lift={8}>
        <Parallax speed={12}>
          <Pic name={item.name} alt={photo.alt ?? ''} sizes={item.shape === 'wide' ? '(max-width: 760px) 82vw, 44vw' : '(max-width: 760px) 62vw, 28vw'} />
        </Parallax>
      </Tilt>
      <figcaption>{photo.caption ?? ''}</figcaption>
    </Reveal>
  );
}