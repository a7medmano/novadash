import { expect, test } from '@playwright/test';
import { mockApis } from './fixtures';

test.beforeEach(async ({ page }) => { await mockApis(page); });

test.describe('dashboard', () => {
  test('shows computed stats and ECharts charts', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Welcome back, Ahmed');
    await expect(page.getByText('Total users')).toBeVisible();
    await expect(page.locator('.stat', { hasText: 'Total users' }).locator('.v')).toHaveText('12');
    await expect(page.locator('nd-echart[data-ready="true"] svg').first()).toBeVisible();
    // every chart has an accessible name
    for (const c of await page.locator('nd-echart').all()) await expect(c).toHaveAttribute('aria-label', /.+/);
  });

  test('switching the chart basis changes the legend', async ({ page }) => {
    await page.goto('/dashboard');
    const lg = page.locator('.lg').first();
    await expect(lg).toContainText('Users');
    await page.getByRole('radio', { name: 'Catalog' }).click();
    await expect(lg).toContainText('Products');
  });
});

test.describe('lists, search and filters', () => {
  test('users: search narrows the table and a row opens the detail page', async ({ page }) => {
    await page.goto('/users');
    await expect(page.locator('tr.row')).toHaveCount(10);
    await page.getByRole('searchbox', { name: 'Search users', exact: true }).fill('turing');
    await expect(page.locator('tr.row')).toHaveCount(1);
    await page.locator('tr.row').click();
    await expect(page).toHaveURL(/\/users\/3$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Alan Turing');
  });

  test('users: the gender filter (Material select) filters rows', async ({ page }) => {
    await page.goto('/users');
    await page.getByRole('combobox', { name: 'Filter by gender' }).click();
    await page.getByRole('option', { name: 'Male', exact: true }).click();
    await expect(page.locator('tr.row')).toHaveCount(4);
  });

  test('users: pagination moves between pages', async ({ page }) => {
    await page.goto('/users');
    await expect(page.locator('.pg-info')).toHaveText('1-10 of 12');
    await page.getByRole('button', { name: 'Next page' }).click();
    await expect(page.locator('.pg-info')).toHaveText('11-12 of 12');
    await expect(page.getByRole('button', { name: 'Next page' })).toBeDisabled();
  });

  test('todos: the status toggle filters open and done', async ({ page }) => {
    await page.goto('/todos');
    await expect(page.locator('a.li')).toHaveCount(12);
    await page.getByRole('radio', { name: 'Done' }).click();
    await expect(page.locator('a.li')).toHaveCount(6);
    await page.getByRole('radio', { name: 'Open' }).click();
    await expect(page.locator('a.li')).toHaveCount(6);
  });

  test('products: category filter and detail page', async ({ page }) => {
    await page.goto('/products');
    await page.getByRole('combobox', { name: 'Filter by category' }).click();
    await page.getByRole('option', { name: 'beauty' }).click();
    await expect(page.locator('.pcard')).toHaveCount(3);
    await page.locator('.pcard').first().click();
    await expect(page).toHaveURL(/\/products\/\d+$/);
  });

  test('top bar search jumps to a list with the query applied', async ({ page }) => {
    await page.goto('/posts');
    await page.getByRole('searchbox', { name: /Search users, posts/ }).fill('signals');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/posts\?q=signals/);
  });

  test('slash focuses the search box', async ({ page }) => {
    await page.goto('/users');
    await page.locator('main h1').click();
    await page.keyboard.press('/');
    await expect(page.getByRole('searchbox', { name: /Search users, posts/ })).toBeFocused();
  });
});

test.describe('loading, error and retry', () => {
  test('a failed request shows the error box and Try again recovers', async ({ page }) => {
    const mock = await mockApis(page);
    mock.failNext('/users', 1);
    await page.goto('/users');
    await expect(page.getByRole('alert')).toContainText('did not load');
    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(page.locator('tr.row')).toHaveCount(10);
    await expect(page.getByRole('alert')).toHaveCount(0);
  });

  test('refresh drops the cache and refetches', async ({ page }) => {
    const mock = await mockApis(page);
    await page.goto('/users');
    await expect(page.locator('tr.row')).toHaveCount(10);
    const before = mock.hits['/users'];
    await page.getByRole('button', { name: 'Refresh data' }).click();
    await expect.poll(() => mock.hits['/users']).toBeGreaterThan(before);
  });

  test('an unknown route shows the not-found page', async ({ page }) => {
    await page.goto('/nope');
    await expect(page).toHaveTitle('Not found · NovaDash');
  });

  test('a missing record shows an error, not a blank page', async ({ page }) => {
    await page.goto('/users/9999');
    await expect(page.getByRole('alert')).toBeVisible();
  });
});

test.describe('settings (NgRx state, saved in the browser)', () => {
  test('a switch persists across a reload and Reset restores defaults', async ({ page }) => {
    await page.goto('/settings');
    const push = page.getByRole('switch', { name: 'Push alerts' });
    await expect(push).not.toBeChecked();
    await push.click();
    await expect(push).toBeChecked();
    await expect(page.getByText('3 of 3 on')).toBeVisible();
    await page.reload();
    await expect(page.getByRole('switch', { name: 'Push alerts' })).toBeChecked();
    await page.getByRole('button', { name: 'Reset to defaults' }).click();
    await expect(page.getByRole('switch', { name: 'Push alerts' })).not.toBeChecked();
    await expect(page.getByText('2 of 3 on')).toBeVisible();
  });
});

test.describe('keyboard and navigation', () => {
  test('skip link is the first tab stop and targets the content', async ({ page }) => {
    await page.goto('/dashboard');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  });

  test('navigating to a new page moves focus to the content and updates the title', async ({ page, isMobile }) => {
    await page.goto('/dashboard');
    if (isMobile) await page.getByRole('button', { name: 'Open menu' }).click();
    await page.getByRole('link', { name: 'Users', exact: true }).first().click();
    await expect(page).toHaveTitle('Users · NovaDash');
    await expect(page.locator('#content')).toBeFocused();
  });

  test('mobile menu opens, traps focus inside, and Escape closes it', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'drawer is mobile only');
    await page.goto('/dashboard');
    const burger = page.getByRole('button', { name: 'Open menu' });
    await burger.click();
    await expect(burger).toHaveAttribute('aria-expanded', 'true');
    for (let i = 0; i < 14; i++) await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('#sidebar'))).toBe(true);
    await page.keyboard.press('Escape');
    await expect(burger).toHaveAttribute('aria-expanded', 'false');
  });
});

test.describe('responsive layout', () => {
  for (const path of ['/dashboard', '/analytics', '/users', '/posts', '/todos', '/products', '/reports', '/settings']) {
    test(`no horizontal overflow on ${path}`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('main h1')).toBeVisible();
      await page.waitForTimeout(400);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(over).toBeLessThanOrEqual(0);
    });
  }
});
