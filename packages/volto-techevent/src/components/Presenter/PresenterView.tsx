import React from 'react';
import SocialNetworks from '@plonegovbr/volto-social-media/components/SocialNetworks/SocialNetworks';
import { linkedNetworks } from '@plone-collective/techevent/helpers/presenters';
import PageContainer from '@plone-collective/volto-techevent/components/primitives/PageContainer/PageContainer';
import type { PresenterItem } from './types';
import PresenterActivities, {
  type PresenterActivityGroup,
} from './PresenterActivities';
import PresenterCategories from './PresenterCategories';
import PresenterPhoto from './PresenterPhoto';

interface PresenterViewProps {
  content: Omit<PresenterItem, 'activities'> & {
    activities?: PresenterActivityGroup[] | null;
  };
}

/**
 * The page of a presenter: the photo, the roles, the name, the biography and
 * the social networks, and then the activities. The Aurora add-on renders the
 * same elements and classes.
 */
const PresenterView: React.FC<PresenterViewProps> = ({ content }) => {
  const { title, text, activities, categories } = content;
  const description = content.description?.trim();
  const networks = linkedNetworks(content.social_links);

  return (
    <PageContainer
      id="page-document"
      className="view-wrapper presenter-view techevent"
    >
      <div className="wrapper">
        <div className="presenterProfile">
          <div className="imgWrapper">
            <PresenterPhoto item={content as PresenterItem} alt={title} />
          </div>
          <div className="presenterSummary">
            <PresenterCategories categories={categories} />
            <h1 className="presenter-name">{title}</h1>
            {description && (
              <p className="presenterDescription">{description}</p>
            )}
            {text?.data && (
              <div
                className="presenterText"
                dangerouslySetInnerHTML={{ __html: text.data }}
              />
            )}
            {networks.length > 0 && (
              <div className="presenterLinks">
                <SocialNetworks networks={networks} />
              </div>
            )}
          </div>
        </div>
        <PresenterActivities key={content['@id']} activities={activities} />
      </div>
    </PageContainer>
  );
};

export default PresenterView;
