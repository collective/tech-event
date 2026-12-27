import { translate } from '../../helpers/i18n';
import { SessionPageLayout, SessionSection } from './SessionPageLayout';
import { useViewContent } from './content';
import type { LightningTalksContent } from './types';

/**
 * The page of a lightning talks session: a numbered list of its talks with
 * their presenters, its video and its materials.
 *
 * @returns The session page, or nothing outside of the root route.
 */
export function LightningTalksView() {
  const content = useViewContent<LightningTalksContent>();
  if (!content) {
    return null;
  }
  const talks = content.talks ?? [];

  return (
    <SessionPageLayout content={content} className="session-view">
      {talks.length > 0 && (
        <SessionSection
          className="sessionTalks"
          title={translate('Presentations')}
        >
          <ol className="talksList">
            {talks.map((talk, index) => (
              <li key={talk.id ?? index} className="talk">
                <h3 className="sessionTitle">{talk.title}</h3>
                {talk.presenters && (
                  <p className="presenters">{talk.presenters}</p>
                )}
              </li>
            ))}
          </ol>
        </SessionSection>
      )}
    </SessionPageLayout>
  );
}

export default LightningTalksView;
