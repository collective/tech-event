import { Container } from '@plone/quanta';
import { linkedNetworks } from '@plone-collective/techevent/helpers/presenters';
import { logoFrame } from '@plone-collective/techevent/helpers/sponsorLogo';
import { SponsorLogo } from '../Sponsors/SponsorLogo';
import { imageSource, useViewContent } from './content';
import { SocialLinks } from './SocialLinks';
import type { SponsorContent } from './types';

/**
 * The page of a sponsor: the logo, and beside it the level, the name, the
 * description, the text and the links. The Volto add-on renders the same
 * elements and classes.
 */
export function SponsorView() {
  const content = useViewContent<SponsorContent>();
  if (!content) {
    return null;
  }
  const { title, text, parent } = content;
  const description = content.description?.trim();
  const networks = linkedNetworks(content.social_links);
  const caption = content.image_caption;
  const level = parent?.['@type'] === 'SponsorLevel' ? parent.title : '';
  const src = imageSource(content, 'image', 'large');

  return (
    <Container
      id="page-document"
      width="default"
      className="view-wrapper sponsor-view techevent"
    >
      <div className="wrapper">
        <div className="sponsorProfile">
          {src && (
            <div id="sponsorLogo">
              <div
                className={`sponsorTile techevent is-${logoFrame(content.sponsor_logo).background}`}
              >
                <span className="sponsorTile-link">
                  <SponsorLogo
                    src={src}
                    logo={content.sponsor_logo}
                    alt={caption || title}
                    title={caption || undefined}
                  />
                </span>
              </div>
            </div>
          )}
          <div className="sponsorSummary">
            {level && <p className="sponsorLevelName">{level}</p>}
            <h1 className="sponsor-name">{title}</h1>
            {description && <p className="sponsorDescription">{description}</p>}
            {text?.data && (
              <div
                className="sponsorText"
                dangerouslySetInnerHTML={{ __html: text.data }}
              />
            )}
            {networks.length > 0 && (
              <div className="sponsorLinks">
                <SocialLinks networks={networks} />
              </div>
            )}
          </div>
        </div>
      </div>
    </Container>
  );
}

export default SponsorView;
