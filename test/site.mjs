// The site under test, and a page that is cut off from other hosts
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test as base } from '@playwright/test';
import { isolate } from '../scripts/browser.mjs';
import { serve } from '../scripts/serve.mjs';

export const SITE_DIR = resolve(process.env.SITE_DIR ?? resolve(import.meta.dirname, '../_site'));
export const SITE_URL = 'https://summernote.org';

if (!existsSync(SITE_DIR)) {
  throw new Error(`No site in ${SITE_DIR}. Run "bundle exec jekyll build" first, or set SITE_DIR.`);
}

export const test = base.extend({
  server: [async ({}, use) => {
    const server = await serve(SITE_DIR);
    await use(server);
    server.close();
  }, { scope: 'worker' }],
  baseURL: ({ server }, use) => use(server.url),
  page: async ({ page, baseURL }, use) => {
    await isolate(page, baseURL);
    await use(page);
  },
});

export const expectNone = (problems, title) => {
  if (problems.length) {
    throw new Error(`${title}: ${problems.length}\n\n${problems.join('\n')}\n`);
  }
};

export { expect };
