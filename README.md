# Summernote homepage

The source of [summernote.org](https://summernote.org), a
[Jekyll](https://jekyllrb.com) site. Every push to `main` is deployed to GitHub
Pages by `.github/workflows/jekyll.yml`.

## For development

You need Ruby and Bundler. The deployment uses Ruby 3.4.

```bash
bundle install

# serves the site on http://localhost:4000 and rebuilds it on a change
bundle exec jekyll serve
```

### Checks

`.github/workflows/check.yml` builds the site and checks it on every pull
request. To run the same checks here you also need Node 22 or later.

```bash
# once
npm ci
npx playwright install chromium

bundle exec jekyll build
npm test
```

The checks read `_site`, so build again after a change. `SITE_DIR=<folder>`
checks another folder. To run a part, name a file or a test:
`npm test -- files`, `npm test -- pages -g "/team/"`.

| File | What it checks |
| --- | --- |
| `test/files.spec.mjs` | Internal links and anchors, repeated ids, the syntax and the URLs of the code snippets |
| `test/pages.spec.mjs` | Script errors, sideways overflow at 390px and accessibility (axe) of each page, the demos and the home page editor |
| `test/search.spec.mjs` | The search in the header |
| `test/checks.spec.mjs` | The checks themselves, against pages that are right and wrong |

The tests answer for the GitHub API and block ads and analytics. Links to other
sites are not checked.

A JavaScript snippet has to parse. It may be a list of options or a value
instead of a program, and a program may be split over several blocks. The rules
are in `scripts/checks.mjs`.

### Search

`js/search.js` reads the documentation pages in the browser when the search
field gets the focus. It finds `h2` to `h4` headings that have an id, and table
rows with a `<code>` name in the first cell. A new documentation page has to be
added to `PAGES` in that file.

### Releasing a new version of Summernote

After the version is on npm, change `version` in `_config.yml`. The pages, the
demos and the snippets take it from there. The versions of jQuery, Bootstrap
and CodeMirror are in the same file. When you change one that is loaded with an
`integrity` hash, update the hash too.

The size of the JavaScript on the home page is written by hand. Measure it again
with `gzip -9 -c dist/summernote.min.js | wc -c`, and update the text and the
comment in `index.html`.

### Ads

Ads belong only in fixed slots, made with `_includes/ad.html`:

```liquid
{% include ad.html slot="1234567890" %}
```

The size of a slot is set in that file, so an ad cannot move the page. Slots
appear only in a production build (`JEKYLL_ENV=production`). Keep **Auto ads**
off for summernote.org in the AdSense account: with them on, Google adds ads
anywhere on the page, whatever this repository contains.

### Design work with Claude

The [impeccable](https://impeccable.style) design skill is in
`.claude/skills/impeccable`. Ask Claude Code for `/impeccable audit` or
`/impeccable critique <page>`. It reads `PRODUCT.md` (what the site is for) and
`DESIGN.md` (how it looks today).

The first run downloads its engine from the network and checks it against
`.claude/skills/impeccable/scripts/engine-checksums.txt`. To turn off its
anonymous usage data, run
`.claude/skills/impeccable/scripts/impeccable telemetry off`.
