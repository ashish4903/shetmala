import { useState } from 'react';
import { useLang } from '../lib/i18n.js';
import { today } from '../lib/content.js';
import { TodayBadge, TodayChips } from '../components/Produce.jsx';
import { ContactButtons } from '../components/Contact.jsx';

export default function TodayView() {
  const { t, pick } = useLang();
  const [now] = useState(() => new Date());
  const note = pick(today.note);
  return (
    <section className="section section--top">
      <div className="container narrow">
        <header className="page-head">
          <h1>{t('todayTitle')}</h1>
          <p>{t('todayLead')}</p>
        </header>
        <div className="today-panel">
          <TodayBadge now={now} />
          {note && <p className="today-note">{note}</p>}
          <TodayChips />
        </div>
        <div className="today-contact">
          <ContactButtons size="lg" />
        </div>
      </div>
    </section>
  );
}
