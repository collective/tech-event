import React from 'react';
import { Container } from '@plone/components';
import PageContainer from '@plone-collective/volto-techevent/components/primitives/PageContainer/PageContainer';
import type { ScheduleInfo } from '@plone-collective/techevent/types/schedule';
import SessionMetadata from '@plone-collective/volto-techevent/components/Schedule/SessionMetadata';

interface SlotViewProps {
  content: ScheduleInfo;
}

/**
 * SlotView view component.
 * @function SlotView
 * @param content - Content object.
 * @returns Markup of the component.
 */
const SlotView: React.FC<SlotViewProps> = ({ content }) => {
  const { title, description } = content;
  const portal_type = content['@type'];
  return (
    <PageContainer
      id="page-document"
      className={`view-wrapper slot-view techevent ${portal_type}`}
    >
      <Container className={'wrapper'}>
        <SessionMetadata item={content} shortDate={false} />
        <Container className={'sessionWrapper'}>
          <Container className="sessionData">
            <Container className="sessionHeader">
              <div className="sessionTitle">{title}</div>
              <div className="sessionDescription">{description}</div>
            </Container>
          </Container>
        </Container>
      </Container>
    </PageContainer>
  );
};

export default SlotView;
