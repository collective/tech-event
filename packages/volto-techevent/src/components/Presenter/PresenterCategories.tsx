import React from 'react';
import { useIntl, defineMessages } from 'react-intl';
import { presenterRoles } from '@plone-collective/techevent/helpers/presenters';
import TechEventIcon from '@plone-collective/volto-techevent/components/primitives/TechEventIcon/TechEventIcon';
import type { PresenterItem } from './types';

const messages = defineMessages({
  'pf-member': {
    id: 'pf-member',
    defaultMessage: 'Plone Foundation Member',
  },
  'keynote-speaker': {
    id: 'keynote-speaker',
    defaultMessage: 'Keynote Speaker',
  },
  speaker: {
    id: 'speaker',
    defaultMessage: 'Speaker',
  },
  instructor: {
    id: 'instructor',
    defaultMessage: 'Instructor',
  },
});

interface PresenterCategoriesProps {
  /** The roles: full terms, or only their tokens. */
  categories?: PresenterItem['categories'];
}

/**
 * The roles of a presenter, each with its icon and its name. A role that the
 * add-on doesn't know has no icon. The Aurora add-on renders the same list.
 */
const PresenterCategories: React.FC<PresenterCategoriesProps> = ({
  categories,
}) => {
  const intl = useIntl();
  const names = Object.fromEntries(
    Object.entries(messages).map(([token, message]) => [
      token,
      intl.formatMessage(message),
    ]),
  );
  const roles = presenterRoles(categories, names);
  if (roles.length === 0) return null;
  return (
    <ul className="presenterCategories">
      {roles.map(({ token, title, icon }) => (
        <li key={token} className={`presenterCategory ${token}`}>
          {icon && <TechEventIcon name={icon} size={16} />}
          {title}
        </li>
      ))}
    </ul>
  );
};

export default PresenterCategories;
