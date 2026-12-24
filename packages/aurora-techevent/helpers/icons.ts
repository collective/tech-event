import {
  CalendarIcon,
  HomeIcon,
  InfoIcon,
  MapIcon,
  UserIcon,
  WorldIcon,
} from '@plone/icons';
import type { ComponentType } from 'react';
import { CONTENT_ICON_KEYS } from '@plone-collective/techevent/helpers/icons';
import { DRAWN_ICONS } from '../components/Icons/ContentIcons';

type IconComponent = ComponentType<Record<string, unknown>>;

/**
 * The icon of each icon key of the core package: the Plone icons where they
 * exist, and the icons drawn for the add-on for the rest.
 */
export const ICONS: Record<string, IconComponent> = {
  calendar: CalendarIcon as IconComponent,
  event: WorldIcon as IconComponent,
  user: UserIcon as IconComponent,
  home: HomeIcon as IconComponent,
  map: MapIcon as IconComponent,
  ...(DRAWN_ICONS as Record<string, IconComponent>),
};

/**
 * The icon of each content type of the add-on, for `config.settings.contentIcons`:
 * the icon of its icon key. A key without an icon is left out, so the type
 * shows the generic icon of the app.
 *
 * @returns The icon component of each portal type.
 */
export function contentTypeIcons(): Record<string, IconComponent> {
  const icons: Record<string, IconComponent> = {};
  for (const [type, key] of Object.entries(CONTENT_ICON_KEYS)) {
    const icon = ICONS[key];
    if (icon) icons[type] = icon;
  }
  return icons;
}

/**
 * The Plone icon for an icon key of the schedule.
 *
 * @param key - The icon key, as the core package gives it.
 * @returns The icon component to render.
 */
export function slotIcon(key: string | null | undefined): IconComponent {
  return (key && ICONS[key]) || (InfoIcon as IconComponent);
}
