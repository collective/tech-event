# Changelog

<!-- You should *NOT* be adding new change log entries to this file.
     You should create a file in the news directory instead.
     For helpful instructions, please see:
     https://github.com/collective/tech-event#changelog -->

<!-- towncrier release notes start -->

## 1.0.0 (2026-12-29)


### Breaking

- `benefitValue` and `benefitRows` return a value with a `kind`, `included`, `value` or `missing`, and a `text`, so that each add-on translates it. They returned a text with `✅`. Add `levelComparison`, with the levels, the benefits and the prices to compare. @ericof [#86](https://github.com/collective/tech-event/issues/86)


### Feature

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


### Bugfix

- Show all of a sponsor logo without measures, also with a theme that crops the images of a page. @ericof [#82](https://github.com/collective/tech-event/issues/82)
- `createRow` now works on a page without HTTPS, where the browser makes no UUID. @ericof [#88](https://github.com/collective/tech-event/issues/88)
- The session facts, such as the date and the room, follow `--techevent-color-text-soft`, the new name of `--techevent-slotInfo-color`. @ericof [#89](https://github.com/collective/tech-event/issues/89)


### Internal

- Describe the settings of a block for the reference pages, in the helpers that the tests of both add-ons share. @ericof [#90](https://github.com/collective/tech-event/issues/90)
- Make the registration code optional in the registration types, since the answer to an anonymous registration has none. @ericof [#97](https://github.com/collective/tech-event/issues/97)
- Make the core package independent of `@plone/types`, which the Volto and Aurora frontends install in different versions. @ericof 


### Documentation

- Fix the broken screenshots in the README. @ericof
