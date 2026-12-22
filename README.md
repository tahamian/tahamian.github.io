# tahamian.github.io

Source for my personal site, <https://tahamian.github.io>. It is a single static page: plain HTML,
one stylesheet, and one small script. There is no build step and nothing to install.

```text
index.html           Page content and metadata
assets/site.css      All styles (design tokens at the top, light and dark themes)
assets/projects.js   Loads the project list from the GitHub API
assets/analytics.js  Google Analytics 4 loader (off until a measurement ID is set)
assets/favicon.png
pdf/resume.pdf       Résumé (path is linked from elsewhere, so keep it stable)
```

## Local preview

Any static file server works. The project list is loaded by an ES module, so open the page over
HTTP rather than as a `file://` URL:

```bash
python3 -m http.server 4173
```

Then visit <http://localhost:4173>.

## Updating content

- **Bio, experience, education:** edit `index.html` directly.
- **Projects:** nothing to do. `assets/projects.js` fetches my public, non-fork, non-archived
  repositories from the GitHub API and lists them most recently pushed first. To change what a
  card says, edit that repository's description on GitHub. The `<ul id="projects-list">` in
  `index.html` is the fallback shown when the API is unreachable, rate-limited, or JavaScript is
  off, so refresh it occasionally.
- **Résumé:** replace `pdf/resume.pdf`, keeping the filename.
- **Colours and spacing:** change the custom properties at the top of `assets/site.css`. Dark mode
  overrides them in the `prefers-color-scheme: dark` block.

## Analytics

Visits are recorded with Google Analytics 4 and viewed at <https://analytics.google.com>.

1. In Google Analytics, create a property and a **Web** data stream for `https://tahamian.github.io`.
2. Copy the stream's measurement ID (`G-…`) into `MEASUREMENT_ID` in `assets/analytics.js`.

Enhanced measurement (on by default for the stream) also records outbound link clicks and résumé
downloads. Nothing is sent from `localhost` or for visitors with Do Not Track or Global Privacy
Control enabled. GA4 sets cookies, so a consent banner is needed to be strictly compliant for
EU/UK visitors.

## Deployment

GitHub Pages serves the `master` branch as-is, so pushing to `master` deploys the site within a minute
or two.

## Checks

`.github/workflows/ci.yml` runs on every push and pull request. To run the same checks locally:

```bash
npx prettier@3 --check .
npx html-validate@9 index.html
```

CI also runs [lychee](https://github.com/lycheeverse/lychee) to catch broken links.
