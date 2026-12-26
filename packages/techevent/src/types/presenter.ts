import type { Content, SocialLink, Term } from './common';

export interface Presenter extends Content {
  social_links: SocialLink[] | null;
  activities: [];
  /** The roles, on the page of a presenter and in a listing. */
  categories?: Array<Term | string> | null;
}
