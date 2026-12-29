import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

/**
 * The content views of the tech event, on the demo site: each page renders its
 * heading, loads without console or network errors, and passes an axe scan.
 */
const views = [
  { name: 'presenter', path: '/presenters/erico-andrei', heading: 'Érico Andrei' },
  {
    name: 'session',
    path: '/schedule/2025-08-01/pytest-plone',
    heading: 'Pytest + Plone',
  },
  { name: 'slot', path: '/schedule/2025-08-01/lunch', heading: 'Lunch' },
  {
    name: 'sponsor',
    path: '/sponsor-us/gold/simples-consultoria',
    heading: 'Simples Consultoria',
  },
  { name: 'schedule', path: '/schedule', heading: 'Schedule' },
];

for (const view of views) {
  test(`the ${view.name} view renders and passes an accessibility scan`, async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const failedResponses: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('response', (response) => {
      if (response.status() >= 400) {
        failedResponses.push(`${response.status()} ${response.url()}`);
      }
    });

    await page.goto(view.path, { waitUntil: 'networkidle' });

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      view.heading,
    );
    expect(failedResponses, 'failed responses').toEqual([]);
    expect(consoleErrors, 'console errors').toEqual([]);

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();
    expect(
      results.violations.map((v) => `${v.id}: ${v.help}`),
      'axe violations',
    ).toEqual([]);
  });
}

test('the presenter view shows the picture of the presenter', async ({
  page,
}) => {
  await page.goto('/presenters/erico-andrei', { waitUntil: 'networkidle' });
  const picture = page.getByRole('img', { name: 'Érico Andrei' });
  await expect(picture).toBeVisible();
  const loaded = await picture.evaluate(
    (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
  );
  expect(loaded).toBe(true);
});

test('the listing of the presenters shows their pictures and roles', async ({
  page,
}) => {
  await page.goto('/presenters', { waitUntil: 'networkidle' });
  const tile = page.locator('.presenterTile', { hasText: 'Érico Andrei' });
  await expect(tile.getByText('Speaker')).toBeVisible();
  const picture = tile.locator('img');
  await expect(picture).toBeVisible();
  const loaded = await picture.evaluate(
    (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
  );
  expect(loaded).toBe(true);
});

for (const { name, path, links } of [
  { name: 'schedule', path: '/schedule', links: '.scheduleTile a' },
  { name: 'sponsors', path: '/sponsor-us', links: '.showcaseTiles a' },
]) {
  test(`the links of the ${name} lead to pages of the app`, async ({
    page,
    baseURL,
  }) => {
    await page.goto(path, { waitUntil: 'networkidle' });
    await expect(page.locator(links).first()).toBeVisible();
    const hrefs = await page
      .locator(links)
      .evaluateAll((all) => all.map((link) => (link as HTMLAnchorElement).href));
    const app = new URL(baseURL ?? '').origin;
    expect(hrefs.filter((href) => new URL(href).origin !== app)).toEqual([]);
  });
}
