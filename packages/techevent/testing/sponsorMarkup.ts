/**
 * The sponsors that both add-ons render in their tests and stories, and the
 * elements and classes that each block must give, as `sessionMarkup.ts` does
 * for the sessions.
 *
 * Only the add-ons' tests and stories use this file. The package doesn't
 * publish it.
 */
export { outline } from './sessionMarkup';

export const EVENT = 'http://localhost:8080/Plone/event';

/** An inline SVG, so that no story loads an image from the network. */
const svg = (width: number, height: number, content: string) =>
  `svg+xml;charset=utf-8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${content}</svg>`,
  )}`;

const image = (width: number, height: number, content: string) => ({
  image: [
    {
      'content-type': 'image/svg+xml',
      // Together, the address of an inline picture
      base_path: 'data:image',
      download: svg(width, height, content),
      width,
      height,
      scales: {},
    },
  ],
});

const box = (x: number, y: number, w: number, h: number, fill: string) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${fill}"/>`;

/** A logo of each shape, with the measures that the backend takes of it. */
export const logos = {
  /** Artwork with margins on a transparent file. */
  transparent: {
    image_scales: image(400, 300, box(100, 100, 200, 100, '#0b5cad')),
    sponsor_logo: {
      box: [0.25, 0.3333, 0.5, 0.3333],
      width: 200,
      ratio: 2,
      background: 'light',
    },
  },
  /** White artwork, which only reads on a dark tile. */
  white: {
    image_scales: image(400, 200, box(0, 0, 400, 200, '#ffffff')),
    sponsor_logo: { box: [0, 0, 1, 1], width: 400, ratio: 2, background: 'dark' },
  },
  tall: {
    image_scales: image(120, 480, box(0, 0, 120, 480, '#7a4a1f')),
    sponsor_logo: {
      box: [0, 0, 1, 1],
      width: 120,
      ratio: 0.25,
      background: 'light',
    },
  },
  wide: {
    image_scales: image(1000, 100, box(0, 0, 1000, 100, '#0b3819')),
    sponsor_logo: { box: [0, 0, 1, 1], width: 1000, ratio: 10, background: 'mid' },
  },
  /** A file smaller than its tile, which must not grow. */
  tiny: {
    image_scales: image(48, 24, box(0, 0, 48, 24, '#b3261e')),
    sponsor_logo: { box: [0, 0, 1, 1], width: 48, ratio: 2, background: 'light' },
  },
  /** The backend doesn't measure an SVG. */
  svg: {
    image_scales: image(240, 120, box(0, 0, 240, 120, '#5b2a86')),
    sponsor_logo: null,
  },
  none: { image_scales: null, sponsor_logo: null },
};

const sponsor = (
  level: string,
  id: string,
  title: string,
  logo: keyof typeof logos,
  description = '',
) => ({
  '@id': `${EVENT}/sponsors/${level}/${id}`,
  '@type': 'Sponsor',
  title,
  description,
  head_title: '',
  image_field: 'image',
  level,
  nav_title: title,
  review_state: 'published',
  ...logos[logo],
});

const level = (
  id: string,
  title: string,
  items: ReturnType<typeof sponsor>[],
  extra: Record<string, unknown> = {},
) => ({
  '@id': `${EVENT}/sponsors/${id}`,
  id,
  title,
  items,
  has_sponsors: items.length > 0,
  exclude_from_nav: false,
  image_scales: null,
  ...extra,
});

/** Four levels: the third has no sponsors, and the menus hide the fourth. */
export const levels = [
  level(
    'gold',
    'Gold',
    [
      sponsor('gold', 'acme', 'Acme', 'transparent', 'Makers of tools'),
      sponsor('gold', 'initech', 'Initech', 'white'),
      sponsor('gold', 'hooli', 'Hooli', 'tall'),
    ],
    { price: 'USD 500' },
  ),
  level('silver', 'Silver', [
    sponsor('silver', 'globex', 'Globex', 'wide'),
    sponsor('silver', 'umbrella', 'Umbrella', 'tiny'),
  ]),
  level('bronze', 'Bronze', []),
  level(
    'partner',
    'Partner',
    [
      sponsor('partner', 'stark', 'Stark', 'svg'),
      sponsor('partner', 'wayne', 'Wayne Enterprises', 'none'),
    ],
    { exclude_from_nav: true, price: 'A private price' },
  ),
];

