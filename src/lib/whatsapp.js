import { formatDate } from './format.js';

export function whatsappUrl(number, text) {
  const digits = String(number).replace(/\D/g, '');
  return text
    ? `https://wa.me/${digits}?text=${encodeURIComponent(text)}`
    : `https://wa.me/${digits}`;
}

export function telUrl(phone) {
  return `tel:${String(phone).replace(/[^\d+]/g, '')}`;
}

/** Reference for a bulk enquiry, e.g. SM-BK-261227-0930. */
export function makeRef(now = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `SM-BK-${String(now.getFullYear()).slice(2)}${p(now.getMonth() + 1)}${p(now.getDate())}-${p(now.getHours())}${p(now.getMinutes())}`;
}

const LABELS = {
  mr: {
    greeting: 'नमस्कार! मोठ्या ऑर्डरबद्दल चौकशी:',
    ref: 'संदर्भ क्र.',
    name: 'नाव',
    phone: 'फोन',
    kind: 'कशासाठी',
    date: 'कधी हवे',
    items: 'भाज्या आणि प्रमाण',
    notes: 'टीप',
    flexible: 'ठरलेले नाही',
  },
  hi: {
    greeting: 'नमस्ते! बड़े ऑर्डर के बारे में पूछताछ:',
    ref: 'संदर्भ सं.',
    name: 'नाम',
    phone: 'फ़ोन',
    kind: 'किसके लिए',
    date: 'कब चाहिए',
    items: 'सब्ज़ियाँ और मात्रा',
    notes: 'नोट',
    flexible: 'तय नहीं',
  },
  en: {
    greeting: 'Hello! Enquiry about a bulk order:',
    ref: 'Ref no.',
    name: 'Name',
    phone: 'Phone',
    kind: 'For',
    date: 'Needed on',
    items: 'Vegetables and quantity',
    notes: 'Notes',
    flexible: 'Not fixed yet',
  },
};

/** Builds the WhatsApp text for a bulk enquiry. `kindLabel` is already translated. */
export function buildBulkMessage({ lang, ref, form, kindLabel }) {
  const L = LABELS[lang] || LABELS.en;
  const lines = [
    L.greeting,
    `${L.ref}: ${ref}`,
    '',
    `${L.name}: ${form.name.trim()}`,
    `${L.phone}: ${form.phone.trim()}`,
    `${L.kind}: ${kindLabel}`,
    `${L.date}: ${form.date ? formatDate(form.date, lang) : L.flexible}`,
    `${L.items}:`,
    form.items.trim(),
  ];
  if (form.notes.trim()) lines.push(`${L.notes}: ${form.notes.trim()}`);
  return lines.join('\n');
}

/** Short WhatsApp question about one item. */
export function availabilityMessage(itemName, lang) {
  const text = {
    mr: `नमस्कार! आज ${itemName} मिळेल का?`,
    hi: `नमस्ते! क्या आज ${itemName} मिलेगा?`,
    en: `Hello! Is ${itemName} available today?`,
  };
  return text[lang] || text.en;
}
