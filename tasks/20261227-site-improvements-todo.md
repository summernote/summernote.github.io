# Site improvements

**Created**: 2026-12-27

From an impeccable critique (19/40) and audit (7/20) of all pages at 1440x900
and 390x844, with the snippets run against Summernote 0.10.0 in Chromium.
Not checked: Safari, Firefox, real phones, screen readers.

One phase is one pull request.

## Phase 1: Documentation that breaks or misleads

- [ ] XSS section (`01-deep-dive.md`, "XSS protection for CodeView"): tag
      filtering is on by default. Both snippets turn it off: `<script>` and
      `onerror` ran with each. Rewrite it for 0.10.0.
- [ ] `modules: {...}` replaces every built-in module and leaves an editor
      with no toolbar.
- [ ] Bootstrap 5 demo is empty: its script writes to `bs4_frame`. The three
      frames never call `close()`, so the page never finishes loading.
      `_includes/bs5.html` also has broken URLs.
- [ ] CodeMirror example, plugin tutorial and `insertText` call fail as copied.
- [ ] `tabDisable` does the opposite of its name. Decide: document it, or
      change the library.
- [ ] `tabsize` should be `tabSize` (four files).
- [ ] `reset`, `lineHeight`, `popover`, `summernote.init` and codeview events
      are described wrongly or without their conditions.
- [ ] Dead links and anchors. #73 covers the languages link.

## Phase 2: Ads

- [ ] Decide what stays. On a phone the anchor ad covers 30-40% of the screen
      and part of the editor. Auto ads also land inside the home cards and the
      documentation text.

## Phase 3: Phones and accessibility

- [ ] Show the page title and an "On this page" list at 1024px and below. Deep
      dive is about 34,000px tall there, with no way to move around in it.
- [ ] Contrast: navigation 1.6:1, contents list 2.3:1, home prompt 1.3:1,
      footers 2.5-3.1:1, code comments 2.8:1. AA needs 4.5:1. Move the colours
      into variables first.
- [ ] Phone menu: closed links still take focus, no `aria-expanded`, no Escape.
- [ ] Names and `alt` for the download links, team links and photos, backers.
- [ ] `lang`, zoom allowed again, skip link, `main`, one `h1`, heading order.
- [ ] Sideways overflow on phones, contents list cut off on short screens,
      current page marked in the menu, code that breaks mid-word.

## Phase 4: Reference

- [ ] One table of all options with type, default and a link.
- [ ] Document what 0.10.0 changed and the options, callbacks and API methods
      that are missing. #74 and #75 cover part of this.
- [ ] Replace the four "WIP" callbacks and the "WIP" note on Plugins.
- [ ] Search.

## Phase 5: Foundations

- [ ] The site itself loads jQuery 3.4.1 and Bootstrap 3.3.7 and documents
      3.5.1 and 3.4.1. Use one current set, from jsDelivr, over https.
- [ ] Load CodeMirror only where it is used; drop the IE8 shim.
- [ ] `sitemap.xml` is missing (`plugins_dir` is not `plugins`); so are
      `robots.txt` and a 404 page. `/plugins/` is a 404.
- [ ] `og:title` is the same on every page, `og:image` is a relative URL to a
      1 MB file, and the description is the same on the pages checked.
- [ ] Workflow actions that target Node 20.
- [ ] A CI check that builds the site, runs the snippets and checks links.

## Phase 6: Home page

- [ ] A labelled download with its version and a "Get started" action.
- [ ] Rewrite the cards; stack them on phones.

## Summernote repository

- [ ] `.note-editable` has no accessible name; code view and colour inputs have
      no label.
- [ ] `reset` restores the original HTML of a `<div>` instead of clearing it.