/** Two levels with one sponsor each, which stand side by side. */
export const singleLevels = [
  { ...levels[0], items: levels[0].items.slice(0, 1) },
  { ...levels[1], items: levels[1].items.slice(0, 1) },
];

export const benefits = [
  {
    id: 'booth',
    title: 'Booth',
    description: 'A space in the expo hall',
    levels: { gold: 'Large', silver: 'Small' },
  },
  {
    id: 'logo',
    title: 'Logo on the site',
    description: '',
    levels: { gold: '', partner: '' },
  },
];

/** The benefits of a level, as its page has them. */
export const levelBenefits = [
  { code: { token: 'booth', title: 'Booth' }, value: 'Large' },
  { code: { token: 'logo', title: 'Logo on the site' }, value: '' },
];

const link = [{ '@id': 'https://example.org/join' }];

/** The settings of a block, the page it is on, and what the event has. */
export const sponsorBlocks = {
  wall: { type: 'showcase', data: { title: 'Our sponsors', href: link } },
  /** As saved before the block had layouts. */
  savedWall: {
    type: 'showcase',
    data: {
      title: 'Our sponsors',
      styles: { 'align:noprefix': { '--block-alignment': 'align-center' } },
    },
  },
  shared: { type: 'showcase', data: {}, levels: singleLevels },
  featured: {
    type: 'showcase',
    data: { title: 'Our sponsors', layout: 'featured', levels: ['gold', 'silver'] },
  },
  strip: { type: 'showcase', data: { layout: 'strip', href: link } },
  chosen: {
    type: 'showcase',
    data: { levels: ['silver', 'a-level-that-is-gone'] },
  },
  level: {
    type: 'level',
    data: { title: 'Gold sponsors', displayCTA: true, href: link },
    content: { id: 'gold' },
  },
  /** A level with a button, and no price and no sponsors to give a title. */
  emptyLevel: {
    type: 'level',
    data: {
      title: 'Our sponsors',
      displayCTA: true,
      href: [{ '@id': 'https://example.org/join' }],
    },
    content: { id: 'bronze' },
  },
  benefits: {
    type: 'benefits',
    data: { title: 'What you get' },
    content: { benefits: levelBenefits },
  },
  comparison: { type: 'comparison', data: { title: 'Compare' } },
  comparisonWithoutPrices: {
    type: 'comparison',
    data: {},
    levels: levels.map((item) => ({ ...item, price: '' })),
  },
} satisfies Record<
  string,
  {
    type: 'showcase' | 'level' | 'benefits' | 'comparison';
    data: Record<string, unknown>;
    content?: Record<string, unknown>;
    levels?: unknown[];
  }
>;

export type SponsorBlockName = keyof typeof sponsorBlocks;

const [acme] = levels[0].items;

export const sponsorPages = {
  full: {
    ...acme,
    // The page itself has the image field, and not the scales of a listing
    image_scales: undefined,
    image: acme.image_scales?.image[0],
    parent: { '@type': 'SponsorLevel', title: 'Gold' },
    text: {
      'content-type': 'text/html',
      data: '<p>Since 2010.</p>',
      encoding: 'utf-8',
    },
    social_links: [
      {
        '@id': 'github',
        id: 'github',
        title: 'GitHub',
        href: [{ '@id': 'https://github.com/acme', title: 'GitHub' }],
      },
    ],
  },
  /** A name and nothing else, in a folder that is not a level. */
  bare: {
    '@id': `${EVENT}/sponsors/wayne`,
    '@type': 'Sponsor',
    title: 'Wayne Enterprises',
    description: '',
    image: null,
    parent: { '@type': 'Document', title: 'Sponsors' },
    text: null,
    social_links: [],
  },
};

