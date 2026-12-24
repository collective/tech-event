import type { SocialLink } from '@plone-collective/techevent/types/common';
import { ExternalLink } from './ExternalLink';

export interface SocialLinksProps {
  /** The social networks of a content item, in order. */
  networks?: SocialLink[] | null;
}

/**
 * The social networks of a presenter or a sponsor, each a link to its
 * profile. A network without an address is left out, as Volto leaves it out.
 *
 * @param props - The networks of the item.
 * @returns The list of links, or nothing when no network has an address.
 */
export function SocialLinks({ networks }: SocialLinksProps) {
  const links = (networks ?? []).flatMap((network, index) => {
    const href = network?.href?.[0]?.['@id'];
    return href
      ? [
          {
            key: `${network.id}-${index}`,
            href,
            title: network.title || network.id,
          },
        ]
      : [];
  });
  if (links.length === 0) {
    return null;
  }
  return (
    <ul className="social-networks">
      {links.map((link) => (
        <li key={link.key} className="item">
          <ExternalLink
            href={link.href}
            className={`social-network ${link.key}`}
          >
            {link.title}
          </ExternalLink>
        </li>
      ))}
    </ul>
  );
}

export default SocialLinks;
