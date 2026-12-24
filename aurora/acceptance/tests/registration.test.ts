import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

/**
 * The registration of the demo event, as a visitor makes it: the registration
 * block of the registration page opens a form, and the form registers the
 * visitor without an account (the demo desk allows it). Each run registers a
 * new address, so the runs do not meet.
 */
test('a visitor registers for the event from the registration block', async ({
  page,
}) => {
  const email = `visitor-${Date.now()}@example.org`;
  await page.goto('/registration', { waitUntil: 'networkidle' });

  await page.getByRole('button', { name: 'Register' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();

  // Colour contrast is left out: the placeholders and hints of the form are
  // Quanta's own colours, which fall short of 4.5:1. That is upstream, in
  // @plone/quanta, and it is listed in the pull request notes.
  const results = await new AxeBuilder({ page })
    .include('[role="dialog"]')
    .withTags(['wcag2a', 'wcag2aa'])
    .disableRules(['color-contrast'])
    .analyze();
  expect(
    results.violations.map((v) => `${v.id}: ${v.help}`),
    'axe violations in the form',
  ).toEqual([]);

  await dialog.getByLabel('First name').fill('Ada');
  await dialog.getByLabel('Last name').fill('Lovelace');
  await dialog.getByLabel('Email').fill(email);
  await dialog.getByRole('button', { name: 'Register' }).click();

  // The registration is made: the dialog shows the registration code
  await expect(dialog.getByText('Your registration code')).toBeVisible();
  // A new registration waits for the email link: the summary says so
  await expect(dialog.getByText('Pending')).toBeVisible();
  await expect(dialog.getByText(/Check your email/)).toBeVisible();
});

test('a visitor gets a message, not a form, when the email is not valid', async ({
  page,
}) => {
  await page.goto('/registration', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Register' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('First name').fill('Ada');
  await dialog.getByLabel('Last name').fill('Lovelace');
  await dialog.getByLabel('Email').fill('not-an-address');
  await dialog.getByRole('button', { name: 'Register' }).click();
  await expect(dialog.getByText('Enter a valid email address.')).toBeVisible();
});
