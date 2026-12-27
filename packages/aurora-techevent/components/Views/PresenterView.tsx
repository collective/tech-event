import { Container } from '@plone/quanta';
import { linkedNetworks } from '@plone-collective/techevent/helpers/presenters';
import { useViewContent } from './content';
import { PresenterActivities } from './PresenterActivities';
import { PresenterCategories } from './PresenterCategories';
import { PresenterPhoto } from './PresenterPhoto';
import { SocialLinks } from './SocialLinks';
import type { PresenterItem } from './types';

/**
 * The page of a presenter: the photo, the roles, the name, the biography and
 * the social networks, and then the activities. The Volto add-on renders the
 * same elements and classes.
 *
 * @returns The presenter page, or nothing outside of the root route.
 */
export function PresenterView() {
  const content = useViewContent<PresenterItem>();
  if (!content) {
    return null;
  }
  const { title, text, activities, categories } = content;
  const description = content.description?.trim();
  const networks = linkedNetworks(content.social_links);

  return (
    <Container
      id="page-document"
      width="default"
      className="view-wrapper presenter-view techevent"
    >
      <div className="wrapper">
        <div className="presenterProfile">
          <div className="imgWrapper">
            <PresenterPhoto item={content} scale="teaser" alt={title} />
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
                <SocialLinks networks={networks} />
              </div>
            )}
          </div>
        </div>
        <PresenterActivities key={content['@id']} activities={activities} />
      </div>
    </Container>
  );
}

export default PresenterView;
