import { translate } from '../../helpers/i18n';
import type { TermField } from './types';

/** The English names of the presenter categories that Volto knows, by token. */
const KNOWN_CATEGORIES: Record<string, string> = {
  'pf-member': 'Plone Foundation Member',
  'keynote-speaker': 'Keynote Speaker',
  speaker: 'Speaker',
  instructor: 'Instructor',
};

export interface PresenterCategoriesProps {
  /** The categories: full terms, or only their tokens. */
  categories?: TermField[] | null;
}

/**
 * The categories of a presenter, as a list of labels. A term's own title
 * wins; otherwise a known token gets its translated name, and any other token
 * shows as it is.
 *
 * @param props - The categories of the presenter.
 * @returns The list of labels, or nothing without categories.
 */
export function PresenterCategories({ categories }: PresenterCategoriesProps) {
  const labels = (categories ?? []).flatMap((label) => {
    const token = typeof label === 'string' ? label : (label?.token ?? '');
    if (!token) {
      return [];
    }
    const term = typeof label === 'string' ? undefined : label;
    const known = Object.hasOwn(KNOWN_CATEGORIES, token)
      ? KNOWN_CATEGORIES[token]
      : undefined;
    const title = term?.title || (known ? translate(known) : token);
    return [{ token, title }];
  });
  if (labels.length === 0) {
    return null;
  }
  return (
    <ul className="presenter-labels">
      {labels.map((label, index) => (
        <li
          key={`${label.token}-${index}`}
          className={`presenterCategory ${label.token}`}
        >
          {label.title}
        </li>
      ))}
    </ul>
  );
}

export default PresenterCategories;
