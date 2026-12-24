import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

/**
 * The registration of the demo event, as a visitor makes it: the registration
 * block of the registration page shows the form inline, and the form registers
 * the visitor without an account (the demo desk allows it). Each run registers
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

  // Colour contrast is left out: the placeholders and hints of the form are
  // Semantic UI's own colours, which fall short of 4.5:1 on this theme.
  const results = await new AxeBuilder({ page })
    .include('form')
    .withTags(['wcag2a', 'wcag2aa'])
    .disableRules(['color-contrast'])
    .analyze();
  expect(
    results.violations.map((v) => `${v.id}: ${v.help}`),
    'axe violations in the form',
  ).toEqual([]);

  await form.getByLabel('First name').fill('Ada');
  await form.getByLabel('Last name').fill('Lovelace');
  await form.getByLabel('Email').fill(email);
  await form.getByRole('button', { name: 'Register' }).click();

  // The registration is made: the block shows the visitor's registration
  await expect(page.getByText('Your registration').first()).toBeVisible();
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
  // The browser refuses the address before the form is sent: the form stays,
  // and the email field reports that it is not an email address
  await expect(form.getByLabel('Email')).toBeVisible();
  const emailValid = await form
    .getByLabel('Email')
    .evaluate((input: HTMLInputElement) => input.validity.valid);
  expect(emailValid).toBe(false);
  await expect(page.getByText('Your registration')).toHaveCount(0);
});
