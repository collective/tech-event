import React from 'react';
import { useIntl } from 'react-intl';
import type {
  SessionInfo,
  TrainingInfo,
} from '@plone-collective/techevent/types/schedule';
import PresenterTile from '@plone-collective/volto-techevent/components/Presenter/PresenterTile';
import SessionPageLayout, {
  SessionSection,
} from '@plone-collective/volto-techevent/components/Schedule/SessionPageLayout';
import messages from '@plone-collective/volto-techevent/messages';

interface SessionViewProps {
  content: SessionInfo | TrainingInfo;
}

/** The page of a talk, a keynote, a training or an open space. */
const SessionView: React.FC<SessionViewProps> = ({ content }) => {
  const intl = useIntl();
  const { text } = content;
  const { requirements } = content as TrainingInfo;
  const presenters = content.presenters ?? [];

  return (
    <SessionPageLayout
      content={content}
      className="session-view"
      aside={
        presenters.length > 0 && (
          <aside className="sessionPresenters">
            <h2>
              {intl.formatMessage(
                presenters.length > 1
                  ? messages.presenters
                  : messages.presenter,
              )}
            </h2>
            {presenters.map((presenter) => (
              <PresenterTile key={presenter['@id']} item={presenter} />
            ))}
          </aside>
        )
      }
    >
      {text?.data && (
        <SessionSection
          className="sessionBody"
          title={intl.formatMessage(messages.details)}
        >
          <div
            className="sessionText"
            dangerouslySetInnerHTML={{ __html: text.data }}
          />
        </SessionSection>
      )}
      {requirements?.data && (
        <SessionSection
          className="sessionBody"
          title={intl.formatMessage(messages.requirements)}
        >
          <div
            className="sessionText"
            dangerouslySetInnerHTML={{ __html: requirements.data }}
          />
        </SessionSection>
      )}
    </SessionPageLayout>
  );
};

export default SessionView;
