import type { Content, SocialLink } from './common';

export interface Presenter extends Content {
  social_links: SocialLink[] | null;
  activities: [];
}
