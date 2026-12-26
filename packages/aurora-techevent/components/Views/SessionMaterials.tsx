import { materialIconKey } from '@plone-collective/techevent/helpers/sessions';
import { toLinkHref } from '../../helpers/api';
import { TechEventIcon } from '../Icons/TechEventIcon';
import { ExternalLink } from './ExternalLink';
import type { MaterialItem } from './types';

/**
 * The address of a material: the remote address of a link, or the page of the
 * item, which downloads a file.
 *
 * @param item - The material.
 * @returns The address to link to.
 */
export function materialHref(item: MaterialItem): string {
  if (item.remoteUrl) {
    return item.remoteUrl;
  }
  const href = toLinkHref(item['@id']);
  return item['@type'] === 'File' ? `${href}/@@download/file` : href;
}

export interface SessionMaterialsProps {
  /** The materials of the session: the items it contains. */
  items?: MaterialItem[] | null;
}

/**
 * The materials of a session, as a list of links that open in a new tab.
 *
 * @param props - The materials of the session.
 * @returns The list, or nothing without materials.
 */
export function SessionMaterials({ items }: SessionMaterialsProps) {
  const list = items ?? [];
  if (list.length === 0) {
    return null;
  }
  return (
    <ul className="session-materials-list">
      {list.map((item) => (
        <li key={item['@id']} className="session-material-item">
          <TechEventIcon name={materialIconKey(item)} size={20} />
          <ExternalLink href={materialHref(item)}>{item.title}</ExternalLink>
          <TechEventIcon name="external" size={20} />
        </li>
      ))}
    </ul>
  );
}

export default SessionMaterials;
