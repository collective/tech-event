import React from 'react';
import { useIntl } from 'react-intl';
import {
  termList,
  type TermValues,
} from '@plone-collective/techevent/helpers/sessions';
import { useVocabularyColors } from '@plone-collective/volto-techevent/hooks/useVocabularyColors';
import messages from '@plone-collective/volto-techevent/messages';
import SessionPill from './SessionPill';

interface SessionAudienceProps {
  item: { session_audience?: TermValues };
}

/** The audiences of a session, as a list of labels. */
const SessionAudience: React.FC<SessionAudienceProps> = ({ item }) => {
  const intl = useIntl();
  const colors = useVocabularyColors('audience');
  const terms = termList(item.session_audience);
  if (terms.length === 0) return null;
  return (
    <ul
      className="sessionAudiences"
      aria-label={intl.formatMessage(messages.audience)}
    >
      {terms.map((term) => (
        <SessionPill
          key={term.token}
          term={term}
          className="sessionAudience"
          color={colors[term.token]}
        />
      ))}
    </ul>
  );
};

export default SessionAudience;
