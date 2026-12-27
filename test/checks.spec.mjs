// The checks themselves: each has to pass what is right and to report what is
// wrong, or a green run would mean nothing.
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { checkAccessibility, checkOverflow, findEditors, watch } from '../scripts/browser.mjs';
import { checkIds, checkLinks, checkSnippets, readPages } from '../scripts/checks.mjs';

const SITE_URL = 'https://summernote.org';
const GOOD = join(import.meta.dirname, 'fixtures/good');
const BAD = join(import.meta.dirname, 'fixtures/bad');

const expectProblems = (problems, patterns) => {
  expect(problems).toHaveLength(patterns.length);
  patterns.forEach((pattern, i) => expect(problems[i]).toMatch(pattern));
};

test('links', async ({ page }) => {
  expect(checkLinks(await readPages(page, GOOD), GOOD, SITE_URL)).toEqual([]);
  expectProblems(checkLinks(await readPages(page, BAD), BAD, SITE_URL), [
    /index\.html: nothing at \/missing\/: <a href="\/missing\/">/,
    /no anchor "missing" in index\.html/,
    /nothing at \/gone/,
    /nothing at \/missing\.png: <img/,
  ]);
});

test('ids', async ({ page }) => {
  expect(checkIds(await readPages(page, GOOD))).toEqual([]);
  expectProblems(checkIds(await readPages(page, BAD)), [/index\.html: .*"twice"/]);
});

test('snippets', async ({ page }) => {
  expect(checkSnippets(await readPages(page, GOOD))).toEqual([]);
  expectProblems(checkSnippets(await readPages(page, BAD)), [
    /tabSize, not tabsize/,
    /without https.*code\.jquery\.com/,
    /without https.*example\.com/,
    /without https.*cdn\.jsdelivr\.net/,
    /empty URL.*<script src="">/,
    /<script> in an HTML snippet does not parse/,
    /Unexpected token '\)'[^]*insertText/,
    /Unexpected end of input[^]*unfinished/,
    /Unexpected token ';'[^]*import/,
  ]);
});

test('script errors and files that do not load', async ({ page }) => {
  await page.route('**/*', (route) => (route.request().resourceType() === 'document'
    ? route.fulfill({ body: route.request().url().endsWith('/bad')
      ? '<script src="/gone.js"></script><script src="/changed.js" integrity="sha384-AAAA"></script><script>missing();</script>'
      : '<script>window.ok = true;</script>', contentType: 'text/html' })
    : route.fulfill({ status: route.request().url().endsWith('/gone.js') ? 404 : 200, body: '' })));
  const problems = watch(page);
  await page.goto('http://site.test/good');
  expect(problems).toEqual([]);
  await page.goto('http://site.test/bad');
  expectProblems(problems.sort(), [
    /'integrity'.*changed\.js/,
    /did not load: .*gone\.js \(404\)/,
    /script error: ReferenceError: missing/,
  ]);
});

test('editors', async ({ page }) => {
  await page.route('**/*.js', (route) => route.fulfill({ body: '', contentType: 'text/javascript' }));
  const demo = (editor) => `<iframe srcdoc='<script src="https://cdn.test/summernote-bs5.min.js"></script>${editor}'></iframe>`;
  await page.setContent(demo('<div class="note-editor"><div class="note-editable">text</div></div>'));
  expect(await findEditors(page)).toEqual(['summernote-bs5']);
  await page.setContent(demo('<div id="summernote"></div>'));
  expect(await findEditors(page)).toEqual([]);
});

test('sideways overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.setContent('<div style="overflow: auto"><p style="width: 900px">Scrolls in its own box</p></div>');
  expect(await checkOverflow(page)).toEqual([]);
  await page.setContent('<div class="outer"><p class="wide" style="width: 900px">Too wide</p></div>');
  expectProblems(await checkOverflow(page), [/content in 390px/, /^p\.wide ends at 9\d\dpx, in div\.outer$/]);
});

test('accessibility', async ({ page }) => {
  const wrap = (body) => `<html lang="en"><title>Page</title><main><h1>Page</h1>${body}</main></html>`;
  await page.setContent(wrap('<div class="note-editor"><input></div><p>Text</p>'));
  expect(await checkAccessibility(page)).toEqual([]);
  await page.setContent(wrap('<p><input id="nameless"></p><p class="pale" style="color: #ccc">Text</p>'));
  expectProblems((await checkAccessibility(page)).sort(), [
    /^critical label .*: #nameless/,
    /^serious color-contrast .*: \.pale[^]*contrast of/,
  ]);
});
