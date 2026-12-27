import React from 'react';
import config from '@plone/volto/registry';
import Component from '@plone/volto/components/theme/Component/Component';
import ConditionalLink from '@plone/volto/components/manage/ConditionalLink/ConditionalLink';
import { flattenToAppURL, isInternalURL } from '@plone/volto/helpers/Url/Url';

interface GridTemplateProps {
  items: Array<Record<string, any>>;
  linkTitle?: string;
  linkHref?: Array<{ '@id': string }>;
  isEditMode?: boolean;
}

/**
 * The grid of the Listing block, for a project whose theme has none. Like the
 * grid of Volto Light Theme, it shows an item with the
 * `GridListingItemTemplate` that is registered for its type.
 */
const GridTemplate: React.FC<GridTemplateProps> = ({
  items,
  linkTitle,
  linkHref,
  isEditMode = false,
}) => {
  const href = linkHref?.[0]?.['@id'] ?? '';
  return (
    <>
      <ul className="techeventGrid techevent">
        {items.map((item) => {
          const ItemTemplate = config.getComponent({
            name: 'GridListingItemTemplate',
            dependencies: [item['@type']],
          }).component as React.ElementType | undefined;
          return (
            <li className="techeventGrid-item" key={item['@id']}>
              {ItemTemplate ? (
                <ItemTemplate item={item} />
              ) : (
                <ConditionalLink
                  item={item}
                  condition={!isEditMode}
                  className="techeventGrid-link"
                >
                  <Component
                    componentName="PreviewImage"
                    dependencies={[]}
                    item={item}
                    alt=""
                  />
                  <span className="techeventGrid-title">
                    {item.title || item.id}
                  </span>
                  {item.description && <span>{item.description}</span>}
                </ConditionalLink>
              )}
            </li>
          );
        })}
      </ul>

      {href && (
        <div className="footer">
          {isInternalURL(href) ? (
            <ConditionalLink to={flattenToAppURL(href)} condition={!isEditMode}>
              {linkTitle || href}
            </ConditionalLink>
          ) : (
            <a href={href}>{linkTitle || href}</a>
          )}
        </div>
      )}
    </>
  );
};

export default GridTemplate;
