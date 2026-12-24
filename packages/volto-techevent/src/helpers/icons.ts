import beerSVG from '@plone-collective/volto-techevent/icons/beer.svg';
import coffeeSVG from '@plone-collective/volto-techevent/icons/coffee.svg';
import lunchSVG from '@plone-collective/volto-techevent/icons/lunch.svg';
import meetingSVG from '@plone-collective/volto-techevent/icons/meeting.svg';
import microphoneSVG from '@plone-collective/volto-techevent/icons/microphone.svg';
import ticketSVG from '@plone-collective/volto-techevent/icons/ticket.svg';
import trainingSVG from '@plone-collective/volto-techevent/icons/training.svg';
import calendarSVG from '@plone/volto/icons/calendar.svg';
import cameraSVG from '@plone/volto/icons/camera.svg';
import clockSVG from '@plone/volto/icons/clock.svg';
import eventSVG from '@plone/volto/icons/event.svg';
import lightningTalksSVG from '@plone/volto/icons/fast-forward.svg';
import registrationSVG from '@plone/volto/icons/finger-print.svg';
import groupSVG from '@plone/volto/icons/group.svg';
import heartSVG from '@plone/volto/icons/heart.svg';
import homeSVG from '@plone/volto/icons/home.svg';
import mapSVG from '@plone/volto/icons/map.svg';
import showcaseSVG from '@plone/volto/icons/showcase.svg';
import keynoteSVG from '@plone/volto/icons/star.svg';
import trophySVG from '@plone/volto/icons/trophy.svg';
import userSVG from '@plone/volto/icons/user.svg';
import {
  CONTENT_ICON_KEYS,
  SLOT_CATEGORY_ICON_KEYS,
  slotIconKey,
  type IconSlot,
} from '@plone-collective/techevent/helpers/icons';

/** The SVG of each icon key of the core package. */
const ICON_SVGS: Record<string, string> = {
  beer: beerSVG,
  calendar: calendarSVG,
  camera: cameraSVG,
  clock: clockSVG,
  coffee: coffeeSVG,
  event: eventSVG,
  'fast-forward': lightningTalksSVG,
  'finger-print': registrationSVG,
  group: groupSVG,
  heart: heartSVG,
  home: homeSVG,
  lunch: lunchSVG,
  map: mapSVG,
  meeting: meetingSVG,
  microphone: microphoneSVG,
  showcase: showcaseSVG,
  star: keynoteSVG,
  ticket: ticketSVG,
  trophy: trophySVG,
  training: trainingSVG,
  user: userSVG,
};

const svgOf = (key: string): string => ICON_SVGS[key] ?? clockSVG;

/** Icon of each content type of the add-on, keyed by portal type. */
export const contentIcons: Record<string, string> = Object.fromEntries(
  Object.entries(CONTENT_ICON_KEYS).map(([type, key]) => [type, svgOf(key)]),
);

/** Icon of the slot categories that mean more than their content type. */
export const slotCategoryIcons: Record<string, string> = Object.fromEntries(
  Object.entries(SLOT_CATEGORY_ICON_KEYS).map(([category, key]) => [
    category,
    svgOf(key),
  ]),
);

/** Icon for a schedule slot: its category first, then its type. */
export function getSlotIcon(slot: IconSlot): string {
  return svgOf(slotIconKey(slot));
}

/** The SVG of an icon key of the core package, such as `clock`. */
export function iconSvg(key: string): string {
  return svgOf(key);
}
