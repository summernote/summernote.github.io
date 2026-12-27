import { checkIds, checkLinks, checkSnippets, readPages } from '../scripts/checks.mjs';
import { expectNone, SITE_DIR, SITE_URL, test } from './site.mjs';

test('internal links and anchors resolve', async ({ page }) => {
  expectNone(checkLinks(await readPages(page, SITE_DIR), SITE_DIR, SITE_URL), 'Broken links');
});

test('ids are unique', async ({ page }) => {
  expectNone(checkIds(await readPages(page, SITE_DIR)), 'Repeated ids');
});

test('snippets parse and load files over https', async ({ page }) => {
  expectNone(checkSnippets(await readPages(page, SITE_DIR)), 'Broken snippets');
});
