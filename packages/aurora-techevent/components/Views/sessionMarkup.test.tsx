/**
 * The Volto add-on has the same test: both must give the same elements and
 * classes for the same sessions, as they share a stylesheet.
 */
import type { ReactElement } from 'react';
import { useRouteLoaderData } from 'react-router';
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
} from '../../../techevent/testing/sessionMarkup';
import { renderInRouter } from '../testing';
import { LightningTalksView } from './LightningTalksView';
import { SessionTile } from './SessionTile';
import { SessionView } from './SessionView';
import { SlotView } from './SlotView';

vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  useRouteLoaderData: vi.fn(),
}));

/** The markup of a component, on the page of a content item. */
function markup(ui: ReactElement, root: string, content: object = {}) {
  vi.mocked(useRouteLoaderData).mockReturnValue({
    content: { ...content, ...settings },
  } as never);
  const element = renderInRouter(ui).container.querySelector(root);
  return element ? outline(element) : '';
}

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
    expect(markup(<SessionView />, '.wrapper', fullPage)).toBe(
      expectedMarkup.fullPage,
    );
    expect(markup(<SessionView />, '.wrapper', barePage)).toBe(
      expectedMarkup.barePage,
    );
  });

  it('has the same header on the page of a slot', () => {
    expect(markup(<SlotView />, '.wrapper', slotPage)).toBe(
      expectedMarkup.slotPage,
    );
  });

  it('has a numbered list of lightning talks', () => {
    expect(markup(<LightningTalksView />, '.wrapper', lightningPage)).toBe(
      expectedMarkup.lightningPage,
    );
  });
});
