import { describe, it, expect } from 'vitest';
import SessionPageLayout, { SessionSection } from './SessionPageLayout';
import { eventStore, sessionContent } from './fixtures';
import { renderInVolto } from '../../testing/render';

describe('SessionPageLayout', () => {
  it('puts the sections beside the aside', () => {
    const { container } = renderInVolto(
      <SessionPageLayout
        content={sessionContent}
        className="session-view"
        aside={<aside>Ada</aside>}
      >
        <SessionSection className="sessionBody" title="Details">
          <p>Hands-on</p>
        </SessionSection>
      </SessionPageLayout>,
      eventStore,
    );
    const wrapper = container.querySelector('.sessionWrapper');
    expect(Array.from(wrapper?.children ?? []).map((el) => el.tagName)).toEqual(
      ['DIV', 'ASIDE'],
    );
    expect(
      wrapper?.querySelector('.sessionBody.sessionSection h2')?.textContent,
    ).toBe('Details');
  });

  it('has the header alone without sections and aside', () => {
    const { container } = renderInVolto(
      <SessionPageLayout content={sessionContent} className="slot-view" />,
      eventStore,
    );
    expect(container.querySelector('.slot-view .sessionHeader')).not.toBeNull();
    expect(container.querySelector('.sessionWrapper')).toBeNull();
  });
});
