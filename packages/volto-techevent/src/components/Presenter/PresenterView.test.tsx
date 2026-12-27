// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import {
  expectedPresenterMarkup,
  fullPresenterPage,
  oneActivityPage,
  outline,
} from '../../../../techevent/testing/presenterMarkup';
import PresenterView from './PresenterView';
import { presenterAda } from './fixtures';
import { renderInVolto } from '../../testing/render';

const markup = (content: unknown) =>
  outline(
    renderInVolto(
      <PresenterView content={content as never} />,
    ).container.querySelector('.wrapper')!,
  );

describe('PresenterView', () => {
  it('has the same elements and classes as in Aurora', () => {
    expect(markup(fullPresenterPage)).toBe(expectedPresenterMarkup.fullPage);
    expect(markup(oneActivityPage)).toBe(
      expectedPresenterMarkup.oneActivityPage,
    );
  });

  it('has the name as its only h1, and keeps the lines of the description', () => {
    const { container, getAllByRole } = renderInVolto(
      <PresenterView content={presenterAda} />,
    );
    expect(
      getAllByRole('heading', { level: 1 }).map((title) => title.textContent),
    ).toEqual(['Ada Lovelace']);
    expect(container.querySelector('.presenterDescription')?.textContent).toBe(
      'Analytical engine\nFirst programmer',
    );
  });

  it('renders the HTML text', () => {
    const { container } = renderInVolto(
      <PresenterView content={presenterAda} />,
    );
    expect(container.querySelector('.presenterText')?.textContent).toBe(
      'She wrote the first program.',
    );
  });
});
