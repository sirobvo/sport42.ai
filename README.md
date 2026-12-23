# Sport42.ai website

A static site with no build step. Upload the folder to any host, for example GitHub Pages.

- `index.html`: the page. English text is in the HTML, Russian is in `assets/i18n.js`.
- `privacy.html`, `404.html`, `robots.txt`, `sitemap.xml`
- `assets/config.js`: form key, statistics ID, contact email
- `assets/app.js`: motion lab, votes, price calculator, form

## Before launch

1. `sport42.ai` was not registered when this site was built (23 December 2026). Register it, or replace `sport42.ai` in `index.html`, `robots.txt`, `sitemap.xml` and `assets/config.js`.
2. Contact form: done. The form is "Sport42 waitlist" in the Web3Forms account boris@pirozhnikov.info. Send one test entry after launch.
3. Statistics: done, through the "Piro Consulting" counter in Umami, because the free plan allows one website. Filter the report by hostname to see this site alone. To split it later, put a new Website ID in `umamiId`. Only the addresses in `domains` are counted.
4. Contact email: `boris@pirozhnikov.info` is used because mail on `sport42.ai` can't work without the domain.
5. Check the postal address in `privacy.html`. It is copied from pirozhnikov.info.

## Statistics events

`waitlist-form`, `waitlist-email-app`, `lab-sport`, `lab-used`, `lab-target`, `idea-vote`, `price-used`, `language`

## Fonts

Unbounded and Manrope, SIL Open Font License, served from `assets/fonts`.
