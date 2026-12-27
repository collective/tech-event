/**
 * The presenters that both add-ons render in their tests, and the elements and
 * classes that each one must give, as `sessionMarkup.ts` does for the sessions.
 *
 * Only the tests of the add-ons use this file. The package doesn't publish it.
 */
import { bareSession } from './sessionMarkup';

export { outline } from './sessionMarkup';

const EVENT = 'https://example.org/event';

export const fullPresenter = {
  '@id': `${EVENT}/presenters/ada`,
  '@type': 'Presenter',
  title: 'Ada Lovelace',
  description: 'Analytical engine\nFirst programmer',
  categories: [{ token: 'keynote-speaker', title: 'Keynote Speaker' }, 'mentor'],
  image_scales: null,
  social_links: [
    {
      '@id': 'github',
      id: 'github',
      title: 'GitHub',
      href: [{ '@id': 'https://github.com/ada', title: 'GitHub' }],
    },
  ],
};

/** A presenter with a name and nothing else. */
export const barePresenter = {
  '@id': `${EVENT}/presenters/grace`,
  '@type': 'Presenter',
  title: 'Grace Hopper',
  description: '',
  categories: [],
  image_scales: null,
  social_links: null,
};

const group = (title: string) => ({
  '@id': title,
  title,
  items: [bareSession],
});

export const fullPresenterPage = {
  ...fullPresenter,
  text: {
    'content-type': 'text/html',
    data: '<p>She wrote the first program.</p>',
    encoding: 'utf-8',
  },
  activities: [group('Talk'), group('Training')],
};

/** A presenter with one kind of activity, so without tabs. */
export const oneActivityPage = {
  ...barePresenter,
  text: null,
  activities: [group('Talk')],
};

const lines = (text: string) => text.replace(/^\n/, '');

export const expectedPresenterMarkup = {
  fullTile: lines(`
article.techevent.presenterTile.Presenter
  a.imgWrapper
    span.presenterInitials
  h3.presenterTitle
    a.title
  p.presenterDescription
  ul.presenterCategories
    li.presenterCategory.keynote-speaker
      svg.techeventIcon
    li.presenterCategory.mentor
  div.presenterLinks
    ul.social-networks
`),
  bareTile: lines(`
article.techevent.presenterTile.Presenter
  a.imgWrapper
    span.presenterInitials
  h3.presenterTitle
    a.title
`),
  compactTile: lines(`
article.techevent.presenterTile.Presenter.is-compact
  a.imgWrapper
    span.presenterInitials
  h3.presenterTitle
    a.title
`),
  fullPage: lines(`
div.wrapper
  div.presenterProfile
    div.imgWrapper
      span.presenterInitials
    div.presenterSummary
      ul.presenterCategories
        li.presenterCategory.keynote-speaker
          svg.techeventIcon
        li.presenterCategory.mentor
      h1.presenter-name
      p.presenterDescription
      div.presenterText
        p
      div.presenterLinks
        ul.social-networks
  section.presenterActivities
    h2
    div.tabList
      button.presenterTab
      button.presenterTab
    div.activityGroup
      ul.activityItems
        li
          article.techevent.sessionTile.OpenSpace.uid-open.state-published
            div.sessionHead
              span.sessionType
                svg.techeventIcon
            h3.sessionTitle
              a.title
`),
  oneActivityPage: lines(`
div.wrapper
  div.presenterProfile
    div.imgWrapper
      span.presenterInitials
    div.presenterSummary
      h1.presenter-name
  section.presenterActivities
    h2
    div.activityGroup
      ul.activityItems
        li
          article.techevent.sessionTile.OpenSpace.uid-open.state-published
            div.sessionHead
              span.sessionType
                svg.techeventIcon
            h3.sessionTitle
              a.title
`),
};
