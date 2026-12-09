# ajapros.com

The website of **Ajapro Software Private Limited** — architecture-led engineering, and creators of the open-source [Chenile](https://chenile.org) framework.

Static HTML, served by GitHub Pages at [ajapros.com](https://ajapros.com) (see `CNAME`). No build step on GitHub: `.nojekyll` tells Pages to serve the files as they are.

## Pages

| Path | Page |
|---|---|
| `/` | Homepage |
| `/work/` | Our work |
| `/work/vymo/` | Vymo case study |
| `/work/netscore/` | Netscore case study |
| `/assessment/` | Architecture Assessment |
| `/thanks/` | Thank-you page after a case-study request (not indexed) |

Shared files live in `assets/`: `css/site.css` (menu and shared rules), `css/case.css` (case-study pages), `js/site.js` (contact details and the phone menu), and `img/`.

## Editing

The pages are generated from the design sources in the private `ajapros/ajapros-growth` repository (`collateral/`). Change the design there, then rebuild:

```bash
# from ajapros-growth
node collateral/build-site.js collateral ../ajapros-website          # homepage and Our work
python3 collateral/build-case-pages.py ../ajapros-website customers  # case-study pages
python3 collateral/build-assessment-page.py ../ajapros-website        # Assessment page
cp collateral/case.css ../ajapros-website/assets/css/case.css
```

Small text fixes can be made directly in the HTML, but they will be overwritten by the next rebuild unless the design source is changed too.

## Contact details

The email address and phone number never appear in the page source. `assets/js/site.js` assembles them in the browser, so keep any new contact links in the same form (`class="js-mail"`, `js-mail-subject`, `js-mail-assess`, `js-email-text`, `js-tel`, `js-phone-text`).

## Preview locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Images

`assets/img/assessment-layers.jpg` and `assets/img/reveal-light.jpg` were generated with Google Gemini and cropped for the site.

## Case-study request form

The sign-up box on the case-study pages posts to a small PHP handler at `forms.thekollurus.com` (HostPapa). Its code and setup guide live in the private `ajapros-growth` repository under `forms/`. Until it is set up, the box falls back to an email link.
