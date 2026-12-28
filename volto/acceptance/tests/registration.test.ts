import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

/**
 * The registration of the demo event, as a visitor makes it: the registration
 * block of the registration page opens the form in a dialog, and the form
 * registers the visitor without an account (the demo desk allows it). Each run registers
 * a new address, so the runs do not meet.
 */
test('a visitor registers for the event from the registration block', async ({
  page,
}) => {
  const email = `visitor-${Date.now()}@example.org`;
  await page.goto('/registration', { waitUntil: 'load' });

  // The block's button opens the form, which holds the three fields
  await page.getByRole('button', { name: 'Register' }).first().click();
  const form = page.locator('form', { has: page.getByLabel('First name') });
  await expect(form.getByLabel('First name')).toBeVisible();

  const results = await new AxeBuilder({ page })
    .include('[role="dialog"]')
    .withTags(['wcag2a', 'wcag2aa'])
    .analyze();
  expect(
    results.violations.map((v) => `${v.id}: ${v.help}`),
    'axe violations in the form',
  ).toEqual([]);

  await form.getByLabel('First name').fill('Ada');
  await form.getByLabel('Last name').fill('Lovelace');
  await form.getByLabel('Email').fill(email);
  await form.getByRole('button', { name: 'Register' }).click();

  // The registration is made: the dialog says what happens next, and then the block does.
  // Without an account, the answer has no code: it arrives by email.
  const dialog = page.getByRole('dialog');
  await expect(
    dialog.getByText(/If you just registered this address/),
  ).toBeVisible();
  await expect(dialog.getByText('Your registration code')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(
    page.getByRole('button', { name: 'Your registration' }),
  ).toBeFocused();
});

test('a visitor is not sent a form with an email that is not valid', async ({
  page,
}) => {
  await page.goto('/registration', { waitUntil: 'load' });
  await page.getByRole('button', { name: 'Register' }).first().click();
  const form = page.locator('form', { has: page.getByLabel('First name') });
  await form.getByLabel('First name').fill('Ada');
  await form.getByLabel('Last name').fill('Lovelace');
  await form.getByLabel('Email').fill('not-an-address');
  await form.getByRole('button', { name: 'Register' }).click();
  // The form stays, says how to correct the address, and keeps the text
  await expect(
    form.getByText('Enter an email address, such as ada@example.org'),
  ).toBeVisible();
  await expect(form.getByLabel('Email')).toHaveValue('not-an-address');
  await expect(page.getByText('Your registration')).toHaveCount(0);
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
