import { useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, MessageCircle, Send } from 'lucide-react';
import { useLang } from '../lib/i18n.js';
import { business } from '../lib/content.js';
import { toISODate } from '../lib/format.js';
import { BULK_KINDS, validateBulk } from '../lib/validate.js';
import { buildBulkMessage, makeRef, whatsappUrl } from '../lib/whatsapp.js';
import Field from '../components/Field.jsx';
import { hasWhatsApp } from '../components/Contact.jsx';

const FIELD_ORDER = ['name', 'phone', 'kind', 'date', 'items'];
const EMPTY = { name: '', phone: '', kind: '', date: '', items: '', notes: '' };

export default function BulkView() {
  const { t, lang } = useLang();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(null);
  const formRef = useRef(null);
  const resultRef = useRef(null);
  const live = hasWhatsApp();
  const today = toISODate(new Date());

  const update = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    if (errors[key]) setErrors((errs) => ({ ...errs, [key]: undefined }));
  };
  const describedBy = (id, hint) => (errors[id] ? `${id}-error` : hint ? `${id}-hint` : undefined);

  const submit = (e) => {
    e.preventDefault();
    const found = validateBulk(form, { today });
    setErrors(found);
    const firstBad = FIELD_ORDER.find((k) => found[k]);
    if (firstBad) {
      formRef.current?.querySelector(`[name="${firstBad}"]`)?.focus();
      return;
    }
    const ref = makeRef(new Date());
    const message = buildBulkMessage({ lang, ref, form, kindLabel: t(`kind_${form.kind}`) });
    const url = live ? whatsappUrl(business.whatsapp, message) : '';
    if (live) window.open(url, '_blank', 'noopener');
    setSent({ ref, message, url });
    requestAnimationFrame(() => resultRef.current?.focus());
  };

  if (sent) {
    return (
      <section className="section section--top">
        <div className="container narrow">
          <div className="result" tabIndex={-1} ref={resultRef}>
            <CheckCircle2 size={56} className="result__icon" aria-hidden="true" />
            <h1>{t('bulkSentTitle')}</h1>
            <p className="result__ref">{t('refNo', { id: sent.ref })}</p>
            <p>{live ? t('bulkSentText') : t('bulkPreviewText')}</p>
          </div>
          <figure className="message-preview">
            <figcaption>{t('messagePreview')}</figcaption>
            <pre>{sent.message}</pre>
          </figure>
          <div className="button-row button-row--center">
            {live && (
              <a
                className="btn btn--whatsapp btn--lg"
                href={sent.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle size={20} aria-hidden="true" /> {t('sendAgain')}
              </a>
            )}
            <button
              type="button"
              className="btn btn--ghost btn--lg"
              onClick={() => {
                setSent(null);
                setForm(EMPTY);
              }}
            >
              {t('newEnquiry')}
            </button>
          </div>
        </div>
      </section>
    );
  }

  const hasErrors = Object.values(errors).some(Boolean);
  return (
    <section className="section section--top">
      <div className="container narrow">
        <header className="page-head">
          <h1>{t('bulkTitle')}</h1>
          <p>{t('bulkLead')}</p>
        </header>
        <p className="note">
          <Info size={20} aria-hidden="true" /> {t('bulkNoDelivery')}
        </p>
        <form ref={formRef} className="panel" onSubmit={submit} noValidate>
          {hasErrors && (
            <p className="alert alert--error" role="alert">
              <AlertCircle size={20} aria-hidden="true" /> {t('errorsTitle')}
            </p>
          )}
          <div className="field-grid">
            <Field id="name" label={t('name')} error={errors.name}>
              <input
                id="name"
                name="name"
                autoComplete="name"
                value={form.name}
                onChange={update('name')}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={describedBy('name')}
              />
            </Field>
            <Field id="phone" label={t('phone')} error={errors.phone} hint={t('phoneHint')}>
              <input
                id="phone"
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={form.phone}
                onChange={update('phone')}
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={describedBy('phone', true)}
              />
            </Field>
            <Field id="kind" label={t('kind')} error={errors.kind}>
              <select
                id="kind"
                name="kind"
                value={form.kind}
                onChange={update('kind')}
                aria-invalid={Boolean(errors.kind)}
                aria-describedby={describedBy('kind')}
              >
                <option value="">{t('chooseKind')}</option>
                {BULK_KINDS.map((k) => (
                  <option key={k} value={k}>
                    {t(`kind_${k}`)}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="date" label={t('date')} error={errors.date}>
              <input
                id="date"
                name="date"
                type="date"
                min={today}
                value={form.date}
                onChange={update('date')}
                aria-invalid={Boolean(errors.date)}
                aria-describedby={describedBy('date')}
              />
            </Field>
          </div>
          <Field id="items" label={t('items')} error={errors.items} hint={t('itemsHint')}>
            <textarea
              id="items"
              name="items"
              rows={4}
              value={form.items}
              onChange={update('items')}
              aria-invalid={Boolean(errors.items)}
              aria-describedby={describedBy('items', true)}
            />
          </Field>
          <Field id="notes" label={t('notes')}>
            <textarea
              id="notes"
              name="notes"
              rows={2}
              value={form.notes}
              onChange={update('notes')}
            />
          </Field>
          <button type="submit" className="btn btn--primary btn--lg btn--block">
            <Send size={20} aria-hidden="true" /> {live ? t('sendEnquiry') : t('previewEnquiry')}
          </button>
        </form>
      </div>
    </section>
  );
}
