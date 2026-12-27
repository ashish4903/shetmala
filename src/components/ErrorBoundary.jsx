import { Component } from 'react';
import { RotateCw } from 'lucide-react';
import { useLang } from '../lib/i18n.js';

function ErrorFallback() {
  const { t } = useLang();
  return (
    <section className="section section--top">
      <div className="container narrow center" role="alert">
        <h1>{t('errorTitle')}</h1>
        <p>{t('errorText')}</p>
        <button
          type="button"
          className="btn btn--primary btn--lg"
          onClick={() => window.location.reload()}
        >
          <RotateCw size={20} aria-hidden="true" /> {t('reload')}
        </button>
      </div>
    </section>
  );
}

/** Shows a friendly page instead of a blank screen if a page fails to render. */
export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error(error);
  }

  render() {
    return this.state.failed ? <ErrorFallback /> : this.props.children;
  }
}
