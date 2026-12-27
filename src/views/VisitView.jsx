import { CalendarDays, Clock, ExternalLink, MapPin, Phone, UserRound } from 'lucide-react';
import { useLang } from '../lib/i18n.js';
import { business } from '../lib/content.js';
import { ContactButtons, ReviewLinks } from '../components/Contact.jsx';

export const mapsUrl = (query) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

export default function VisitView() {
  const { t, pick } = useLang();
  const rows = [
    [MapPin, 'addressLabel', pick(business.address)],
    [CalendarDays, 'daysLabel', pick(business.days) || t('daysSoon')],
    [Clock, 'hoursLabel', pick(business.hours) || t('timingsSoon')],
    [Phone, 'phoneLabel', business.phone || t('contactSoon')],
  ];
  if (pick(business.owner)) rows.unshift([UserRound, 'ownerLabel', pick(business.owner)]);
  return (
    <section className="section section--top">
      <div className="container narrow">
        <header className="page-head">
          <h1>{t('visitTitle')}</h1>
          <p>{t('visitLead')}</p>
        </header>
        <dl className="visit-list">
          {rows.map(([Icon, label, value]) => (
            <div key={label} className="visit-list__row">
              <Icon size={24} aria-hidden="true" />
              <dt>{t(label)}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="button-row">
          <a
            className="btn btn--primary btn--lg"
            href={mapsUrl(business.mapsQuery)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MapPin size={20} aria-hidden="true" /> {t('openMaps')}{' '}
            <ExternalLink size={16} aria-hidden="true" />
          </a>
        </div>
        <div className="visit-contact">
          <ContactButtons size="lg" quiet />
        </div>
        <ReviewLinks />
      </div>
    </section>
  );
}
