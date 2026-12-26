import { Container, Heading } from '@plone/quanta';
import { useViewContent } from './content';
import { SessionMetadata } from './SessionMetadata';
import type { SlotContent } from './types';

/**
 * The page of a break, a meeting or a slot: its date and room, its title and
 * its description.
 *
 * @returns The slot page, or nothing outside of the root route.
 */
export function SlotView() {
  const content = useViewContent<SlotContent>();
  if (!content) {
    return null;
  }
  const { title, description } = content;

  return (
    <Container
      id="page-document"
      width="default"
      className={`view-wrapper slot-view techevent ${content['@type']}`}
    >
      <Container width="default" className="wrapper">
        <SessionMetadata item={content} shortDate={false} />
        <div className="sessionWrapper">
          <div className="sessionData">
            <div className="sessionHeader">
              <Heading level={1} className="sessionTitle">
                {title}
              </Heading>
              <div className="sessionDescription">{description}</div>
            </div>
          </div>
        </div>
      </Container>
    </Container>
  );
}

export default SlotView;
