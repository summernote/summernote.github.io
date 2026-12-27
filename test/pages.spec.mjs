import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { BUILDS, checkAccessibility, checkOverflow, findEditors, watch } from '../scripts/browser.mjs';
import { listPages, toUrlPath } from '../scripts/checks.mjs';
import { expect, expectNone, SITE_DIR, test } from './site.mjs';

const PHONE = { width: 390, height: 844 };

// Pages that only send the reader to another one have nothing to check
const paths = listPages(SITE_DIR)
  .filter((file) => !/http-equiv=["']?refresh/i.test(readFileSync(join(SITE_DIR, file), 'utf8')))
  .map(toUrlPath);

for (const path of paths) {
  test(`${path} loads without errors`, async ({ page }) => {
    const problems = watch(page);
    await page.goto(path);
    expectNone(problems, `Errors on ${path}`);
  });

  test(`${path} is accessible`, async ({ page }) => {
    await page.goto(path);
    expectNone(await checkAccessibility(page), `Accessibility of ${path}`);
  });

  test(`${path} fits a phone and is accessible there`, async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(path);
    expectNone(await checkOverflow(page), `Sideways overflow of ${path} at ${PHONE.width}px`);
    expectNone(await checkAccessibility(page), `Accessibility of ${path} at ${PHONE.width}px`);
  });
}

test('each build of Summernote has a demo with an editor', async ({ page }) => {
  const found = new Set();
  for (const path of ['/', '/getting-started/', '/examples/']) {
    await page.goto(path);
    (await findEditors(page)).forEach((build) => found.add(build));
  }
  const missing = Object.keys(BUILDS).filter((build) => !found.has(build));
  expectNone(missing.map((build) => `${BUILDS[build]}: no visible editor made by ${build}.js`), 'Demos without an editor');
});

test('the editor of the home page accepts typing', async ({ page }) => {
  await page.goto('/');
  const editable = page.locator('.note-editable').first();
  await editable.click();
  await page.keyboard.type('Hello Summernote');
  await expect(editable).toContainText('Hello Summernote');
});
