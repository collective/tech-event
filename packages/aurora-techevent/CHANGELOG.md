# Changelog

<!-- You should *NOT* be adding new change log entries to this file.
     You should create a file in the news directory instead.
     For helpful instructions, please see:
     https://github.com/collective/tech-event#changelog -->

<!-- towncrier release notes start -->

## 1.0.0 (2026-12-29)


### Breaking

- The registration dialog, form and desk no longer use the components of Quanta, so their markup and classes changed. `TRANSITIONS` and `matches` moved from `ManageRegistrations`, and `validateRegistration` from `RegistrationForm`, where it is now `invalidFields`, to `@plone-collective/techevent/helpers/registration`. @ericof [#87](https://github.com/collective/tech-event/issues/87)
- `useEventRootUrl` now returns the URL with whether it is known, `loadEventDays` is gone from `EventDaysWidget`, and `DataGridList` renders rows with the classes `techeventRow*`. @ericof [#88](https://github.com/collective/tech-event/issues/88)
- Remove `styles/components.css`, with the style of the list of social networks. The styles of the add-on are in `@plone-collective/techevent/styles`, and `styles/content.css` only imports them. @ericof [#89](https://github.com/collective/tech-event/issues/89)


### Feature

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


### Bugfix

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


### Internal

- Require Plone Aurora 1.0.0-alpha.40. @ericof [#81](https://github.com/collective/tech-event/issues/81)
- Remove the dependency `@plone/components`, which nothing used. @ericof [#89](https://github.com/collective/tech-event/issues/89)
- Keep the settings of the blocks in a file that the reference pages read, compared with the registry by the tests. @ericof [#90](https://github.com/collective/tech-event/issues/90)


### Documentation

- Fix the broken screenshots in the README. @ericof 


### Tests

- Load the styles of the add-on in the Storybook, so its accessibility checks see the real colors. @ericof [#84](https://github.com/collective/tech-event/issues/84)
