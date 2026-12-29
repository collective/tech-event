# Change log

<!-- You should *NOT* be adding new change log entries to this file.
     You should create a file in the news directory instead.
     For helpful instructions, please see:
     https://6.docs.plone.org/contributing/index.html#contributing-change-log-label
-->

<!-- towncrier release notes start -->
## 1.0.0 (2026-12-29)

### collective.techevent


#### Breaking changes:

- Remove the dependency on `Products.membrane`: an Attendee is now a registration linked to an account, not a user. The one-time password login and the `users` extra are gone, and the attendee registration profile no longer creates an `attendees` folder. Uninstall Products.membrane before upgrading. @ericof [#48](https://github.com/collective/tech-event/issues/48)
- Drop Plone 6.1: the add-on supports Plone 6.2 only, and the test matrix runs on Plone 6.2 alone. @ericof [#57](https://github.com/collective/tech-event/issues/57)
- Move the example content to the demo project of the backend, and apply it with the `demo:volto` profile instead of `collective.techevent:demo`, which the add-on no longer ships. Sites that applied `collective.techevent:demo` must apply `demo:volto` from the demo project. @ericof 


#### New features:

- Send the bio and the picture scales of each presenter in the `@schedule` sessions; a bio that is private to the visitor is sent as `null`. @ericof [#45](https://github.com/collective/tech-event/issues/45)
- Add attendee self-registration, for logged-in users with any authentication plugin and, when allowed, anonymous visitors who confirm their email address. Each event opts in with an Attendees database, which has a registration prefix, a confirmation policy, a registration deadline that ends registration even while the database is open, and a created, open and closed workflow. The database is a page with blocks that starts with the registration block, so it is the registration page of the event; once opened, it is public and shows in the navigation, also after it is closed, but only organizers can list its registrations. An event can offer tickets by adding Ticket items to its Attendees database, each with an optional period of availability: registrants then choose one, and each Attendee holds it. Registrations are named with codes such as `PYC26-7KQ3M9XD`, move through the pending, registered, attended and cancelled states, and are handled by the new `@registration` endpoint on the event root and `@attendees` endpoint on the Attendees database. @ericof [#48](https://github.com/collective/tech-event/issues/48)
- Spanish translations added [#49](https://github.com/collective/tech-event/issues/49)
- Measure the logo of each sponsor when it is saved: where its artwork is inside transparent or white margins, and whether it reads on white, grey or black. Add the **Logo background** field to the Sponsor, to choose it by hand. Add `sponsor_logo` to the sponsors, and `price` to the levels, in the `@sponsors` endpoint. @ericof [#82](https://github.com/collective/tech-event/issues/82)
- Send the roles of a presenter in listings, as `categories`. The `presenter_categories` metadata column holds them, which the upgrade step to 1011 adds. @ericof [#85](https://github.com/collective/tech-event/issues/85)


#### Bug fixes:

- Fix deleting a Presenter that a session references, and deleting a Tech Event whose sessions have presenters. Both raised `AttributeError` and deleted nothing. The summary of a session whose presenter was deleted no longer fails either. @ericof [#38](https://github.com/collective/tech-event/issues/38)
- Fix adding content inside a session whose audience or level is empty. The session summary now returns an empty list for these fields, instead of a value that broke the response with a 500. @ericof [#47](https://github.com/collective/tech-event/issues/47)
- Send the room of an open space with its name in listings, as for the other sessions. It was missing. @ericof [#84](https://github.com/collective/tech-event/issues/84)
- Fix the upgrade of the attendee registration to 1001 on a site with several events: an Attendees database outside of every event now takes its registration prefix from the ID of its parent. @ericof [#92](https://github.com/collective/tech-event/issues/92)
- Apply the event settings at once when the add-on is installed or when the support for multiple events changes. Content imported right after the installation no longer loses the tracks, levels, audiences and rooms of its sessions. @ericof [#93](https://github.com/collective/tech-event/issues/93)
- Keep the schedule and the listings working when a session has a room that is private or deleted, or a track, level or audience that the event no longer has. The value is left out, where the request failed with an error 500 before. @ericof [#95](https://github.com/collective/tech-event/issues/95)
- Stop telling anonymous visitors whether an email address is already registered. A registration with such an address gets the same answer as a new one, and the owner of the address gets an email saying there is already a registration for the event. The answer to an anonymous registration leaves out the registration code, which arrives by email. Logged-in users keep their specific messages. @ericof [#97](https://github.com/collective/tech-event/issues/97)
- Fix adding Presenters, Venues and a SponsorsDB inside a Tech Event when multiple events are enabled. Nobody, not even a Manager, could add them. New Tech Events now grant these permissions, and so does enabling multiple events; the upgrade step to 1009 grants them on existing Tech Events. @ericof 
- Rename the empty `__init__py` of the sponsors content package to `__init__.py`, so the package is a regular one. @ericof 


#### Internal:

- Upgrade `plonegovbr.socialmedia` to 3.1.0. @ericof [#55](https://github.com/collective/tech-event/issues/55)
- Move the add-on to `packages/collective-techevent`, with its own changelog and towncrier configuration, and `backend/` to a uv app that installs it. @ericof [#57](https://github.com/collective/tech-event/issues/57)
- Upgrade the backend to Plone 6.2.4, the release the add-on is tested and released on. @ericof 


#### Documentation:

- Fix the broken screenshots in the README. @ericof

### @plone-collective/techevent


#### Breaking

- `benefitValue` and `benefitRows` return a value with a `kind`, `included`, `value` or `missing`, and a `text`, so that each add-on translates it. They returned a text with `✅`. Add `levelComparison`, with the levels, the benefits and the prices to compare. @ericof [#86](https://github.com/collective/tech-event/issues/86)


#### Feature

- Add the picture and the bio of a presenter to the types of the schedule, and the styles of the presenter list in a session tile, shared by the Volto and Aurora add-ons. @ericof [#45](https://github.com/collective/tech-event/issues/45)
- Add the core package `@plone-collective/techevent`, with the types and the helpers shared by the Volto and Aurora add-ons of the tech event. @ericof [#57](https://github.com/collective/tech-event/issues/57)
- Add the layout of a day of the schedule, to the minute, and the stylesheet of the schedule block, `styles/schedule.css`, for both add-ons. They replace the helpers of the grid of 15 minutes. @ericof [#82](https://github.com/collective/tech-event/issues/82)
- Add the frame of a sponsor logo, `helpers/sponsorLogo`, and the stylesheet of the sponsor tiles, `styles/sponsors.css`, for both add-ons. @ericof [#82](https://github.com/collective/tech-event/issues/82)
- Add `formatSlotDate`, for the day and the times of a slot in the language of the site. `formatHour` takes the language too. @ericof [#83](https://github.com/collective/tech-event/issues/83)
- Add `styles/tokens.css`, with the CSS properties that every component shares. The other styles need it, and the class `techevent` on the root element of each component. Add `helpers/colors`, with the text color that reads on a track, and `helpers/iconPaths`, with the icons of both add-ons. @ericof [#83](https://github.com/collective/tech-event/issues/83)
- Add `styles/sessions.css`, for the session card and the pages of the sessions, the slots and the lightning talks. Add `helpers/sessions`, with the names of the languages, the lists of presenters, and the color of a session. @ericof [#84](https://github.com/collective/tech-event/issues/84)
- Add `styles/presenters.css`, for the tile and the page of a presenter, `styles/listing.css`, for the grid of a Listing block, and `helpers/presenters`, with the initials of a name, the names and the icons of the roles, and the social networks that have an address. @ericof [#85](https://github.com/collective/tech-event/issues/85)
- Add `helpers/sponsorsShowcase`, which decides what each layout of the sponsors showcase shows, and `styles/showcase.css`, with its styles. `styles/sponsors.css` has the styles of the sponsor level, the benefits, the level comparison and the page of a sponsor. `styles/editor.css` has the message of an empty block. @ericof [#86](https://github.com/collective/tech-event/issues/86)
- Give `logoFrame` the shape of the tile as a second argument, `4 / 3` by default. @ericof [#86](https://github.com/collective/tech-event/issues/86)
- Add the logic that both add-ons share for the registration: the states of the registration block in `helpers/registrationBlock`, and the check of the form, the transitions and the search of the registration desk in `helpers/registration`. @ericof [#87](https://github.com/collective/tech-event/issues/87)
- Add `styles/registration.css`, with the registration block, its dialog and form, the page of a registration and the registration desk. The states read the `--techevent-color-success`, `--techevent-color-info`, `--techevent-color-warning` and `--techevent-color-danger` properties. @ericof [#87](https://github.com/collective/tech-event/issues/87)
- Add the styles of the lists of the editor to `styles/editor.css`, `formatFullDay` to `helpers/scheduleLayout`, `rowColor`, `openAfterRemoval` and `titleInSentence` to `helpers/dataGrid`, and `isFilteredOut` to the answer of `showcase`. @ericof [#88](https://github.com/collective/tech-event/issues/88)
- Add `styles/volto.css`, with the rules that only the Volto add-on needs: the width and the title of the schedule block, the cards of a listing in Volto Light Theme, and the values of the alignment widget. @ericof [#89](https://github.com/collective/tech-event/issues/89)
- Add the helper that joins the benefits of a page with the benefits of the event, which both frontends use. @ericof 
- Add the helpers that read the event root of a content item and the `@sponsors` endpoint, which both frontends use. @ericof 
- Add the schedule helpers to the core package: the grid of the days, the rooms and the timeline of a schedule, with the icon key of each slot. @ericof 


#### Bugfix

- Show all of a sponsor logo without measures, also with a theme that crops the images of a page. @ericof [#82](https://github.com/collective/tech-event/issues/82)
- `createRow` now works on a page without HTTPS, where the browser makes no UUID. @ericof [#88](https://github.com/collective/tech-event/issues/88)
- The session facts, such as the date and the room, follow `--techevent-color-text-soft`, the new name of `--techevent-slotInfo-color`. @ericof [#89](https://github.com/collective/tech-event/issues/89)


#### Internal

- Describe the settings of a block for the reference pages, in the helpers that the tests of both add-ons share. @ericof [#90](https://github.com/collective/tech-event/issues/90)
- Make the registration code optional in the registration types, since the answer to an anonymous registration has none. @ericof [#97](https://github.com/collective/tech-event/issues/97)
- Make the core package independent of `@plone/types`, which the Volto and Aurora frontends install in different versions. @ericof 


#### Documentation

- Fix the broken screenshots in the README. @ericof

### @plone-collective/volto-techevent


#### Breaking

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


#### Feature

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


#### Bugfix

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


#### Internal

- Upgrade `@plonegovbr/volto-social-media` to 3.1.0. @ericof [#55](https://github.com/collective/tech-event/issues/55)
- Move the add-on to `packages/volto-techevent`, and the Volto project to `volto/`, which installs it from the workspace of the repository. @ericof [#57](https://github.com/collective/tech-event/issues/57)
- Give the stories of the sidebar forms a real store, as the form needs one. @ericof [#86](https://github.com/collective/tech-event/issues/86)
- Remove the dependencies `react-animate-height` and `uuid`. `make storybook-build` now writes the Storybook of Volto in the one of Aurora, and `make storybook-test` tests the stories of both. @ericof [#89](https://github.com/collective/tech-event/issues/89)
- Keep the settings of the blocks in a file that the reference pages read, compared with the registry by the tests. @ericof [#90](https://github.com/collective/tech-event/issues/90)
- Read the schedule icons from the core package, which both frontends share. @ericof 
- Upgrade Volto to 19.9.0, and keep webpack on Volto's catalog so Storybook builds with a single webpack. @ericof

### @plone-collective/aurora-techevent


#### Breaking

- The registration dialog, form and desk no longer use the components of Quanta, so their markup and classes changed. `TRANSITIONS` and `matches` moved from `ManageRegistrations`, and `validateRegistration` from `RegistrationForm`, where it is now `invalidFields`, to `@plone-collective/techevent/helpers/registration`. @ericof [#87](https://github.com/collective/tech-event/issues/87)
- `useEventRootUrl` now returns the URL with whether it is known, `loadEventDays` is gone from `EventDaysWidget`, and `DataGridList` renders rows with the classes `techeventRow*`. @ericof [#88](https://github.com/collective/tech-event/issues/88)
- Remove `styles/components.css`, with the style of the list of social networks. The styles of the add-on are in `@plone-collective/techevent/styles`, and `styles/content.css` only imports them. @ericof [#89](https://github.com/collective/tech-event/issues/89)


#### Feature

- Show the picture and the bio of each presenter in the Schedule block, with two settings, **Show presenter picture** and **Show presenter description**, both off by default. A presenter without a picture shows initials, and a short session keeps the names only, so the text stays inside its tile. @ericof [#45](https://github.com/collective/tech-event/issues/45)
- Add the Aurora add-on `@plone-collective/aurora-techevent`, the Aurora frontend of the tech event, with the Aurora app `aurora/` that develops it. @ericof [#59](https://github.com/collective/tech-event/issues/59)
- Add the styles of the add-on, in `styles/content.css`: the schedule block looks as in Volto, with a tab per day, and the listings, the views, the sponsors and the registration have the styles of the Volto add-on. @ericof [#82](https://github.com/collective/tech-event/issues/82)
- Show the sponsor logos as the Volto add-on does, without the margins of their files and on a background they read on. @ericof [#82](https://github.com/collective/tech-event/issues/82)
- Use the CSS properties that the Volto add-on uses, such as `--techevent-color-primary`, so one set of values themes both add-ons. @ericof [#83](https://github.com/collective/tech-event/issues/83)
- Add the `TechEventIcon` component. The schedule draws the same icons as in Volto. @ericof [#83](https://github.com/collective/tech-event/issues/83)
- Redesign the session card and the pages of the sessions, the slots and the lightning talks, with the same markup and styles as in Volto. The language of a session shows by its name. @ericof [#84](https://github.com/collective/tech-event/issues/84)
- Add the **Grid** variation to the Listing block, as in Volto. A listing that Volto saved with it now shows the photo and the roles of the presenters, and the sessions as cards. It showed the titles only. @ericof [#85](https://github.com/collective/tech-event/issues/85)
- Redesign the tile and the page of a presenter, with the same markup and styles as in Volto. Each role has an icon, and a presenter without a photo shows the initials. @ericof [#85](https://github.com/collective/tech-event/issues/85)
- Add three layouts to the Sponsors Showcase block: a wall, the first level featured, and a strip of logos, with the settings, the markup and the styles of the Volto block. Add the `sponsorLevels` widget, which chooses the levels to show. @ericof [#86](https://github.com/collective/tech-event/issues/86)
- Show the price of a level in the Sponsor Level block and in the Level Comparison block, and redesign the benefits, the comparison and the page of a sponsor, as in Volto. @ericof [#86](https://github.com/collective/tech-event/issues/86)
- Redesign the registration: a clear text and action for each state of the block, form errors that say how to correct each field and keep the text, states with an icon and a name, a question in place before cancelling, and a registration desk that works on a phone and with a keyboard. A visitor who must log in gets a link to the login page. @ericof [#87](https://github.com/collective/tech-event/issues/87)
- A block that has nothing to show now tells an editor what is missing, and shows nothing to visitors. The days of the schedule block show as full dates in its settings. @ericof [#88](https://github.com/collective/tech-event/issues/88)
- The lists of the event settings, such as the tracks, now have a handle, the color of each row and full names for their buttons. A screen reader hears the new position of a row that moves, and the focus stays in the list after a removal. @ericof [#88](https://github.com/collective/tech-event/issues/88)
- Describe the blocks, and the Grid of the Listing block, for agents and tools: the `@blocks-schema` endpoint now returns their documentation, as in Volto. Sponsor Level and Level Benefits are marked as blocks for a sponsor level only. @ericof [#94](https://github.com/collective/tech-event/issues/94)
- Add the level comparison block to the Aurora add-on, a table of the benefits of the levels the navigation shows. @ericof 
- Add the schedule block to the Aurora add-on, with the days, the rooms and the sessions of the event, laid out as the Volto block does. @ericof 
- Add the sponsor level and the level benefits blocks to the Aurora add-on, with the data of the Volto blocks. @ericof 
- Add the sponsors showcase block to the Aurora add-on, with the sponsor levels of the event from its `@sponsors` endpoint. @ericof 


#### Bugfix

- Show the dates and the times in the language of the site. They were always in Portuguese. @ericof [#83](https://github.com/collective/tech-event/issues/83)
- Show the colors of the tracks, the levels and the audience on every page. Aurora serves the pages without the event settings, so the add-on asks its server for the colors, once for each page. @ericof [#83](https://github.com/collective/tech-event/issues/83)
- Make the text of the sponsorship button readable. The color of links won over its own. @ericof [#84](https://github.com/collective/tech-event/issues/84)
- Keep the page of a presenter away from the edge of the screen on a phone. @ericof [#85](https://github.com/collective/tech-event/issues/85)
- Translate the messages of the sponsor blocks, and don't show the raw error when the sponsors can't load. @ericof [#86](https://github.com/collective/tech-event/issues/86)
- Show the price, the sponsors and the benefits of a level on its page. Plone Aurora gives a block only its settings, so the Sponsor Level and the Level Benefits blocks did not know which level they were on. @ericof [#86](https://github.com/collective/tech-event/issues/86)
- The page that confirms an email address and the registration desk now have the layout, the styles and the scripts of the site. They had none, so neither did anything. @ericof [#87](https://github.com/collective/tech-event/issues/87)
- The registration desk now runs its actions, keeps the message of one that fails, and links each code to its page. In the browser it sent whole addresses instead of paths. @ericof [#87](https://github.com/collective/tech-event/issues/87)
- The blocks now find their event in the editor, and the settings “Filter by Day” and “Levels to show” list the days and the levels of the event there. Both were empty. @ericof [#88](https://github.com/collective/tech-event/issues/88)
- The arrow keys now move the cursor in a field of a row, instead of the focus. @ericof [#88](https://github.com/collective/tech-event/issues/88)
- “Display Headline?” no longer shows as selected in the settings of a schedule block that doesn't number its days. @ericof [#88](https://github.com/collective/tech-event/issues/88)
- Show an anonymous visitor what happens next after registering, in place of a registration code the answer no longer has. The same text shows for a new address and for one that is already registered. @ericof [#97](https://github.com/collective/tech-event/issues/97)
- Show the picture of an item that refers to an image elsewhere on the site, such as the preview image of a sponsor level. The address was built from the item, which doesn't hold the image. @ericof [#101](https://github.com/collective/tech-event/issues/101)
- Link the sessions, the presenters and the sponsors of the Schedule and sponsor blocks to their pages in Aurora, and read the sponsor logos through Aurora. In the browser, they led to the address of the backend. @ericof 


#### Internal

- Require Plone Aurora 1.0.0-alpha.40. @ericof [#81](https://github.com/collective/tech-event/issues/81)
- Remove the dependency `@plone/components`, which nothing used. @ericof [#89](https://github.com/collective/tech-event/issues/89)
- Keep the settings of the blocks in a file that the reference pages read, compared with the registry by the tests. @ericof [#90](https://github.com/collective/tech-event/issues/90)


#### Documentation

- Fix the broken screenshots in the README. @ericof 


#### Tests

- Load the styles of the add-on in the Storybook, so its accessibility checks see the real colors. @ericof [#84](https://github.com/collective/tech-event/issues/84)

### Project


#### Breaking

- Drop Plone 6.1 and move the repository to Plone 6.2.4 and Volto 19.9.0. @ericof [#57](https://github.com/collective/tech-event/issues/57)
- The answer to an anonymous registration on `@registration` no longer has the `code`: the visitor reads it in the email instead. The answer to a logged-in user keeps it. @ericof [#97](https://github.com/collective/tech-event/issues/97)


#### Feature

- Add the Aurora app `aurora/` and the Aurora add-on `@plone-collective/aurora-techevent`, with the content of the tech event in Plone Aurora. @ericof [#59](https://github.com/collective/tech-event/issues/59)
- Run the local Docker stack with the Volto or the Aurora frontend, or both, through a Compose profile for each one, with the hostnames and the versions read from the environment. @ericof 


#### Bugfix

- Give the Aurora frontend example content of its own, stored the way Aurora stores its pages: `demo:aurora` imports its own folder as it is, and `make backend-update-example-content` exports the `volto` and `aurora` sites into their folders. Before, the Aurora pages were a converted copy of the Volto content, and some of them lacked their texts and listings. @ericof [#101](https://github.com/collective/tech-event/issues/101)


#### Internal

- Upgrade Volto to 19.6.1 and pin webpack to Volto's catalog so Storybook builds with a single webpack. @ericof [#53](https://github.com/collective/tech-event/issues/53)
- Upgrade `plonegovbr.socialmedia` to 3.1.0 in the documentation lock file. @ericof [#55](https://github.com/collective/tech-event/issues/55)
- Move the repository to the repoplone 2 layout: the add-ons live in `packages/`, `backend/` and `volto/` are apps, and `repository.toml` is spec 2. @ericof [#57](https://github.com/collective/tech-event/issues/57)
- Publish the Python and Node packages through trusted publishing, with repoplone and the `release` environment, instead of stored tokens. The documentation and the Storybooks are one GitHub Pages site, deployed from one job. @ericof [#58](https://github.com/collective/tech-event/issues/58)
- Upgrade the Aurora app to Plone Aurora 1.0.0-alpha.40. @ericof [#81](https://github.com/collective/tech-event/issues/81)
- Run the acceptance tests of the Volto add-on on plain Volto too, and add `make volto-start-plain`. @ericof [#82](https://github.com/collective/tech-event/issues/82)
- Add a test that fails when a block has no page, no screenshot or a setting that its page doesn't explain, and a lightning talks slot, a presenter without a photo and two made-up sponsors to the example content. @ericof [#90](https://github.com/collective/tech-event/issues/90)
- Asked for the release approval once per release instead of once per package: `release.yml` builds every package first, then publishes them all from one job. @ericof [#103](https://github.com/collective/tech-event/issues/103)
- Group the minor and patch updates of Dependabot for the Aurora app, leave out the major versions that Plone Aurora decides, and stop the npm updates of the Volto app, which fail without the Volto checkout. @ericof 
- Move the example content of the add-on into the demo project of the backend, with a Volto profile. @ericof 
- Start the Aurora app on port 3100, the port of its Vite configuration, and document how to start each frontend. @ericof 


#### Documentation

- Document attendee registration, with tickets: a how-to guide, the `@registration` and `@attendees` endpoints, the Attendees content types, and the upgrade from Products.membrane. @ericof [#48](https://github.com/collective/tech-event/issues/48)
- Add a reference page for each block with its settings, stored data and screenshots in Volto and Aurora, a page for the CSS properties, and new screenshots of every page. @ericof [#90](https://github.com/collective/tech-event/issues/90)
- Add an upgrade guide for sites on 1.0.0b5 or earlier, with its facts in a JSON file for scripts and other tools. @ericof [#91](https://github.com/collective/tech-event/issues/91)
- Describe the Aurora frontend and the current folders of the repository in the README, and correct its badge and its commands for the documentation. @ericof
## 1.0.0b5 (2026-10-28)

### collective.techevent


#### Bug fixes:

- Split whole day trainings around the breaks inside them in `@schedule`, so a training with lunch in the middle shows a morning and an afternoon block that do not overlap the lunch. @ericof [#31](https://github.com/collective/tech-event/issues/31)



### @plone-collective/volto-techevent


#### Feature

- Add icons for all content types of the add-on, shown in the toolbar, folder contents and object browser. @ericof [#41](https://github.com/collective/tech-event/issues/41)


#### Bugfix

- Extend the schedule grid to the latest end time of the day, so a long session that ends after the last slot keeps all its rows. @ericof [#31](https://github.com/collective/tech-event/issues/31)
- Link the presenter picture to the presenter page, like the presenter name. @ericof [#42](https://github.com/collective/tech-event/issues/42)
- Show the right icon in the schedule block for slots in the Slot and Meeting categories, and for Meetings, instead of the coffee-break icon. @ericof [#43](https://github.com/collective/tech-event/issues/43)
- Show Breaks and Meetings in the schedule block with the slot tile, like other slots, instead of the session tile. @ericof 


#### Internal

- Split the day schedule into smaller components, move its grid logic to a tested helper, and type the days of the `@schedule` service as the backend returns them. @ericof 



### Project

No significant changes.




## 1.0.0b4 (2026-10-20)

### collective.techevent


#### Bug fixes:

- Fix the `@schedule` endpoint on sites with multiple tech events. It now lists only the slots inside the event it is called on, instead of every slot in the site, and no longer fails when slots exist outside any event. @ericof [#36](https://github.com/collective/tech-event/issues/36)



### @plone-collective/volto-techevent

No significant changes.




### Project

No significant changes.




## 1.0.0b3 (2026-10-14)

### collective.techevent


#### Bug fixes:

- Fix the Keynote duration field, which was declared on the class instead of the IKeynote schema. A Keynote without a duration no longer breaks catalog indexing on sites with a duration index, and its duration now shows in forms and the REST API. @ericof [#34](https://github.com/collective/tech-event/issues/34)



### @plone-collective/volto-techevent

No significant changes.




### Project

No significant changes.




## 1.0.0b2 (2026-10-13)

### collective.techevent


#### Breaking changes:

- Drop support for Plone 6.0 and Python 3.10, and add support for Plone 6.2 and Python 3.14. Require plonegovbr.socialmedia 3.0 or later and pytest-plone 1.1 or later. @ericof [#32](https://github.com/collective/tech-event/issues/32)


#### New features:

- Add an upgrade step that creates the social_links catalog column of plonegovbr.socialmedia 3.0, and drop the indexer it now provides. @ericof [#32](https://github.com/collective/tech-event/issues/32)


#### Bug fixes:

- Apply the Tech Event setting as soon as it is saved in the control panel, so the Tech Event content type becomes addable, or stops being addable, without reinstalling the add-on. @ericof [#32](https://github.com/collective/tech-event/issues/32)


#### Internal:

- Add type hints and reStructuredText docstrings across the backend code. @ericof [#32](https://github.com/collective/tech-event/issues/32)
- Update the translation catalogs, and complete the Brazilian Portuguese translation. @ericof [#32](https://github.com/collective/tech-event/issues/32)
- Use a native namespace package for collective.techevent. @ericof [#32](https://github.com/collective/tech-event/issues/32)
- Align the backend tooling with the cookieplone monorepo add-on template, and check types with mypy and plone-stubs. @ericof [#32](https://github.com/collective/tech-event/issues/32)


#### Documentation:

- Rewrite the README as a self-contained package description, with installation steps, features and a link to the documentation. @ericof [#32](https://github.com/collective/tech-event/issues/32)


#### Tests

- Test every content type, the services, serializers, vocabularies, upgrade steps and attendee support, raising the coverage to 95%. @ericof [#32](https://github.com/collective/tech-event/issues/32)



### @plone-collective/volto-techevent


#### Breaking

- Require Volto 19.5 or later, and stop depending on @kitconcept/volto-light-theme: projects that use it register the theme in their own volto.config.js. Use @plonegovbr/volto-social-media 3.0.0. @ericof [#32](https://github.com/collective/tech-event/issues/32)


#### Feature

- Add Storybook stories for every component, published with the documentation. @ericof [#32](https://github.com/collective/tech-event/issues/32)


#### Bugfix

- Fix crashes in the sponsor level comparison and the presenter category, show edit mode in the schedule block, show the configured label on the attendee login button, and return an empty map for an unknown vocabulary in useVocabularyColors. @ericof [#32](https://github.com/collective/tech-event/issues/32)


#### Internal

- Update the translation catalogs. @ericof [#32](https://github.com/collective/tech-event/issues/32)
- Align the frontend with the cookieplone monorepo add-on template: pnpm 10, Vitest, the typecheck, i18n and storybook-build targets, and a shipped tsconfig.json that maps only the add-on itself. @ericof [#32](https://github.com/collective/tech-event/issues/32)
- Add TypeScript types to the components, hooks and configuration, so the add-on passes make typecheck. @ericof [#32](https://github.com/collective/tech-event/issues/32)


#### Documentation

- Rewrite the README published on npm, with installation, the theme note, the blocks and views, and the development commands. @ericof [#32](https://github.com/collective/tech-event/issues/32)


#### Tests

- Test every component, hook, helper, reducer, action and configuration step with Vitest, and fail the suite when a component lacks a test or a story. @ericof [#32](https://github.com/collective/tech-event/issues/32)



### Project


#### Internal

- Build the documentation with the same toolchain as the other collective monorepo add-ons, installing collective.techevent from the local backend. @ericof [#32](https://github.com/collective/tech-event/issues/32)
- Update the GitHub Actions workflows to the latest cookieplone-templates: test the backend on Plone 6.1 and 6.2, check backend types, publish the documentation and Storybook on GitHub Pages, and configure Dependabot. @ericof [#32](https://github.com/collective/tech-event/issues/32)
- Align the repository configuration with the cookieplone monorepo add-on template. @ericof [#32](https://github.com/collective/tech-event/issues/32)


#### Documentation

- Document the concepts, a first-event tutorial, how-to guides and the reference of Tech Event Support for Plone. @ericof [#32](https://github.com/collective/tech-event/issues/32)
- Update the README with the supported versions, the badges and the development commands. @ericof [#32](https://github.com/collective/tech-event/issues/32)
- Document an example content structure.  @mauritsvanrees 



## 1.0.0b1 (2025-10-16)

### collective.techevent


#### Internal:

- Update package metadata. @ericof 


#### Documentation:

- Update README file. @ericof 



### @plone-collective/volto-techevent

#### Internal

- Update package metadata. @ericof 

#### Documentation

- Update README file. @ericof 



### Project


#### Documentation

- Update README file. @ericof 



## 1.0.0a23 (2025-10-08)

### collective.techevent


#### Internal:

- Use Products.CMFPlone 6.1.3 by default. @ericof [#24](https://github.com/collective/tech-event/issues/24)
- Remove duplicated license information from trove classifiers. @ericof 



### @plone-collective/volto-techevent

No significant changes.


### Project


#### Internal

- GHA: Small fixes to when workflows run. @ericof 



## 1.0.0a22 (2025-09-20)

### collective.techevent

No significant changes.




### @plone-collective/volto-techevent

#### Bugfix

- Add time indication for all slots in a Schedule block. @ericof [#22](https://github.com/collective/tech-event/issue/22)



### Project

No significant changes.




## 1.0.0a21 (2025-09-16)

### collective.techevent

No significant changes.




### @plone-collective/volto-techevent

#### Feature

- Change to show rooms on every schedule slot @datakurre [#21](https://github.com/collective/tech-event/issue/21)

#### Bugfix

- Fix to not hide Keynote presenters on schedule. @datakurre [#20](https://github.com/collective/tech-event/issue/20)



### Project


#### Internal

- Update VSCode settings and recommended extensions. @ericof 



## 1.0.0a20 (2025-09-15)

### collective.techevent

No significant changes.




### @plone-collective/volto-techevent

#### Bugfix

- Fix issue where search facet dropdown opens behind SessionTile @datakurre [#17](https://github.com/collective/tech-event/issue/17)
- Fix issue where schedule row icons were rendered outside the viewport @datakurre [#18](https://github.com/collective/tech-event/issue/18)
- Restore gaps between slots on Schedule after CSS grid refactoring @datakurre [#19](https://github.com/collective/tech-event/issue/19)



### Project

No significant changes.




## 1.0.0a19 (2025-09-09)

### collective.techevent


#### New features:

- Refactor schedule to use CSS grid layout @datakurre [#14](https://github.com/collective/tech-event/issues/14)



### @plone-collective/volto-techevent

#### Feature

- Refactor schedule to use CSS grid layout @datakurre [#14](https://github.com/collective/tech-event/issue/14)
- Register session view for open space content @datakurre [#16](https://github.com/collective/tech-event/issue/16)

#### Bugfix

- Fix SessionTrack component to display all selected tracks @datakurre [#15](https://github.com/collective/tech-event/issue/15)



### Project

No significant changes.




## 1.0.0a18 (2025-08-27)

### collective.techevent


#### New features:

- Change rooms vocabulary to return rooms in their indexed parent container order and schedule API to return rooms in the order of the vocabulary @datakurre [#13](https://github.com/collective/tech-event/issues/13)


#### Internal:

- Require plone.restapi version 9.15.2 or superior. @ericof 
- Start and End on Session items does not have a default value. @ericof 



### @plone-collective/volto-techevent

#### Feature

- Style fixes for mobile. @ericof 

#### Bugfix

- Do not display slot date if start or end date are null. @ericof 



### Project

No significant changes.




## 1.0.0a17 (2025-08-21)

### collective.techevent


#### New features:

- Adds new indexes slot_room, session_level, session_track, session_audience, session_language, presenter_categories to the catalog. @ericof 
- Adds new querystring filters. @ericof 


#### Bug fixes:

- Fix start and end datetime not being timezone aware in IScheduleSlot and IEventRoot. @ericof [#11](https://github.com/collective/tech-event/issues/11)



### @plone-collective/volto-techevent

No significant changes.


### Project

No significant changes.




## 1.0.0a16 (2025-08-19)

### collective.techevent


#### New features:

- Add initial Membrane based Attendee user support as additionally installable profile and TOTP based login. @datakurre [#7](https://github.com/collective/tech-event/issues/7)


#### Bug fixes:

- Restrict adding schedule content types to the subtree under a Schedule. @ericof [#5](https://github.com/collective/tech-event/issues/5)


#### Internal:

- Upgrade pytest to version 8.4.1. @ericof 
- Upgrade pytest-plone to version 1.0.0a2. @ericof 



### @plone-collective/volto-techevent

#### Feature

- Add /attendee-login to allow Attendees to request to mail them their current TOTP for login. @datakurre [#7](https://github.com/collective/tech-event/issue/7)



### Project

No significant changes.




## 1.0.0a15 (2025-08-15)

### collective.techevent


#### Bug fixes:

- Restrict adding schedule content types to the subtree under a Schedule. @ericof [#5](https://github.com/collective/tech-event/issues/5)



### @plone-collective/volto-techevent

No significant changes.


### Project

No significant changes.




## 1.0.0a14 (2025-08-14)

### collective.techevent


#### New features:

- Add setting for including other than 'published' states in schedule. @datakurre [#4](https://github.com/collective/tech-event/issues/4)
- Add optional presenter roles behavior to let sessions inherit local roles from their connected presenters @datakurre [#6](https://github.com/collective/tech-event/issues/6)



### @plone-collective/volto-techevent

#### Feature

- Add state-{review_state} class name into sessionTile. @datakurre [#4](https://github.com/collective/tech-event/issue/4)



### Project

No significant changes.




## 1.0.0a13 (2025-08-08)

### collective.techevent


#### New features:

- Add list of presentations and video to the LightningTalks content type. @ericof 



### @plone-collective/volto-techevent

#### Feature

- Display list of presentations and video to the LightningTalks content type. @ericof 

#### Bugfix

- Fix Schedule block when used with more than 1 room. @ericof 



### Project

No significant changes.




## 1.0.0a12 (2025-08-05)

### collective.techevent


#### Bug fixes:

- Fix order of Session fields: Description should be the second field in the default fieldset. @ericof 
- Fix presenter serialization when an activity has no workflow state. @ericof 



### @plone-collective/volto-techevent

#### Bugfix

- Check if `text` is set before trying to display it. @ericof 
- Fix SponsorTile styles to always keep the 4:3 ratio and display the whole logo. @ericof 



### Project

No significant changes.




## 1.0.0a11 (2025-08-01)

### collective.techevent


#### New features:

- Add video field to IEventSession behavior. @ericof 
- Allow adding a link object to Session objects. @ericof 



### @plone-collective/volto-techevent

#### Feature

- Display video in Session types if available. @ericof 
- List Files, Images and Links inside a Session. @ericof 
- Style fixes to Sponsor Tile. @ericof 



### Project

No significant changes.




## 1.0.0a10 (2025-07-31)

### collective.techevent

No significant changes.




### @plone-collective/volto-techevent

#### Bugfix

- Fix a bug in SessionPresenters component where links were not working. @ericof 



### Project

No significant changes.




## 1.0.0a9 (2025-07-16)

### collective.techevent


#### Bug fixes:

- Fix typo in @sponsors service. @ericof 



### @plone-collective/volto-techevent

#### Feature

- Schedule block now supports multiple rooms. @ericof 



### Project

No significant changes.




## 1.0.0a8 (2025-07-16)

### collective.techevent


#### Bug fixes:

- Always use json_compatible to avoid json encoder issues. @ericof 



### @plone-collective/volto-techevent

No significant changes.


### Project

No significant changes.




## 1.0.0a7 (2025-07-16)

### collective.techevent


#### New features:

- Add @schedule endpoint. @ericof 


#### Bug fixes:

- Handle an issue during serialization of a None value. @ericof 



### @plone-collective/volto-techevent

#### Bugfix

- Fix tutorial view. @ericof [#1](https://github.com/collective/tech-event/issue/1)
- Small style fixes. @ericof 

#### Internal

- Upgrade @plonegovbr/volto-social-media to version 2.0.0-alpha.6. @ericof 



### Project


#### Internal

- GHA: Fix changelog workflow. @ericof 



## 1.0.0a6 (2025-06-27)

### collective.techevent


#### New features:

- Add new vocabularies to handle Session, Slot and Break categories. @ericof 
- Implement versioning support for collective.techevent content types. @ericof 
- Modify permission rules to support activities being added inside subfolders of the Schedule content type. @ericof 
- Update pt_BR translation. @ericof 


#### Bug fixes:

- Display slot category on Slot and Break. @ericof 


#### Internal:

- Do not enable barceloneta theme during installation. @ericof 



### @plone-collective/volto-techevent

#### Feature

- Add styles to sponsor view. @ericof 
- Fix color for presenter tile title and social network. @ericof 
- Improve Sponsor blocks styles. @ericof 



### Project

No significant changes.




## 1.0.0a5 (2025-05-27)

### collective.techevent


#### Bug fixes:

- Fix an issue with upgrade steps registration that prevented this package. @ericof 



### @plone-collective/volto-techevent

No significant changes.


### Project

No significant changes.




## 1.0.0a4 (2025-05-27)

### collective.techevent


#### New features:

- Adds Schedule and Venue to portal types displayed in navigation. @ericof 
- Fixes to vocabulary registration. @ericof 
- Improvements to serialization of types Presenter, Talk, Tutorial, Keynote. @ericof 


#### Bug fixes:

- Fix issue with DataGrid serialization when an item does not have one of the values. @ericof 



### @plone-collective/volto-techevent

#### Feature

- Implements PresenterGridItem to be used with listing blocks when displaying Presenter information. @ericof 
- Implements SessionGridItem to be used with listing blocks when displaying Session (Keynote, Talk, Tutorial) content types. @ericof 
- Implements SessionTile component, used in listings of Session content types. @ericof 
- Implements view component (SessionView) used for Keynote, Talk and Training content types. @ericof 
- Improvements to PresenterView. @ericof 
- Support color labels for Audience, Level, Track information. @ericof 



### Project

No significant changes.




## 1.0.0a3 (2025-05-25)

### collective.techevent


#### New features:

- Added Brazilian Portuguese translation. @ericof 
- Added `volto.navtitle` behavior to the Room content type. @ericof 
- Added `volto.navtitle` behavior to the Venue content type. @ericof 


#### Tests

- Increase test coverage for FTI. @ericof 



### @plone-collective/volto-techevent

#### Feature

- Added Brazilian Portuguese translation. @ericof 



### Project

No significant changes.




## 1.0.0a2 (2025-05-23)

### collective.techevent


#### Tests

- Increase test coverage. @ericof 



### @plone-collective/volto-techevent

No significant changes.


### Project

No significant changes.




## 1.0.0a1 (2025-05-23)

### collective.techevent


#### New features:

- Implemented content types (Schedule, Slot, Talk, Keynote, Training, Lightning Talks, Meeting) to support schedule information for each event. @ericof 
- Implemented content types (SponsorDB, SponsorLevel, Sponsor) to support sponsoring information for each event. @ericof 
- Initial release. @ericof 



### @plone-collective/volto-techevent

#### Feature

- Initial release. @ericof 



### Project

No significant changes.




