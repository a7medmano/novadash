import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { mockApis } from './fixtures';

// WCAG 2.1 A and AA rules, run on every page at both viewport sizes.
const pages = ['/dashboard', '/analytics', '/reports', '/users', '/users/1', '/posts', '/posts/1', '/todos', '/todos/1', '/products', '/products/1', '/settings', '/nope'];

for (const path of pages) {
  test(`axe: no WCAG A/AA violations on ${path}`, async ({ page }) => {
    await mockApis(page);
    await page.goto(path);
    await expect(page.locator('main h1, main h2').first()).toBeVisible();
    await expect(page.locator('.skel')).toHaveCount(0);
    await page.waitForTimeout(700);
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    const summary = r.violations.map(v => `${v.id} (${v.impact}): ${v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(' | ')}`);
    expect(summary, summary.join('\n')).toEqual([]);
  });
}

test('open Material select panel has no violations', async ({ page }) => {
  await mockApis(page);
  await page.goto('/users');
  await page.getByRole('combobox', { name: 'Filter by gender' }).click();
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  expect(r.violations.map(v => v.id)).toEqual([]);
});

test('respects reduced motion', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await mockApis(page);
  await page.goto('/dashboard');
  const dur = await page.evaluate(() => getComputedStyle(document.querySelector('main#content')!).animationDuration);
  expect(parseFloat(dur)).toBeLessThan(0.01);
  await ctx.close();
});
