import business from '../content/business.json';
import categories from '../content/categories.json';
import produce from '../content/produce.json';
import today from '../content/today.json';
import faq from '../content/faq.json';
import { seasonRange } from './produce.js';

export { business, categories, produce, today, faq };

const LANGS = ['mr', 'hi', 'en'];
const UNITS = ['kg', 'bunch', 'dozen', 'piece'];

function textIn(value, where, problems, { optional = false } = {}) {
  const filled = LANGS.filter((l) => typeof value?.[l] === 'string' && value[l].trim());
  if (optional && filled.length === 0) return;
  for (const l of LANGS) {
    if (!filled.includes(l)) problems.push(`${where}: missing "${l}" text`);
  }
}

const httpsOrEmpty = (url) => !url || /^https:\/\/\S+$/.test(url);

/** Checks the editable content files; returns a list of human-readable problems. */
export function checkContent(data = { business, categories, produce, today, faq }) {
  const problems = [];
  const b = data.business;
  textIn(b.name, 'business.name', problems);
  textIn(b.tagline, 'business.tagline', problems);
  textIn(b.address, 'business.address', problems);
  for (const key of ['owner', 'days', 'hours']) {
    textIn(b[key], `business.${key}`, problems, { optional: true });
  }
  if (b.whatsapp && !/^91[6-9]\d{9}$/.test(String(b.whatsapp))) {
    problems.push(
      'business.whatsapp: use 91 followed by the 10-digit mobile number, or leave empty',
    );
  }
  if (b.phone && !/^\+?[\d\s-]{10,16}$/.test(b.phone)) {
    problems.push('business.phone: use a phone number like +91 98765 43210, or leave empty');
  }
  if (!/^https:\/\/[^/\s]+\/?$/.test(String(b.siteUrl || ''))) {
    problems.push('business.siteUrl: use the site address, e.g. https://example.com');
  }
  for (const [group, keys] of [
    ['social', ['facebook', 'instagram']],
    ['google', ['reviewUrl', 'profileUrl']],
  ]) {
    for (const key of keys) {
      if (!httpsOrEmpty(b[group]?.[key])) {
        problems.push(`business.${group}.${key}: use a full https:// link or leave it empty`);
      }
    }
  }

  const catIds = new Set();
  for (const c of data.categories) {
    if (catIds.has(c.id)) problems.push(`category ${c.id}: duplicate id`);
    catIds.add(c.id);
    textIn(c.name, `category ${c.id}.name`, problems);
  }

  const ids = new Set();
  for (const p of data.produce) {
    const where = `produce ${p.id}`;
    if (ids.has(p.id)) problems.push(`${where}: duplicate id`);
    ids.add(p.id);
    if (!/^[a-z0-9-]+$/.test(p.id)) problems.push(`${where}: id may only use a-z, 0-9 and -`);
    if (!catIds.has(p.category)) problems.push(`${where}: unknown category "${p.category}"`);
    textIn(p.name, `${where}.name`, problems);
    if (!UNITS.includes(p.unit)) problems.push(`${where}: unit must be one of ${UNITS.join(', ')}`);
    if (p.price !== null && p.price !== undefined && !(Number.isFinite(p.price) && p.price > 0)) {
      problems.push(`${where}: price must be above 0, or null for "ask for today's rate"`);
    }
    const season = p.season || [];
    const validMonths = season.every((m) => Number.isInteger(m) && m >= 1 && m <= 12);
    if (!validMonths || new Set(season).size !== season.length) {
      problems.push(`${where}: season must list months 1 to 12 once each`);
    } else if (season.length) {
      const [start, end] = seasonRange(season);
      const span = ((end - start + 12) % 12) + 1;
      if (span !== season.length) problems.push(`${where}: season months must run in a row`);
    }
  }

  const t = data.today;
  if (t.date && !/^\d{4}-\d{2}-\d{2}$/.test(t.date)) {
    problems.push('today.date: use a date like 2027-01-15, or leave empty');
  }
  for (const id of t.items || []) {
    if (!ids.has(id)) problems.push(`today.items: "${id}" is not in produce.json`);
  }
  textIn(t.note, 'today.note', problems, { optional: true });

  for (const f of data.faq) {
    textIn(f.q, `faq ${f.id}.q`, problems);
    textIn(f.a, `faq ${f.id}.a`, problems);
  }
  return problems;
}
