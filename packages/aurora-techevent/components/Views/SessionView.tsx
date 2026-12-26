import { Container, Heading } from '@plone/quanta';
import { translate } from '../../helpers/i18n';
import { PresenterTile } from './PresenterTile';
import { SessionMaterials } from './SessionMaterials';
import { SessionMetadata } from './SessionMetadata';
import { SessionAudience, SessionLevel, SessionTracks } from './SessionTerms';
import { useViewContent } from './content';
import { Video, youtubeId } from './Video';
import type { SessionContent } from './types';

/**
 * The page of a session, a keynote, an open space or a training: its tracks,
 * date, room and language, its description, its details, its requirements,
 * its video and materials, and its presenters.
 *
 * @returns The session page, or nothing outside of the root route.
 */
export function SessionView() {
  const content = useViewContent<SessionContent>();
  if (!content) {
    return null;
  }
  const {
    title,
    description,
    text,
    presenters,
    session_video,
    items,
    requirements,
  } = content;
  const videoId = session_video ? youtubeId(session_video) : '';

  return (
    <Container
      id="page-document"
      width="default"
      className={`view-wrapper session-view techevent ${content['@type']}`}
    >
      <Container width="default" className="wrapper">
        <SessionTracks terms={content.session_track} />
        <SessionMetadata item={content} shortDate={false} />
        <div className="sessionWrapper">
          <div className="sessionData">
            <div className="sessionHeader">
              <Heading level={1} className="sessionTitle">
                {title}
              </Heading>
              <SessionAudience terms={content.session_audience} />
              <SessionLevel terms={content.session_level} />
              <div className="sessionDescription">{description}</div>
            </div>

            {text?.data && (
              <section className="sessionBody sessionSection">
                <Heading level={2}>{translate('Details')}</Heading>
                <div
                  className="sessionText"
                  dangerouslySetInnerHTML={{ __html: text.data }}
                />
              </section>
            )}

            {requirements?.data && (
              <section className="sessionBody sessionSection">
                <Heading level={2}>{translate('Requirements')}</Heading>
                <div
                  className="sessionText"
                  dangerouslySetInnerHTML={{ __html: requirements.data }}
                />
              </section>
            )}

            {session_video && videoId && (
              <section className="sessionVideo sessionSection">
                <Heading level={2}>{translate('Video')}</Heading>
                <Video url={session_video} />
              </section>
            )}

            {items && items.length > 0 && (
              <section className="sessionMaterials sessionSection">
                <Heading level={2}>{translate('Materials')}</Heading>
                <SessionMaterials items={items} />
              </section>
            )}
          </div>

          <div className="sessionPresenters">
            {(presenters ?? []).map((presenter) => (
              <PresenterTile key={presenter['@id']} item={presenter} />
            ))}
          </div>
        </div>
      </Container>
    </Container>
  );
}

export default SessionView;
