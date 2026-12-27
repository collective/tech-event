import type { ComponentType } from 'react';
import type { BlockEditProps, BlockViewProps } from '@plone/types';

/**
 * The block in the editor. The editor of Plone Aurora renders the `edit` of a
 * block when it has one, and tells its view nothing otherwise. As the blocks of
 * Aurora do, this renders the view, which then knows that an editor sees it.
 *
 * @param View - The view of the block.
 * @returns The component to register as the `edit` of the block.
 */
export function inEditor(
  View: ComponentType<BlockViewProps>,
): ComponentType<BlockEditProps> {
  const Edit = (props: BlockEditProps) => (
    <View {...(props as unknown as BlockViewProps)} isEditMode />
  );
  Edit.displayName = `Edit(${View.displayName ?? View.name})`;
  return Edit;
}
