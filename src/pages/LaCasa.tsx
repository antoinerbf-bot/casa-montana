import { Link } from '../components/LocalLink';
import { ArrowRight } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { Pic } from '../components/Pic';
import { Reveal } from '../components/Reveal';
import { Parallax } from '../components/Parallax';
import { Tilt } from '../components/Tilt';
import { CtaBand } from '../components/CtaBand';
import { useI18n } from '../i18n';

export default function LaCasa() {
  const { t } = useI18n();
  const c = t.casa;
  return (
    <>
      <PageHero
        image="casa-interior"
        alt={c.hero.alt}
        title={
          <>
            {c.hero.title1} <em>{c.hero.title2}</em>
          </>
        }
        sub={c.hero.sub}
        crumb={c.hero.crumb}
      />

      <section className="section section--ivory">
        <div className="container story-intro">
          <Reveal className="story-intro__media" effect="3d">
            <Tilt max={6} lift={8}>
              <Parallax speed={24}>
                <Pic name="casa-logo-sign" alt={c.intro.imgAlt} sizes="(max-width: 920px) 92vw, 44vw" />
              </Parallax>
            </Tilt>
            <p className="story-intro__quote">{c.intro.quote}</p>
          </Reveal>
          <Reveal effect="3d">
            <p className="eyebrow">{c.intro.eyebrow}</p>
            <h2 className="display h2">
              {c.intro.title1} <em>{c.intro.title2}</em>
            </h2>
            <p className="lead mt-6">{c.intro.lead}</p>
            <div className="body-text mt-5">
              <p>{c.intro.p1}</p>
              <p>{c.intro.p2}</p>
              <p>{c.intro.p3}</p>
            </div>
            <div className="btn-row mt-7">
              <Link to="/la-carte" className="btn btn--primary">
                {c.intro.cta1} <ArrowRight aria-hidden="true" />
              </Link>
              <Link to="/galerie" className="btn btn--outline">
                {c.intro.cta2}
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section section--olive">
        <div className="container">
          <Reveal className="max-w-[38rem] mb-12" effect="3d">
            <p className="eyebrow eyebrow--light">{c.pillars.eyebrow}</p>
            <h2 className="display display--light h2">
              {c.pillars.title1} <em>{c.pillars.title2}</em>
            </h2>
          </Reveal>
          <div className="pillars">
            {c.pillars.items.map((p, i) => (
              <Reveal key={p.title} className="pillar" delay={i * 100} effect="3d">
                <span className="pillar__num">0{i + 1}</span>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container split">
          <Reveal className="split__media" effect="3d">
            <Tilt as="figure" max={6} lift={8}>
              <Parallax speed={18}>
                <Pic name="casa-billiard" alt={c.place.imgAlt1} sizes="(max-width: 920px) 50vw, 28vw" />
              </Parallax>
            </Tilt>
            <Tilt as="figure" max={8} lift={8}>
              <Parallax speed={-14}>
                <Pic name="casa-lamps" alt={c.place.imgAlt2} sizes="(max-width: 920px) 36vw, 22vw" />
              </Parallax>
            </Tilt>
          </Reveal>
          <Reveal effect="3d">
            <p className="eyebrow">{c.place.eyebrow}</p>
            <h2 className="display h2">
              {c.place.title1} <em>{c.place.title2}</em>
            </h2>
            <div className="body-text mt-5">
              <p>{c.place.p1}</p>
              <p>{c.place.p2}</p>
            </div>
            <div className="editorial-duo mt-8">
              <Tilt as="figure" className="duo-a" max={7} lift={8}>
                <Parallax speed={16}>
                  <Pic name="casa-terrace" alt={c.place.imgAlt3} sizes="(max-width: 920px) 82vw, 34vw" />
                </Parallax>
              </Tilt>
              <Tilt as="figure" className="duo-b" max={7} lift={8}>
                <Parallax speed={-12}>
                  <Pic name="casa-corridor" alt={c.place.imgAlt4} sizes="(max-width: 920px) 60vw, 24vw" />
                </Parallax>
              </Tilt>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section section--espresso">
        <div className="container">
          <Reveal className="max-w-[38rem] mb-12" effect="3d">
            <p className="eyebrow eyebrow--light">{c.chapters.eyebrow}</p>
            <h2 className="display display--light h2">
              {c.chapters.title1} <em>{c.chapters.title2}</em>
            </h2>
          </Reveal>
          <div className="grid gap-x-12 gap-y-10 md:grid-cols-2">
            {c.chapters.items.map((chapter, i) => (
              <Reveal key={chapter.time} className="pillar" delay={i * 80} effect="3d">
                <span className="pillar__num">{chapter.time}</span>
                <h3>{chapter.title}</h3>
                <p>{chapter.text}</p>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-10 max-w-[44rem] text-[0.82rem] leading-relaxed text-[rgba(244,229,211,0.6)]">
            <p>{c.chapters.note}</p>
          </Reveal>
        </div>
      </section>

      <CtaBand
        image="casa-interior"
        title={
          <>
            {c.cta.title1} <em>{c.cta.title2}</em>
          </>
        }
      />
    </>
  );
}
