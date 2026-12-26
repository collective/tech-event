// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { Container } from '@plone/components';
import config from '@plone/volto/registry';
import PageContainer from './PageContainer';
import { renderInVolto } from '../../../testing/render';

function page() {
  return renderInVolto(
    <PageContainer id="page-document" className="view-wrapper">
      A page
    </PageContainer>,
  ).container.querySelector('#page-document');
}

describe('PageContainer', () => {
  it('has the container of plain Volto when no theme registers one', () => {
    expect(config.getComponent('Container').component).toBeUndefined();
    expect(page()?.className).toBe('ui container view-wrapper');
  });

  it('has the container that the theme registers', () => {
    config.registerComponent({ name: 'Container', component: Container });
    expect(page()?.className).toBe('q container view-wrapper');
  });
});
