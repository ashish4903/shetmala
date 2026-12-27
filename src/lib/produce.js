/** Search, season and "today's list" helpers for the produce pages. */

const LANGS = ['mr', 'hi', 'en'];

/** Loose text key: case, spaces, punctuation, nukta and long/short vowel signs ignored. */
export function searchKey(text) {
  return String(text ?? '')
    .normalize('NFD')
    .toLowerCase()
    .replace(/\u093c/g, '')
    .replace(/\u0940/g, '\u093f')
    .replace(/\u0942/g, '\u0941')
    .normalize('NFC')
    .replace(/[^a-z0-9\p{Script=Devanagari}]/gu, '');
}

/** Items whose name (in any language) or other common names contain the query. */
export function searchProduce(items, query) {
  const q = searchKey(query);
  if (!q) return items;
  return items.filter((item) =>
    [...LANGS.map((l) => item.name[l]), ...(item.aka || [])].some((n) => searchKey(n).includes(q)),
  );
}

/** True for items with a season that includes the month (1-12); all-year items have no season. */
export function inSeason(item, month) {
  return Array.isArray(item.season) && item.season.includes(month);
}

/** Groups season months into readable ranges, e.g. [11, 12, 1, 2] -> [[11, 2]]. */
export function seasonRange(months) {
  if (!months?.length) return null;
  const set = new Set(months);
  // Start at a month whose previous month is not in season, so ranges across the new year join.
  const start = months.find((m) => !set.has(m === 1 ? 12 : m - 1)) ?? months[0];
  let end = start;
  while (set.has(end === 12 ? 1 : end + 1) && (end === 12 ? 1 : end + 1) !== start) {
    end = end === 12 ? 1 : end + 1;
  }
  return [start, end];
}

/**
 * Describes today's list: 'today' when it was updated today, 'old' when on an earlier
 * date, 'sample' when no date is set yet (preview).
 */
export function todayStatus(todayFile, isoToday) {
  if (!todayFile.date) return 'sample';
  return todayFile.date === isoToday ? 'today' : 'old';
}
