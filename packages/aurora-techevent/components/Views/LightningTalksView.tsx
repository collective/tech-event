import { Container, Heading } from '@plone/quanta';
import { translate } from '../../helpers/i18n';
import { SessionMaterials } from './SessionMaterials';
import { SessionMetadata } from './SessionMetadata';
import { useViewContent } from './content';
import { Video, youtubeId } from './Video';
import type { LightningTalksContent } from './types';

/**
 * The page of a lightning talks session: its date, room and description, the
 * list of its talks with their presenters, its video and its materials.
 *
 * @returns The session page, or nothing outside of the root route.
 */
export function LightningTalksView() {
  const content = useViewContent<LightningTalksContent>();
  if (!content) {
    return null;
  }
  const { title, description, talks, session_video, items } = content;
  const videoId = session_video ? youtubeId(session_video) : '';

  return (
    <Container
      id="page-document"
      width="default"
      className={`view-wrapper session-view techevent ${content['@type']}`}
    >
      <Container width="default" className="wrapper">
        <SessionMetadata item={content} shortDate={false} showRoom />
        <div className="sessionWrapper">
          <div className="sessionData">
            <div className="sessionHeader">
              <Heading level={1} className="sessionTitle">
                {title}
              </Heading>
              <div className="sessionDescription">{description}</div>
            </div>

            {talks && talks.length > 0 && (
              <section className="sessionTalks sessionSection">
                <Heading level={2}>{translate('Presentations')}</Heading>
                <ul className="talksList">
                  {talks.map((talk, index) => (
                    <li key={talk.id ?? index} className="sessionTile">
                      <div className="sessionData">
                        <div className="sessionTitle">
                          <span className="title">{talk.title}</span>
                        </div>
                        <div className="sessionBody">
                          <p className="presenters">
                            <span>{talk.presenters}</span>
                          </p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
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
        </div>
      </Container>
    </Container>
  );
}

export default LightningTalksView;
