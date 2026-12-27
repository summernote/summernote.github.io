# Product

<!-- impeccable:product-schema 1 -->

<!-- Drafted from the repository, not from an interview. Lines marked
     "(inferred)" still need a maintainer's confirmation. -->

## Platform

web

## Users

- Web developers who are choosing a WYSIWYG editor and want to try one before
  they add it to a page. (inferred)
- Developers who already use Summernote and come back to look up an option, an
  API method, a callback or a plugin. (inferred)

## Product Purpose

summernote.org introduces Summernote, a JavaScript library for WYSIWYG
editors, lets visitors try it, and is its reference documentation. It works
when a visitor can judge the editor on the home page, install it from Getting
started, and find any option in Deep dive. (inferred)

## Positioning

"Super Simple WYSIWYG Editor on Bootstrap." Summernote works with Bootstrap 3,
4 and 5, and has a Lite build that needs only jQuery.

## Operating Context

- Static Jekyll site, deployed to GitHub Pages by
  `.github/workflows/jekyll.yml` on every push to `main`.
- The version shown and loaded across the site comes from `_config.yml` and
  changes with each Summernote release.
- The examples run the real editor in the page, from the published package on
  jsDelivr. They are documentation and a live check of the release at once.

## Capabilities and Constraints

- Pages: home, Getting started, Deep dive, Examples, Plugins, Team, and a
  standalone Bootswatch theme preview (`themes.html`).
- Existing URLs and heading anchors are linked from issues, blog posts and
  other sites. Keep them, or redirect them.
- The site's own chrome uses Bootstrap 3 and jQuery, which the default
  Summernote build also needs.
- The site carries Google AdSense, an Open Collective backers image and a
  sponsor banner. Ads appear only in fixed slots (`_includes/ad.html`), never
  over or beside the editor. Auto ads stay off in the AdSense account.

## Brand Commitments

- Name: Summernote. Tagline: "Super Simple WYSIWYG Editor on Bootstrap".
- The wordmark in `img/img_gnb_bi*.png` and the icon in `img/icons/`.

## Evidence on Hand

- The live editor on the home page and the examples.
- Contributors image (contrib.rocks), Open Collective backers, GitHub stars.
- Team page with real maintainers (`04-team.html`, `img/team/`).
- There are no testimonials, customer logos, benchmarks or download figures in
  the repository. Do not invent them.

## Product Principles

1. The editor is the demonstration. Nothing should cover it or delay it.
2. Every snippet must run when it is copied as shown, on the current release.
3. A reader who arrives from a search result must be able to find their place.
4. The site stays simple enough for a volunteer to update in one small change.

## Accessibility & Inclusion

No standard has been agreed. WCAG 2.2 AA is the proposed target. (inferred)
