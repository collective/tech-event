import React from 'react';
import type { ScheduleInfo } from '@plone-collective/techevent/types/schedule';
import SessionPageLayout from '@plone-collective/volto-techevent/components/Schedule/SessionPageLayout';

interface SlotViewProps {
  content: ScheduleInfo;
}

/** The page of a slot, a break or a meeting. */
const SlotView: React.FC<SlotViewProps> = ({ content }) => (
  <SessionPageLayout content={content} className="slot-view" />
);

export default SlotView;
