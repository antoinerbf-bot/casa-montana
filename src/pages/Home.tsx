import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from '../components/LocalLink';
import { ArrowRight, ArrowUpRight, CalendarCheck, ChevronDown, Instagram, MapPin, Music2, Navigation, Sparkles } from 'lucide-react';
import { Pic } from '../components/Pic';
import { Coverflow3D } from '../components/Coverflow3D';
import { FacadeScene } from '../components/FacadeScene';
import { HoursList } from '../components/HoursList';
import { MapEmbed } from '../components/MapEmbed';
import { ShareButton } from '../components/ShareButton';
import { PhotoReel } from '../components/PhotoReel';
import { Seal } from '../components/Seal';
import { occasions } from '../data/occasions';
import { menuCategories } from '../data/menu';
import { business, mapsDirectionsUrl } from '../lib/business';
import { track } from '../lib/analytics';
import { useI18n, fmt } from '../i18n';

// Album de la galerie en 3D (chapitre IV).
const ALBUM_ITEMS: { name: string; sizes: string }[] = [
  { name: 'people-trio', sizes: '(max-width: 760px) 82vw, 38vw' },
  { name: 'people-smile', sizes: '(max-width: 760px) 82vw, 24vw' },
  { name: 'people-bar', sizes: '(max-width: 760px) 66vw, 20vw' },
  { name: 'people-smiling', sizes: '(max-width: 760px) 82vw, 36vw' },
  { name: 'people-women', sizes: '(max-width: 760px) 72vw, 20vw' },
];

// Photos du hero qui défilent lentement.
const HERO_IMAGES = ['hero-1', 'hero-2', 'hero-3'] as const;

// Photos du passage plein écran qui s'enchaîne au défilement.
const INTERLUDE_PHOTOS = ['antipasti-table', 'people-laugh', 'casa-terrace'] as const;

// Braises dorées qui montent dans le hero.
const EMBERS: CSSProperties[] = Array.from({ length: 14 }, (_, i) => ({
  '--x': `${(i * 37 + 11) % 100}%`,
  '--s': `${(3 + (i % 4) * 1.5).toFixed(1)}px`,
  '--d': `${12 + (i % 5) * 3}s`,
  '--dl': `${(-i * 2.3).toFixed(1)}s`,
  '--drift': `${(i % 2 ? 1 : -1) * (30 + ((i * 13) % 60))}px`,
}) as CSSProperties);

const depth = (d: number) => ({ '--d': d }) as CSSProperties;

