const LOCALES = { mr: 'mr-IN', hi: 'hi-IN', en: 'en-IN' };

export function locale(lang) {
  return LOCALES[lang] || LOCALES.en;
}

export function formatPrice(amount, lang) {
  return new Intl.NumberFormat(locale(lang), {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(n, lang) {
  return new Intl.NumberFormat(locale(lang)).format(n);
}

function parseISO(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Formats a YYYY-MM-DD string as a readable local date, e.g. "Sun, 27 Dec". */
export function formatDate(iso, lang) {
  return new Intl.DateTimeFormat(locale(lang), {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(parseISO(iso));
}

/** Month name for 1-12, e.g. "Nov". */
export function monthName(month, lang) {
  return new Intl.DateTimeFormat(locale(lang), { month: 'short' }).format(
    new Date(2026, month - 1, 1),
  );
}

/** Local date as YYYY-MM-DD (not UTC, so late-evening visits show the right day). */
export function toISODate(date) {
  const p = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}
