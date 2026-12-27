import { SessionPageLayout } from './SessionPageLayout';
import { useViewContent } from './content';
import type { SlotContent } from './types';

/**
 * The page of a break, a meeting or a slot: its type, its title, its
 * description, its date and its room.
 *
 * @returns The slot page, or nothing outside of the root route.
 */
export function SlotView() {
  const content = useViewContent<SlotContent>();
  if (!content) {
    return null;
  }
  return <SessionPageLayout content={content} className="slot-view" />;
}

export default SlotView;
