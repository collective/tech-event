import type { ReactNode } from 'react';
import { TechEventIcon } from '../Icons/TechEventIcon';

export interface EmptyBlockProps {
  /** The name of the block. */
  title: string;
  /** The key of an icon of the core package. */
  icon: string;
  /** What is missing, and where to add it. */
  children: ReactNode;
}

/**
 * What an editor sees in place of a block that has nothing to show. A visitor
 * sees nothing.
 */
export function EmptyBlock({ title, icon, children }: EmptyBlockProps) {
  return (
    <div className="techevent techeventEmpty">
      <TechEventIcon name={icon} />
      <div>
        <p className="techeventEmpty-title">{title}</p>
        <p>{children}</p>
      </div>
    </div>
  );
}

export default EmptyBlock;
