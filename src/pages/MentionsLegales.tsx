import { PageHero } from '../components/PageHero';
import { Reveal } from '../components/Reveal';
import { business, shortAddress } from '../lib/business';
import { useI18n, fmt } from '../i18n';

export default function MentionsLegales() {
  const { t } = useI18n();
  const c = t.legal;
  const vars = {
    company: business.company,
    address: shortAddress,
    country: business.address.country,
    enterprise: business.enterpriseNumber,
    name: business.name,
    instagram: business.social.instagramHandle,
    design: business.credits.design || '—',
    photos: business.credits.photos,
  };
  return (
    <>
      <PageHero
        image="casa-lamps"
        alt={c.hero.alt}
        title={
          <>
            {c.hero.title1} <em>{c.hero.title2}</em>
          </>
        }
        sub={c.hero.sub}
        crumb={c.hero.crumb}
      />

      <section className="section section--cream legal-page">
        <div className="container--narrow legal-body">
          <Reveal>
            <p className="legal-note !mt-0">{c.note}</p>
            {c.sections.map((section) => (
              <div key={section.id}>
                <h2 id={section.id}>{section.title}</h2>
                {section.paragraphs.map((p, i) => (
                  <p key={i}>{fmt(p, vars)}</p>
                ))}
              </div>
            ))}
          </Reveal>
        </div>
      </section>
    </>
  );
}
