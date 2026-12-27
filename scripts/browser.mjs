// The checks that need a running page. Like those of checks.mjs, each returns
// a list of problems.
import { createRequire } from 'node:module';

const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js');

// Never contacted from a test: nobody sees these ads or visits these pages
const ADS_AND_ANALYTICS = /(^|\.)(googlesyndication|doubleclick|google-analytics|googletagmanager|googletagservices|googleadservices|adtrafficquality|google)\.[a-z.]+$/;

const PIXEL = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');

// Lets through the site itself and the libraries it loads from a CDN. What
// other hosts would answer is replaced, so that they cannot fail a check.
export async function isolate(page, siteUrl) {
  await page.route((url) => url.origin !== siteUrl && /^https?:$/.test(url.protocol), async (route) => {
    const request = route.request();
    const { hostname, pathname } = new URL(request.url());
    const headers = { 'access-control-allow-origin': '*' };

    if (ADS_AND_ANALYTICS.test(hostname)) {
      await route.abort();
    } else if (hostname === 'api.github.com') {
      // The real one allows 60 requests an hour from an address
      const json = pathname === '/emojis'
        ? { smile: 'https://github.githubassets.com/images/icons/emoji/smile.png' }
        : { stargazers_count: 12345 };
      await route.fulfill({ json, headers });
    } else if (request.resourceType() === 'image') {
      await route.fulfill({ body: PIXEL, contentType: 'image/png', headers });
    } else if (request.resourceType() === 'document') {
      await route.fulfill({ body: '<!DOCTYPE html><title>Stub</title>', contentType: 'text/html' });
    } else {
      await route.continue();
    }
  });
}

// Collects script errors and files that did not load, from the frames too
export function watch(page) {
  const problems = [];
  const failed = new Set();
  const addFailure = (request, reason) => {
    const url = request.url();
    const isCode = ['script', 'stylesheet'].includes(request.resourceType());
    if (isCode && !failed.has(url) && !ADS_AND_ANALYTICS.test(new URL(url).hostname)) {
      failed.add(url);
      problems.push(`did not load: ${url} (${reason})`);
    }
  };

  page.on('pageerror', (error) => {
    problems.push(`script error: ${(error.stack || String(error)).split('\n').slice(0, 3).join('\n    ')}`);
  });
  page.on('response', (response) => {
    if (response.status() >= 400) {
      addFailure(response.request(), response.status());
    }
  });
  page.on('requestfailed', (request) => addFailure(request, request.failure()?.errorText));
  // A file that does not match its `integrity` hash is only told to the console
  page.on('console', (entry) => {
    if (entry.type() === 'error' && entry.text().includes("'integrity'")) {
      problems.push(entry.text());
    }
  });
  return problems;
}

/* Editors
-------------------------------------------------- */

export const BUILDS = {
  'summernote': 'Bootstrap 3',
  'summernote-bs4': 'Bootstrap 4',
  'summernote-bs5': 'Bootstrap 5',
  'summernote-lite': 'Lite',
};

// The builds of Summernote with a visible editor, on the page or in a frame
export async function findEditors(page) {
  for (const frame of await page.locator('iframe').all()) {
    await frame.scrollIntoViewIfNeeded();
  }
  const found = [];
  for (const frame of page.frames()) {
    await frame.waitForLoadState('load');
    const build = await frame.evaluate(() => Array.from(document.scripts)
      .map((script) => script.src.match(/\/(summernote(-\w+)?)(\.min)?\.js/)?.[1])
      .find(Boolean));
    if (build && await frame.locator('.note-editor .note-editable:visible').count()) {
      found.push(build);
    }
  }
  return found;
}

/* Layout and accessibility
-------------------------------------------------- */

export async function checkOverflow(page) {
  return page.evaluate(() => {
    const root = document.documentElement;
    const width = root.clientWidth;
    if (Math.max(root.scrollWidth, document.body.scrollWidth) <= width) {
      return [];
    }
    const describe = (e) => e.tagName.toLowerCase() + (e.id && `#${e.id}`)
      + Array.from(e.classList, (name) => `.${name}`).join('');
    const isClipped = (e) => {
      for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) {
        if (getComputedStyle(p).overflowX !== 'visible') {
          return true;
        }
      }
      return false;
    };
    const wide = Array.from(document.body.querySelectorAll('*')).filter((e) => {
      const box = e.getBoundingClientRect();
      return box.width && box.right > width + 1 && !isClipped(e);
    });
    // The innermost ones are the cause, the others only contain them
    const causes = wide.filter((e) => !wide.some((other) => other !== e && e.contains(other)));
    return [`${root.scrollWidth}px of content in ${width}px`, ...causes.slice(0, 10).map((e) => (
      `${describe(e)} ends at ${Math.round(e.getBoundingClientRect().right)}px, in ${describe(e.parentElement)}`
    ))];
  });
}

export async function checkAccessibility(page) {
  await page.addScriptTag({ path: axePath });
  return page.evaluate(async () => {
    const { violations } = await window.axe.run(
      { include: [['html']], exclude: [['.note-editor']] },
      { iframes: false, resultTypes: ['violations'] },
    );
    return violations
      .filter(({ impact }) => impact === 'serious' || impact === 'critical')
      .flatMap(({ id, impact, help, nodes }) => nodes.map(({ target, any }) => (
        `${impact} ${id} (${help}): ${target.join(' ')}${any[0] ? `\n    ${any[0].message}` : ''}`
      )));
  });
}
