import { Link } from '@plone/quanta';
import { listParts } from '@plone-collective/techevent/helpers/sessions';
import { toLinkHref } from '../../helpers/api';
import { currentLanguage } from '../../helpers/i18n';
import type { ItemRef } from './types';

export interface SessionPresentersProps {
  /** The presenters of the session, in order. */
  presenters?: ItemRef[] | null;
}

/**
 * The names of the presenters of a session, each linked to its page, joined
 * by the rules of the language of the interface.
 *
 * @param props - The presenters of the session.
 * @returns The names, or nothing without presenters.
 */
export function SessionPresenters({ presenters }: SessionPresentersProps) {
  const list = presenters ?? [];
  if (list.length === 0) {
    return null;
  }
  const names = list.map(({ title }) => title);
  return (
    <p className="presenters">
      {listParts(names, currentLanguage()).map((part) =>
        part.type === 'element' ? (
          <Link
            key={list[part.index]['@id']}
            href={toLinkHref(list[part.index]['@id'])}
            className="presenter"
          >
            {names[part.index]}
          </Link>
        ) : (
          part.value
        ),
      )}
    </p>
  );
}

export default SessionPresenters;
