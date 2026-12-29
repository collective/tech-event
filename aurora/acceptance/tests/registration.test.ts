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

  const results = await new AxeBuilder({ page })
    .include('[role="dialog"]')
    .withTags(['wcag2a', 'wcag2aa'])
    .analyze();
  expect(
    results.violations.map((v) => `${v.id}: ${v.help}`),
    'axe violations in the form',
  ).toEqual([]);

  await dialog.getByLabel('First name').fill('Ada');
  await dialog.getByLabel('Last name').fill('Lovelace');
  await dialog.getByLabel('Email').fill(email);
  await dialog.getByRole('button', { name: 'Register' }).click();

  // The registration is made: without an account, the answer has no code, and
  // the summary says what happens next, which is true for a new address and for
  // one that is already registered
  await expect(
    dialog.getByText(/If you just registered this address/),
  ).toBeVisible();
  await expect(dialog.getByText('Your registration code')).toHaveCount(0);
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
  await expect(dialog.getByText('Enter an email address, such as ada@example.org')).toBeVisible();
});

test('the link of the email has a page, which says when it does not work', async ({
  page,
}) => {
  await page.goto('/registration/verify?token=not-a-token', {
    waitUntil: 'load',
  });
  await expect(
    page.getByRole('heading', { level: 1, name: 'Confirm your email address' }),
  ).toBeVisible();
  // The answer comes from the server, so the page has its scripts too
  await expect(
    page.getByText('This link is invalid or has expired.'),
  ).toBeVisible();
});
