import { Link } from '../components/LocalLink';
import { ArrowRight, CalendarCheck, Facebook, Instagram, Mail, Navigation, Phone } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { Pic } from '../components/Pic';
import { Reveal } from '../components/Reveal';
import { Parallax } from '../components/Parallax';
import { HoursList } from '../components/HoursList';
import { MapEmbed } from '../components/MapEmbed';
import { business, mapsDirectionsUrl, shortAddress } from '../lib/business';
import { track } from '../lib/analytics';
import { useI18n, fmt } from '../i18n';

export default function Contact() {
  const { t } = useI18n();
  const c = t.contact;
  return (
    <>
      <PageHero
        image="casa-facade-2"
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
        <div className="container contact-grid">
          <Reveal>
            <figure className="contact-media">
              <Parallax speed={20}>
                <Pic name="casa-facade" alt={c.address.imgAlt} sizes="(max-width: 920px) 92vw, 46vw" />
              </Parallax>
            </figure>
            <p className="eyebrow">{c.address.eyebrow}</p>
            <h2 className="display h2">
              {c.address.title1} <em>{c.address.title2}</em>
            </h2>
            <address className="mt-5 font-[var(--serif)] text-[1.5rem] not-italic leading-snug text-[var(--espresso)]">
              {business.name}
              <br />
              {business.address.street}
              <br />
              {business.address.postalCode} {business.address.city}
              <br />
              {business.address.country}
            </address>

            <div className="mt-8">
              <HoursList showNote />
            </div>

            <MapEmbed />

            <div className="btn-row mt-6">
              <a className="btn btn--primary" href={mapsDirectionsUrl} target="_blank" rel="noopener noreferrer" onClick={() => track('directions_click', { from: 'contact' })}>
                <Navigation aria-hidden="true" /> {t.common.directionsGoogle}
              </a>
              <Link to="/reservation" className="btn btn--outline">
                {t.common.reserveTable} <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="contact-card">
              <p className="eyebrow eyebrow--plain !mb-3">{c.card1.eyebrow}</p>
              <h2>{c.card1.title}</h2>
              <p>{c.card1.p1}</p>
              <p>{c.card1.p2}</p>
              <div className="btn-row mt-6">
                <Link to="/reservation" className="btn btn--primary">
                  <CalendarCheck aria-hidden="true" /> {t.common.reserveTable}
                </Link>
              </div>
              <div className="contact-list">
                <a href={business.social.instagram} target="_blank" rel="noopener noreferrer" onClick={() => track('instagram_click', { from: 'contact' })}>
                  <Instagram aria-hidden="true" /> {fmt(c.card1.instagram, { handle: business.social.instagramHandle })}
                </a>
                <a href={business.social.facebook} target="_blank" rel="noopener noreferrer">
                  <Facebook aria-hidden="true" /> {c.card1.facebook}
                </a>
                <a href={mapsDirectionsUrl} target="_blank" rel="noopener noreferrer" onClick={() => track('directions_click', { from: 'contact_list' })}>
                  <Navigation aria-hidden="true" /> {fmt(c.card1.directions, { address: shortAddress })}
                </a>
                {business.phone && (
                  <a href={`tel:${business.phone.replace(/\s+/g, '')}`}>
                    <Phone aria-hidden="true" /> {fmt(c.card1.phone, { phone: business.phone })}
                  </a>
                )}
                {business.email && (
                  <a href={`mailto:${business.email}`}>
                    <Mail aria-hidden="true" /> {fmt(c.card1.email, { email: business.email })}
                  </a>
                )}
              </div>
              {!business.phone && !business.email && <p className="mt-6 text-[0.8rem] leading-relaxed text-[var(--ink-soft)]">{c.card1.note}</p>}
            </div>

            <div className="contact-card mt-6">
              <h2 className="!text-[1.5rem]">{c.card2.title}</h2>
              <p>{fmt(c.card2.text, { n: business.reservation.maxPeopleOnline })}</p>
              <Link to="/reservation?occasion=celebrer&people=8" className="btn btn--outline btn--sm mt-2" onClick={() => track('reservation_start', { from: 'contact_group' })}>
                {c.card2.cta} <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
