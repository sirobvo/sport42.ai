# Sport42.ai website

A static site with no build step.

- `index.html`: the page. English text is in the HTML, Russian is in `assets/i18n.js`.
- `privacy.html`, `404.html`, `robots.txt`, `sitemap.xml`
- `assets/config.js`: form key, statistics ID, contact email. All values are public.
- `assets/app.js`: motion lab, votes, price calculator, form

## Changing the address

The address is written in `index.html` (canonical, hreflang and Open Graph tags), `robots.txt`, `sitemap.xml`, the asset paths in `404.html`, and `domains` in `assets/config.js`.

## Statistics events

`waitlist-form`, `waitlist-email-app`, `lab-sport`, `lab-used`, `lab-target`, `idea-vote`, `price-used`, `language`

## Fonts

Unbounded and Manrope, SIL Open Font License, served from `assets/fonts`.
