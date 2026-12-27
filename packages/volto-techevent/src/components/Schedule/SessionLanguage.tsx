import { useIntl } from 'react-intl';
import {
  languageName,
  termList,
} from '@plone-collective/techevent/helpers/sessions';
import TechEventIcon from '@plone-collective/volto-techevent/components/primitives/TechEventIcon/TechEventIcon';
import type { LanguageField } from './fields';

interface SessionLanguageProps {
  item: LanguageField;
  className?: string;
}

/** The name of the language of a session, as an item of the list of facts. */
const SessionLanguage: React.FC<SessionLanguageProps> = ({
  item,
  className,
}) => {
  const intl = useIntl();
  const name = languageName(item.session_language, intl.locale);
  if (!name) return null;
  const token = termList(item.session_language)[0]?.token;
  return (
    <li
      className={['sessionLanguage', token, className]
        .filter(Boolean)
        .join(' ')}
    >
      <TechEventIcon name="language" size={18} />
      <span className="title">{name}</span>
    </li>
  );
};

export default SessionLanguage;
