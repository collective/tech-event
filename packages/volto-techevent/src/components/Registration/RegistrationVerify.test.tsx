// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import Wrapper from '@plone/volto/storybook';
import RegistrationVerify from './RegistrationVerify';
import { pendingRegistration, registration } from './fixtures';
import { initialState } from '../../reducers/registration/registration';

function renderAt(
  path: string,
  verify: Partial<typeof initialState.verify> = {},
) {
  return render(
    <Wrapper
      anonymous
      location={path}
      customStore={{
        registration: {
          ...initialState,
          verify: { ...initialState.verify, ...verify },
        },
      }}
    >
      <RegistrationVerify />
    </Wrapper>,
  );
}

describe('RegistrationVerify', () => {
  it('refuses a link without a token', () => {
    const { container } = renderAt('/event/registration/verify');
    expect(container.querySelector('[role="alert"]')?.textContent).toBe(
      'This link is invalid or has expired.Open the link in the email again, or register once more.',
    );
  });

  it('shows the progress', () => {
    const { container } = renderAt('/event/registration/verify?token=abc', {
      loading: true,
    });
    expect(container.textContent).toContain('Confirming your email address…');
  });

  it('shows the confirmed registration', () => {
    const { container } = renderAt('/event/registration/verify?token=abc', {
      result: registration,
    });
    expect(
      container.querySelector('.registration-notice.is-success')?.textContent,
    ).toBe('Your email address is confirmed.');
    expect(container.querySelector('.registration-code')?.textContent).toBe(
      'PYC26-7KQ3M9XD',
    );
  });

  it('shows a registration that waits for the organizers', () => {
    const { container } = renderAt('/event/registration/verify?token=abc', {
      result: { ...pendingRegistration, email_verified: true },
    });
    expect(
      container.querySelector('.registration-next-step')?.textContent,
    ).toBe('The organizers will confirm your registration.');
  });

  it('says what to do when a token was refused', () => {
    const { container } = renderAt('/event/registration/verify?token=abc', {
      error: 'Traceback: a message for developers',
    });
    expect(container.querySelector('[role="alert"]')?.textContent).toBe(
      'This link is invalid or has expired.Open the link in the email again, or register once more.',
    );
  });

  it('has one title, and waits before the request starts', () => {
    const { container } = renderAt('/event/registration/verify?token=abc');
    expect(
      Array.from(container.querySelectorAll('h1')).map((h1) => h1.textContent),
    ).toEqual(['Confirm your email address']);
    expect(container.querySelector('[role="status"]')?.textContent).toBe(
      'Confirming your email address…',
    );
  });
});
