import { CalendarIcon, InfoIcon, UserIcon, WorldIcon } from '@plone/icons';
import type { ComponentType } from 'react';

type IconComponent = ComponentType<Record<string, unknown>>;

/**
 * The Plone icon of each icon key of the core package. Keys without an entry
 * here show the generic info icon, so a new key never breaks a schedule.
 */
const ICONS: Record<string, IconComponent> = {
  calendar: CalendarIcon as IconComponent,
  event: WorldIcon as IconComponent,
  user: UserIcon as IconComponent,
};

/**
 * The Plone icon for an icon key of the schedule.
 *
 * @param key - The icon key, as the core package gives it.
 * @returns The icon component to render.
 */
export function slotIcon(key: string | null | undefined): IconComponent {
  return (key && ICONS[key]) || (InfoIcon as IconComponent);
}
