import type {
  BrainSessionInfo,
  ScheduleInfo,
} from '@plone-collective/techevent/types/schedule';
import type {
  Content,
  ImageScales,
  RichText,
  SocialLink,
  Term,
} from '@plone-collective/techevent/types/common';
import type { SponsorLogo } from '@plone-collective/techevent/types/sponsors';

/** A term as a field of a content item sends it: a full term or its token. */
export type TermField = Term | string;

/** A vocabulary term with a token and, when the API sends it, a title. */
export interface TermLike {
  token?: string;
  title?: string;
}

/**
 * An image field as the REST API serializes it, or as a catalog brain carries
 * its scales: `image_scales` maps each image field to a list of entries.
 */
export interface ImageItem {
  image?: ImageScales | null;
  image_scales?: Record<string, ImageScales[] | null | undefined> | null;
  image_field?: string;
}

/** A reference to another content item, such as the presenter of a session. */
export interface ItemRef {
  '@id': string;
  title: string;
}

/** A group of activities of a presenter, shown as one tab. */
export interface PresenterActivityGroup {
  '@id': string;
  title: string;
  items: BrainSessionInfo[];
}

/** A presenter as the views receive it, as a content item or a listing brain. */
export interface PresenterItem extends ImageItem {
  '@id': string;
  '@type'?: string;
  title: string;
  description?: string;
  social_links?: SocialLink[] | null;
  /** Categories are either full terms or their tokens. */
  categories?: TermField[] | null;
  /** The biography, as rich text. */
  text?: RichText | null;
  /** The activities of the presenter, grouped by tab. */
  activities?: PresenterActivityGroup[] | null;
}

/** A material of a session: a file, a link, or any other content item. */
export interface MaterialItem {
  '@id': string;
  '@type'?: string;
  title: string;
  remoteUrl?: string;
}

/** The time, room and language fields that the session metadata shows. */
export interface SessionMetadataItem {
  start: string | null;
  end: string | null;
  room?: TermLike[] | null;
  session_language?: TermField | TermField[] | null;
}

/** A session, with its tracks, audience and level, as the views read it. */
export interface SessionContent extends Content, SessionMetadataItem {
  presenters?: PresenterItem[] | null;
  session_audience?: TermLike[] | null;
  session_level?: TermLike[] | null;
  session_track?: TermLike[] | null;
  session_video?: string | null;
  text?: RichText | null;
  requirements?: RichText | null;
  items?: MaterialItem[];
}

/** A slot of the programme: a break, a meeting, or a slot. */
export type SlotContent = ScheduleInfo;

/** A talk of a lightning talks session, as the content sends it. */
export interface LightningTalk {
  id?: string;
  title: string;
  presenters: string;
}

/** A lightning talks session. */
export interface LightningTalksContent extends SlotContent {
  talks?: LightningTalk[] | null;
  session_video?: string | null;
  items?: MaterialItem[];
}

/** A sponsor, as its own content item. */
export interface SponsorContent extends Content, ImageItem {
  image_caption?: string;
  sponsor_logo?: SponsorLogo | null;
  /** The folder of the sponsor, which is its level. */
  parent?: { '@type'?: string; title?: string };
  social_links?: SocialLink[] | null;
  text?: RichText | null;
}
