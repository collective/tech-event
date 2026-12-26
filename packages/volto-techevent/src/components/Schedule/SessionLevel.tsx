import React from 'react';
import { useIntl } from 'react-intl';
import {
  termList,
  type TermValues,
} from '@plone-collective/techevent/helpers/sessions';
import { useVocabularyColors } from '@plone-collective/volto-techevent/hooks/useVocabularyColors';
import messages from '@plone-collective/volto-techevent/messages';
import SessionPill from './SessionPill';

interface SessionLevelProps {
  item: { session_level?: TermValues };
}

/** The levels of a session, as a list of labels. */
const SessionLevel: React.FC<SessionLevelProps> = ({ item }) => {
  const intl = useIntl();
  const colors = useVocabularyColors('levels');
  const terms = termList(item.session_level);
  if (terms.length === 0) return null;
  return (
    <ul
      className="sessionLevels"
      aria-label={intl.formatMessage(messages.level)}
    >
      {terms.map((term) => (
        <SessionPill
          key={term.token}
          term={term}
          className="sessionLevel"
          color={colors[term.token]}
        />
      ))}
    </ul>
  );
};

export default SessionLevel;
