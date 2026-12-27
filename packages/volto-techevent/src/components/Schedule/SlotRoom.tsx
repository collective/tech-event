import { roomTitle } from '@plone-collective/techevent/helpers/sessions';
import TechEventIcon from '@plone-collective/volto-techevent/components/primitives/TechEventIcon/TechEventIcon';
import type { RoomField } from './fields';

interface SlotRoomProps {
  item: RoomField;
  className?: string;
}

/** The first room of a slot, as an item of the list of facts. */
const SlotRoom: React.FC<SlotRoomProps> = ({ item, className }) => {
  const title = roomTitle(item.room);
  if (!title) return null;
  const token = item.room[0].token ?? '';
  return (
    <li className={['slotRoom', token, className].filter(Boolean).join(' ')}>
      <TechEventIcon name="pin" size={18} />
      <span className="title">{title}</span>
    </li>
  );
};

export default SlotRoom;
