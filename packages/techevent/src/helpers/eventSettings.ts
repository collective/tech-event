import type { EventSettingsBehavior } from '../types/eventSettings';

/** The part of a content item that carries the inherited behaviors. */
export interface WithComponents {
  '@components'?: unknown;
}

/** The behavior that event settings are inherited through, as plone.restapi names it. */
export const EVENT_SETTINGS_BEHAVIOR = 'collective.techevent.event_settings';

/**
 * The event settings that a content item inherits, when the REST API expanded
 * the behavior with `expand.inherit.behaviors`.
 *
 * @param content - The content item, as the REST API serialized it.
 * @returns The inherited behavior, or undefined when the item doesn't get one.
 */
export function getEventSettingsBehavior(
  content: WithComponents | null | undefined,
): EventSettingsBehavior | undefined {
  const inherit = (
    content?.['@components'] as
      | { inherit?: Record<string, EventSettingsBehavior | undefined> }
      | undefined
  )?.inherit;
  return inherit?.[EVENT_SETTINGS_BEHAVIOR];
}

/**
 * The `@id` of the event root that a content item takes its settings from.
 *
 * @param content - The content item, as the REST API serialized it.
 * @returns The URL of the event root, or an empty string.
 */
export function getEventRoot(
  content: WithComponents | null | undefined,
): string {
  return getEventSettingsBehavior(content)?.from?.['@id'] || '';
}
