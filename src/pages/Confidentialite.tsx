import { Fragment } from 'react';
import { PageHero } from '../components/PageHero';
import { Reveal } from '../components/Reveal';
import { business, shortAddress } from '../lib/business';
import { useI18n, fmt } from '../i18n';

export default function Confidentialite() {
  const { t } = useI18n();
  const c = t.privacy;
  const vars = {
    company: business.company,
    address: shortAddress,
    country: business.address.country,
    enterprise: business.enterpriseNumber,
    name: business.name,
    instagram: business.social.instagramHandle,
  };
  return (
    <>
      <PageHero
        image="casa-logo-wall"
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
            {c.sections.map((section) => {
              const list = 'list' in section ? section.list : undefined;
              const links = 'links' in section ? section.links : undefined;
              return (
                <div key={section.id}>
                  <h2 id={section.id}>{section.title}</h2>
                  {section.paragraphs.map((p, i) => (
                    <Fragment key={i}>
                      <p>{fmt(p, vars)}</p>
                      {i === 0 && list && (
                        <ul>
                          {list.map((li) => (
                            <li key={li}>{li}</li>
                          ))}
                        </ul>
                      )}
                    </Fragment>
                  ))}
                  {links && (
                    <p>
                      {links.map((l) => (
                        <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
                          {l.label}
                        </a>
                      ))}
                    </p>
                  )}
                </div>
              );
            })}
          </Reveal>
        </div>
      </section>
    </>
  );
}
