import { Link } from '@plone/quanta';
import { toLinkHref } from '../../helpers/api';
import type { ItemRef } from './types';

export interface SessionPresentersProps {
  /** The presenters of the session, in order. */
  presenters?: ItemRef[] | null;
}

/**
 * The names of the presenters of a session, each linked to its page, joined
 * as Volto joins them: "A, B & C".
 *
 * @param props - The presenters of the session.
 * @returns The names, or nothing without presenters.
 */
export function SessionPresenters({ presenters }: SessionPresentersProps) {
  const list = presenters ?? [];
  if (list.length === 0) {
    return null;
  }
  // The last presenter follows an ampersand, so the others come first.
  const last = list.length > 1 ? list[list.length - 1] : undefined;
  const others = last ? list.slice(0, -1) : list;

  return (
    <div className="presenters">
      {others.map((presenter, index) => (
        <span key={presenter['@id']}>
          <Link href={toLinkHref(presenter['@id'])} className="presenter">
            {presenter.title}
          </Link>
          {index < others.length - 1 && ', '}
        </span>
      ))}
      {last && (
        <span key={last['@id']}>
          {' & '}
          <Link href={toLinkHref(last['@id'])} className="presenter">
            {last.title}
          </Link>
        </span>
      )}
    </div>
  );
}

export default SessionPresenters;
