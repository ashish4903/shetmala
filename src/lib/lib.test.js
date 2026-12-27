import { describe, expect, it } from 'vitest';
import * as content from './content.js';
import { headTags } from './seo.js';
import { inSeason, searchKey, searchProduce, seasonRange, todayStatus } from './produce.js';
import { formatDate, monthName, toISODate } from './format.js';
import { isMobile, normalisePhone, validateBulk } from './validate.js';
import { availabilityMessage, buildBulkMessage, makeRef, telUrl, whatsappUrl } from './whatsapp.js';
import { STRINGS, translate } from './i18n.js';
import { parseHash, href } from './router.js';
import { readJSON, writeJSON } from './storage.js';

const { business, categories, produce, today, faq, checkContent } = content;
const data = (over = {}) => ({ business, categories, produce, today, faq, ...over });

describe('content', () => {
  it('passes the content checks', () => {
    expect(checkContent()).toEqual([]);
  });

  it('has the same interface text keys in every language', () => {
    const keys = Object.keys(STRINGS.en).sort();
    expect(Object.keys(STRINGS.mr).sort()).toEqual(keys);
    expect(Object.keys(STRINGS.hi).sort()).toEqual(keys);
  });

  it('never invents prices or contact details', () => {
    expect(produce.every((p) => p.price === null)).toBe(true);
    expect(business.phone).toBe('');
    expect(business.whatsapp).toBe('');
  });

  it('reports mistakes in the content files', () => {
    const bad = data({
      business: {
        ...business,
        whatsapp: '12345',
        phone: 'call me',
        siteUrl: 'shetmala',
        owner: { mr: 'नाव', hi: '', en: '' },
        google: { reviewUrl: 'http://x', profileUrl: '' },
      },
      categories: [...categories, { ...categories[0] }],
      produce: [
        ...produce,
        { ...produce[0] },
        {
          id: 'Bad Id',
          category: 'nuts',
          name: { mr: 'x', hi: 'x', en: '' },
          unit: 'sack',
          season: [13],
          price: 0,
        },
        { ...produce[1], id: 'gap', season: [1, 5] },
      ],
      today: { date: '27-12-2026', items: ['nope'], note: { mr: 'x', hi: '', en: '' } },
      faq: [{ id: 'q', q: { mr: '', hi: '', en: '' }, a: faq[0].a }],
    });
    const problems = checkContent(bad).join('\n');
    for (const text of [
      'business.whatsapp',
      'business.phone',
      'business.siteUrl',
      'business.owner: missing "hi"',
      'business.google.reviewUrl',
      'category leafy: duplicate id',
      'produce methi: duplicate id',
      'produce Bad Id: id may only use',
      'unknown category "nuts"',
      'produce Bad Id.name: missing "en"',
      'unit must be one of',
      'price must be above 0',
      'season must list months',
      'produce gap: season months must run in a row',
      'today.date',
      'today.items: "nope"',
      'today.note: missing "hi"',
      'faq q.q: missing "mr"',
    ]) {
      expect(problems).toContain(text);
    }
  });

  it('accepts filled-in contact details and prices', () => {
    const live = data({
      business: { ...business, phone: '+91 98765 43210', whatsapp: '919876543210' },
      produce: produce.map((p, i) => (i === 0 ? { ...p, price: 20 } : p)),
      today: { ...today, date: '2027-01-15' },
    });
    expect(checkContent(live)).toEqual([]);
  });
});

describe('head tags', () => {
  it('keeps the preview out of search results', () => {
    const html = headTags(business);
    expect(html).toContain('<meta property="og:url" content="https://shetmala.vercel.app/" />');
    expect(html).toContain('noindex');
    expect(html).not.toContain('ld+json');
  });

  it('adds canonical and shop data once live', () => {
    const html = headTags({
      ...business,
      placeholder: false,
      phone: '+91 98765 43210',
      owner: { mr: 'अ', hi: 'अ', en: 'A' },
      hours: { mr: 'x', hi: 'x', en: '7 am to 8 pm' },
    });
    expect(html).toContain('<link rel="canonical" href="https://shetmala.vercel.app/" />');
    expect(html).toContain('"@type":"GroceryStore"');
    expect(html).toContain('"telephone":"+91 98765 43210"');
    expect(html).toContain('"openingHours":"7 am to 8 pm"');
    const bare = headTags({ ...business, placeholder: false, siteUrl: '' });
    expect(bare).not.toContain('telephone');
    expect(bare).not.toContain('canonical');
  });
});

