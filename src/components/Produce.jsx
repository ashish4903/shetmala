import { CalendarDays, Leaf, MessageCircle, Sparkles } from 'lucide-react';
import { useLang } from '../lib/i18n.js';
import { business, produce, today } from '../lib/content.js';
import { formatDate, formatPrice, monthName, toISODate } from '../lib/format.js';
import { inSeason, seasonRange, todayStatus } from '../lib/produce.js';
import { availabilityMessage, whatsappUrl } from '../lib/whatsapp.js';
import { hasWhatsApp } from './Contact.jsx';
import { ProduceArt } from './Art.jsx';

export function ProduceCard({ item, month }) {
  const { t, pick, lang } = useLang();
  const range = seasonRange(item.season);
  const name = pick(item.name);
  return (
    <article className={`produce-card produce-card--${item.category}`}>
      <ProduceArt category={item.category} size={80} />
      <div className="produce-card__body">
        <h3 className="produce-card__name">{name}</h3>
        <p className="produce-card__season">
          {inSeason(item, month) ? (
            <span className="badge badge--season">
              <Sparkles size={14} aria-hidden="true" /> {t('inSeason')}
            </span>
          ) : null}
          <span>
            {range
              ? t('seasonRange', {
                  from: monthName(range[0], lang),
                  to: monthName(range[1], lang),
                })
              : t('allYear')}
          </span>
        </p>
        <p className="produce-card__price">
          {item.price
            ? t('pricePer', { price: formatPrice(item.price, lang), unit: t(`unit_${item.unit}`) })
            : t('rateAsk')}
        </p>
        {hasWhatsApp() && (
          <a
            className="btn btn--ghost btn--sm"
            href={whatsappUrl(business.whatsapp, availabilityMessage(name, lang))}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t('askLabel', { item: name })}
          >
            <MessageCircle size={16} aria-hidden="true" /> {t('askAvailability')}
          </a>
        )}
      </div>
    </article>
  );
}

/** Date line for today's list: updated today, an older date, or a preview sample. */
export function TodayBadge({ now }) {
  const { t, lang } = useLang();
  const status = todayStatus(today, toISODate(now));
  const text =
    status === 'sample'
      ? t('todaySample')
      : t(status === 'today' ? 'todayFresh' : 'todayOld', { date: formatDate(today.date, lang) });
  return (
    <p className={`today-badge today-badge--${status}`}>
      <CalendarDays size={18} aria-hidden="true" /> {text}
    </p>
  );
}

/** Chips for the items in today.json; `limit` shows only the first few. */
export function TodayChips({ limit }) {
  const { t, pick } = useLang();
  const byId = new Map(produce.map((p) => [p.id, p]));
  const items = today.items.map((id) => byId.get(id)).filter(Boolean);
  if (items.length === 0) return <p className="soon-pill">{t('todayEmpty')}</p>;
  const shown = limit ? items.slice(0, limit) : items;
  return (
    <ul className="today-chips">
      {shown.map((item) => (
        <li key={item.id} className={`today-chip today-chip--${item.category}`}>
          <Leaf size={16} aria-hidden="true" /> {pick(item.name)}
        </li>
      ))}
    </ul>
  );
}
