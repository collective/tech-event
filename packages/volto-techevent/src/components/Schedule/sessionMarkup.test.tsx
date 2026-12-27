/**
 * The Aurora add-on has the same test: both must give the same elements and
 * classes for the same sessions, as they share a stylesheet.
 */
import { describe, expect, it, vi } from 'vitest';
import {
  bareSession,
  barePage,
  expectedMarkup,
  fullPage,
  fullSession,
  lightningPage,
  outline,
  settings,
  slotPage,
} from '../../../../techevent/testing/sessionMarkup';
import { renderInVolto } from '../../testing/render';
import LightningTalksView from './LightningTalksView';
import SessionTile from './SessionTile';
import SessionView from './SessionView';
import SlotView from './SlotView';

// The social-media component of the tile isn't installed for the tests
vi.mock('../Presenter/PresenterTile', () => ({
  default: () => <div className="presenterTile" />,
}));

const store = { content: { data: settings } };

const markup = (ui: React.ReactElement, root: string) =>
  outline(renderInVolto(ui, store).container.querySelector(root));

const card = (item: unknown) =>
  markup(
    <SessionTile item={item as never} showDescription showAudience showLevel />,
    'article',
  );

describe('the markup that both add-ons share', () => {
  it('has the parts of a card, and nothing for the ones it lacks', () => {
    expect(card(fullSession)).toBe(expectedMarkup.fullCard);
    expect(card(bareSession)).toBe(expectedMarkup.bareCard);
  });

  it('has the sections of a session page', () => {
    const page = (content: unknown) =>
      markup(<SessionView content={content as never} />, '.wrapper');
    expect(page(fullPage)).toBe(expectedMarkup.fullPage);
    expect(page(barePage)).toBe(expectedMarkup.barePage);
  });

  it('has the same header on the page of a slot', () => {
    expect(markup(<SlotView content={slotPage as never} />, '.wrapper')).toBe(
      expectedMarkup.slotPage,
    );
  });

  it('has a numbered list of lightning talks', () => {
    expect(
      markup(
        <LightningTalksView content={lightningPage as never} />,
        '.wrapper',
      ),
    ).toBe(expectedMarkup.lightningPage);
  });
});
