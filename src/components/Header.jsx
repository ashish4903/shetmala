import { useEffect, useState } from 'react';
import { Languages, Menu, X } from 'lucide-react';
import { LANGUAGES, useLang } from '../lib/i18n.js';
import { business } from '../lib/content.js';
import { LogoMark } from './Art.jsx';

export const NAV = [
  ['/', 'navHome'],
  ['/produce', 'navProduce'],
  ['/today', 'navToday'],
  ['/bulk', 'navBulk'],
  ['/visit', 'navVisit'],
  ['/about', 'navAbout'],
];

export function Logo() {
  const { pick } = useLang();
  return (
    <a href="#/" className="logo">
      <LogoMark size={42} />
      <span className="logo__text">{pick(business.name)}</span>
    </a>
  );
}

export default function Header({ path }) {
  const { t, lang, setLang } = useLang();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => setMenuOpen(false), [path]);

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Logo />
        <nav
          id="site-nav"
          className={`site-nav${menuOpen ? ' is-open' : ''}`}
          aria-label={t('menu')}
        >
          <ul>
            {NAV.map(([to, key]) => (
              <li key={to}>
                <a href={`#${to}`} aria-current={path === to ? 'page' : undefined}>
                  {t(key)}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="site-header__actions">
          <label className="lang-select">
            <Languages size={18} aria-hidden="true" className="lang-select__icon" />
            <span className="sr-only">{t('language')}</span>
            <select value={lang} onChange={(e) => setLang(e.target.value)}>
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code} lang={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="menu-btn"
            aria-expanded={menuOpen}
            aria-controls="site-nav"
            aria-label={menuOpen ? t('closeMenu') : t('menu')}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  );
}
