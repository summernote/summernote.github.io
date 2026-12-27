---
name: Summernote homepage
description: The visual system summernote.org uses today
colors:
  sky: "#3fc6f7"
  sky-line: "#57c3f5"
  sky-pale: "#c6f3ff"
  coral: "#f86466"
  coral-hover: "#df5a5c"
  ink: "#42515f"
  body: "#68747f"
  body-index: "#6b717a"
  muted: "#7f95a9"
  nav-idle: "#99a2ac"
  placeholder: "#e4e5e7"
  surface: "#ffffff"
  canvas: "#f0f3f9"
  rule: "#f3f6f9"
typography:
  headline:
    fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif'
    fontSize: "26px"
    fontWeight: 500
    lineHeight: 1.1
  title:
    fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif'
    fontSize: "18px"
    fontWeight: 500
    lineHeight: 1.1
  body:
    fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif'
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.42857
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
    backgroundColor: "{colors.coral-hover}"
    textColor: "{colors.surface}"
---

# Design System: Summernote homepage

This records the design as it is, so that a change can be judged against it.
It is not a statement that every value here is right: several of them fail
contrast, as noted below.

## Overview

A light, airy site over Bootstrap 3: a translucent sky-blue bar, a seaside
photo behind the home page title, white documentation columns, and one coral
accent for the download button. Most identity comes from image files (wordmark,
title, round icons), not from CSS.

## Colors

- **Sky** (`#3fc6f7` at 90% opacity): navigation bar. **Sky line** (`#57c3f5`):
  the marker beside the active entry of the table of contents.
- **Sky pale** (`#c6f3ff`): navigation links on the sky bar. Low contrast.
- **Coral** (`#f86466`): the download button and the edge of block quotes.
- **Ink** (`#42515f`): headings. **Body** (`#68747f`, home `#6b717a`): text.
- **Muted** (`#7f95a9`) for the footer and **nav idle** (`#99a2ac`) for the
  table of contents. Both are low contrast on white.
- **Canvas** (`#f0f3f9` with a dot pattern) behind the page; **surface** white
  behind documentation.

The values are written out in each `_sass` partial. There are no shared colour
variables apart from `$active-line-color` and `$grid-color`.

## Typography

Bootstrap 3's Helvetica stack at 13px on the home and team pages and 14px in
documentation. `h2` is 26px and `h3` is 18px. `h4` keeps Bootstrap's 18px, so
it does not read as a level below `h3`.

## Layout

- `.page-container` is at most 1000px wide.
- Documentation: a 3-column table of contents that stays in view while
  scrolling, beside a 9-column text column. The table of contents is hidden at
  1024px and below.
- Breakpoints: `$screen-width-sm` 1024px, `$screen-width-xs` 767px.
- The bar is fixed: 80px high, 50px on phones. Headings with an id carry a
  negative margin and matching padding so that the bar does not cover them.

## Elevation & Depth

Flat. There are no shadows; layers are told apart by white against the canvas.

## Shapes

Square corners. The round shapes are the home page icons and team portraits.

## Components

- **Download button** (`.btn-important`): coral, white bold 18px, 1px radius.
- **Table of contents** (`.bs-page-sidebar`): a 4x18px sky marker on hover and
  on the active entry.
- **Home cards** (`.card-item`): image icon, title, one sentence. On phones
  they become a strip that scrolls sideways.
- **Code** (`_syntax-highlighting.scss`): Rouge output.

## Do's and Don'ts

- Do keep one coral action per view.
- Do put a colour that is used twice in a variable before using it again.
- Don't add text as an image. The wordmark is the exception.
- Don't let anything cover the editor on the home page.
