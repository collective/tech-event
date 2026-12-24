import type { Meta, StoryObj } from '@storybook/react-vite';
import { EventDaysWidget } from './EventDaysWidget';

const PAGE = 'http://localhost:8080/Plone/event/programme';
const DAYS = ['2026-10-13', '2026-10-14', '2026-10-15'];

/** The event settings of the event, which the page inherits. */
const settings = {
  from: { '@id': 'http://localhost:8080/Plone/event', title: 'Event' },
  data: { days: DAYS },
};

const meta = {
  title: 'Aurora add-on/Event Days Widget',
  component: EventDaysWidget,
  parameters: {
    // The page being edited carries the event settings: no request is made.
    root: {
      content: {
        '@id': PAGE,
        '@type': 'Document',
        '@components': {
          inherit: { 'collective.techevent.event_settings': settings },
        },
      },
    },
  },
  args: {
    name: 'days',
    label: 'Filter by Day',
    value: ['2026-10-13'],
    onChange: () => undefined,
  },
} satisfies Meta<typeof EventDaysWidget>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The days of the event that the page inherits, with the chosen one checked. */
export const Default: Story = {};

/** The page doesn't carry the settings: the days come from the page's own endpoint. */
export const FetchedDays: Story = {
  parameters: {
    root: { content: { '@id': PAGE, '@type': 'Document' } },
    api: {
      '/programme': {
        body: {
          '@components': {
            inherit: { 'collective.techevent.event_settings': settings },
          },
        },
      },
    },
  },
  args: { value: [] },
};
