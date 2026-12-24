import React from 'react';
import { Container } from '@plone/quanta';
import type { ScheduleSlot } from '@plone-collective/techevent/types/schedule';

interface SlotTileProps {
  item: ScheduleSlot;
}

/** A slot of the schedule that is not a session: a break, a meal, a meeting. */
const SlotTile: React.FC<SlotTileProps> = ({ item }) => (
  <Container className={`slotTile ${item['@type']} ${item.UID}`}>
    <div className="slotTitle">{item.title}</div>
    {item.description && (
      <div className="slotDescription">{item.description}</div>
    )}
  </Container>
);

export default SlotTile;
