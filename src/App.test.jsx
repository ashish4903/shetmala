import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App.jsx';
import { business, produce, today } from './lib/content.js';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import { LangContext } from './lib/i18n.js';

function go(hash) {
  act(() => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
}

function setup(hash = '') {
  window.location.hash = hash;
  const user = userEvent.setup();
  render(<App />);
  return user;
}

const LIVE = { phone: '+91 98765 43210', whatsapp: '919876543210', placeholder: false };
const ORIGINAL = { phone: business.phone, whatsapp: business.whatsapp, placeholder: true };

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 27, 10, 0));
  localStorage.setItem('sm-lang', '"en"');
});

afterEach(() => {
  vi.useRealTimers();
  Object.assign(business, ORIGINAL);
  today.date = '';
});

describe('App', () => {
  it('defaults to Marathi and switches language', async () => {
    localStorage.clear();
    const user = setup();
    expect(document.documentElement.lang).toBe('mr');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('शेतातली ताजी भाजी, रोज');
    expect(document.title).toBe('शेतमाळा · शेतातली ताजी भाजी, रोज');
    await user.selectOptions(screen.getByRole('combobox', { name: 'भाषा' }), 'hi');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('खेत की ताज़ी सब्ज़ी, रोज़');
    expect(document.documentElement.lang).toBe('hi');
    expect(localStorage.getItem('sm-lang')).toBe('"hi"');
  });

  it('shows the preview banner and a sample list on Home', () => {
    setup();
    expect(screen.getByText(/Preview: shop details/)).toBeInTheDocument();
    expect(screen.getByText(/Sample list for the preview/)).toBeInTheDocument();
    const list = screen.getByRole('heading', { name: 'Fresh today' }).closest('.today-panel');
    expect(within(list).getAllByRole('listitem')).toHaveLength(8);
    expect(screen.getAllByText('Phone and WhatsApp coming soon').length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: /Leafy greens/ })).toHaveAttribute(
      'href',
      '#/produce?cat=leafy',
    );
  });

  it('dates the list: today, or an older update', () => {
    today.date = '2026-12-27';
    setup('#/today');
    expect(screen.getByText('Updated today, Sun, 27 Dec')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem').length).toBeGreaterThanOrEqual(today.items.length);
    today.date = '2026-12-20';
    go('#/');
    go('#/today');
    expect(screen.getByText(/Last updated Sun, 20 Dec/)).toBeInTheDocument();
  });

  it('searches and filters vegetables and fruits', async () => {
    const user = setup('#/produce');
    expect(screen.getByText(`${produce.length} items`)).toBeInTheDocument();
    await user.type(screen.getByLabelText('Search vegetables and fruits'), 'bhindi');
    expect(screen.getByRole('heading', { name: 'Okra' })).toBeInTheDocument();
    expect(screen.getByText('1 items')).toBeInTheDocument();
    await user.clear(screen.getByLabelText('Search vegetables and fruits'));
    await user.type(screen.getByLabelText('Search vegetables and fruits'), 'pizza');
    expect(screen.getByText('Nothing matches "pizza". Try another name.')).toBeInTheDocument();
    await user.clear(screen.getByLabelText('Search vegetables and fruits'));
    await user.click(screen.getByRole('button', { name: 'Fruits' }));
    expect(window.location.hash).toBe('#/produce?cat=fruits');
    expect(screen.getByRole('button', { name: 'Fruits' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('6 items')).toBeInTheDocument();
    const guava = screen.getByRole('heading', { name: 'Guava' }).closest('article');
    expect(within(guava).getByText('In season')).toBeInTheDocument();
    expect(within(guava).getByText('Season: Oct to Feb')).toBeInTheDocument();
    expect(within(guava).getByText("Ask for today's rate")).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'All' }));
    expect(window.location.hash).toBe('#/produce');
  });

  it('shows prices and WhatsApp questions once they are set', () => {
    Object.assign(business, LIVE);
    produce[0].price = 20;
    setup('#/produce?cat=leafy');
    const methi = screen.getByRole('heading', { name: 'Fenugreek leaves' }).closest('article');
    expect(within(methi).getByText('₹20 per bunch')).toBeInTheDocument();
    expect(
      within(methi).getByRole('link', { name: 'Ask on WhatsApp if Fenugreek leaves is available' }),
    ).toHaveAttribute(
      'href',
      `https://wa.me/919876543210?text=${encodeURIComponent('Hello! Is Fenugreek leaves available today?')}`,
    );
    produce[0].price = null;
    expect(screen.queryByText(/Preview: shop details/)).not.toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Call us/ })[0]).toHaveAttribute(
      'href',
      'tel:+919876543210',
    );
  });

  it('validates and previews a bulk enquiry', async () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    const user = setup('#/bulk');
    expect(screen.getByText(/We do not deliver or take online payment yet/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Preview enquiry' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Please check the highlighted fields.');
    expect(screen.getByLabelText('Name')).toHaveFocus();
    expect(screen.getByText('Please enter your name.')).toBeInTheDocument();
    await user.type(screen.getByLabelText('Name'), 'Asha Patil');
    expect(screen.queryByText('Please enter your name.')).not.toBeInTheDocument();
    await user.type(screen.getByLabelText('Mobile number'), '98765 43210');
    await user.selectOptions(screen.getByLabelText('Order for'), 'wedding');
    await user.type(screen.getByLabelText('Vegetables and quantity'), 'Onion 50 kg');
    await user.type(screen.getByLabelText('Notes (optional)'), 'Evening');
    await user.click(screen.getByRole('button', { name: 'Preview enquiry' }));
    expect(open).not.toHaveBeenCalled();
    expect(screen.getByRole('heading', { name: 'Enquiry ready' })).toBeInTheDocument();
    expect(screen.getByText(/This is a preview, so the message was not sent/)).toBeInTheDocument();
    const message = screen.getByText(/Hello! Enquiry about a bulk order/);
    expect(message).toHaveTextContent('For: Wedding');
    expect(message).toHaveTextContent('Notes: Evening');
    await user.click(screen.getByRole('button', { name: 'New enquiry' }));
    expect(screen.getByLabelText('Name')).toHaveValue('');
    open.mockRestore();
  });

  it('opens WhatsApp with the enquiry once the number is set', async () => {
    Object.assign(business, LIVE);
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    const user = setup('#/bulk');
    await user.type(screen.getByLabelText('Name'), 'Asha');
    await user.type(screen.getByLabelText('Mobile number'), '9876543210');
    await user.selectOptions(screen.getByLabelText('Order for'), 'hotel');
    await user.type(screen.getByLabelText('Vegetables and quantity'), 'Tomato 10 kg');
    await user.click(screen.getByRole('button', { name: 'Send on WhatsApp' }));
    expect(open).toHaveBeenCalledTimes(1);
    const url = open.mock.calls[0][0];
    expect(url).toMatch(/^https:\/\/wa\.me\/919876543210\?text=/);
    expect(screen.getByRole('link', { name: 'Open WhatsApp again' })).toHaveAttribute('href', url);
    open.mockRestore();
  });

  it('shows visit details, maps and review placeholders', () => {
    setup('#/visit');
    expect(within(screen.getByRole('main')).getByText(/At Post Kurli/)).toBeInTheDocument();
    expect(screen.getByText('Days coming soon')).toBeInTheDocument();
    expect(screen.getByText('Timings coming soon')).toBeInTheDocument();
    expect(
      within(screen.getByRole('main')).getAllByText('Phone and WhatsApp coming soon'),
    ).toHaveLength(1);
    expect(screen.getByRole('link', { name: /Open in Google Maps/ })).toHaveAttribute(
      'href',
      'https://www.google.com/maps/search/?api=1&query=Kurli%2C%20Ghatanji%2C%20Yavatmal',
    );
    expect(screen.getByText('Google reviews coming soon')).toBeInTheDocument();
  });

  it('shows the owner, timings and review links once set', () => {
    Object.assign(business, LIVE);
    business.owner = { mr: 'अ', hi: 'अ', en: 'Ravi' };
    business.hours = { mr: 'x', hi: 'x', en: '7 am to 8 pm' };
    business.google.reviewUrl = 'https://g.page/r/x/review';
    business.social.facebook = 'https://facebook.com/x';
    setup('#/visit');
    expect(screen.getByText('Ravi')).toBeInTheDocument();
    expect(screen.getByText('7 am to 8 pm')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Review us on Google/ })).toHaveAttribute(
      'href',
      'https://g.page/r/x/review',
    );
    expect(screen.getByRole('link', { name: 'Facebook' })).toBeInTheDocument();
    business.owner = { mr: '', hi: '', en: '' };
    business.hours = { mr: '', hi: '', en: '' };
    business.google.reviewUrl = '';
    business.social.facebook = '';
  });

  it('shows About, Help and a not-found page, and opens the menu', async () => {
    const user = setup('#/about');
    expect(screen.getByRole('heading', { level: 1, name: 'About Shetmala' })).toBeInTheDocument();
    expect(document.title).toBe('About · Shetmala');
    go('#/help');
    expect(screen.getByRole('heading', { name: 'Privacy' })).toBeInTheDocument();
    expect(screen.getByText('Do you deliver?')).toBeInTheDocument();
    go('#/nope');
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
    const menu = screen.getByRole('button', { name: 'Menu' });
    await user.click(menu);
    expect(screen.getByRole('button', { name: 'Close menu' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    go('#/visit');
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('link', { name: 'Visit us', current: 'page' })).toBeInTheDocument();
  });

  it('moves focus to the page on the skip link', async () => {
    const user = setup();
    await user.click(screen.getByRole('link', { name: 'Skip to content' }));
    expect(document.getElementById('main')).toHaveFocus();
  });

  it('shows a friendly page when a view fails', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    function Broken() {
      throw new Error('boom');
    }
    render(
      <LangContext.Provider value={{ lang: 'en', setLang: () => {} }}>
        <ErrorBoundary>
          <Broken />
        </ErrorBoundary>
      </LangContext.Provider>,
    );
    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reload page' })).toBeInTheDocument();
    error.mockRestore();
  });
});
