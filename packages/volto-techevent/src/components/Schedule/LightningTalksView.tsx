import React from 'react';
import { useIntl } from 'react-intl';
import type { LightningTalksInfo } from '@plone-collective/techevent/types/schedule';
import SessionPageLayout, {
  SessionSection,
} from '@plone-collective/volto-techevent/components/Schedule/SessionPageLayout';
import messages from '@plone-collective/volto-techevent/messages';

interface LightningTalksViewProps {
  content: LightningTalksInfo;
}

/** The page of the lightning talks, with a numbered list of them. */
const LightningTalksView: React.FC<LightningTalksViewProps> = ({ content }) => {
  const intl = useIntl();
  const talks = content.talks ?? [];

  return (
    <SessionPageLayout content={content} className="session-view">
      {talks.length > 0 && (
        <SessionSection
          className="sessionTalks"
          title={intl.formatMessage(messages.presentations)}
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
};

export default LightningTalksView;
