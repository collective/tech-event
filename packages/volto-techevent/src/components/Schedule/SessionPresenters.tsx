import { useIntl } from 'react-intl';
import UniversalLink from '@plone/volto/components/manage/UniversalLink/UniversalLink';
import { listParts } from '@plone-collective/techevent/helpers/sessions';

interface SessionPresentersProps {
  item: { presenters?: Array<{ '@id': string; title: string }> | null };
}

/**
 * The names of the presenters of a session, each with a link to its page,
 * joined by the rules of the language of the interface.
 */
const SessionPresenters: React.FC<SessionPresentersProps> = ({ item }) => {
  const intl = useIntl();
  const presenters = item.presenters ?? [];
  if (presenters.length === 0) return null;
  const names = presenters.map(({ title }) => title);
  return (
    <p className="presenters">
      {listParts(names, intl.locale).map((part) =>
        part.type === 'element' ? (
          <UniversalLink
            key={presenters[part.index]['@id']}
            href={presenters[part.index]['@id']}
            className="presenter"
          >
            {names[part.index]}
          </UniversalLink>
        ) : (
          part.value
        ),
      )}
    </p>
  );
};

export default SessionPresenters;
