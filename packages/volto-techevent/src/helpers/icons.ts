import coffeeSVG from '@plone-collective/volto-techevent/icons/coffee.svg';
import meetingSVG from '@plone-collective/volto-techevent/icons/meeting.svg';
import microphoneSVG from '@plone-collective/volto-techevent/icons/microphone.svg';
import ticketSVG from '@plone-collective/volto-techevent/icons/ticket.svg';
import trainingSVG from '@plone-collective/volto-techevent/icons/training.svg';
import calendarSVG from '@plone/volto/icons/calendar.svg';
import clockSVG from '@plone/volto/icons/clock.svg';
import eventSVG from '@plone/volto/icons/event.svg';
import lightningTalksSVG from '@plone/volto/icons/fast-forward.svg';
import groupSVG from '@plone/volto/icons/group.svg';
import heartSVG from '@plone/volto/icons/heart.svg';
import homeSVG from '@plone/volto/icons/home.svg';
import mapSVG from '@plone/volto/icons/map.svg';
import showcaseSVG from '@plone/volto/icons/showcase.svg';
import keynoteSVG from '@plone/volto/icons/star.svg';
import trophySVG from '@plone/volto/icons/trophy.svg';
import userSVG from '@plone/volto/icons/user.svg';
import { CONTENT_ICON_KEYS } from '@plone-collective/techevent/helpers/icons';

/** The SVG of each icon key of the core package. */
const ICON_SVGS: Record<string, string> = {
  calendar: calendarSVG,
  clock: clockSVG,
  coffee: coffeeSVG,
  event: eventSVG,
  'fast-forward': lightningTalksSVG,
  group: groupSVG,
  heart: heartSVG,
  home: homeSVG,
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
