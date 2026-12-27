// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import Data from './Data';
import { sponsorsStore } from '../../../Sponsors/fixtures';
import { renderInVolto } from '../../../../testing/render';

// Volto's form needs the whole block sidebar to render; this test checks what
// the Data component hands to it, so the form is replaced by a probe.
const { received } = vi.hoisted(() => ({
  received: [] as Array<Record<string, any>>,
}));

vi.mock('@plone/volto/components/manage/Form/BlockDataForm', () => ({
  default: (props: Record<string, any>) => {
    received.push(props);
    return <div className="block-data-form" />;
  },
}));

describe('SponsorsShowcase data form', () => {
  it('gives the form its title and the block data', () => {
    const data = { '@type': 'sponsorsShowcaseBlock', title: 'Packages' };
    renderInVolto(
      <Data data={data} block="block-1" onChangeBlock={() => {}} />,
      sponsorsStore,
    );
    const props = received.at(-1);
    expect(props?.title).toBe('Packages & Sponsors');
    expect(props?.schema.fieldsets[0].fields).toEqual([
      'title',
      'layout',
      'levels',
      'href',
      'label',
    ]);
    // The alignment did nothing, so the block has no styles any more
    expect(props?.schema.properties.styles).toBeUndefined();
    expect(props?.schema.properties.levels.choices).toEqual([
      ['gold', 'Gold'],
      ['silver', 'Silver'],
    ]);
    expect(props?.formData).toEqual(data);
  });

  it('writes a changed field back to the block', () => {
    const data = { '@type': 'sponsorsShowcaseBlock', title: 'Packages' };
    const onChangeBlock = vi.fn();
    renderInVolto(
      <Data data={data} block="block-1" onChangeBlock={onChangeBlock} />,
      sponsorsStore,
    );
    received.at(-1)?.onChangeField('title', 'Our Sponsors');
    expect(onChangeBlock).toHaveBeenCalledWith('block-1', {
      ...data,
      title: 'Our Sponsors',
    });
  });
});
