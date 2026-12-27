import { expect, expectNone, test } from './site.mjs';
import { checkAccessibility } from '../scripts/browser.mjs';

const search = (page) => ({
  input: page.getByRole('combobox', { name: 'Search the documentation' }),
  options: page.locator('.site-search [role="option"]'),
  status: page.locator('.site-search [role="status"]'),
  panel: page.locator('.site-search-panel'),
});

test('finds an option by its name before anything else', async ({ page }) => {
  await page.goto('/');
  const { input, options, status } = search(page);
  await input.fill('height');
  await expect(status).toHaveText(/^\d+ results/);
  await expect(options.first().locator('.site-search-title')).toHaveText('height');
  await expect(options.first()).toHaveAttribute('href', /\/deep-dive\/#./);
});

test('works with the keyboard', async ({ page }) => {
  await page.goto('/team/');
  const { input, options, panel } = search(page);
  await page.keyboard.press('/');
  await expect(input).toBeFocused();
  await expect(input).toHaveValue('');

  await page.keyboard.type('toolbar');
  await expect(options.nth(1)).toBeVisible();
  await expect(input).toHaveAttribute('aria-expanded', 'true');
  await expect(input).not.toHaveAttribute('aria-activedescendant');

  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await expect(options.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(input).toHaveAttribute('aria-activedescendant', await options.nth(1).getAttribute('id'));
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  await expect(input).not.toHaveAttribute('aria-activedescendant');
  await page.keyboard.press('ArrowUp');
  await expect(options.last()).toHaveAttribute('aria-selected', 'true');

  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(input).toHaveValue('toolbar');
  await page.keyboard.press('Escape');
  await expect(input).toHaveValue('');

  await page.keyboard.type('toolbar');
  await expect(options.first()).toBeVisible();
  const target = await options.first().getAttribute('href');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(target);
});

test('closes the phone menu when a result is on the same page', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/deep-dive/');
  const menu = page.getByRole('button', { name: 'Menu' });
  await menu.click();
  const { input, options } = search(page);
  await input.fill('height');
  await options.first().click();
  await expect(page).toHaveURL(/\/deep-dive\/#./);
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await expect(input).toBeHidden();
});

test('leaves "/" to the editor', async ({ page }) => {
  await page.goto('/');
  const editable = page.locator('.note-editable').first();
  await editable.click();
  await page.keyboard.type('a/b');
  await expect(editable).toContainText('a/b');
});

test('says that there are no results, without reading the query as HTML', async ({ page }) => {
  await page.goto('/');
  const { input, options, status, panel } = search(page);
  await input.fill('<b>zzz</b>');
  await expect(status).toHaveText('No results for “<b>zzz</b>”');
  await expect(panel).toContainText('No results for “<b>zzz</b>”');
  await expect(options).toHaveCount(0);
  await expect(input).toHaveAttribute('aria-expanded', 'false');
});

test('says that the documentation did not load, and tries again', async ({ page }) => {
  await page.goto('/team/');
  const { input, options, panel } = search(page);
  const isFetch = (route) => route.request().resourceType() === 'fetch';
  await page.route('**/*', (route) => (isFetch(route) ? route.abort() : route.fallback()));
  await input.fill('height');
  await expect(panel).toContainText('couldn’t load');
  await page.unroute('**/*');
  await input.fill('toolbar');
  await expect(options.first()).toBeVisible();
});

for (const width of [1440, 800, 390]) {
  test(`shows its results inside a window of ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/deep-dive/');
    const { input, options, panel } = search(page);
    const menu = page.getByRole('button', { name: 'Menu' });
    if (await menu.isVisible()) {
      await menu.click();
    }
    await input.click();
    await input.fill('height');
    await expect(options.first()).toBeInViewport();
    const box = await panel.boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    const problems = (await checkAccessibility(page)).filter((problem) => problem.includes('site-search'));
    expectNone(problems, 'Accessibility of the search');
  });
}
