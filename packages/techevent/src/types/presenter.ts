import type { Content, SocialLink, Term } from './common';

export interface Presenter extends Content {
  social_links: SocialLink[] | null;
  activities: [];
  /** The roles, on the page of a presenter and in a listing. */
  categories?: Array<Term | string> | null;
  /** The name of the picture field, or null when the presenter has none. */
  image_field?: string | null;
  /** The scales of the picture, by field, in a session's schedule. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  image_scales?: Record<string, any[]> | null;
}
