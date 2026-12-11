# WEBFASHION

A modern Malaysian fashion storefront for men, women and kids — built as a fast, dependency-free static site and deployed with GitHub Pages.

**Live site:** https://awalsabri2004-boop.github.io/WEBSITE-FASHION/

## What's inside

| Page | Purpose |
| --- | --- |
| `index.html` | Homepage — hero, about, men / women / kids collections, new arrivals, newsletter |
| `HTML/MENS.html` | Men's collection |
| `HTML/WOMEN.html` | Women's collection |
| `HTML/KIDS.html` | Kids' collection |
| `HTML/NEW ARRIVAL.html` | Latest drop |
| `contact.html` | Contact details and message form |
| `404.html` | Branded not-found page |

## Project structure

```
.
├── index.html            # Homepage
├── contact.html          # Contact page
├── 404.html              # Not-found page
├── site.js               # Shop: catalogue, cart, promo codes, checkout, search
├── app.js                # Navigation, newsletter, contact form, scroll reveal
├── favicon.svg
├── CSS/
│   ├── main.css          # Shared design system (typography, layout, components)
│   └── *-page.css        # Per-collection accents
├── HTML/                 # Collection pages
├── IMAGE/                # Photography
├── VIDEOS/               # Lookbook slideshow used in the About section
└── .github/workflows/    # GitHub Pages deployment
```

## Run it locally

No build step is required. Either:

- double-click `index.html`, or
- serve the folder so relative paths behave exactly like production:

```bash
# Python
python -m http.server 8080

# or Node
npx serve .
```

Then open http://localhost:8080.

## Editing content

- **Colours, type scale, spacing** — `CSS/main.css` (`:root`-free by design; look for the section comments).
- **Header and footer** — the same markup is repeated on every page, so update them together.
- **Copy and prices** — search for `RM` in `HTML/` and `index.html`.
- **Products** — `site.js` holds the catalogue at the top (`products` array). Each card in `HTML/*.html` is linked to it with `data-product="…"` and an `id="p-…"`. Keep the names, prices and sizes in sync.
- **Shop settings** — the `CONFIG` block at the top of `site.js` controls the order inbox, WhatsApp number, free-shipping threshold, currency and promo code.

## Shop, orders and forms

The storefront is real, but payments are confirmed manually — no card details are collected on the site.

- **Cart + checkout** — visitors add items with a size, change quantities, apply promo code `FASHION10` (10% off) and send an order request with their delivery details.
- **Where orders go** — each order request is emailed to the address in `CONFIG.email`, including the reference, items, total and address. Reply to confirm payment (bank transfer / DuitNow / WhatsApp) and delivery.
- **Search** — the header search icon (and the mobile menu) searches the catalogue live and links straight to the product.
- **Newsletter + contact form** — both deliver to the same inbox through [FormSubmit](https://formsubmit.co).

### One-time delivery setup

FormSubmit needs to verify the inbox once:

1. Open the live site and submit the newsletter form with any email address.
2. Check `CONFIG.email` — click the activation link FormSubmit sends.
3. Submit once more; the message should arrive.

If delivery ever fails, the site falls back to a pre-filled `mailto:` link so the customer can still reach you.

### Optional: order on WhatsApp

Set `whatsapp: '60123456789'` in `site.js` (digits only, country code first). When it is set, the checkout fallback adds a **Send on WhatsApp** button with the order pre-filled. Leave it empty to use email only.

### Card payments

Card payment needs a payment provider account (Stripe, Billplz, ToyyibPay, etc.). The current flow is intentionally account-free: the customer sends the order, you confirm stock and payment, then ship. When you have a provider, its payment link can be added to the checkout confirmation.


## Deployment

Pushing to `main` triggers `.github/workflows/jekyll-gh-pages.yml`, which publishes the repository root to GitHub Pages.

```bash
git add .
git commit -m "Describe your change"
git push origin main
```

> Note: the 404 page uses the `/WEBSITE-FASHION/` base path. If you rename the repository or add a custom domain, update the asset paths in `404.html` and the URLs in `sitemap.xml`.

## Accessibility & performance notes

- Fully responsive from 320 px upward, with a keyboard-accessible mobile menu.
- Visible focus rings, labelled form fields and touch targets of at least 40 px.
- Lazy-loaded imagery, preloaded hero images and compressed JPEGs keep pages light.
- Motion respects `prefers-reduced-motion`.
