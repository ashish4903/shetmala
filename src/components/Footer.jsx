import { MapPin, Phone } from 'lucide-react';
import { useLang } from '../lib/i18n.js';
import { business } from '../lib/content.js';
import { telUrl } from '../lib/whatsapp.js';
import { Logo, NAV } from './Header.jsx';
import { SocialLinks } from './Contact.jsx';

export default function Footer() {
  const { t, pick } = useLang();
  return (
    <footer className="site-footer">
      <div className="container site-footer__grid">
        <div>
          <Logo />
          <p className="site-footer__tag">{t('footerTag')}</p>
        </div>
        <div>
          <h2 className="site-footer__title">{t('navVisit')}</h2>
          <ul className="icon-list">
            <li>
              <MapPin size={18} aria-hidden="true" />
              <span>{pick(business.address)}</span>
            </li>
            <li>
              <Phone size={18} aria-hidden="true" />
              {business.phone ? (
                <a href={telUrl(business.phone)}>{business.phone}</a>
              ) : (
                <span>{t('contactSoon')}</span>
              )}
            </li>
          </ul>
          <h2 className="site-footer__title site-footer__title--follow">{t('followUs')}</h2>
          <SocialLinks />
        </div>
        <div>
          <h2 className="site-footer__title">{t('quickLinks')}</h2>
          <ul className="link-list">
            {[...NAV.slice(1), ['/help', 'navHelp']].map(([to, key]) => (
              <li key={to}>
                <a href={`#${to}`}>{t(key)}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="container site-footer__base">
        <span>{t('rights', { year: new Date().getFullYear() })}</span>
      </div>
    </footer>
  );
}
