import type { ComponentType } from 'react';
import { render } from '@testing-library/react';
import axe from 'axe-core';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AttendeeView } from '../Attendee/AttendeeView';
import { LightningTalksView } from './LightningTalksView';
import { PresenterView } from './PresenterView';
import {
  activityGroups,
  presenterAda,
  sessionContent,
  slotContent,
  sponsorWithLogo,
  sponsorWithoutLogo,
} from './fixtures';
import { SessionView } from './SessionView';
import { SlotView } from './SlotView';
import { SponsorView } from './SponsorView';

/**
 * The views that the add-on publishes for each content type (`config/views.ts`),
 * rendered with the fixtures of the stories: each one must have no axe
 * violation.
 *
 * jsdom doesn't lay the page out, so `color-contrast` can't be measured here:
 * the Storybook's accessibility checks, in a browser, cover it. The `region`
 * rule expects the landmarks of the app's layout, which the views don't
 * render on their own. The embedded video of a session is a frame that jsdom
 * can't message, so axe leaves the frames out: the browser checks cover them.
 */
const AXE_OPTIONS: axe.RunOptions = {
  rules: {
    'color-contrast': { enabled: false },
    region: { enabled: false },
  },
};

/**
 * Renders a view under a data router whose root data is the content, the way
 * the Aurora app serves the page: the views read it with `useRouteLoaderData`.
 *
 * @param View - The view to render.
 * @param content - The content of the page.
 * @returns The rendered tree.
 */
function renderView(View: ComponentType, content: Record<string, unknown>) {
  const router = createMemoryRouter(
    [{ id: 'root', path: '/', element: <View /> }],
    {
      initialEntries: ['/'],
      hydrationData: {
        loaderData: {
          root: { content, site: {}, locale: 'en', isAuthenticated: false },
        },
      },
    },
  );
  return render(<RouterProvider router={router} />);
}

/**
 * The violations that axe reports for a rendered view.
 *
 * @param container - The element of the view.
 * @returns The ids of the rules that the view breaks, with the nodes of each.
 */
async function violationsOf(container: HTMLElement) {
  const results = await axe.run(
    { include: [container], exclude: [['iframe']] },
    AXE_OPTIONS,
  );
  return results.violations.map(
    (violation) => `${violation.id}: ${violation.nodes.length} node(s)`,
  );
}

describe('published views: accessibility', () => {
  it('the presenter page has no axe violation', async () => {
    const { container } = renderView(PresenterView, {
      ...presenterAda,
      activities: activityGroups,
    });
    expect(await violationsOf(container)).toEqual([]);
  });

  it('the session page has no axe violation', async () => {
    const { container } = renderView(SessionView, sessionContent);
    expect(await violationsOf(container)).toEqual([]);
  });

  it('the slot page has no axe violation', async () => {
    const { container } = renderView(SlotView, slotContent);
    expect(await violationsOf(container)).toEqual([]);
  });

  it('the lightning talks page has no axe violation', async () => {
    const { container } = renderView(LightningTalksView, {
      ...slotContent,
      '@type': 'LightningTalks',
      title: 'Lightning talks',
      description: 'Five minutes each',
      talks: [
        {
          id: 'first',
          title: 'Plone in five minutes',
          presenters: 'Ada Lovelace',
        },
      ],
      session_video: null,
      items: [],
    });
    expect(await violationsOf(container)).toEqual([]);
  });

  it('the sponsor page with a logo has no axe violation', async () => {
    const { container } = renderView(SponsorView, sponsorWithLogo);
    expect(await violationsOf(container)).toEqual([]);
  });

  it('the sponsor page without a logo has no axe violation', async () => {
    const { container } = renderView(SponsorView, sponsorWithoutLogo);
    expect(await violationsOf(container)).toEqual([]);
  });

  it('the attendee page has no axe violation', async () => {
    const { container } = renderView(AttendeeView, {
      id: 'ABC123',
      title: 'Ada Lovelace',
      email: 'ada@example.org',
      email_verified: true,
      review_state: 'registered',
      ticket: { token: 'early', title: 'Early bird' },
    });
    expect(await violationsOf(container)).toEqual([]);
  });
});
