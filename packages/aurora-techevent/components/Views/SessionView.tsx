import { translate } from '../../helpers/i18n';
import { PresenterTile } from './PresenterTile';
import { SessionPageLayout, SessionSection } from './SessionPageLayout';
import { useViewContent } from './content';
import type { SessionContent } from './types';

/**
 * The page of a talk, a keynote, a training or an open space: its details, its
 * requirements, its video and materials, and its presenters.
 *
 * @returns The session page, or nothing outside of the root route.
 */
export function SessionView() {
  const content = useViewContent<SessionContent>();
  if (!content) {
    return null;
  }
  const { text, requirements } = content;
  const presenters = content.presenters ?? [];

  return (
    <SessionPageLayout
      content={content}
      className="session-view"
      aside={
        presenters.length > 0 && (
          <aside className="sessionPresenters">
            <h2>
              {presenters.length > 1
                ? translate('Presenters')
                : translate('Presenter')}
            </h2>
            {presenters.map((presenter) => (
              <PresenterTile key={presenter['@id']} item={presenter} />
            ))}
          </aside>
        )
      }
    >
      {text?.data && (
        <SessionSection className="sessionBody" title={translate('Details')}>
          <div
            className="sessionText"
            dangerouslySetInnerHTML={{ __html: text.data }}
          />
        </SessionSection>
      )}
      {requirements?.data && (
        <SessionSection
          className="sessionBody"
          title={translate('Requirements')}
        >
          <div
            className="sessionText"
            dangerouslySetInnerHTML={{ __html: requirements.data }}
          />
        </SessionSection>
      )}
    </SessionPageLayout>
  );
}

export default SessionView;
