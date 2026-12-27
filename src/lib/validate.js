/** Normalises Indian mobile numbers: strips spaces, dashes, +91 or a leading 0. */
export function normalisePhone(raw) {
  let digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  return digits;
}

export function isMobile(raw) {
  return /^[6-9]\d{9}$/.test(normalisePhone(raw));
}

export const BULK_KINDS = ['hotel', 'wedding', 'event', 'shop', 'other'];

/** Bulk enquiry form; returns field -> error key, empty when valid. Dates are YYYY-MM-DD. */
export function validateBulk(form, { today }) {
  const errors = {};
  if (form.name.trim().length < 2) errors.name = 'errName';
  if (!isMobile(form.phone)) errors.phone = 'errPhone';
  if (!BULK_KINDS.includes(form.kind)) errors.kind = 'errKind';
  if (form.date && (!/^\d{4}-\d{2}-\d{2}$/.test(form.date) || form.date < today)) {
    errors.date = 'errDate';
  }
  if (form.items.trim().length < 5) errors.items = 'errItems';
  return errors;
}
