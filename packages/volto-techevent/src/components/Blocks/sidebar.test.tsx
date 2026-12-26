// @vitest-environment jsdom
/**
 * The sidebar of each block takes its schema from the block configuration, as
 * `@blocks-schema` does, so a project that customizes one changes both.
 */
import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { ConfigType } from '@plone/registry';
import install from '../../config/blocks';
import { BLOCK_FIELDS } from '../../../../techevent/testing/blockDocs';
import { openStatus, registrationStore } from '../Registration/fixtures';
import { eventStore } from '../Schedule/fixtures';
import { sponsorsStore } from '../Sponsors/fixtures';
import { renderInVolto } from '../../testing/render';
import { blockEditProps } from './Sponsors/fixtures';

const { received } = vi.hoisted(() => ({
  received: [] as Array<Record<string, any>>,
}));

vi.mock('@plone/volto/components/manage/Form/BlockDataForm', () => ({
  default: (props: Record<string, any>) => {
    received.push(props);
    return null;
  },
}));
vi.mock('@plone/volto/components/manage/Sidebar/SidebarPortal', () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
// See views.test.ts: the social networks import is stubbed for this project.
vi.mock(
  '@plonegovbr/volto-social-media/components/SocialNetworks/SocialNetworks',
  () => ({ default: () => null }),
);

const { blocksConfig } = install({
  settings: {},
  blocks: { groupBlocksOrder: [], blocksConfig: {} },
  registerComponent: vi.fn(),
} as unknown as ConfigType).blocks as unknown as {
  blocksConfig: Record<string, any>;
};

const schema = { title: 'Customized', fieldsets: [], properties: {} };

describe('the sidebar', () => {
  it.each(Object.keys(BLOCK_FIELDS))('of %s', (type) => {
    const Edit = blocksConfig[type].edit;
    const context = {
      onChangeBlock: vi.fn(),
      navRoot: { '@id': '/' },
      contentType: 'SponsorLevel',
      blocksErrors: { title: ['Too long'] },
      blocksConfig: {
        [type]: { ...blocksConfig[type], blockSchema: () => schema },
      },
    };
    received.length = 0;
    renderInVolto(
      <Edit {...blockEditProps({ type, data: {} })} {...context} />,
      {
        ...eventStore,
        ...sponsorsStore,
        ...registrationStore(openStatus),
        schedule: { items: [], loading: false, loaded: true, error: null },
      },
    );
    expect(received.at(-1)).toMatchObject({
      schema: { title: 'Customized' },
      onChangeBlock: context.onChangeBlock,
      navRoot: context.navRoot,
      contentType: context.contentType,
      errors: context.blocksErrors,
      blocksConfig: context.blocksConfig,
    });
  });
});
