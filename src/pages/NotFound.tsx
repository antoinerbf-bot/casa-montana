import { Link } from '../components/LocalLink';
import { ArrowRight, Home } from 'lucide-react';
import { Pic } from '../components/Pic';
import { useI18n } from '../i18n';

export default function NotFound() {
  const { t } = useI18n();
  const c = t.notFound;
  return (
    <section className="notfound">
      <div className="notfound__media" aria-hidden="true">
        <Pic name="hero-1" alt="" sizes="100vw" priority />
      </div>
      <div className="notfound__content">
        <p className="notfound__code">404</p>
        <h1 className="display display--light h2">
          {c.title1} <em>{c.title2}</em>
        </h1>
        <p>{c.text}</p>
        <div className="notfound__actions">
          <Link to="/" className="btn btn--primary">
            <Home aria-hidden="true" /> {c.home}
          </Link>
          <Link to="/la-carte" className="btn btn--ghost">
            {c.menu} <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
