import { ExternalLink, MessageCircle, Phone, Star } from 'lucide-react';
import { useLang } from '../lib/i18n.js';
import { business } from '../lib/content.js';
import { telUrl, whatsappUrl } from '../lib/whatsapp.js';

export const hasPhone = () => Boolean(business.phone);
export const hasWhatsApp = () => Boolean(business.whatsapp) && !business.placeholder;

/** Call and WhatsApp buttons; a "coming soon" note until the numbers are added. */
export function ContactButtons({ size = '', quiet = false }) {
  const { t } = useLang();
  const cls = size ? ` btn--${size}` : '';
  if (!hasPhone() && !hasWhatsApp()) {
    return quiet ? null : <p className="soon-pill">{t('contactSoon')}</p>;
  }
  return (
    <div className="button-row">
      {hasPhone() && (
        <a className={`btn btn--ghost${cls}`} href={telUrl(business.phone)}>
          <Phone size={20} aria-hidden="true" /> {t('callUs')}
        </a>
      )}
      {hasWhatsApp() && (
        <a
          className={`btn btn--whatsapp${cls}`}
          href={whatsappUrl(business.whatsapp)}
          target="_blank"
          rel="noopener noreferrer"
        >
          <MessageCircle size={20} aria-hidden="true" /> {t('whatsappUs')}
        </a>
      )}
    </div>
  );
}

/** "Review us" and "See our reviews" on Google; "coming soon" until the links are added. */
export function ReviewLinks() {
  const { t } = useLang();
  const links = [
    [business.google?.reviewUrl, 'reviewUs'],
    [business.google?.profileUrl, 'seeReviews'],
  ].filter(([url]) => url);
  return (
    <div className="reviews">
      <h2 className="reviews__title">
        <Star size={20} aria-hidden="true" /> {t('reviewsTitle')}
      </h2>
      {links.length === 0 ? (
        <p className="soon-pill">{t('reviewsSoon')}</p>
      ) : (
        <div className="button-row">
          {links.map(([url, key]) => (
            <a
              key={key}
              className="btn btn--ghost"
              href={url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t(key)} <ExternalLink size={16} aria-hidden="true" />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

/** Facebook and Instagram links, or "coming soon". */
export function SocialLinks() {
  const { t } = useLang();
  const links = [
    [business.social?.facebook, 'Facebook'],
    [business.social?.instagram, 'Instagram'],
  ].filter(([url]) => url);
  if (links.length === 0) return <p className="soon-pill soon-pill--dark">{t('socialSoon')}</p>;
  return (
    <ul className="link-list">
      {links.map(([url, label]) => (
        <li key={label}>
          <a href={url} target="_blank" rel="noopener noreferrer">
            {label}
          </a>
        </li>
      ))}
    </ul>
  );
}
