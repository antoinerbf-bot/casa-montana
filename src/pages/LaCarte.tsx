import { useEffect, useState } from 'react';
import { ArrowRight, Info } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { Pic } from '../components/Pic';
import { Reveal } from '../components/Reveal';
import { Tilt } from '../components/Tilt';
import { Parallax } from '../components/Parallax';
import { CtaBand } from '../components/CtaBand';
import { menuCategories } from '../data/menu';
import { track } from '../lib/analytics';
import { useI18n, fmt } from '../i18n';

export default function LaCarte() {
  const { t } = useI18n();
  const c = t.carte;
  const [active, setActive] = useState('aperitivo');

  useEffect(() => {
    track('menu_view', { source: 'page_carte' });
  }, []);

  useEffect(() => {
    const sections = menuCategories.map((cat) => document.getElementById(cat.id)).filter(Boolean) as HTMLElement[];
    if (!sections.length || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: '-38% 0px -55% 0px', threshold: 0 },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  return (
    <>
      <PageHero
        image="casa-menu-card"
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
        <div className="container menu-intro">
          <Reveal className="menu-intro__media" effect="3d">
            <Tilt max={6} lift={8}>
              <Parallax speed={20}>
                <Pic name="spritz-barrel" alt={c.intro.imgAlt} sizes="(max-width: 920px) 92vw, 46vw" />
              </Parallax>
            </Tilt>
          </Reveal>
          <Reveal effect="3d">
            <p className="eyebrow">{c.intro.eyebrow}</p>
            <h2 className="display h2">
              {c.intro.title1} <em>{c.intro.title2}</em>
            </h2>
            <p className="lead mt-6">{c.intro.lead}</p>
            <div className="body-text mt-5">
              <p>{c.intro.p}</p>
            </div>
            <p className="menu-intro__note">
              <Info width={15} height={15} className="inline-block align-text-bottom mr-1.5" aria-hidden="true" />
              {c.intro.note}
            </p>
          </Reveal>
        </div>
      </section>

      <nav className="container menu-tabs" aria-label={c.tabsAria}>
        {menuCategories.map((cat) => (
          <a key={cat.id} href={`#${cat.id}`} className={`menu-tab ${active === cat.id ? 'is-active' : ''}`}>
            {t.menu.categories[cat.id].title} <small>{t.menu.categories[cat.id].subtitle}</small>
          </a>
        ))}
      </nav>

      <section className="section section--cream !pt-6">
        <div className="container">
          {menuCategories.map((cat, i) => {
            const m = t.menu.categories[cat.id];
            return (
              <Reveal key={cat.id} as="article" id={cat.id} className="menu-cat" effect="3d">
                <Tilt as="figure" className="menu-cat__media" max={7} lift={10}>
                  <Parallax speed={16}>
                    <Pic name={cat.image} alt={m.imageAlt} sizes="(max-width: 920px) 92vw, 38vw" />
                  </Parallax>
                </Tilt>
                <div>
                  <span className="menu-cat__index">0{i + 1}</span>
                  <h2>{m.title}</h2>
                  <p className="menu-cat__sub">{m.subtitle}</p>
                  <p className="menu-cat__intro">{m.intro}</p>
                  <ul className="tag-list" aria-label={c.highlightsAria}>
                    {m.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>

                  {cat.items && cat.items.length > 0 && (
                    <ul className="menu-items">
                      {cat.items.map((item) => (
                        <li key={item.name}>
                          <div className="menu-items__row">
                            <span>{item.name}</span>
                            <span>{item.price ?? '—'}</span>
                          </div>
                          {item.description && <p>{item.description}</p>}
                          {item.allergens && item.allergens.length > 0 && <p>{fmt(c.allergens, { list: item.allergens.join(', ') })}</p>}
                        </li>
                      ))}
                    </ul>
                  )}

                  <p className="menu-cat__foot">
                    <span>{c.foot}</span>
                  </p>
                </div>
              </Reveal>
            );
          })}

          <Reveal className="mt-10 max-w-[46rem] border-t border-[var(--line)] pt-6 text-[0.84rem] leading-relaxed text-[var(--ink-soft)]">
            <p className="mb-2">{c.allergenNote}</p>
            <p>{c.moderation}</p>
          </Reveal>
          <Reveal className="mt-8">
            <a href="#aperitivo" className="link-arrow">
              {c.backTop} <ArrowRight aria-hidden="true" className="-rotate-90" />
            </a>
          </Reveal>
        </div>
      </section>

      <CtaBand
        image="spritz-green"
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
