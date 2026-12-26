import { presenterRoles } from '@plone-collective/techevent/helpers/presenters';
import { translate } from '../../helpers/i18n';
import { TechEventIcon } from '../Icons/TechEventIcon';
import type { TermField } from './types';

/** The English names of the known roles, by token. */
const ROLE_NAMES = {
  'pf-member': 'Plone Foundation Member',
  'keynote-speaker': 'Keynote Speaker',
  speaker: 'Speaker',
  instructor: 'Instructor',
};

export interface PresenterCategoriesProps {
  /** The roles: full terms, or only their tokens. */
  categories?: TermField[] | null;
}

/**
 * The roles of a presenter, each with its icon and its name. A role that the
 * add-on doesn't know has no icon. The Volto add-on renders the same list.
 *
 * @param props - The roles of the presenter.
 * @returns The list of labels, or nothing without roles.
 */
export function PresenterCategories({ categories }: PresenterCategoriesProps) {
  const names = Object.fromEntries(
    Object.entries(ROLE_NAMES).map(([token, name]) => [token, translate(name)]),
  );
  const roles = presenterRoles(categories, names);
  if (roles.length === 0) {
    return null;
  }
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
}

export default PresenterCategories;
