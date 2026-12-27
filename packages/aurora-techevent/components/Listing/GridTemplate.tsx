import type { ComponentType } from 'react';
import { Link } from '@plone/quanta';
import config from '@plone/registry';
import type { ListingTemplateProps } from '@plone/types';
import { toLinkHref } from '../../helpers/api';
import { imageSource } from '../Views/content';
import type { ImageItem } from '../Views/types';

/**
 * The grid variation of the Listing block. An item shows with the
 * `GridListingItemTemplate` that is registered for its type, as in the grid of
 * the Volto add-on, or else with its image, title and description.
 *
 * @param props - The items of the listing.
 * @returns The grid.
 */
export function GridTemplate({
  items,
  anchorId,
  isEditMode,
}: Pick<ListingTemplateProps, 'items' | 'anchorId' | 'isEditMode'>) {
  return (
    // The editor previews the listing: its links must not leave the page
    <ul
      id={anchorId}
      className="techeventGrid techevent"
      inert={isEditMode || undefined}
    >
      {items.map((item) => {
        const ItemTemplate = config.getComponent({
          name: 'GridListingItemTemplate',
          dependencies: [item['@type']],
        }).component as ComponentType<{ item: typeof item }> | undefined;
        const image = item as unknown as ImageItem;
        const src = imageSource(image, image.image_field || 'preview_image');
        return (
          <li className="techeventGrid-item" key={item['@id']}>
            {ItemTemplate ? (
              <ItemTemplate item={item} />
            ) : (
              <Link
                href={toLinkHref(item['@id'])}
                className="techeventGrid-link"
              >
                {src && <img src={src} alt="" />}
                <span className="techeventGrid-title">{item.title}</span>
                {item.description && <span>{item.description}</span>}
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export default GridTemplate;
