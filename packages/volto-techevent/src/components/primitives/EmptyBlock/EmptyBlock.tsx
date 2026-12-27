import React from 'react';
import TechEventIcon from '@plone-collective/volto-techevent/components/primitives/TechEventIcon/TechEventIcon';

interface EmptyBlockProps {
  /** The name of the block. */
  title: string;
  /** The key of an icon of the core package. */
  icon: string;
  /** What is missing, and where to add it. */
  children: React.ReactNode;
}

/**
 * What an editor sees in place of a block that has nothing to show. A visitor
 * sees nothing.
 */
const EmptyBlock: React.FC<EmptyBlockProps> = ({ title, icon, children }) => (
  <div className="techevent techeventEmpty">
    <TechEventIcon name={icon} />
    <div>
      <p className="techeventEmpty-title">{title}</p>
      <p>{children}</p>
    </div>
  </div>
);

export default EmptyBlock;
