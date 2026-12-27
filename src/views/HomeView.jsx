import { useState } from 'react';
import { ArrowRight, Handshake, MapPin, Sprout, Sun } from 'lucide-react';
import { useLang } from '../lib/i18n.js';
import { business, categories, produce } from '../lib/content.js';
import { ProduceArt } from '../components/Art.jsx';
import { TodayBadge, TodayChips } from '../components/Produce.jsx';
import { ContactButtons } from '../components/Contact.jsx';
import { href } from '../lib/router.js';

const WHY = [
  [Sprout, 'why1Title', 'why1Text'],
  [Sun, 'why2Title', 'why2Text'],
  [Handshake, 'why3Title', 'why3Text'],
];

export default function HomeView() {
  const { t, pick } = useLang();
  const [now] = useState(() => new Date());
  return (
    <>
      <section className="hero">
        <div className="container hero__inner">
          <div className="hero__copy">
            <p className="eyebrow">{t('heroEyebrow')}</p>
            <h1>{pick(business.tagline)}</h1>
            <p className="hero__text">{t('heroText')}</p>
            <div className="button-row">
              <a className="btn btn--primary btn--lg" href="#/today">
                {t('heroToday')} <ArrowRight size={20} aria-hidden="true" />
              </a>
              <a className="btn btn--ghost btn--lg" href="#/visit">
                <MapPin size={20} aria-hidden="true" /> {t('heroVisit')}
              </a>
            </div>
          </div>
          <div className="hero__art" aria-hidden="true">
            {categories.map((c) => (
              <ProduceArt key={c.id} category={c.id} size={150} />
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="today-title">
        <div className="container">
          <div className="today-panel">
            <h2 id="today-title">{t('todayTitle')}</h2>
            <TodayBadge now={now} />
            <TodayChips limit={8} />
            <a className="link-arrow" href="#/today">
              {t('seeAllToday')} <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <section className="section section--tint" aria-labelledby="cats-title">
        <div className="container">
          <h2 id="cats-title" className="center">
            {t('categoriesTitle')}
          </h2>
          <ul className="cat-grid">
            {categories.map((c) => (
              <li key={c.id}>
                <a className="cat-card" href={href('/produce', { cat: c.id })}>
                  <ProduceArt category={c.id} size={88} />
                  <span className="cat-card__name">{pick(c.name)}</span>
                  <span className="cat-card__count">
                    {produce
                      .filter((p) => p.category === c.id)
                      .slice(0, 3)
                      .map((p) => pick(p.name))
                      .join(', ')}
                    …
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="why-title">
        <div className="container">
          <h2 id="why-title" className="center">
            {t('whyTitle')}
          </h2>
          <ul className="why-grid">
            {WHY.map(([Icon, title, text]) => (
              <li key={title} className="why-card">
                <Icon size={32} aria-hidden="true" />
                <h3>{t(title)}</h3>
                <p>{t(text)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section bulk-band" aria-labelledby="bulk-band-title">
        <div className="container bulk-band__inner">
          <div>
            <h2 id="bulk-band-title">{t('bulkBandTitle')}</h2>
            <p>{t('bulkBandText')}</p>
          </div>
          <a className="btn btn--light btn--lg" href="#/bulk">
            {t('bulkBandCta')} <ArrowRight size={20} aria-hidden="true" />
          </a>
        </div>
      </section>

      <section className="section" aria-labelledby="visit-title">
        <div className="container">
          <div className="visit-card">
            <div>
              <h2 id="visit-title">{t('visitTitle')}</h2>
              <p className="visit-card__address">
                <MapPin size={20} aria-hidden="true" /> {pick(business.address)}
              </p>
              <p>{pick(business.hours) || t('timingsSoon')}</p>
            </div>
            <div className="visit-card__actions">
              <ContactButtons />
              <a className="link-arrow" href="#/visit">
                {t('heroVisit')} <ArrowRight size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
