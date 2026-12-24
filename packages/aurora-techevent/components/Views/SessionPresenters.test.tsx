import { render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it } from 'vitest';
import config from '@plone/registry';
import { SessionPresenters } from './SessionPresenters';
import { ADA_URL, EVENT_ROOT } from './fixtures';

beforeAll(() => {
  config.settings.apiPath = 'http://localhost:8080/Plone';
});

const presenter = (name: string) => ({
  '@id': `${EVENT_ROOT}/presenters/${name}`,
  title: name,
});

describe('SessionPresenters', () => {
  it('links one presenter to its page in the app', () => {
    render(
      <SessionPresenters
        presenters={[{ '@id': ADA_URL, title: 'Ada Lovelace' }]}
      />,
    );

    expect(screen.getByRole('link', { name: 'Ada Lovelace' })).toHaveAttribute(
      'href',
      '/event/presenters/ada',
    );
  });

  it('joins several presenters with commas and an ampersand before the last', () => {
    const { container } = render(
      <SessionPresenters
        presenters={[presenter('ada'), presenter('grace'), presenter('alan')]}
      />,
    );
    expect(container.querySelector('.presenters')?.textContent).toBe(
      'ada, grace & alan',
    );
    expect(screen.getAllByRole('link')).toHaveLength(3);
  });

  it('joins two presenters with an ampersand', () => {
    const { container } = render(
      <SessionPresenters presenters={[presenter('ada'), presenter('grace')]} />,
    );
    expect(container.querySelector('.presenters')?.textContent).toBe(
      'ada & grace',
    );
  });

  it('shows nothing without presenters', () => {
    const { container } = render(<SessionPresenters presenters={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
