import { describe, it, expect } from 'vitest';
import SessionLanguage from './SessionLanguage';
import { renderInVolto } from '../../testing/render';

describe('SessionLanguage', () => {
  it('shows the name of the language with the given class', () => {
    const { container } = renderInVolto(
      <SessionLanguage
        item={{ session_language: { token: 'en', title: 'English' } }}
        className="sessionInfoItem"
      />,
    );
    const language = container.querySelector('.sessionLanguage');
    expect(language?.className).toBe('sessionLanguage en sessionInfoItem');
    expect(language?.querySelector('.title')?.textContent).toBe('English');
  });

  it('takes the first language when given a list', () => {
    const { container } = renderInVolto(
      <SessionLanguage
        item={{
          session_language: [
            { token: 'pt', title: 'Português' },
            { token: 'en', title: 'English' },
          ],
        }}
      />,
    );
    expect(
      container.querySelector('.sessionLanguage .title')?.textContent,
    ).toBe('Português');
  });

  it('names a bare token in the language of the interface', () => {
    const { container } = renderInVolto(
      <SessionLanguage item={{ session_language: 'de' }} />,
    );
    expect(
      container.querySelector('.sessionLanguage .title')?.textContent,
    ).toBe('German');
  });

  it('renders nothing without a language', () => {
    const { container } = renderInVolto(
      <SessionLanguage item={{ session_language: null }} />,
    );
    expect(container.querySelectorAll('.sessionLanguage')).toHaveLength(0);
  });
});
