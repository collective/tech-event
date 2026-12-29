# Changelog

<!-- You should *NOT* be adding new change log entries to this file.
     You should create a file in the news directory instead.
     For helpful instructions, please see:
     https://6.docs.plone.org/contributing/index.html#contributing-change-log-label
-->

<!-- towncrier release notes start -->

## 1.0.0 (2026-12-29)


### Breaking

- Remove the `/attendee-login` route and its one-time password form, which the backend no longer supports. @ericof [#48](https://github.com/collective/tech-event/issues/48)
- Show every sponsor logo at the same weight, centered, without the margins of its file, and on a background it reads on. Show the name of a sponsor without a logo. Rename `--techevent-sponsortile-background-main`, `-padding` and `-max-width` to `--techevent-sponsor-background`, `-padding` and `-width`; the old names work until the next release. Remove the other `--techevent-sponsortile-*` properties. @ericof [#82](https://github.com/collective/tech-event/issues/82)
- Redesign the schedule block: the height of each slot follows its duration, the rooms scroll when they don't fit, days with four or more rooms have a room filter, and small screens show a list. The block has new elements and classes, so a theme that styles `.timeslot`, `.row-header` or the `.sessionTile` of the grid needs the `--techevent-schedule-*` properties instead. Remove `ScheduleRoomHeaders`, `ScheduleTimeHeader` and `ScheduleTimeslot`. @ericof [#82](https://github.com/collective/tech-event/issues/82)
- Share one set of CSS properties between the components, with `--techevent-color-primary` for the main color. Rename `--techevent-schedule-color` to `--techevent-color-primary`, `--techevent-schedule-reverse-color` to `--techevent-color-on-primary`, `--techevent-sessionTile-background-color` and `--techevent-presenter-category-background-color` to `--techevent-color-quiet`, and `--techevent-slotInfo-color` to `--techevent-color-text-soft`. Until the next release, each old name still works in its own component, and only there: `--techevent-schedule-color` changes the schedule, and no longer the lightning talks or the slot tile. @ericof [#83](https://github.com/collective/tech-event/issues/83)
- Remove the CSS properties `--techevent-schedule-gap`, `--techevent-schedule-secondary-color`, `--techevent-schedule-border-color`, `--techevent-schedule-room-color`, `--techevent-session-track-background-color`, `--techevent-session-track-foreground-color`, `--techevent-sessionTile-color`, `--techevent-vocabulary-foreground-color`, `--techevent-presenter-category-color` and `--vocabulary-background-color`, and `--techevent-sponsorlevel-title-border-color` and `--techevent-sponsorlevel-title-before-background`, which had no effect. Use `--techevent-color-text` for the text and `--techevent-color-line` for the secondary color of the schedule. The add-on sets `--techevent-track-color` and `--techevent-on-track-color` on the tracks, the levels and the audience. @ericof [#83](https://github.com/collective/tech-event/issues/83)
- Redesign the session card and the pages of the sessions, the slots and the lightning talks. They have new elements and classes: a theme that styles `.sessionHeader`, `.sessionBody` or `.sessionData` in a card, `.track`, `.audience` or `.token` needs to follow. The pages no longer need the `contenttype-*` class of `body`. `SlotDate`, `SlotRoom`, `SessionLanguage` and `SessionPill` render list items. @ericof [#84](https://github.com/collective/tech-event/issues/84)
- Remove the `SlotTile` component, which nothing used, and the Sass mixins `pill` and `pillText`. @ericof [#84](https://github.com/collective/tech-event/issues/84)
- Redesign the tile and the page of a presenter. They have new elements and classes: a theme that styles `.profile`, `.presenter-labels`, `.presenterCategoryWrapper`, `.documentDescription` or the tabs of the activities needs to follow. The page no longer needs the `contenttype-presenter` class of `body`. @ericof [#85](https://github.com/collective/tech-event/issues/85)
- Replace the `PresenterCategory` component, which showed one role as an icon, with `PresenterCategories`, which lists them with their names. Remove the `Card` component, which only the page of a presenter used. @ericof [#85](https://github.com/collective/tech-event/issues/85)
- Redesign the blocks and the page of the sponsors. They have new elements and classes: a theme that styles `.sponsorLevel`, `.sponsor_title`, `.benefits.wrapper`, `.levelComparison.tableContainer`, `.sponsorText` or `.documentDescription` needs to follow. Remove the `SponsorLevel` component, the `extractAlignment` helper, and the alignment setting of the Sponsors Showcase block: a saved alignment has no effect. The button of a level without a text says **Sponsor Us**, and the alternative text of a logo is always the name of the sponsor. @ericof [#86](https://github.com/collective/tech-event/issues/86)
- Rename the CSS property `--techevent-sponsorlevel-border-color` to `--techevent-color-primary`: the old name works in the Sponsors Showcase block for one more release. Remove the other `--techevent-sponsorlevel-*` properties. Set `--techevent-color-text` in place of `--techevent-sponsorlevel-title-color`, and `--techevent-space` in place of the margins. Remove the Sass files of the sponsor blocks, and the mixins `layout-container-width`, `narrow-container-width`, `group-divider` and `ctaButton`. @ericof [#86](https://github.com/collective/tech-event/issues/86)
- The registration dialog, form and desk no longer use the components of Semantic UI, so their markup and classes changed. `TRANSITIONS` and `matches` moved from `ManageRegistrations` to `@plone-collective/techevent/helpers/registration`, and `theme/components/_registration.scss` is gone: its rules are in `@plone-collective/techevent/styles/registration.css`. @ericof [#87](https://github.com/collective/tech-event/issues/87)
- `DataGridList` renders rows with the classes `techeventRow*` instead of `olw-*`, and its add button is in `techeventRows-head` instead of `add-item-button-wrapper`, and `Schedule` no longer has the property `isEditMode`. @ericof [#88](https://github.com/collective/tech-event/issues/88)
- Remove the Sass files in `src/theme`, with their variables and mixins. The styles are in `@plone-collective/techevent/styles`, and Volto loads them once, before the theme. A project that changed the Sass variables to restyle the add-on must set the `--techevent-*` CSS properties instead. @ericof [#89](https://github.com/collective/tech-event/issues/89)
- Remove `getSlotIcon` and `slotCategoryIcons` from `helpers/icons`, the message `scheduleFilterByDay`, and the icons `beer.svg`, `github.svg` and `lunch.svg`, which nothing used. `slotIconKey` in `@plone-collective/techevent/helpers/icons` gives the icon of a slot. @ericof [#89](https://github.com/collective/tech-event/issues/89)


### Feature

- Show the picture and the bio of each presenter in the Schedule block, with two settings, **Show presenter picture** and **Show presenter description**, both off by default. A presenter without a picture shows initials, and a short session keeps the names only, so the text stays inside its tile. @ericof [#45](https://github.com/collective/tech-event/issues/45)
- Add the Event Registration block, a button that opens the registration form, or the visitor's registration, in a modal. Another add-on can replace the modal and the form through the component registry, as `TechEventRegistrationModal` and `TechEventRegistrationForm`. Add the `manage-registrations` route of an Attendees database, where organizers filter registrations, search them and check attendees in, with a **Manage registrations** button in the toolbar of the Attendees database; the `registration/verify` route for the confirmation email; and a view for a registration. When the event has tickets, the form asks for one, and registrations show it. Attendees, Attendee and Ticket have content type icons. New Attendees pages start with a title and the registration block. @ericof [#48](https://github.com/collective/tech-event/issues/48)
- Document the Schedule, Packages and Sponsors, Sponsors List, Package Benefits and Package Comparison blocks for the `@blocks-schema` endpoint, and read their sidebar schemas from the block configuration. @ericof [#53](https://github.com/collective/tech-event/issues/53)
- Support plain Volto: the add-on loads its own styles, uses the page container of the theme or of Volto, and adds the `grid` variation of the Listing block when the theme has none. Volto Light Theme is optional, and still supported. @ericof [#82](https://github.com/collective/tech-event/issues/82)
- Add the `TechEventIcon` component. The schedule draws the same icons as in Aurora. @ericof [#83](https://github.com/collective/tech-event/issues/83)
- Show the language of a session by its name, join the presenters by the rules of the language of the site, and never write on the color of a track, an audience or a level. A part without a value leaves no space. @ericof [#84](https://github.com/collective/tech-event/issues/84)
- Show open spaces as cards in the grid of a Listing block, as the other sessions. Set the smallest width of a card with `--techevent-session-card-min-width`. @ericof [#84](https://github.com/collective/tech-event/issues/84)
- Show each role of a presenter with its name beside its icon, in listings too. The name was in a popup that the keyboard could not reach. A presenter without a photo shows the initials, and `PresenterTile` has a small form, `isCompact`. Set the width of the photo with `--techevent-presenter-photo-width`. @ericof [#85](https://github.com/collective/tech-event/issues/85)
- Add three layouts to the Sponsors Showcase block: a wall, the first level featured, and a strip of logos. The block can show only some of the levels, and a link beside its title. A saved block shows as a wall. @ericof [#86](https://github.com/collective/tech-event/issues/86)
- Show the level, the logo, the name and the text of a sponsor side by side on its page. @ericof [#86](https://github.com/collective/tech-event/issues/86)
- Show the price of a level with its button in the Sponsor Level block, and the prices in the Level Comparison block. On a narrow page, the comparison shows a card for each level. @ericof [#86](https://github.com/collective/tech-event/issues/86)
- Redesign the registration: a clear text and action for each state of the block, form errors that say how to correct each field and keep the text, states with an icon and a name, a question in place before cancelling, and a registration desk that works on a phone and with a keyboard. @ericof [#87](https://github.com/collective/tech-event/issues/87)
- A block that has nothing to show now tells an editor what is missing, and shows nothing to visitors. The days of the schedule block show as full dates in its settings. @ericof [#88](https://github.com/collective/tech-event/issues/88)
- The lists of the event settings, such as the tracks, now work with the keyboard alone: a row opens with a button, a screen reader hears the new position of a row that moves, and the focus stays in the list after a removal. @ericof [#88](https://github.com/collective/tech-event/issues/88)
- Describe the Grid of the Listing block for agents and tools, in the `@blocks-schema` endpoint, and correct the descriptions of the blocks of the schedule, the registration and the sponsors. @ericof [#94](https://github.com/collective/tech-event/issues/94)


### Bugfix

- Limit the styles of the card to the presenter page, so they no longer change the cards of the theme. @ericof [#82](https://github.com/collective/tech-event/issues/82)
- Show the dates and the times in the language of the site. They were always in Portuguese. @ericof [#83](https://github.com/collective/tech-event/issues/83)
- Show the session cards with their right height on a phone, with Volto Light Theme. @ericof [#84](https://github.com/collective/tech-event/issues/84)
- Give each session page one `h1`, its title. It was a `div`. @ericof [#84](https://github.com/collective/tech-event/issues/84)
- Show the page of a session whose video isn't on YouTube. It failed to render. @ericof [#84](https://github.com/collective/tech-event/issues/84)
- Translate the label of the activities of a presenter, and give their tabs the primary color of the event. @ericof [#85](https://github.com/collective/tech-event/issues/85)
- Give the page of a presenter one `h1`, the name. It was an `h2`. @ericof [#85](https://github.com/collective/tech-event/issues/85)
- Give the page of a sponsor with a logo an `h1`, the name. It had none. @ericof [#86](https://github.com/collective/tech-event/issues/86)
- Keep the level comparison inside the page on a phone. It was wider than the screen. @ericof [#86](https://github.com/collective/tech-event/issues/86)
- Say in words whether a level includes a benefit, for screen readers, translate the messages of the sponsor blocks, and don't show the raw error when the sponsors can't load. @ericof [#86](https://github.com/collective/tech-event/issues/86)
- The registration desk now says when an action fails, and keeps the place in the list after each action. @ericof [#87](https://github.com/collective/tech-event/issues/87)
- The registration deadline now shows its time, and after logging in from the registration block the visitor is back on the page of the block. @ericof [#87](https://github.com/collective/tech-event/issues/87)
- Dropping a row outside its list no longer throws an error. @ericof [#88](https://github.com/collective/tech-event/issues/88)
- The schedule no longer shows “Schedule Edit Mode” in the editor. @ericof [#88](https://github.com/collective/tech-event/issues/88)
- Use a customized `blockSchema` of the Event Registration block in its sidebar too, and show the validation errors of its fields there. @ericof [#94](https://github.com/collective/tech-event/issues/94)
- Show an anonymous visitor what happens next after registering, in place of a registration code the answer no longer has. The same text shows for a new address and for one that is already registered. @ericof [#97](https://github.com/collective/tech-event/issues/97)


### Internal

- Upgrade `@plonegovbr/volto-social-media` to 3.1.0. @ericof [#55](https://github.com/collective/tech-event/issues/55)
- Move the add-on to `packages/volto-techevent`, and the Volto project to `volto/`, which installs it from the workspace of the repository. @ericof [#57](https://github.com/collective/tech-event/issues/57)
- Give the stories of the sidebar forms a real store, as the form needs one. @ericof [#86](https://github.com/collective/tech-event/issues/86)
- Remove the dependencies `react-animate-height` and `uuid`. `make storybook-build` now writes the Storybook of Volto in the one of Aurora, and `make storybook-test` tests the stories of both. @ericof [#89](https://github.com/collective/tech-event/issues/89)
- Keep the settings of the blocks in a file that the reference pages read, compared with the registry by the tests. @ericof [#90](https://github.com/collective/tech-event/issues/90)
- Read the schedule icons from the core package, which both frontends share. @ericof 
- Upgrade Volto to 19.9.0, and keep webpack on Volto's catalog so Storybook builds with a single webpack. @ericof 

## 1.0.0-beta.5 (2026-10-28)


### Feature

- Add icons for all content types of the add-on, shown in the toolbar, folder contents and object browser. @ericof [#41](https://github.com/collective/tech-event/issues/41)


### Bugfix

- Extend the schedule grid to the latest end time of the day, so a long session that ends after the last slot keeps all its rows. @ericof [#31](https://github.com/collective/tech-event/issues/31)
- Link the presenter picture to the presenter page, like the presenter name. @ericof [#42](https://github.com/collective/tech-event/issues/42)
- Show the right icon in the schedule block for slots in the Slot and Meeting categories, and for Meetings, instead of the coffee-break icon. @ericof [#43](https://github.com/collective/tech-event/issues/43)
- Show Breaks and Meetings in the schedule block with the slot tile, like other slots, instead of the session tile. @ericof 


### Internal

- Split the day schedule into smaller components, move its grid logic to a tested helper, and type the days of the `@schedule` service as the backend returns them. @ericof 

## 1.0.0-beta.4 (2026-10-20)

No significant changes.


## 1.0.0-beta.3 (2026-10-14)

No significant changes.


## 1.0.0-beta.2 (2026-10-13)


### Breaking

- Require Volto 19.5 or later, and stop depending on @kitconcept/volto-light-theme: projects that use it register the theme in their own volto.config.js. Use @plonegovbr/volto-social-media 3.0.0. @ericof [#32](https://github.com/collective/tech-event/issues/32)


### Feature

- Add Storybook stories for every component, published with the documentation. @ericof [#32](https://github.com/collective/tech-event/issues/32)


### Bugfix

- Fix crashes in the sponsor level comparison and the presenter category, show edit mode in the schedule block, show the configured label on the attendee login button, and return an empty map for an unknown vocabulary in useVocabularyColors. @ericof [#32](https://github.com/collective/tech-event/issues/32)


### Internal

- Update the translation catalogs. @ericof [#32](https://github.com/collective/tech-event/issues/32)
- Align the frontend with the cookieplone monorepo add-on template: pnpm 10, Vitest, the typecheck, i18n and storybook-build targets, and a shipped tsconfig.json that maps only the add-on itself. @ericof [#32](https://github.com/collective/tech-event/issues/32)
- Add TypeScript types to the components, hooks and configuration, so the add-on passes make typecheck. @ericof [#32](https://github.com/collective/tech-event/issues/32)


### Documentation

- Rewrite the README published on npm, with installation, the theme note, the blocks and views, and the development commands. @ericof [#32](https://github.com/collective/tech-event/issues/32)


### Tests

- Test every component, hook, helper, reducer, action and configuration step with Vitest, and fail the suite when a component lacks a test or a story. @ericof [#32](https://github.com/collective/tech-event/issues/32)

## 1.0.0-beta.1 (2025-10-16)

### Internal

- Update package metadata. @ericof 

### Documentation

- Update README file. @ericof 

## 1.0.0-alpha.23 (2025-10-08)

## 1.0.0-alpha.22 (2025-09-20)

### Bugfix

- Add time indication for all slots in a Schedule block. @ericof [#22](https://github.com/collective/tech-event/issue/22)

## 1.0.0-alpha.21 (2025-09-16)

### Feature

- Change to show rooms on every schedule slot @datakurre [#21](https://github.com/collective/tech-event/issue/21)

### Bugfix

- Fix to not hide Keynote presenters on schedule. @datakurre [#20](https://github.com/collective/tech-event/issue/20)

## 1.0.0-alpha.20 (2025-09-15)

### Bugfix

- Fix issue where search facet dropdown opens behind SessionTile @datakurre [#17](https://github.com/collective/tech-event/issue/17)
- Fix issue where schedule row icons were rendered outside the viewport @datakurre [#18](https://github.com/collective/tech-event/issue/18)
- Restore gaps between slots on Schedule after CSS grid refactoring @datakurre [#19](https://github.com/collective/tech-event/issue/19)

## 1.0.0-alpha.19 (2025-09-09)

### Feature

- Refactor schedule to use CSS grid layout @datakurre [#14](https://github.com/collective/tech-event/issue/14)
- Register session view for open space content @datakurre [#16](https://github.com/collective/tech-event/issue/16)

### Bugfix

- Fix SessionTrack component to display all selected tracks @datakurre [#15](https://github.com/collective/tech-event/issue/15)

## 1.0.0-alpha.18 (2025-08-27)

### Feature

- Style fixes for mobile. @ericof 

### Bugfix

- Do not display slot date if start or end date are null. @ericof 

## 1.0.0-alpha.17 (2025-08-21)

## 1.0.0-alpha.16 (2025-08-19)

### Feature

- Add /attendee-login to allow Attendees to request to mail them their current TOTP for login. @datakurre [#7](https://github.com/collective/tech-event/issue/7)

## 1.0.0-alpha.15 (2025-08-15)

## 1.0.0-alpha.14 (2025-08-14)

### Feature

- Add state-{review_state} class name into sessionTile. @datakurre [#4](https://github.com/collective/tech-event/issue/4)

## 1.0.0-alpha.13 (2025-08-08)

### Feature

- Display list of presentations and video to the LightningTalks content type. @ericof 

### Bugfix

- Fix Schedule block when used with more than 1 room. @ericof 

## 1.0.0-alpha.12 (2025-08-05)

### Bugfix

- Check if `text` is set before trying to display it. @ericof 
- Fix SponsorTile styles to always keep the 4:3 ratio and display the whole logo. @ericof 

## 1.0.0-alpha.11 (2025-08-01)

### Feature

- Display video in Session types if available. @ericof 
- List Files, Images and Links inside a Session. @ericof 
- Style fixes to Sponsor Tile. @ericof 

## 1.0.0-alpha.10 (2025-07-31)

### Bugfix

- Fix a bug in SessionPresenters component where links were not working. @ericof 

## 1.0.0-alpha.9 (2025-07-16)

### Feature

- Schedule block now supports multiple rooms. @ericof 

## 1.0.0-alpha.8 (2025-07-16)

## 1.0.0-alpha.7 (2025-07-16)

### Bugfix

- Fix tutorial view. @ericof [#1](https://github.com/collective/tech-event/issue/1)
- Small style fixes. @ericof 

### Internal

- Upgrade @plonegovbr/volto-social-media to version 2.0.0-alpha.6. @ericof 

## 1.0.0-alpha.6 (2025-06-27)

### Feature

- Add styles to sponsor view. @ericof 
- Fix color for presenter tile title and social network. @ericof 
- Improve Sponsor blocks styles. @ericof 

## 1.0.0-alpha.5 (2025-05-27)

## 1.0.0-alpha.4 (2025-05-27)

### Feature

- Implements PresenterGridItem to be used with listing blocks when displaying Presenter information. @ericof 
- Implements SessionGridItem to be used with listing blocks when displaying Session (Keynote, Talk, Tutorial) content types. @ericof 
- Implements SessionTile component, used in listings of Session content types. @ericof 
- Implements view component (SessionView) used for Keynote, Talk and Training content types. @ericof 
- Improvements to PresenterView. @ericof 
- Support color labels for Audience, Level, Track information. @ericof 

## 1.0.0-alpha.3 (2025-05-25)

### Feature

- Added Brazilian Portuguese translation. @ericof 

## 1.0.0-alpha.2 (2025-05-23)

## 1.0.0-alpha.1 (2025-05-23)

### Feature

- Initial release. @ericof
