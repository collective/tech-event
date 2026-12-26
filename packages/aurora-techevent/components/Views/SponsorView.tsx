import { Fragment } from 'react';
import { Container, Heading } from '@plone/quanta';
import { logoFrame } from '@plone-collective/techevent/helpers/sponsorLogo';
import { SponsorLogo } from '../Sponsors/SponsorLogo';
import { SocialLinks } from './SocialLinks';
import { imageSource, useViewContent, visuallyHidden } from './content';
import type { SponsorContent } from './types';

/**
 * The page of a sponsor: its logo, or its title when it has no logo, its
 * description, its text and its social networks.
 *
 * @returns The sponsor page, or nothing outside of the root route.
 */
export function SponsorView() {
  const content = useViewContent<SponsorContent>();
  if (!content) {
    return null;
  }
  const {
    title,
    description,
    text,
    social_links,
    image_caption,
    sponsor_logo,
  } = content;
  const src = imageSource(content, 'image', 'large');
  const descriptionLines = description ? description.split('\n') : [];

  return (
    <Container
      id="page-document"
      width="default"
      className="view-wrapper sponsor-view techevent"
    >
      {src && (
        <div id="sponsorLogo" className="block image align center">
          <div
            className={`sponsorTile is-${logoFrame(sponsor_logo).background}`}
          >
            <span className="sponsorTile-link">
              <SponsorLogo
                src={src}
                logo={sponsor_logo}
                alt={image_caption || title}
                title={image_caption || undefined}
              />
            </span>
          </div>
        </div>
      )}
      {/* The logo carries the name when there is one, so the heading only speaks for it. */}
      <Heading
        level={1}
        className={src ? undefined : 'documentFirstHeading'}
        style={src ? visuallyHidden : undefined}
      >
        {title}
      </Heading>

      {descriptionLines.length > 0 && (
        <Container width="narrow" className="sponsorDescription">
          <p className="documentDescription">
            {descriptionLines.map((line, index) => (
              <Fragment key={index}>
                <span>{line}</span>
                <br />
              </Fragment>
            ))}
          </p>
        </Container>
      )}

      {text?.data && (
        <Container width="narrow" className="sponsorText">
          {/* The rich text of the sponsor, as the REST API serves it. */}
          <div dangerouslySetInnerHTML={{ __html: text.data }} />
        </Container>
      )}

      {social_links && (
        <Container width="narrow" className="sponsorLinks">
          <SocialLinks networks={social_links} />
        </Container>
      )}
    </Container>
  );
}

export default SponsorView;
