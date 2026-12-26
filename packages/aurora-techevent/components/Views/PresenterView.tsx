import { Fragment } from 'react';
import { Container, Heading } from '@plone/quanta';
import { imageSource, useViewContent } from './content';
import { PresenterActivities } from './PresenterActivities';
import { PresenterCategories } from './PresenterCategories';
import { SocialLinks } from './SocialLinks';
import type { PresenterItem } from './types';

/**
 * The page of a presenter: the picture, the name, the categories, the
 * biography, the social networks, and the tabs of the activities.
 *
 * @returns The presenter page, or nothing outside of the root route.
 */
export function PresenterView() {
  const content = useViewContent<PresenterItem>();
  if (!content) {
    return null;
  }
  const { title, description, text, social_links, activities, categories } =
    content;
  const src = imageSource(content, 'image');
  const descriptionLines = description ? description.split('\n') : [];

  return (
    <Container
      id="page-document"
      width="default"
      className="view-wrapper presenter-view techevent"
    >
      <Container width="default" className="wrapper has--align--left">
        <div className="profile">
          {src && (
            <div className="presenter-image">
              <img src={src} alt={title} />
            </div>
          )}
          <div className="presenter-summary">
            <PresenterCategories categories={categories} />
            <Heading level={1} className="presenter-name">
              {title}
            </Heading>
            {descriptionLines.length > 0 && (
              <div className="presenterDescription">
                <p className="documentDescription">
                  {descriptionLines.map((line, index) => (
                    <Fragment key={index}>
                      <span>{line}</span>
                      <br />
                    </Fragment>
                  ))}
                </p>
              </div>
            )}
            {text?.data && (
              <div
                className="presenterText"
                dangerouslySetInnerHTML={{ __html: text.data }}
              />
            )}
            <div className="presenterLinks">
              <SocialLinks networks={social_links} />
            </div>
          </div>
        </div>
        {activities && activities.length > 0 && (
          <div className="presenterActivities">
            <PresenterActivities activities={activities} />
          </div>
        )}
      </Container>
    </Container>
  );
}

export default PresenterView;
