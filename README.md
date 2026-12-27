# Shetmala (शेतमाळा)

Showcase website for a local vegetable and fruit stall: what it sells, what is fresh today,
where to find it, and a bulk-order enquiry that is sent on WhatsApp. There is no online ordering,
delivery or payment.

The site is in Marathi (default), Hindi and English, works well on phones, and has no tracking.

## Pages

| Page                | What it shows                                                                   |
| ------------------- | ------------------------------------------------------------------------------- |
| Home                | Tagline, today's fresh list, categories, why buy here, bulk orders, visit card  |
| Vegetables & fruits | Every item with search (any language), category filter, season and rate         |
| Fresh today         | The day's list from `today.json`, with the date it was last updated             |
| Bulk orders         | Enquiry form for hotels, weddings, events and shops; opens a WhatsApp message   |
| Visit us            | Address, days, timings, Google Maps link, call/WhatsApp buttons, Google reviews |
| About, Help         | Short story, common questions and a privacy note                                |

## Updating the content

Everything the shop may need to change lives in [`src/content/`](src/content). These files can be
edited directly on GitHub (open the file, click the pencil icon, save). The site redeploys
automatically after the change is merged into `main`.

| File              | What it holds                                                                                 |
| ----------------- | --------------------------------------------------------------------------------------------- |
| `today.json`      | Today's list: `date` (`YYYY-MM-DD`), `items` (ids from `produce.json`) and an optional `note` |
| `produce.json`    | Vegetables and fruits: names, other common names for search, `unit`, `season` months, `price` |
| `business.json`   | Shop name, owner, phone, WhatsApp, address, days, timings, Google and social links            |
| `categories.json` | The four categories                                                                           |
| `faq.json`        | Questions and answers on the Help page                                                        |

Every text has a Marathi (`mr`), Hindi (`hi`) and English (`en`) version. The tests check these
files, so a missing translation, an unknown item in today's list or a wrong date is caught before
it reaches the website.

**Today's list.** Change `date` to today's date and list the item ids in `items`. The site shows
"Updated today" only when the date is today; an older date is shown as "Last updated" so visitors
are never told an old list is current. While `date` is empty the list is marked as a sample.

**Prices.** `price` is `null` for every item, which shows "Ask for today's rate". Add a number
(rupees per `unit`) only for items whose rate is steady.

**Seasons.** `season` lists the months (1 to 12) an item is in season, in a row; it may run
across the new year, e.g. `[11, 12, 1, 2]`. Leave it empty for items sold all year.

### Going live

`business.json` starts with `"placeholder": true`. While it is set, a preview banner is shown,
the bulk enquiry is shown as a preview instead of opening WhatsApp, and search engines are asked
not to index the site. Before setting it to `false`, get from the shop:

- the owner's name (`owner`), phone (`phone`, e.g. `+91 98765 43210`) and WhatsApp number
  (`whatsapp`, 91 followed by the 10-digit number)
- the exact stall or market location (`address`, `mapsQuery`), market days (`days`) and timings
  (`hours`)
- typical rates, if any are steady enough to publish
- photos, the Google Business Profile links (`google`) and Facebook/Instagram pages (`social`)
- the shop's story for the About page

`siteUrl` is the public address, used for link previews on WhatsApp and Facebook.

## Development

Requires Node.js 22 or later.

```bash
npm install
npm run dev          # local site at http://localhost:5173
npm run check        # lint, formatting, unit tests with coverage, production build
npm run test:e2e     # browser tests with accessibility checks (desktop and phone)
```

`scripts/render-images.mjs` renders the app icons and the share image from `public/favicon.svg`.

### Project layout

```
src/
  content/     editable shop content (JSON)
  i18n/        interface text in Marathi, Hindi and English
  lib/         content checks, search and season helpers, WhatsApp messages, routing
  components/  header, footer, produce cards, contact buttons
  views/       one file per page
  styles/      design tokens, base, components and page styles
e2e/           Playwright tests
```

## Deployment

The site is built with Vite and hosted on [Vercel](https://vercel.com), connected to this
repository: every merge to `main` deploys the live site and every pull request gets a preview
link. Build settings and security headers are in [`vercel.json`](vercel.json).

## License

[MIT](LICENSE)
