/**
 * The docs of each block (`*.block.md`) are served by `@blocks-schema` next to
 * its schema. These tests keep the two from drifting apart.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it, vi } from 'vitest';
import type { ConfigType } from '@plone/registry';
import type { BlockConfigBase, JSONSchema } from '@plone/types';
import install from '../config/blocks';
import {
  BLOCK_FIELDS,
  documentedFields,
  placeholders,
  readBlockDocs,
  settingFacts,
  type BlockDocs,
} from '../../techevent/testing/blockDocs';

const here = path.dirname(fileURLToPath(import.meta.url));

// The registry decides, so a new block without docs fails here
const { blocksConfig } = install({
  settings: {},
  blocks: {
    groupBlocksOrder: [],
    blocksConfig: { listing: { id: 'listing', variations: [] } },
  },
  registerComponent: vi.fn(),
} as unknown as ConfigType).blocks as unknown as {
  blocksConfig: Record<string, BlockConfigBase>;
};
const { listing, ...ownBlocks } = blocksConfig;
const variations = listing.variations ?? [];
const docs = readBlockDocs(here);

describe('the docs of the blocks', () => {
  it('has one file for each block and for the grid of the Listing', () => {
    const names = docs.map(({ block, variation }) =>
      [block, variation].filter(Boolean).join('/'),
    );
    const expected = [
      ...Object.keys(ownBlocks),
      ...variations.map(({ id }) => `listing/${id}`),
    ];
    expect(names.sort()).toEqual(expected.sort());
    expect(expected).toContain('listing/grid');
  });

  it('covers the same blocks in both add-ons', () => {
    expect(Object.keys(ownBlocks).sort()).toEqual(
      Object.keys(BLOCK_FIELDS).sort(),
    );
  });

  it.each(docs)('$file is Markdown that the endpoint can use', (file) => {
    // The first paragraph is the description in the list of blocks
    expect(file.body).toMatch(/^[A-Z]/);
    // The endpoint puts each block under a level 2 heading
    expect(file.body).not.toMatch(/^#{1,2} /m);
    expect(file.examples.length).toBeGreaterThan(0);
    for (const example of file.examples) {
      expect(example['@type']).toBe(file.block);
      expect(example.variation).toBe(file.variation);
    }
    for (const key of placeholders(file)) {
      expect(blocksConfig[file.block as string]).toHaveProperty(key);
    }
  });
});

describe.each(Object.entries(ownBlocks))('the block %s', (key, block) => {
  const data = { '@type': key };
  // The arguments of the endpoint, which has no editor
  const resolve = block.blockSchema as unknown as (args: object) => JSONSchema;
  const schema = resolve({ formData: data, data, props: { data } });
  const fields = Object.keys(schema.properties);
  const file = docs.find((item) => item.block === key) as BlockDocs;

  it('has the id of its key in the registry, and a title', () => {
    expect(block.id).toBe(key);
    expect(typeof block.title).toBe('string');
    expect(block.title).not.toBe('');
  });

  it('has the fields that both add-ons share', () => {
    expect([...fields].sort()).toEqual([...BLOCK_FIELDS[key]].sort());
    const shown = schema.fieldsets.flatMap((fieldset) => fieldset.fields);
    expect(shown.sort()).toEqual([...fields].sort());
  });

  it('has docs for each field, and for no other', () => {
    expect(documentedFields(file).sort()).toEqual([...fields].sort());
  });

  it('uses each field in an example, and no other', () => {
    const used = new Set(file.examples.flatMap(Object.keys));
    used.delete('@type');
    expect([...used].sort()).toEqual([...fields].sort());
  });

  it('is only offered where it has something to show', () => {
    const isRestricted = (type: string) =>
      typeof block.restricted === 'function'
        ? block.restricted({ properties: { '@type': type } } as never)
        : block.restricted;
    const needsLevel = ['sponsorLevelBlock', 'levelBenefitsBlock'].includes(
      key,
    );
    expect(isRestricted('Document')).toBe(needsLevel);
    expect(isRestricted('SponsorLevel')).toBe(false);
  });
});

describe('the facts of the reference pages', () => {
  // `make docs-block-facts` writes the file again after a change
  it('match the registry', async () => {
    const facts = {
      ...Object.fromEntries(
        Object.entries(ownBlocks).map(([key, block]) => {
          const data = { '@type': key };
          const resolve = block.blockSchema as unknown as (
            args: object,
          ) => JSONSchema;
          const schema = resolve({ formData: data, data, props: { data } });
          return [
            key,
            {
              title: block.title,
              group: block.group,
              settings: settingFacts(schema),
            },
          ];
        }),
      ),
      // The variations of the Listing block, which add no settings
      ...Object.fromEntries(
        variations.map(({ id, title }) => [
          `listing/${id}`,
          { title, group: 'common', settings: {} },
        ]),
      ),
    };
    await expect(`${JSON.stringify(facts, null, 2)}\n`).toMatchFileSnapshot(
      path.join(here, '../../../docs/data/blocks/aurora.json'),
    );
  });
});
