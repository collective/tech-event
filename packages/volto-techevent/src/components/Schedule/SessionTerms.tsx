import React from 'react';
import {
  termList,
  type TermValues,
} from '@plone-collective/techevent/helpers/sessions';
import SessionAudience from './SessionAudience';
import SessionLevel from './SessionLevel';

interface SessionTermsProps {
  item: { session_audience?: TermValues; session_level?: TermValues };
  showAudience?: boolean;
  showLevel?: boolean;
}

/** The labels of a session: its audience, then its level. */
const SessionTerms: React.FC<SessionTermsProps> = ({
  item,
  showAudience = true,
  showLevel = true,
}) => {
  const hasAudience =
    showAudience && termList(item.session_audience).length > 0;
  const hasLevel = showLevel && termList(item.session_level).length > 0;
  if (!hasAudience && !hasLevel) return null;
  return (
    <div className="sessionTerms">
      {hasAudience && <SessionAudience item={item} />}
      {hasLevel && <SessionLevel item={item} />}
    </div>
  );
};

export default SessionTerms;
