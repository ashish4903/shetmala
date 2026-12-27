import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LANG_CODES, LANG_KEY, LangContext, translate } from './lib/i18n.js';
import { readJSON, writeJSON } from './lib/storage.js';
import { useRoute } from './lib/router.js';
import { business } from './lib/content.js';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import { PreviewBanner, StickyContact } from './components/Floating.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import HomeView from './views/HomeView.jsx';
import ProduceView from './views/ProduceView.jsx';
import TodayView from './views/TodayView.jsx';
import BulkView from './views/BulkView.jsx';
import VisitView from './views/VisitView.jsx';
import { AboutView, HelpView, NotFoundView } from './views/InfoViews.jsx';

const ROUTES = {
  '/': [HomeView, null],
  '/produce': [ProduceView, 'navProduce'],
  '/today': [TodayView, 'navToday'],
  '/bulk': [BulkView, 'navBulk'],
  '/visit': [VisitView, 'navVisit'],
  '/about': [AboutView, 'navAbout'],
  '/help': [HelpView, 'navHelp'],
};

function initialLang() {
  const saved = readJSON(LANG_KEY, null);
  return LANG_CODES.includes(saved) ? saved : 'mr';
}

export default function App() {
  const [lang, setLangState] = useState(initialLang);
  const route = useRoute();
  const mainRef = useRef(null);
  const firstRender = useRef(true);

  const setLang = useCallback((next) => {
    setLangState(next);
    writeJSON(LANG_KEY, next);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const [View, titleKey] = ROUTES[route.path] || [NotFoundView, 'notFoundTitle'];

  useEffect(() => {
    const brand = business.name[lang];
    document.title = titleKey
      ? `${translate(lang, titleKey)} · ${brand}`
      : `${brand} · ${business.tagline[lang]}`;
  }, [lang, titleKey]);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    window.scrollTo(0, 0);
    mainRef.current?.focus({ preventScroll: true });
  }, [route.path]);

  const langValue = useMemo(() => ({ lang, setLang }), [lang, setLang]);

  return (
    <LangContext.Provider value={langValue}>
      <a
        href="#main"
        className="skip-link"
        onClick={(e) => {
          e.preventDefault();
          mainRef.current?.focus();
        }}
      >
        {translate(lang, 'skip')}
      </a>
      <PreviewBanner />
      <Header path={route.path} />
      <main id="main" tabIndex={-1} ref={mainRef}>
        <ErrorBoundary key={route.path}>
          <View params={route.params} />
        </ErrorBoundary>
      </main>
      <Footer />
      <StickyContact />
    </LangContext.Provider>
  );
}
