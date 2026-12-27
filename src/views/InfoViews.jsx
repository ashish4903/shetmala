import { Check } from 'lucide-react';
import { useLang } from '../lib/i18n.js';
import { faq } from '../lib/content.js';

export function AboutView() {
  const { t } = useLang();
  return (
    <section className="section section--top">
      <div className="container narrow">
        <header className="page-head">
          <h1>{t('aboutTitle')}</h1>
          <p>{t('aboutLead')}</p>
        </header>
        <p className="soon-pill">{t('aboutStory')}</p>
        <ul className="promise-list">
          {['aboutPromise1', 'aboutPromise2', 'aboutPromise3'].map((key) => (
            <li key={key}>
              <Check size={22} aria-hidden="true" /> {t(key)}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function HelpView() {
  const { t, pick } = useLang();
  return (
    <section className="section section--top">
      <div className="container narrow">
        <header className="page-head">
          <h1>{t('helpTitle')}</h1>
        </header>
        <h2 className="sub-title">{t('faqTitle')}</h2>
        <div className="faq">
          {faq.map((f) => (
            <details key={f.id}>
              <summary>{pick(f.q)}</summary>
              <p>{pick(f.a)}</p>
            </details>
          ))}
        </div>
        <h2 className="sub-title">{t('privacyTitle')}</h2>
        <p>{t('privacyText')}</p>
      </div>
    </section>
  );
}

export function NotFoundView() {
  const { t } = useLang();
  return (
    <section className="section section--top">
      <div className="container narrow center">
        <h1>{t('notFoundTitle')}</h1>
        <p>{t('notFoundText')}</p>
        <a className="btn btn--primary" href="#/">
          {t('goHome')}
        </a>
      </div>
    </section>
  );
}
