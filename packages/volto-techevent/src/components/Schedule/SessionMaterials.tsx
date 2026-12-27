import React from 'react';
import UniversalLink from '@plone/volto/components/manage/UniversalLink/UniversalLink';
import type { Content } from '@plone/types';
import { materialIconKey } from '@plone-collective/techevent/helpers/sessions';
import TechEventIcon from '@plone-collective/volto-techevent/components/primitives/TechEventIcon/TechEventIcon';
import type { LinkItem } from './fields';

interface SessionMaterialsProps {
  content: { items?: Content['items'] };
}

/** The files and the links of a session, which open in a new tab. */
const SessionMaterials: React.FC<SessionMaterialsProps> = ({ content }) => {
  const items = content.items ?? [];
  if (items.length === 0) return null;
  return (
    <ul className="session-materials-list">
      {items.map((item) => (
        <li key={item['@id']} className="session-material-item">
          <TechEventIcon name={materialIconKey(item)} size={20} />
          <UniversalLink
            item={item as unknown as LinkItem}
            openLinkInNewTab={true}
          >
            {item.title}
          </UniversalLink>
          <TechEventIcon name="external" size={20} />
        </li>
      ))}
    </ul>
  );
};

export default SessionMaterials;
