/**
 * A Plone content object as plone.restapi serializes it: the fields that every
 * item has. The fields of each type are added where the type is declared.
 */
export interface Content {
  '@id': string;
  '@type': string;
  id: string;
  title: string;
  description: string;
  review_state?: string;
  /** The contents of a folderish or a collection item. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  items?: any[];
  // Any other field of the item: the fields of a type are typed where it is declared.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
}

/** The fields that every catalog brain has, as the `@search` results serialize them. */
export interface BaseBrain {
  '@id': string;
  Title: string;
  Description: string;
  UID: string;
  portal_type: string;
  // Any other field of the item: the fields of a type are typed where it is declared.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
}

/**
 * A vocabulary term as the REST API serializes a field that refers to a
 * vocabulary: a `token` and a `title`.
 */
export interface Term {
  token: string;
  title: string;
  /** Set on the entries of event settings, which are keyed by `id`. */
  id?: string;
}
export interface Link {
  '@id': string;
  title: string;
}

export interface RichText {
  'content-type': string;
  data: string;
  encoding: string;
}

export interface SocialLink {
  '@id': string;
  id: string;
  title: string;
  href: Link[];
}
export interface Brain extends BaseBrain {
  social_links: SocialLink[];
}
export interface ImageScale {
  download: string;
  height: number;
  width: number;
}
export interface ImageScales {
  /** The path of the image, when it isn't the item's own, as a preview. */
  base_path?: string;
  'content-type': string;
  download: string;
  filename: string;
  height: number;
  scales: Record<string, ImageScale>;
  size: number;
  width: number;
}

export interface InheritedBehaviorFrom {
  '@id': string;
  title: string;
}
