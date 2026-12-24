import type { ReactNode } from 'react';
import { Link } from '@plone/quanta';
import { translate } from '../../helpers/i18n';
import { visuallyHidden } from './content';

export interface ExternalLinkProps {
  /** The address of the link. */
  href: string;
  className?: string;
  children: ReactNode;
}

/**
 * A link that opens in a new tab. The note that it does is read out with the
 * link text, so the link makes sense out of its context.
 *
 * @param props - The address, the class and the text of the link.
 * @returns The link.
 */
export function ExternalLink({ href, className, children }: ExternalLinkProps) {
  return (
    <Link
      href={href}
      className={className}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
      <span style={visuallyHidden}> ({translate('opens in a new tab')})</span>
    </Link>
  );
}

export default ExternalLink;
