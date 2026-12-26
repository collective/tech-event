import { Children, type CSSProperties, type ReactNode } from 'react';
import { Container } from '@plone/quanta';
import {
  sessionTone,
  termList,
  youtubeId,
  type TermValues,
} from '@plone-collective/techevent/helpers/sessions';
import { translate } from '../../helpers/i18n';
import { useVocabularyColors } from './content';
import { SessionHead } from './SessionHead';
import { SessionMaterials } from './SessionMaterials';
import { SessionMetadata } from './SessionMetadata';
import { SessionTerms } from './SessionTerms';
import type { MaterialItem, SessionMetadataItem } from './types';
import { Video } from './Video';

export interface SessionSectionProps {
  className: string;
  title: string;
  children: ReactNode;
}

/** A section of the page of a session, with its heading. */
export function SessionSection({
  className,
  title,
  children,
}: SessionSectionProps) {
  return (
    <section className={`${className} sessionSection`}>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export interface SessionPageLayoutProps {
  content: SessionMetadataItem & {
    '@type': string;
    type_title?: string | null;
    title: string;
    description?: string | null;
    slot_category?: TermValues;
    session_track?: TermValues;
    session_audience?: TermValues;
    session_level?: TermValues;
    session_video?: string | null;
    items?: MaterialItem[];
  };
  /** The class of the kind of page: `session-view` or `slot-view`. */
  className: string;
  /** The sections of the page, above its video and its materials. */
  children?: ReactNode;
  /** What goes beside the text, and below it on a narrow page. */
  aside?: ReactNode;
}

/**
 * The page of a session, a slot or the lightning talks: a header in the color
 * of the track, the sections, and an aside. The Volto add-on renders the same
 * elements and classes.
 *
 * @param props - The content, the class of the page, its sections and aside.
 * @returns The page.
 */
export function SessionPageLayout({
  content,
  className,
  children,
  aside,
}: SessionPageLayoutProps) {
  const hasTrack = termList(content.session_track).length > 0;
  const tone = sessionTone(
    content.session_track,
    useVocabularyColors('tracks', hasTrack),
  );
  const description = content.description?.trim();
  const items = content.items ?? [];
  const video = youtubeId(content.session_video) ? content.session_video : '';
  const hasSections =
    Children.toArray(children).length > 0 || Boolean(video) || items.length > 0;

  return (
    <Container
      id="page-document"
      width="default"
      className={`view-wrapper ${className} techevent ${content['@type']}`}
    >
      <div className="wrapper">
        <header
          className={`sessionHeader ${tone.className}`.trim()}
          style={tone.style as CSSProperties}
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
                {video && (
                  <SessionSection
                    className="sessionVideo"
                    title={translate('Video')}
                  >
                    <Video url={video} />
                  </SessionSection>
                )}
                {items.length > 0 && (
                  <SessionSection
                    className="sessionMaterials"
                    title={translate('Materials')}
                  >
                    <SessionMaterials items={items} />
                  </SessionSection>
                )}
              </div>
            )}
            {aside}
          </div>
        )}
      </div>
    </Container>
  );
}

export default SessionPageLayout;