export default function Home() {
  const { t } = useI18n();
  const [occasionId, setOccasionId] = useState(occasions[0].id);
  const [igItems, setIgItems] = useState<{ id: string; image: string; caption: string; permalink: string }[]>([]);
  useEffect(() => {
    let alive = true;
    fetch('/api/instagram')
      .then((r) => r.json())
      .then((d) => { if (alive && Array.isArray(d?.items)) setIgItems(d.items); })
      .catch(() => { /* sans Instagram : section masquée */ });
    return () => { alive = false; };
  }, []);
  const occasion = occasions.find((o) => o.id === occasionId) ?? occasions[0];
  const occasionText = t.occasions[occasion.id];
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [heroIndex, setHeroIndex] = useState(0);
  const photo = (name: string) => t.photos[name] ?? { caption: '', alt: '' };

  // Le hero change de photo toutes les 6,5 secondes (sauf mouvement réduit).
  useEffect(() => {
    /* Les effets restent actifs même si le système coupe les animations. */
    const interval = window.setInterval(() => {
      setHeroIndex((i) => (i + 1) % HERO_IMAGES.length);
    }, 4000);
    return () => window.clearInterval(interval);
  }, []);

  // Moteur de profondeur partagé par tout le récit : un seul écouteur de
  // défilement et un seul pointeur pour le hero et les chapitres.
  // Chaque chapitre reçoit --p (-1 … 1) selon sa position à l'écran ;
  // --mx / --my ne bougent que sur un pointeur fin. Tout est coupé si
  // l'utilisateur demande moins de mouvement.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    /* Les effets restent actifs même si le système coupe les animations. */
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const chapters = Array.from(root.querySelectorAll<HTMLElement>('[data-chapter]'));
    let raf = 0;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let pointerMoving = false;

    const update = () => {
      raf = 0;
      const vh = window.innerHeight || 1;
      if (fine) {
        cx += (tx - cx) * 0.09;
        cy += (ty - cy) * 0.09;
        pointerMoving = Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001;
        root.style.setProperty('--mx', cx.toFixed(3));
        root.style.setProperty('--my', cy.toFixed(3));
      }
      const p = Math.min(1.2, Math.max(0, window.scrollY / vh));
      root.style.setProperty('--hero-shift', `${(p * 86).toFixed(1)}px`);
      root.style.setProperty('--hero-brand-shift', `${(p * 150).toFixed(1)}px`);
      root.style.setProperty('--hero-fade', Math.max(0, 1 - p * 0.75).toFixed(2));
      for (const el of chapters) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -vh * 0.3 || r.top > vh * 1.3) continue;
        const prog = (r.top + r.height / 2 - vh / 2) / (vh * 0.75);
        el.style.setProperty('--p', Math.max(-1, Math.min(1, prog)).toFixed(3));
      }
      if (fine && pointerMoving) raf = window.requestAnimationFrame(update);
    };
    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    const onMove = (e: PointerEvent) => {
      if (!fine) return;
      tx = (e.clientX / (window.innerWidth || 1) - 0.5) * 2;
      ty = (e.clientY / (window.innerHeight || 1) - 0.5) * 2;
      pointerMoving = true;
      schedule();
    };
    const onLeave = () => {
      tx = 0;
      ty = 0;
      pointerMoving = true;
      schedule();
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    if (fine) {
      window.addEventListener('pointermove', onMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
    }
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (fine) {
        window.removeEventListener('pointermove', onMove);
        document.documentElement.removeEventListener('pointerleave', onLeave);
      }
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  // Défilement immersif : barre de progression, parallaxe renforcée
  // (--q par section, --hero-y / --hero-zoom / --hero-up pour le héros)
  // et apparitions 3D des blocs au scroll. Coupé si mouvement réduit.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reveals = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'));
    const reduced = false;
    let io: IntersectionObserver | null = null;
    if (!reduced && 'IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-in');
              io?.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
      );
      for (const el of reveals) io.observe(el);
    } else {
      for (const el of reveals) el.classList.add('is-in');
    }
    if (reduced) return () => io?.disconnect();

    const sections = Array.from(root.querySelectorAll<HTMLElement>('[data-chapter]'));
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight || 1;
      const max = Math.max(1, document.documentElement.scrollHeight - vh);
      root.style.setProperty('--sp', Math.min(1, window.scrollY / max).toFixed(4));
      const hp = Math.min(1.25, Math.max(0, window.scrollY / vh));
      root.style.setProperty('--hero-y', `${(hp * 170).toFixed(1)}px`);
      root.style.setProperty('--hero-zoom', (1 + hp * 0.14).toFixed(3));
      root.style.setProperty('--hero-up', `${(-hp * 120).toFixed(1)}px`);
      for (const el of sections) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) continue;
        const q = (vh - r.top) / (vh + r.height);
        el.style.setProperty('--q', Math.max(0, Math.min(1, q)).toFixed(3));
      }
    };
    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (raf) window.cancelAnimationFrame(raf);
      io?.disconnect();
    };
  }, []);

  const marquee = [...t.home.marquee, ...t.home.marquee, ...t.home.marquee];
  const albumSlides = ALBUM_ITEMS.map((a) => {
    const p = photo(a.name);
    return { name: a.name, alt: p.alt ?? '', caption: p.caption ?? '', sizes: a.sizes };
  });

  return (
    <div className="soiree" ref={rootRef}>
      <div className="scroll-bar" aria-hidden="true" />
      {/* ============ CHAPITRE I — LA PORTE EST OUVERTE (hero) ============ */}
      <section className="hero" aria-labelledby="hero-title" data-chapter>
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

        <div className="container hero__content-dots">
          <div className="hero__dots" role="group" aria-label={t.home.hero.slidesAria}>
            {HERO_IMAGES.map((name, i) => (
              <button
                key={name}
                type="button"
                className={`hero__dot${i === heroIndex ? ' is-active' : ''}`}
                aria-label={fmt(t.home.visages.goTo, { caption: photo(name).caption || name })}
                aria-current={i === heroIndex ? 'true' : undefined}
                onClick={() => setHeroIndex(i)}
              >
                <span />
              </button>
            ))}
          </div>
        </div>

        <div className="hero__chapters">
          <div className="container hero__chapters-inner">
            {t.home.hero.chapters.map((c) => (
              <span key={c.time}>
                <b>{c.time}</b> {c.label}
              </span>
            ))}
            <a href="#aperitivo" className="hero__scroll" aria-label={t.home.hero.scrollAria}>
              <span>{t.home.hero.scroll}</span>
              <ChevronDown aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* Bandeau défilant */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee__track">
          {marquee.map((word, i) => (
            <span key={`${word}-${i}`} className="marquee__item">
              {word} <i>✦</i>
            </span>
          ))}
        </div>
      </div>

      {/* Pellicule de photos en mouvement */}
      <PhotoReel />

      {/* ============ CHAPITRE II — L'HEURE DE L'APERITIVO ============ */}
      <section className="chapitre chapitre--cream" data-chapter id="aperitivo" aria-labelledby="ch-aperitivo-title">
        <div className="container chapitre__inner">
          <div className="chapitre__copy" data-reveal>
            <p className="chapitre__num" aria-hidden="true">
              II
            </p>
            <p className="eyebrow">{t.home.aperitivo.eyebrow}</p>
            <h2 id="ch-aperitivo-title" className="display h2">
              {t.home.aperitivo.title1} <em>{t.home.aperitivo.title2}</em>
            </h2>
            <p className="chapitre__text">{t.home.benvenuti.lead}</p>
            <p className="chapitre__hand" aria-hidden="true">
              {t.home.benvenuti.hand}
            </p>
            <div className="chapitre__chips" role="group" aria-label={t.home.aperitivo.catsAria}>
              {menuCategories.map((c) => (
                <Link key={c.id} to={`/la-carte#${c.id}`} className="cat-chip">
                  {t.menu.categories[c.id].title} <small>{t.menu.categories[c.id].subtitle}</small>
                </Link>
              ))}
            </div>
            <div className="chapitre__actions">
              <Link to="/la-carte" className="btn btn--primary">
                {t.home.aperitivo.link} <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          </div>
          <div className="chapitre__gallery" data-reveal>
            <figure className="chapitre__photo chapitre__photo--main" style={depth(18)}>
              <Pic name="spritz-red" alt={photo('spritz-red').alt ?? ''} sizes="(max-width: 920px) 62vw, 34vw" />
              <figcaption>{photo('spritz-red').caption}</figcaption>
            </figure>
            <figure className="chapitre__photo chapitre__photo--front" style={depth(44)}>
              <Pic name="antipasti-plating" alt={photo('antipasti-plating').alt ?? ''} sizes="(max-width: 920px) 44vw, 24vw" />
            </figure>
            <figure className="chapitre__photo chapitre__photo--back" style={depth(8)}>
              <Pic name="cocktail-amber" alt={photo('cocktail-amber').alt ?? ''} sizes="(max-width: 920px) 30vw, 18vw" />
            </figure>
          </div>
        </div>
      </section>

      {/* ============ INTERLUDE — trois photos plein écran qui s'enchaînent au défilement ============ */}
      <section className="interlude" data-chapter aria-hidden="true">
        <div className="interlude__stage">
          <Seal className="interlude__seal" />
          {INTERLUDE_PHOTOS.map((name) => (
            <figure className="interlude__slide" key={name}>
              <Pic name={name} alt="" sizes="100vw" />
              <figcaption>{photo(name).caption}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ============ CHAPITRE III — LA CASA LIVE ============ */}
      <section className="chapitre chapitre--live" data-chapter id="live" aria-labelledby="ch-live-title">
        <div className="chapitre__bg" aria-hidden="true">
          <Pic name="music-duo-2" alt="" sizes="100vw" />
        </div>
        <div className="chapitre__shade" aria-hidden="true" />
        <div className="container chapitre__inner">
          <div className="chapitre__copy" data-reveal>
            <p className="chapitre__num" aria-hidden="true">
              III
            </p>
            <p className="eyebrow eyebrow--light">{t.home.live.eyebrow}</p>
            <h2 id="ch-live-title" className="display display--light h2">
              {t.home.live.title1} <em>{t.home.live.title2}</em>
            </h2>
            <p className="chapitre__text">{t.home.live.text}</p>
            <p className="chapitre__notice">
              <Music2 width={18} height={18} aria-hidden="true" /> {t.home.live.notice}
            </p>
            <div className="chapitre__actions">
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
          </div>
          <div className="chapitre__cards" data-reveal>
            <figure style={depth(20)}>
              <Pic name="music-guitar" alt={t.home.live.alts[0]} sizes="(max-width: 920px) 62vw, 32vw" />
            </figure>
            <figure style={depth(40)}>
              <Pic name="music-dj" alt={t.home.live.alts[2]} sizes="(max-width: 920px) 44vw, 24vw" />
            </figure>
          </div>
        </div>
      </section>

      {/* ============ CHAPITRE IV — LES VISAGES ============ */}
      <section className="chapitre chapitre--visages" data-chapter id="visages" aria-labelledby="ch-visages-title">
        <div className="container chapitre__inner chapitre__inner--center">
          <div className="chapitre__head" data-reveal>
            <p className="chapitre__num" aria-hidden="true">
              IV
            </p>
            <p className="eyebrow eyebrow--light">{t.home.visages.eyebrow}</p>
            <h2 id="ch-visages-title" className="display display--light h2">
              {t.home.visages.title1} <em>{t.home.visages.title2}</em>
            </h2>
          </div>
          <Coverflow3D items={albumSlides} />
        </div>
      </section>

      {/* ============ CHAPITRE V — LES OCCASIONS ============ */}
      <section className="chapitre chapitre--espresso" data-chapter id="occasions" aria-labelledby="ch-occasions-title">
        <div className="container chapitre__inner">
          <div className="chapitre__copy" data-reveal>
            <p className="chapitre__num" aria-hidden="true">
              V
            </p>
            <p className="eyebrow eyebrow--light">{t.home.occasions.eyebrow}</p>
            <h2 id="ch-occasions-title" className="display display--light h2">
              {t.home.occasions.title1} <em>{t.home.occasions.title2}</em>
            </h2>
            <div className="occasion-list chapitre__occasions" role="group" aria-label={t.home.occasions.aria}>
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
          <div className="chapitre__visual">
            <div className="occasion-visual">
              <div className="occasion-visual__inner" aria-live="polite">
                <Pic key={occasion.image} name={occasion.image} alt="" sizes="(max-width: 920px) 92vw, 42vw" />
                <div className="occasion-visual__caption">
                  <p>{occasionText.label}</p>
                  <span>{fmt(t.home.occasions.people, { n: occasion.people })}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ CHAPITRE VI — CE SOIR, ON SE RETROUVE À LA CASA ? ============ */}
      <FacadeScene>
        <div className="container s-final__content" data-reveal>
          <Seal className="s-final__seal" />
          <p className="chapitre__num chapitre__num--light" aria-hidden="true">
            VI
          </p>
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
        </div>
      </FacadeScene>

      {igItems.length > 0 && (
        <section className="s-journal" aria-labelledby="journal-title">
          <div className="container">
            <div className="s-journal__head" data-reveal>
              <div>
                <p className="eyebrow">{t.home.journal.eyebrow}</p>
                <h2 id="journal-title" className="display h2">
                  {t.home.journal.title1} <em>{t.home.journal.title2}</em>
                </h2>
              </div>
              <a href={business.social.instagram} target="_blank" rel="noopener noreferrer" className="btn btn--outline btn--sm" onClick={() => track('instagram_click', { from: 'home_journal' })}>
                <Instagram aria-hidden="true" /> {t.home.journal.follow}
              </a>
            </div>
            <div className="journal-grid">
              {igItems.map((item, i) => (
                <a key={item.id} href={item.permalink} target="_blank" rel="noopener noreferrer" className={`journal-item journal-item--${i === 0 ? 'a' : i === 1 ? 'b' : 'c'}`}>
                  <img src={item.image} alt="" loading="lazy" decoding="async" />
                  {item.caption && <span className="journal-item__cap">{item.caption}</span>}
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      {igItems.length > 0 && (
        <section className="s-journal" aria-labelledby="journal-title">
          <div className="container">
            <div className="s-journal__head" data-reveal>
              <div>
                <p className="eyebrow">{t.home.journal.eyebrow}</p>
                <h2 id="journal-title" className="display h2">
                  {t.home.journal.title1} <em>{t.home.journal.title2}</em>
                </h2>
              </div>
              <a href={business.social.instagram} target="_blank" rel="noopener noreferrer" className="btn btn--outline btn--sm" onClick={() => track('instagram_click', { from: 'home_journal' })}>
                <Instagram aria-hidden="true" /> {t.home.journal.follow}
              </a>
            </div>
            <div className="journal-grid">
              {igItems.map((item, i) => (
                <a key={item.id} href={item.permalink} target="_blank" rel="noopener noreferrer" className={`journal-item journal-item--${i === 0 ? 'a' : i === 1 ? 'b' : 'c'}`}>
                  <img src={item.image} alt="" loading="lazy" decoding="async" />
                  {item.caption && <span className="journal-item__cap">{item.caption}</span>}
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Infos pratiques : adresse, horaires, carte */}
      <section className="soiree-pratique" id="adresse" aria-labelledby="adresse-title">
        <div className="container soiree-pratique__grid" data-reveal>
          <div>
            <Seal className="seal--start" />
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
            <div className="soiree-pratique__actions">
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
            <HoursList showNote />
          </div>
          <div>
            <figure className="soiree-pratique__photo">
              <Pic name="casa-facade" alt={t.home.adresse.imgAlt} sizes="(max-width: 920px) 92vw, 45vw" />
              <figcaption>
                <MapPin aria-hidden="true" /> {t.home.adresse.caption}
              </figcaption>
            </figure>
            <MapEmbed />
          </div>
        </div>
      </section>
    </div>
  );
}
