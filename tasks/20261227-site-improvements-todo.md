# Site improvements

**Created**: 2026-12-27

From an impeccable critique (19/40) and audit (7/20) of all pages at 1440x900
and 390x844, with the snippets run against Summernote 0.10.0 in Chromium.
Not checked: Safari, Firefox, real phones, screen readers.

All six phases went into one pull request. What is left belongs to the
Summernote repository.

## Phase 1: Documentation that breaks or misleads

- [x] XSS section (`01-deep-dive.md`, "XSS protection for CodeView"): tag
      filtering is on by default. Both snippets turn it off: `<script>` and
      `onerror` ran with each. Rewrite it for 0.10.0.
- [x] `modules: {...}` replaces every built-in module and leaves an editor
      with no toolbar.
- [x] Bootstrap 5 demo is empty: its script writes to `bs4_frame`. The three
      frames never call `close()`, so the page never finishes loading.
      `_includes/bs5.html` also has broken URLs.
- [x] CodeMirror example, plugin tutorial and `insertText` call fail as copied.
- [x] `tabDisable` does the opposite of its name. Documented as it
      works, so that no page changes its behaviour.
- [x] `tabsize` should be `tabSize` (four files).
- [x] `reset`, `lineHeight`, `popover`, `summernote.init` and codeview events
      are described wrongly or without their conditions.
- [x] Dead links and anchors. #73 covers the languages link.

## Phase 2: Ads

- [x] Fixed slots only, and Auto ads off in the AdSense account. On a phone the anchor ad covered 30-40% of the screen
      and part of the editor. Auto ads also landed inside the home cards and the
      documentation text.

## Phase 3: Phones and accessibility

- [x] Show the page title and an "On this page" list at 1024px and below. Deep
      dive is about 34,000px tall there, with no way to move around in it.
- [x] Contrast: navigation 1.6:1, contents list 2.3:1, home prompt 1.3:1,
      footers 2.5-3.1:1, code comments 2.8:1. AA needs 4.5:1. Move the colours
      into variables first.
- [x] Phone menu: closed links still take focus, no `aria-expanded`, no Escape.
- [x] Names and `alt` for the download links, team links and photos, backers.
- [x] `lang`, zoom allowed again, skip link, `main`, one `h1`, heading order.
- [x] Sideways overflow on phones, contents list cut off on short screens,
      current page marked in the menu, code that breaks mid-word.

## Phase 4: Reference

- [x] One table of all options with type, default and a link.
- [x] Document what 0.10.0 changed and the options, callbacks and API methods
      that are missing. #74 and #75 cover part of this.
- [x] Replace the four "WIP" callbacks and the "WIP" note on Plugins.
- [x] Search.

## Phase 5: Foundations

- [x] The site itself loads jQuery 3.4.1 and Bootstrap 3.3.7 and documents
      3.5.1 and 3.4.1. Use one current set, from jsDelivr, over https.
- [x] Load CodeMirror only where it is used; drop the IE8 shim.
- [x] `sitemap.xml` is missing (`plugins_dir` is not `plugins`); so are
      `robots.txt` and a 404 page. `/plugins/` is a 404.
- [x] `og:title` is the same on every page, `og:image` is a relative URL to a
      1 MB file, and the description is the same on the pages checked.
- [x] Workflow actions that target Node 20.
- [x] A CI check that builds the site, runs the snippets and checks links.

## Phase 6: Home page

- [x] A labelled download with its version and a "Get started" action.
- [x] Rewrite the cards; stack them on phones.

## Summernote repository

- [ ] `.note-editable` has no accessible name; code view and colour inputs have
      no label.
- [ ] `reset` restores the original HTML of a `<div>` instead of clearing it.
