import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

/**
 * The content views of the tech event, on the demo site: each page renders its
 * heading, loads without failed responses, and passes an axe scan. The pages
 * are the ones the Aurora frontend checks, so both frontends show the same
 * content.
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
    const failedResponses: string[] = [];
    page.on('response', (response) => {
      if (response.status() >= 400) {
        failedResponses.push(`${response.status()} ${response.url()}`);
      }
    });

    await page.goto(view.path, { waitUntil: 'networkidle' });

    // Volto's views mark the title up per view (a heading, or a paragraph under
    // the breadcrumbs), so the check is that the title shows in the main content
    await expect(
      page.getByRole('main').getByText(view.heading).first(),
    ).toBeVisible();
    expect(failedResponses, 'failed responses').toEqual([]);

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();
    expect(
      results.violations.map((v) => `${v.id}: ${v.help}`),
      'axe violations',
    ).toEqual([]);
  });
}
