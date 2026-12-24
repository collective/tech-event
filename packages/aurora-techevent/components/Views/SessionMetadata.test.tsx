import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SessionMetadata, SlotDate } from './SessionMetadata';
import { sessionContent, slotContent } from './fixtures';

describe('SlotDate', () => {
  it('shows the start and end times, without the day, in the short format', () => {
    const { container } = render(
      <SlotDate item={slotContent} shortFormat className="sessionInfoItem" />,
    );
    expect(container.querySelector('.slotDate')).toHaveClass('sessionInfoItem');
    expect(container.querySelector('.date')).toBeNull();
    expect(container.querySelector('time.start')).toHaveAttribute(
      'dateTime',
      '2026-10-13T10:30:00-03:00',
    );
    expect(container.querySelector('time.start')?.textContent).toMatch(
      /\d{2}:\d{2}/,
    );
    expect(container.querySelector('time.end')?.textContent).toMatch(
      /\d{2}:\d{2}/,
    );
  });

  it('adds the day in the long format', () => {
    const { container } = render(
      <SlotDate item={slotContent} shortFormat={false} />,
    );
    expect(container.querySelector('.date')?.textContent).toMatch(/2026/);
    expect(container.querySelectorAll('time')).toHaveLength(2);
  });

  it('shows no times without a start and an end', () => {
    const { container } = render(
      <SlotDate item={{ start: null, end: null }} shortFormat />,
    );
    expect(container.querySelector('.wrapper')).toBeNull();
    expect(container.querySelectorAll('time')).toHaveLength(0);
  });
});

describe('SessionMetadata', () => {
  it('shows the first room and the language token of a session', () => {
    const { container } = render(
      <SessionMetadata item={sessionContent} shortDate={false} />,
    );
    expect(container.querySelector('.slotRoom .title')?.textContent).toBe(
      'Main room',
    );
    expect(
      container.querySelector('.sessionLanguage .token')?.textContent,
    ).toBe('en');
  });

  it('leaves out the room when the block turns it off', () => {
    const { container } = render(
      <SessionMetadata
        item={sessionContent}
        shortDate={false}
        showRoom={false}
      />,
    );
    expect(container.querySelector('.slotRoom')).toBeNull();
  });

  it('shows no room and no language without them', () => {
    const { container } = render(
      <SessionMetadata
        item={{ ...slotContent, session_language: null }}
        shortDate={false}
      />,
    );
    expect(container.querySelector('.slotRoom')).toBeNull();
    expect(container.querySelector('.sessionLanguage')).toBeNull();
  });

  it('takes the token of the first language of a list', () => {
    const { container } = render(
      <SessionMetadata
        item={{
          ...slotContent,
          session_language: [{ token: 'pt-br', title: 'Português' }],
        }}
        shortDate={false}
      />,
    );
    expect(
      container.querySelector('.sessionLanguage .token')?.textContent,
    ).toBe('pt-br');
  });
});
