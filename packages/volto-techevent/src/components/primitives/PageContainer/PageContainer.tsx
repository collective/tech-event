import React from 'react';
import { Container as SemanticContainer } from 'semantic-ui-react';
import config from '@plone/volto/registry';

interface PageContainerProps {
  id?: string;
  className?: string;
  children?: React.ReactNode;
}

/**
 * The outermost element of a page. As Volto's own views do, it takes the
 * `Container` that the theme registers, such as the one of Volto Light Theme,
 * or else the one of Semantic UI, which has the width and the gutters of
 * plain Volto.
 */
const PageContainer: React.FC<PageContainerProps> = (props) => {
  const Container = (config.getComponent({ name: 'Container' }).component ||
    SemanticContainer) as React.ElementType;
  return <Container {...props} />;
};

export default PageContainer;
