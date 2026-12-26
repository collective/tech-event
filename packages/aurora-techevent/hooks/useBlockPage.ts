import { useRouteLoaderData } from 'react-router';
import type { BlockViewProps, RootLoaderData } from '@plone/types';

/** The fields of a page that a block reads, by their names. */
type Page = Record<string, unknown>;

/**
 * The page that a block is on. Plone Aurora gives a block of a page only its
 * settings, so the page comes from the root route unless the block has it.
 *
 * @param props - The props of the block.
 * @param field - The field that the block needs from the page.
 * @returns The page that has the field, or an empty object.
 */
export function useBlockPage(props: BlockViewProps, field: string): Page {
  const root = useRouteLoaderData<RootLoaderData>('root');
  const pages = [props.content, props.properties, root?.content] as (
    Page | null | undefined
  )[];
  return pages.find((page) => page?.[field]) ?? {};
}