describe('produce helpers', () => {
  it('finds items by any language or common name', () => {
    const ids = (q) => searchProduce(produce, q).map((p) => p.id);
    expect(ids('मेथी')).toEqual(['methi']);
    expect(ids('Okra')).toEqual(['bhendi']);
    expect(ids('bhindi')).toEqual(['bhendi']);
    expect(ids('भिंडी')).toEqual(['bhendi']);
    expect(ids('aloo')).toEqual(['batata']);
    expect(ids('  ')).toHaveLength(produce.length);
    expect(searchKey('Kothimbir!')).toBe('kothimbir');
  });

  it('works out seasons, including across the new year', () => {
    const peas = produce.find((p) => p.id === 'vatana');
    expect(inSeason(peas, 12)).toBe(true);
    expect(inSeason(peas, 6)).toBe(false);
    expect(inSeason(produce[0], 6)).toBe(false);
    expect(seasonRange([11, 12, 1, 2])).toEqual([11, 2]);
    expect(seasonRange([4, 5, 6])).toEqual([4, 6]);
    expect(seasonRange(Array.from({ length: 12 }, (_, i) => i + 1))).toEqual([1, 12]);
    expect(seasonRange([])).toBeNull();
  });

  it("labels today's list by its date", () => {
    expect(todayStatus({ date: '' }, '2026-12-27')).toBe('sample');
    expect(todayStatus({ date: '2026-12-27' }, '2026-12-27')).toBe('today');
    expect(todayStatus({ date: '2026-12-20' }, '2026-12-27')).toBe('old');
  });
});

describe('formatting', () => {
  it('formats dates and months in each language', () => {
    expect(toISODate(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05');
    expect(formatDate('2026-12-27', 'en')).toBe('Sun, 27 Dec');
    expect(monthName(11, 'en')).toBe('Nov');
    expect(monthName(11, 'mr')).toMatch(/नोव्हें/);
  });
});

describe('bulk enquiry', () => {
  const form = {
    name: 'Asha',
    phone: '+91 98765-43210',
    kind: 'hotel',
    date: '',
    items: 'Onion 20 kg',
    notes: '',
  };

  it('checks phone numbers and the form', () => {
    expect(normalisePhone('098765 43210')).toBe('9876543210');
    expect(isMobile('5876543210')).toBe(false);
    expect(validateBulk(form, { today: '2026-12-27' })).toEqual({});
    expect(
      validateBulk(
        { name: 'A', phone: '123', kind: 'x', date: '2026-12-01', items: 'x', notes: '' },
        { today: '2026-12-27' },
      ),
    ).toEqual({
      name: 'errName',
      phone: 'errPhone',
      kind: 'errKind',
      date: 'errDate',
      items: 'errItems',
    });
  });

  it('builds the WhatsApp message and links', () => {
    const msg = buildBulkMessage({
      lang: 'en',
      ref: 'SM-BK-1',
      form: { ...form, date: '2026-12-31', notes: 'Morning pick-up' },
      kindLabel: 'Hotel',
    });
    expect(msg).toBe(
      [
        'Hello! Enquiry about a bulk order:',
        'Ref no.: SM-BK-1',
        '',
        'Name: Asha',
        'Phone: +91 98765-43210',
        'For: Hotel',
        'Needed on: Thu, 31 Dec',
        'Vegetables and quantity:',
        'Onion 20 kg',
        'Notes: Morning pick-up',
      ].join('\n'),
    );
    expect(buildBulkMessage({ lang: 'mr', ref: 'R', form, kindLabel: 'हॉटेल' })).toContain(
      'कधी हवे: ठरलेले नाही',
    );
    expect(buildBulkMessage({ lang: 'xx', ref: 'R', form, kindLabel: 'Hotel' })).toContain(
      'Needed on: Not fixed yet',
    );
    expect(makeRef(new Date(2026, 11, 27, 9, 5))).toBe('SM-BK-261227-0905');
    expect(whatsappUrl('91 98765 43210')).toBe('https://wa.me/919876543210');
    expect(whatsappUrl('919876543210', 'a b')).toBe('https://wa.me/919876543210?text=a%20b');
    expect(telUrl('+91 98765 43210')).toBe('tel:+919876543210');
    expect(availabilityMessage('मेथी', 'mr')).toBe('नमस्कार! आज मेथी मिळेल का?');
    expect(availabilityMessage('Okra', 'fr')).toBe('Hello! Is Okra available today?');
  });
});

describe('small helpers', () => {
  it('translates with fallbacks and fills values', () => {
    expect(translate('hi', 'navHome')).toBe('होम');
    expect(translate('fr', 'navHome')).toBe('Home');
    expect(translate('en', 'missing-key')).toBe('missing-key');
    expect(translate('en', 'refNo', { id: 'X' })).toBe('Reference: X');
    expect(translate('en', 'refNo', {})).toBe('Reference: {id}');
  });

  it('parses routes and stores values', () => {
    expect(parseHash('#/produce?cat=leafy')).toEqual({
      path: '/produce',
      params: { cat: 'leafy' },
    });
    expect(parseHash('')).toEqual({ path: '/', params: {} });
    expect(href('/produce', { cat: 'fruits' })).toBe('#/produce?cat=fruits');
    writeJSON('sm-x', { a: 1 });
    expect(readJSON('sm-x', null)).toEqual({ a: 1 });
    localStorage.setItem('sm-bad', '{');
    expect(readJSON('sm-bad', 'fallback')).toBe('fallback');
  });
});
