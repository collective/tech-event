/**
 * The sessions that both add-ons render in their tests, and the elements and
 * classes that each one must give. One stylesheet serves both add-ons, so
 * their markup has to be the same.
 *
 * Only the tests of the add-ons use this file. The package doesn't publish it.
 */
const EVENT = 'https://example.org/event';

/** The event settings, as the content of a page inherits them. */
export const settings = {
  '@components': {
    inherit: {
      'collective.techevent.event_settings': {
        from: { '@id': EVENT, title: 'Event' },
        data: {
          audience: [{ id: 'developers', title: 'Developers', color: '#0b3819' }],
          levels: [{ id: 'beginner', title: 'Beginner', color: '#6b7c8c' }],
          tracks: [
            { id: 'web', title: 'Web', color: '#f7921e' },
            { id: 'data', title: 'Data', color: '#0095d9' },
          ],
        },
      },
    },
  },
};

const presenter = (id: string, title: string) => ({
  '@id': `${EVENT}/presenters/${id}`,
  '@type': 'Presenter',
  title,
});

const times = {
  start: '2026-10-13T12:00:00+00:00',
  end: '2026-10-13T12:40:00+00:00',
};

export const fullSession = {
  '@id': `${EVENT}/day-1/web`,
  '@type': 'Training',
  UID: 'uid-web',
  type_title: 'Training',
  title: 'Web components',
  description: 'From zero to published.',
  review_state: 'published',
  ...times,
  room: [{ token: 'room-a', title: 'Room A' }],
  session_language: [{ token: 'en', title: 'English' }],
  session_track: [
    { token: 'web', title: 'Web' },
    { token: 'data', title: 'Data' },
  ],
  session_audience: [
    { token: 'developers', title: 'Developers' },
    { token: 'students', title: 'Students' },
  ],
  session_level: [{ token: 'beginner', title: 'Beginner' }],
  presenters: [
    presenter('ada', 'Ada Lovelace'),
    presenter('grace', 'Grace Hopper'),
  ],
};

/** A session with a title and nothing else. */
export const bareSession = {
  '@id': `${EVENT}/day-1/open`,
  '@type': 'OpenSpace',
  UID: 'uid-open',
  title: 'Open space',
  description: '',
  review_state: 'published',
  start: null,
  end: null,
  room: null,
  session_language: null,
  session_track: null,
  session_audience: [],
  session_level: null,
  presenters: null,
};

const richText = (data: string) => ({
  'content-type': 'text/html',
  data,
  encoding: 'utf-8',
});

export const fullPage = {
  ...fullSession,
  text: richText('<p>Hands-on.</p>'),
  requirements: richText('<p>A laptop.</p>'),
  session_video: null,
  items: [
    { '@id': `${EVENT}/day-1/web/slides`, '@type': 'File', title: 'Slides' },
    {
      '@id': `${EVENT}/day-1/web/code`,
      '@type': 'Link',
      title: 'Code',
      remoteUrl: 'https://example.org/code',
    },
  ],
};

export const barePage = {
  ...bareSession,
  text: null,
  session_video: null,
  items: [],
};

export const slotPage = {
  '@id': `${EVENT}/day-1/lunch`,
  '@type': 'Break',
  type_title: 'Break',
  title: 'Lunch',
  description: 'In the garden.',
  slot_category: { token: 'lunch', title: 'Lunch' },
  ...times,
  room: null,
};

export const lightningPage = {
  ...slotPage,
  '@id': `${EVENT}/day-1/lightning`,
  '@type': 'LightningTalks',
  type_title: 'Lightning Talks',
  title: 'Lightning talks',
  slot_category: null,
  talks: [
    { id: 'one', title: 'Fast forms', presenters: 'Ada Lovelace' },
    { id: 'two', title: 'Fast search', presenters: '' },
  ],
  session_video: null,
  items: [],
};

/** The classes that the link component of a frontend adds to a link. */
const LINK_CLASSES = ['title', 'presenter', 'imgWrapper'];

/**
 * The elements and the classes of a rendered component, one element per line,
 * with the color of the track that it sets. What an icon and the tile of a
 * presenter have inside, and a text that only a screen reader gets, stay out.
 */
