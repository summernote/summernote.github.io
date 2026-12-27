---
name: Summernote homepage
description: The visual system summernote.org uses
colors:
  sea: "#0a6c93"
  sea-dark: "#085574"
  sky: "#57c3f5"
  coral: "#c8373a"
  coral-dark: "#a92b2e"
  ink: "#42515f"
  text: "#56626d"
  muted: "#5b6b7a"
  surface: "#ffffff"
  canvas: "#f0f3f9"
  rule: "#e3e8ee"
typography:
  display:
    fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif'
    fontSize: "50px"
    fontWeight: 500
    lineHeight: 1.1
  headline:
    fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif'
    fontSize: "26px"
    fontWeight: 500
    lineHeight: 1.1
  title:
    fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif'
    fontSize: "20px"
    fontWeight: 500
    lineHeight: 1.1
  body:
    fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif'
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.6
rounded:
  none: "0px"
  button: "1px"
components:
  button-important:
    backgroundColor: "{colors.coral}"
    textColor: "{colors.surface}"
    rounded: "{rounded.button}"
    padding: "10px 20px"
  button-important-hover:
    backgroundColor: "{colors.coral-dark}"
    textColor: "{colors.surface}"
  button-plain:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.sea}"
    rounded: "{rounded.button}"
    padding: "10px 20px"
---

# Design System: Summernote homepage

## Overview

A light, airy site over Bootstrap 3: a sea-blue bar, a seaside photo behind the
home page title, white documentation columns, and one coral accent for the
download button. Much of the identity comes from image files: the wordmark, the
script title, the photo and the round icons.

## Colors

The values are variables in `_sass/_variables.scss`. Written out are
only the code colours in `_syntax-highlighting.scss`, the shade over the home
photo and the background of the features in `_index.scss`, and the label in
`_includes/ad.html`, which cannot use the variables.

- **Sea** (`#0a6c93`): the bar with white text, links and the focus ring.
  **Sea dark** (`#085574`): links on hover and the menu on small screens.
- **Sky** (`#57c3f5`): the marker in the contents list and the caret in the home
  editor. Decoration only, never text.
- **Coral** (`#c8373a`): the download button. **Coral dark** on hover.
- **Ink** (`#42515f`): headings. **Text** (`#56626d`): body. **Muted**
  (`#5b6b7a`): footers, contents list, code comments.
- **Canvas** (`#f0f3f9` with a dot pattern) behind the page; **surface** white
  behind documentation; **rule** (`#e3e8ee`) for lines.

All text reaches 4.5:1. White text on the photo needs the shade that
`.index-hero` puts over it.

## Typography

Bootstrap 3's Helvetica stack. Documentation is 16px with lines of at most
640px (`$text-width`), about 80 characters. Code and tables use the full column.

- `h1` is 50px on Team and the "not found" page, and 28px in documentation,
  where it stands above the contents list. On small screens it is 32px.
- `h2` 26px, `h3` 20px, `h4` 17px bold, `h5` 16px bold.
- Each page has one `h1`. In documentation the layout writes it from the page
  title, so a Markdown page starts at `##`.

## Layout

- `.page-container` is at most 1000px wide.
- Breakpoints: `$screen-width-sm` 1024px, `$screen-width-xs` 767px.
- The bar is fixed: 80px high, 50px at 1024px and below. The height is the CSS
  variable `--header-height`; `scroll-padding-top` on `html` keeps link targets
  and focused elements out from under the bar.
- Documentation has the title and contents beside the text. At 1024px and below
  they come above it, and the contents fold into "On this page".

## Elevation & Depth

Flat: layers are told apart by white against the canvas. The one shadow is under
the search results, which open over the page.

## Shapes

Square corners, apart from 1px on buttons and 3 to 4px on the search field and
its results. The round shapes are the home page icons.

## Components

- **Bar** (`.site-header`): the current page is underlined and has
  `aria-current="page"`. At 1024px and below the links, search and GitHub link
  move into a menu that slides in (`js/sidebar.js`). A closed menu is
  `visibility: hidden`. Escape closes it and returns the focus.
- **Contents list** (`.doc-toc`, `js/toc.js`): all `h2` and `h3` with an id. On
  wide screens it stays in view, scrolls by itself, and marks the section being
  read with a 4x18px sky marker.
- **Buttons**: `.btn-important` (coral, with a download arrow) and `.btn-plain`
  (white, sea text) next to it on the photo.
- **Home cards** (`.card-item`): image icon, title, one sentence. Five columns;
  on phones a list with the icon beside the text.
- **Tables** in documentation: `js/toc.js` wraps each one in `.table-wrap`, which
  scrolls sideways when the table does not fit. Long code lines scroll as well.
- **Focus**: a 3px ring in `--focus`. Set that variable to white on a dark
  surface.
- **Ads** (`_includes/ad.html`): fixed size, in two places only. On the home
  page between the cards and the features, and at the end of a documentation
  page, before the footer.

## Do's and Don'ts

- Do keep one coral action per view.
- Do put a colour that is used twice in a variable before using it again.
- Do underline links in text.
- Do keep rules for documentation text off the live editors with
  `:not(.note-editor *)`.
- Don't add text as an image. The wordmark is the exception.
- Don't let anything cover the editor on the home page, and don't put an ad next
  to it.
