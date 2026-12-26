import { screen } from '@testing-library/react';
import { useRouteLoaderData } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderInRouter } from '../testing';
import { SlotView } from './SlotView';
import { slotContent } from './fixtures';

vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  useRouteLoaderData: vi.fn(),
}));

const showContent = (content: unknown) =>
  vi.mocked(useRouteLoaderData).mockReturnValue({ content } as never);

beforeEach(() => {
  showContent(slotContent);
});

describe('SlotView', () => {
  it('shows the title as the page heading, with the description and the times', () => {
    const { container } = renderInRouter(<SlotView />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Coffee break' }),
    ).toBeInTheDocument();
    expect(container.querySelector('.sessionDescription')).toHaveTextContent(
      'Time for coffee',
    );
    expect(container.querySelector('time.start')).toHaveAttribute(
      'dateTime',
      '2026-10-13T10:30:00-03:00',
    );
  });

  it('shows no room for a slot without one', () => {
    const { container } = renderInRouter(<SlotView />);
    expect(container.querySelector('.slotRoom')).toBeNull();
  });

  it('shows no sections, and no link, for a slot', () => {
    renderInRouter(<SlotView />);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument();
  });

  it('renders nothing outside of the root route', () => {
    showContent(undefined);
    const { container } = renderInRouter(<SlotView />);
    expect(container).toBeEmptyDOMElement();
  });
});