export function outline(element: Element, depth = 0): string {
  const tag = element.tagName.toLowerCase();
  const classes = Array.from(element.classList).filter(
    (name) => tag !== 'a' || LINK_CLASSES.includes(name),
  );
  const style = (element as HTMLElement).style;
  if (style?.position === 'absolute') return '';
  const color = style?.getPropertyValue?.('--techevent-track-color');
  const line = `${'  '.repeat(depth)}${[tag, ...classes].join('.')}${
    color ? ` ${color}` : ''
  }\n`;
  if (depth > 0 && classes.includes('presenterTile')) {
    return `${'  '.repeat(depth)}PRESENTER\n`;
  }
  // Volto draws icons, and Aurora writes the names of the networks
  if (tag === 'svg' || classes.includes('social-networks')) return line;
  return (
    line +
    Array.from(element.children)
      .map((child) => outline(child, depth + 1))
      .join('')
  );
}

const lines = (text: string) => text.replace(/^\n/, '');

export const expectedMarkup = {
  fullCard: lines(`
article.techevent.sessionTile.Training.uid-web.state-published.has-track #f7921e
  div.sessionHead
    span.sessionTrack.web #f7921e
    span.sessionTrack.data #0095d9
    span.sessionType
      svg.techeventIcon
  h3.sessionTitle
    a.title
  p.sessionDescription
  ul.sessionInfo
    li.slotDate.sessionInfoItem
      svg.techeventIcon
      span.wrapper
        span.date
        time.start
        time.end
    li.slotRoom.room-a.sessionInfoItem
      svg.techeventIcon
      span.title
    li.sessionLanguage.en.sessionInfoItem
      svg.techeventIcon
      span.title
  div.sessionTerms
    ul.sessionAudiences
      li.sessionAudience.developers #0b3819
      li.sessionAudience.students
    ul.sessionLevels
      li.sessionLevel.beginner #6b7c8c
  p.presenters
    a.presenter
    a.presenter
`),
  bareCard: lines(`
article.techevent.sessionTile.OpenSpace.uid-open.state-published
  div.sessionHead
    span.sessionType
      svg.techeventIcon
  h3.sessionTitle
    a.title
`),
  fullPage: lines(`
div.wrapper
  header.sessionHeader.has-track #f7921e
    div.sessionHead
      span.sessionTrack.web #f7921e
      span.sessionTrack.data #0095d9
      span.sessionType
        svg.techeventIcon
    h1.sessionTitle
    p.sessionDescription
    ul.sessionInfo
      li.slotDate.sessionInfoItem
        svg.techeventIcon
        span.wrapper
          span.date
          time.start
          time.end
      li.slotRoom.room-a.sessionInfoItem
        svg.techeventIcon
        span.title
      li.sessionLanguage.en.sessionInfoItem
        svg.techeventIcon
        span.title
    div.sessionTerms
      ul.sessionAudiences
        li.sessionAudience.developers #0b3819
        li.sessionAudience.students
      ul.sessionLevels
        li.sessionLevel.beginner #6b7c8c
  div.sessionWrapper
    div.sessionData
      section.sessionBody.sessionSection
        h2
        div.sessionText
          p
      section.sessionBody.sessionSection
        h2
        div.sessionText
          p
      section.sessionMaterials.sessionSection
        h2
        ul.session-materials-list
          li.session-material-item
            svg.techeventIcon
            a
            svg.techeventIcon
          li.session-material-item
            svg.techeventIcon
            a
            svg.techeventIcon
    aside.sessionPresenters
      h2
      PRESENTER
      PRESENTER
`),
  barePage: lines(`
div.wrapper
  header.sessionHeader
    div.sessionHead
      span.sessionType
        svg.techeventIcon
    h1.sessionTitle
`),
  slotPage: lines(`
div.wrapper
  header.sessionHeader
    div.sessionHead
      span.sessionType
        svg.techeventIcon
    h1.sessionTitle
    p.sessionDescription
    ul.sessionInfo
      li.slotDate.sessionInfoItem
        svg.techeventIcon
        span.wrapper
          span.date
          time.start
          time.end
`),
  lightningPage: lines(`
div.wrapper
  header.sessionHeader
    div.sessionHead
      span.sessionType
        svg.techeventIcon
    h1.sessionTitle
    p.sessionDescription
    ul.sessionInfo
      li.slotDate.sessionInfoItem
        svg.techeventIcon
        span.wrapper
          span.date
          time.start
          time.end
  div.sessionWrapper
    div.sessionData
      section.sessionTalks.sessionSection
        h2
        ol.talksList
          li.talk
            h3.sessionTitle
            p.presenters
          li.talk
            h3.sessionTitle
`),
};
