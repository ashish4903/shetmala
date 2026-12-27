import { Info, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useLang } from '../lib/i18n.js';
import { business } from '../lib/content.js';
import { telUrl, whatsappUrl } from '../lib/whatsapp.js';
import { hasPhone, hasWhatsApp } from './Contact.jsx';

export function PreviewBanner() {
  const { t } = useLang();
  if (!business.placeholder) return null;
  return (
    <p className="preview-banner">
      <Info size={18} aria-hidden="true" /> {t('previewBanner')}
    </p>
  );
}

/** Bottom bar on phones: call, WhatsApp and directions. */
export function StickyContact() {
  const { t } = useLang();
  return (
    <nav className="sticky-contact" aria-label={t('navVisit')}>
      {hasPhone() && (
        <a href={telUrl(business.phone)}>
          <Phone size={20} aria-hidden="true" /> {t('callUs')}
        </a>
      )}
      {hasWhatsApp() && (
        <a href={whatsappUrl(business.whatsapp)} target="_blank" rel="noopener noreferrer">
          <MessageCircle size={20} aria-hidden="true" /> WhatsApp
        </a>
      )}
      <a href="#/visit">
        <MapPin size={20} aria-hidden="true" /> {t('navVisit')}
      </a>
    </nav>
  );
}