const lines = (text: string) => text.replace(/^\n/, '');

export const expectedSponsorMarkup: Record<
  SponsorBlockName | 'fullPage' | 'barePage',
  string
> = {
  wall: lines(`
div.block.sponsors.techevent.techeventShowcase.is-wall
  div.showcaseHead
    h2.showcaseTitle
    a
  div.showcaseLevels
    section.showcaseLevel.rank-1.gold
      h3.showcaseLevelTitle
      ul.showcaseTiles
        li
          div.sponsorTile.techevent.gold.is-light
            a
              span.sponsorTile-frame.is-measured
                img.sponsorTile-logo
        li
          div.sponsorTile.techevent.gold.is-dark
            a
              span.sponsorTile-frame.is-measured
                img.sponsorTile-logo
        li
          div.sponsorTile.techevent.gold.is-light
            a
              span.sponsorTile-frame.is-measured
                img.sponsorTile-logo
    section.showcaseLevel.rank-2.silver
      h3.showcaseLevelTitle
      ul.showcaseTiles
        li
          div.sponsorTile.techevent.silver.is-mid
            a
              span.sponsorTile-frame.is-measured
                img.sponsorTile-logo
        li
          div.sponsorTile.techevent.silver.is-light
            a
              span.sponsorTile-frame.is-measured
                img.sponsorTile-logo
    section.showcaseLevel.rank-3.partner
      h3.showcaseLevelTitle
      ul.showcaseTiles
        li
          div.sponsorTile.techevent.partner.is-light
            a
              span.sponsorTile-frame
                img.sponsorTile-logo
        li
          div.sponsorTile.techevent.partner.is-light
            a
`),
  savedWall: lines(`
div.block.sponsors.techevent.techeventShowcase.is-wall
  div.showcaseHead
    h2.showcaseTitle
  div.showcaseLevels
    section.showcaseLevel.rank-1.gold
      h3.showcaseLevelTitle
      ul.showcaseTiles
        li
          div.sponsorTile.techevent.gold.is-light
            a
              span.sponsorTile-frame.is-measured
                img.sponsorTile-logo
        li
          div.sponsorTile.techevent.gold.is-dark
            a
              span.sponsorTile-frame.is-measured
                img.sponsorTile-logo
        li
          div.sponsorTile.techevent.gold.is-light
            a
              span.sponsorTile-frame.is-measured
                img.sponsorTile-logo
    section.showcaseLevel.rank-2.silver
      h3.showcaseLevelTitle
      ul.showcaseTiles
        li
          div.sponsorTile.techevent.silver.is-mid
            a
              span.sponsorTile-frame.is-measured
                img.sponsorTile-logo
        li
          div.sponsorTile.techevent.silver.is-light
            a
              span.sponsorTile-frame.is-measured
                img.sponsorTile-logo
    section.showcaseLevel.rank-3.partner
      h3.showcaseLevelTitle
      ul.showcaseTiles
        li
          div.sponsorTile.techevent.partner.is-light
            a
              span.sponsorTile-frame
                img.sponsorTile-logo
        li
          div.sponsorTile.techevent.partner.is-light
            a
`),
  shared: lines(`
div.block.sponsors.techevent.techeventShowcase.is-wall
  div.showcaseLevels.is-shared
    section.showcaseLevel.rank-1.gold
      h2.showcaseLevelTitle
      ul.showcaseTiles
        li
          div.sponsorTile.techevent.gold.is-light
            a
              span.sponsorTile-frame.is-measured
                img.sponsorTile-logo
    section.showcaseLevel.rank-2.silver
      h2.showcaseLevelTitle
      ul.showcaseTiles
        li
          div.sponsorTile.techevent.silver.is-mid
            a
              span.sponsorTile-frame.is-measured
                img.sponsorTile-logo
`),
  featured: lines(`
div.block.sponsors.techevent.techeventShowcase.is-featured
  div.showcaseHead
    h2.showcaseTitle
  section.showcaseFeatured
    div.sponsorTile.techevent.gold.is-light
      a
        span.sponsorTile-frame.is-measured
          img.sponsorTile-logo
    div
      p.showcaseFeatured-level
      h3.showcaseFeatured-name
      p.showcaseFeatured-text
      a
  section.showcaseFeatured
    div.sponsorTile.techevent.gold.is-dark
      a
        span.sponsorTile-frame.is-measured
          img.sponsorTile-logo
    div
      p.showcaseFeatured-level
      h3.showcaseFeatured-name
      a
  section.showcaseFeatured
    div.sponsorTile.techevent.gold.is-light
      a
        span.sponsorTile-frame.is-measured
          img.sponsorTile-logo
    div
      p.showcaseFeatured-level
      h3.showcaseFeatured-name
      a
  div.showcaseLevels
    section.showcaseLevel.rank-2.silver
      h3.showcaseLevelTitle
      ul.showcaseTiles
        li
          div.sponsorTile.techevent.silver.is-mid
            a
              span.sponsorTile-frame.is-measured
                img.sponsorTile-logo
        li
          div.sponsorTile.techevent.silver.is-light
            a
              span.sponsorTile-frame.is-measured
                img.sponsorTile-logo
`),
  strip: lines(`
div.block.sponsors.techevent.techeventShowcase.is-strip
  div.showcaseHead
    a
  ul.showcaseTiles
    li
      div.sponsorTile.techevent.gold.is-light
        a
          span.sponsorTile-frame.is-measured
            img.sponsorTile-logo
    li
      div.sponsorTile.techevent.gold.is-dark
        a
          span.sponsorTile-frame.is-measured
            img.sponsorTile-logo
    li
      div.sponsorTile.techevent.gold.is-light
        a
          span.sponsorTile-frame.is-measured
            img.sponsorTile-logo
    li
      div.sponsorTile.techevent.silver.is-mid
        a
          span.sponsorTile-frame.is-measured
            img.sponsorTile-logo
    li
      div.sponsorTile.techevent.silver.is-light
        a
          span.sponsorTile-frame.is-measured
            img.sponsorTile-logo
    li
      div.sponsorTile.techevent.partner.is-light
        a
          span.sponsorTile-frame
            img.sponsorTile-logo
    li
      div.sponsorTile.techevent.partner.is-light
        a
`),
  chosen: lines(`
div.block.sponsors.techevent.techeventShowcase.is-wall
  div.showcaseLevels
    section.showcaseLevel.rank-1.silver
      h2.showcaseLevelTitle
      ul.showcaseTiles
        li
          div.sponsorTile.techevent.silver.is-mid
            a
              span.sponsorTile-frame.is-measured
                img.sponsorTile-logo
        li
          div.sponsorTile.techevent.silver.is-light
            a
              span.sponsorTile-frame.is-measured
                img.sponsorTile-logo
`),
  level: lines(`
div.block.sponsorLevelBlock.techevent
  div.level.wrapper
    div.sponsorPanel
      p.sponsorPrice
      div.sponsorCTA
        a
    h2.title
    div.sponsorList
      div.sponsorTile.techevent.gold.is-light
        a
          span.sponsorTile-frame.is-measured
            img.sponsorTile-logo
      div.sponsorTile.techevent.gold.is-dark
        a
          span.sponsorTile-frame.is-measured
            img.sponsorTile-logo
      div.sponsorTile.techevent.gold.is-light
        a
          span.sponsorTile-frame.is-measured
            img.sponsorTile-logo
`),
  emptyLevel: lines(`
div.block.sponsorLevelBlock.techevent
  div.level.wrapper
    div.sponsorPanel
      div.sponsorCTA
        a
`),
  benefits: lines(`
div.block.benefits.techevent
  h2.benefits.title
  ul.benefitsList.list
    li.benefit.item
      span.title
      span.value
        span.benefitText.is-value
    li.benefit.item
      span.title
      span.value
        span.benefitText.is-included
          svg.techeventIcon
`),
  comparison: lines(`
div.block.levelComparison.techevent
  h2.levelComparison.title
  div.tableContainer
    table.table
      caption.techeventHidden
      thead.tableHeader
        tr.benefitHead
          th.benefitCol.cell
          th.benefitPlanCol.cell.level
          th.benefitPlanCol.cell.level
          th.benefitPlanCol.cell.level
      tbody
        tr.benefitRow
          th.benefitTitle.cell
            span.title
            span.description
          td.benefitValue.cell.level
            span.benefitText.is-value
          td.benefitValue.cell.level
            span.benefitText.is-value
          td.benefitValue.cell.level
            span.benefitText.is-missing
        tr.benefitRow
          th.benefitTitle.cell
            span.title
          td.benefitValue.cell.level
            span.benefitText.is-included
              svg.techeventIcon
          td.benefitValue.cell.level
            span.benefitText.is-missing
          td.benefitValue.cell.level
            span.benefitText.is-missing
      tfoot
        tr.priceRow
          th.benefitTitle.cell
            span.title
          td.cell.level
            span.levelPrice
          td.cell.level
            span
            span.techeventHidden
          td.cell.level
            span
            span.techeventHidden
  div.comparisonCards
    section.comparisonCard
      div.comparisonCard-head
        h3.comparisonCard-title
        p.levelPrice
      ul.benefitsList
        li.benefit.item
          span.title
          span.value
            span.benefitText.is-value
        li.benefit.item
          span.title
          span.value
            span.benefitText.is-included
              svg.techeventIcon
    section.comparisonCard
      div.comparisonCard-head
        h3.comparisonCard-title
      ul.benefitsList
        li.benefit.item
          span.title
          span.value
            span.benefitText.is-value
    section.comparisonCard
      div.comparisonCard-head
        h3.comparisonCard-title
      p.comparisonCard-empty
`),
  comparisonWithoutPrices: lines(`
div.block.levelComparison.techevent
  div.tableContainer
    table.table
      thead.tableHeader
        tr.benefitHead
          th.benefitCol.cell
          th.benefitPlanCol.cell.level
          th.benefitPlanCol.cell.level
          th.benefitPlanCol.cell.level
      tbody
        tr.benefitRow
          th.benefitTitle.cell
            span.title
            span.description
          td.benefitValue.cell.level
            span.benefitText.is-value
          td.benefitValue.cell.level
            span.benefitText.is-value
          td.benefitValue.cell.level
            span.benefitText.is-missing
        tr.benefitRow
          th.benefitTitle.cell
            span.title
          td.benefitValue.cell.level
            span.benefitText.is-included
              svg.techeventIcon
          td.benefitValue.cell.level
            span.benefitText.is-missing
          td.benefitValue.cell.level
            span.benefitText.is-missing
  div.comparisonCards
    section.comparisonCard
      div.comparisonCard-head
        h2.comparisonCard-title
      ul.benefitsList
        li.benefit.item
          span.title
          span.value
            span.benefitText.is-value
        li.benefit.item
          span.title
          span.value
            span.benefitText.is-included
              svg.techeventIcon
    section.comparisonCard
      div.comparisonCard-head
        h2.comparisonCard-title
      ul.benefitsList
        li.benefit.item
          span.title
          span.value
            span.benefitText.is-value
    section.comparisonCard
      div.comparisonCard-head
        h2.comparisonCard-title
      p.comparisonCard-empty
`),
  fullPage: lines(`
div.wrapper
  div.sponsorProfile
    div
      div.sponsorTile.techevent.is-light
        span.sponsorTile-link
          span.sponsorTile-frame.is-measured
            img.sponsorTile-logo
    div.sponsorSummary
      p.sponsorLevelName
      h1.sponsor-name
      p.sponsorDescription
      div.sponsorText
        p
      div.sponsorLinks
        ul.social-networks
`),
  barePage: lines(`
div.wrapper
  div.sponsorProfile
    div.sponsorSummary
      h1.sponsor-name
`),
};
