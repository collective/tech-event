import React from 'react';
import SocialNetworks from '@plonegovbr/volto-social-media/components/SocialNetworks/SocialNetworks';
import PageContainer from '@plone-collective/volto-techevent/components/primitives/PageContainer/PageContainer';
import { linkedNetworks } from '@plone-collective/techevent/helpers/presenters';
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
  /** The folder of the sponsor, which is its level. */
  parent?: { '@type'?: string; title?: string };
}

interface SponsorViewProps {
  content: SponsorContent;
}

/**
 * The page of a sponsor: the logo, and beside it the level, the name, the
 * description, the text and the links. The Aurora add-on renders the same
 * elements and classes.
 */
const SponsorView: React.FC<SponsorViewProps> = ({ content }) => {
  const { title, text, parent } = content;
  const description = content.description?.trim();
  const networks = linkedNetworks(content.social_links);
  const caption = content.image_caption;
  const level = parent?.['@type'] === 'SponsorLevel' ? parent.title : '';

  return (
    <PageContainer
      id="page-document"
      className="view-wrapper sponsor-view techevent"
    >
      <div className="wrapper">
        <div className="sponsorProfile">
          {content.image && (
            <div id="sponsorLogo">
              <div
                className={`sponsorTile techevent is-${logoFrame(content.sponsor_logo).background}`}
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
                <SocialNetworks networks={networks} />
              </div>
            )}
          </div>
        </div>
      </div>
    </PageContainer>
  );
};

export default SponsorView;
