/**
 * @file writing.spec.ts
 * @author Jimmy Kurian
 * @copyright Copyright (c) 2026 Jimmy Kurian. All rights reserved. See LICENSE.
 */

import { expect, isPhone, test } from './fixtures';

test.describe('writing', () => {
  test('the archive nav jumps to a year and month', async ({ page }) => {
    // Arrange
    await page.goto('/writing/');
    const archive = page.getByRole('navigation', { name: 'Posts by date' });
    const month = archive.getByRole('link').nth(1);
    const target = (await month.getAttribute('href'))!;

    // Act
    await month.click();

    // Assert
    await expect(page).toHaveURL(new RegExp(`${target}$`));
    // Month ids such as 2026-10 start with a digit, which a #id selector can't express.
    await expect(page.locator(`[id="${target.slice(1)}"]`)).toBeInViewport();
  });

  test('a post opens from the list and links back to it', async ({ page }) => {
    // Arrange
    await page.goto('/writing/');
    const first = page.locator('#posts .post__title').first();
    const title = (await first.innerText()).replace(/\s*Draft$/, '').trim();

    // Act
    await first.click();

    // Assert
    await expect(page).toHaveURL(/\/writing\/[^/]+\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.getByText(/\d+ min read/)).toBeVisible();
    await page.locator('.post__back').click();
    await expect(page).toHaveURL('/writing/');
  });

  test('the post lists its date and tags, then the body', async ({ page }) => {
    // Arrange
    await page.goto('/writing/clean-architecture-ddd-cqrs-mediator-dotnet-chatbot/');

    // Act
    const meta = page.locator('.post__meta');

    // Assert
    await expect(meta.locator('time').first()).toHaveText('October 17, 2026');
    await expect(meta.locator('.post__tags span').first()).toBeVisible();
    await expect(page.locator('.prose h2').first()).toBeVisible();
  });

  test('a table wider than the column scrolls in its own region, by keyboard too', async ({ page }) => {
    test.skip(!isPhone(page), 'the tables fit the column at desktop width');

    // Arrange
    await page.goto('/writing/ef-core-tenant-isolation-four-checkpoints/');
    const regions = page.getByRole('group', { name: 'Scrollable table' });
    // Which table is too wide for a phone depends on the post's wording, so find it by its overflow.
    const wide = await regions.evaluateAll((els) => els.findIndex((el) => el.scrollWidth > el.clientWidth));
    expect(wide, 'the post has a table wider than the column').toBeGreaterThanOrEqual(0);
    const region = regions.nth(wide);
    await region.scrollIntoViewIfNeeded();

    // Act
    await region.focus();
    await page.keyboard.press('ArrowRight');

    // Assert
    await expect(region).toBeFocused();
    await expect.poll(() => region.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(
      0,
    );
  });
});
