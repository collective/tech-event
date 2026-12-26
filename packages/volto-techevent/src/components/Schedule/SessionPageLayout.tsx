import React from 'react';
import { useIntl } from 'react-intl';
import {
  sessionTone,
  youtubeId,
  type TermValues,
} from '@plone-collective/techevent/helpers/sessions';
import type { Content } from '@plone/types';
import PageContainer from '@plone-collective/volto-techevent/components/primitives/PageContainer/PageContainer';
import SessionHead from '@plone-collective/volto-techevent/components/Schedule/SessionHead';
import SessionMaterials from '@plone-collective/volto-techevent/components/Schedule/SessionMaterials';
import SessionMetadata from '@plone-collective/volto-techevent/components/Schedule/SessionMetadata';
import SessionTerms from '@plone-collective/volto-techevent/components/Schedule/SessionTerms';
import Video from '@plone-collective/volto-techevent/components/Video/Video';
import { useVocabularyColors } from '@plone-collective/volto-techevent/hooks/useVocabularyColors';
import messages from '@plone-collective/volto-techevent/messages';
import type { LanguageField, RoomField, TimeSpan } from './fields';

type PageContent = TimeSpan &
  RoomField &
  LanguageField & {
    '@type': string;
    type_title?: string | null;
    title: string;
    description?: string | null;
    slot_category?: TermValues;
    session_track?: TermValues;
    session_audience?: TermValues;
    session_level?: TermValues;
    session_video?: string | null;
    items?: Content['items'];
  };

interface SessionPageLayoutProps {
  content: PageContent;
  /** The class of the kind of page: `session-view` or `slot-view`. */
  className: string;
  /** The sections of the page, above its video and its materials. */
  children?: React.ReactNode;
  /** What goes beside the text, and below it on a narrow page. */
  aside?: React.ReactNode;
}

/** A section of the page of a session, with its heading. */
export const SessionSection: React.FC<{
  className: string;
  title: string;
  children: React.ReactNode;
}> = ({ className, title, children }) => (
  <section className={`${className} sessionSection`}>
    <h2>{title}</h2>
    {children}
  </section>
);

/**
 * The page of a session, a slot or the lightning talks: a header in the color
 * of the track, the sections, and an aside. The Aurora add-on renders the same
 * elements and classes.
 */
const SessionPageLayout: React.FC<SessionPageLayoutProps> = ({
  content,
  className,
  children,
  aside,
}) => {
  const intl = useIntl();
  const tone = sessionTone(
    content.session_track,
    useVocabularyColors('tracks'),
  );
  const description = content.description?.trim();
  const hasVideo = Boolean(youtubeId(content.session_video));
  const hasMaterials = content.items?.length > 0;
  const hasSections =
    React.Children.toArray(children).length > 0 || hasVideo || hasMaterials;

  return (
    <PageContainer
      id="page-document"
      className={`view-wrapper ${className} techevent ${content['@type']}`}
    >
      <div className="wrapper">
        <header
          className={`sessionHeader ${tone.className}`.trim()}
          style={tone.style as React.CSSProperties}
        >
          <SessionHead item={content} />
          <h1 className="sessionTitle">{content.title}</h1>
          {description && <p className="sessionDescription">{description}</p>}
          <SessionMetadata item={content} shortDate={false} />
          <SessionTerms item={content} />
        </header>
        {(hasSections || aside) && (
          <div className="sessionWrapper">
            {hasSections && (
              <div className="sessionData">
                {children}
                {hasVideo && (
                  <SessionSection
                    className="sessionVideo"
                    title={intl.formatMessage(messages.video)}
                  >
                    <Video url={content.session_video} />
                  </SessionSection>
                )}
                {hasMaterials && (
                  <SessionSection
                    className="sessionMaterials"
                    title={intl.formatMessage(messages.materials)}
                  >
                    <SessionMaterials content={content} />
                  </SessionSection>
                )}
              </div>
            )}
            {aside}
          </div>
        )}
      </div>
    </PageContainer>
  );
};

export default SessionPageLayout;
