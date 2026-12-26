import React from 'react';
import SocialNetworks from '@plonegovbr/volto-social-media/components/SocialNetworks/SocialNetworks';
import { Container } from '@plone/components';
import PageContainer from '@plone-collective/volto-techevent/components/primitives/PageContainer/PageContainer';
import { logoFrame } from '@plone-collective/techevent/helpers/sponsorLogo';
import type { SponsorLogo as SponsorLogoInfo } from '@plone-collective/techevent/types/sponsors';
import SponsorLogo from './SponsorLogo';
import type { SocialLink } from '@plone-collective/techevent/types/common';

/**
 * Type definitions for SponsorView content
 */
interface SponsorContent {
  title?: string;
  description?: string;
  text?: {
    data: string;
  };
  image?: any; // Adjust if you have specific typing for image
  image_caption?: string;
  sponsor_logo?: SponsorLogoInfo | null;
  links?: Record<string, string>; // Adjust to match SocialNetworks prop shape
  social_links?: SocialLink[] | null;
}

interface SponsorViewProps {
  content: SponsorContent;
}

/**
 * SponsorView view component.
 * @function SponsorView
 * @param content - Content object.
 * @returns Markup of the component.
 */
const SponsorView: React.FC<SponsorViewProps> = ({ content }) => {
  const hasImage = Boolean(content?.image);
  const caption = content?.image_caption;
  const { title, description, text, social_links } = content;
  const descriptionLines = description ? description.split('\n') : [];

  return (
    <PageContainer
      id="page-document"
      className="view-wrapper sponsor-view techevent"
    >
      {hasImage ? (
        <div id="sponsorLogo" className="block image align center">
          <div
            className={`sponsorTile is-${logoFrame(content.sponsor_logo).background}`}
          >
            <span className="sponsorTile-link">
              <SponsorLogo
                item={content}
                alt={caption || title}
                title={caption}
              />
            </span>
          </div>
        </div>
      ) : (
        <h1 className="documentFirstHeading">{title}</h1>
      )}

      {descriptionLines.length > 0 && (
        <Container narrow className="sponsorDescription">
          <p className="documentDescription">
            {descriptionLines.map((line, idx) => (
              <React.Fragment key={idx}>
                <span>{line}</span>
                <br />
              </React.Fragment>
            ))}
          </p>
        </Container>
      )}

      {text?.data && (
        <Container
          narrow
          className="sponsorText"
          dangerouslySetInnerHTML={{ __html: text.data }}
        >
          {/* Container requires children; the HTML is set above. */}
          {undefined}
        </Container>
      )}
      {social_links && (
        <Container narrow className="sponsorLinks">
          <SocialNetworks networks={social_links} />
        </Container>
      )}
    </PageContainer>
  );
};

export default SponsorView;
