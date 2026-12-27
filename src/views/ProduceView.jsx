import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useLang } from '../lib/i18n.js';
import { categories, produce } from '../lib/content.js';
import { formatNumber } from '../lib/format.js';
import { navigate } from '../lib/router.js';
import { searchProduce } from '../lib/produce.js';
import { ProduceCard } from '../components/Produce.jsx';

export default function ProduceView({ params = {} }) {
  const { t, pick, lang } = useLang();
  const [query, setQuery] = useState('');
  const [month] = useState(() => new Date().getMonth() + 1);
  const cat = categories.some((c) => c.id === params.cat) ? params.cat : '';

  const items = useMemo(() => {
    const inCat = cat ? produce.filter((p) => p.category === cat) : produce;
    return searchProduce(inCat, query);
  }, [cat, query]);

  const chooseCat = (id) => navigate('/produce', id ? { cat: id } : undefined);

  return (
    <section className="section section--top">
      <div className="container">
        <header className="page-head">
          <h1>{t('produceTitle')}</h1>
          <p>{t('produceLead')}</p>
        </header>
        <div className="produce-tools">
          <div className="search">
            <label htmlFor="produce-search">{t('searchLabel')}</label>
            <div className="search__box">
              <Search size={20} aria-hidden="true" />
              <input
                id="produce-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-describedby="produce-search-hint"
                autoComplete="off"
              />
            </div>
            <p className="field__hint" id="produce-search-hint">
              {t('searchHint')}
            </p>
          </div>
          <div className="chips" role="group" aria-label={t('filterLabel')}>
            {[['', t('allCategories')], ...categories.map((c) => [c.id, pick(c.name)])].map(
              ([id, label]) => (
                <button
                  key={id || 'all'}
                  type="button"
                  className="chip"
                  aria-pressed={cat === id}
                  onClick={() => chooseCat(id)}
                >
                  {label}
                </button>
              ),
            )}
          </div>
        </div>
        <p className="results-count" aria-live="polite">
          {items.length
            ? t('resultsCount', { count: formatNumber(items.length, lang) })
            : t('noResults', { query: query.trim() })}
        </p>
        <div className="produce-grid">
          {items.map((item) => (
            <ProduceCard key={item.id} item={item} month={month} />
          ))}
        </div>
      </div>
    </section>
  );
}
