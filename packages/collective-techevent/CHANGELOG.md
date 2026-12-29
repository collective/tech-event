# Changelog

<!--
   You should *NOT* be adding new change log entries to this file.
   You should create a file in the news directory instead.
   For helpful instructions, please see:
   https://github.com/plone/plone.releaser/blob/master/ADD-A-NEWS-ITEM.rst
-->

<!-- towncrier release notes start -->

## 1.0.0 (2026-12-29)


### Breaking changes:

- Remove the dependency on `Products.membrane`: an Attendee is now a registration linked to an account, not a user. The one-time password login and the `users` extra are gone, and the attendee registration profile no longer creates an `attendees` folder. Uninstall Products.membrane before upgrading. @ericof [#48](https://github.com/collective/tech-event/issues/48)
- Drop Plone 6.1: the add-on supports Plone 6.2 only, and the test matrix runs on Plone 6.2 alone. @ericof [#57](https://github.com/collective/tech-event/issues/57)
- Move the example content to the demo project of the backend, and apply it with the `demo:volto` profile instead of `collective.techevent:demo`, which the add-on no longer ships. Sites that applied `collective.techevent:demo` must apply `demo:volto` from the demo project. @ericof 


### New features:

- Send the bio and the picture scales of each presenter in the `@schedule` sessions; a bio that is private to the visitor is sent as `null`. @ericof [#45](https://github.com/collective/tech-event/issues/45)
- Add attendee self-registration, for logged-in users with any authentication plugin and, when allowed, anonymous visitors who confirm their email address. Each event opts in with an Attendees database, which has a registration prefix, a confirmation policy, a registration deadline that ends registration even while the database is open, and a created, open and closed workflow. The database is a page with blocks that starts with the registration block, so it is the registration page of the event; once opened, it is public and shows in the navigation, also after it is closed, but only organizers can list its registrations. An event can offer tickets by adding Ticket items to its Attendees database, each with an optional period of availability: registrants then choose one, and each Attendee holds it. Registrations are named with codes such as `PYC26-7KQ3M9XD`, move through the pending, registered, attended and cancelled states, and are handled by the new `@registration` endpoint on the event root and `@attendees` endpoint on the Attendees database. @ericof [#48](https://github.com/collective/tech-event/issues/48)
- Spanish translations added [#49](https://github.com/collective/tech-event/issues/49)
- Measure the logo of each sponsor when it is saved: where its artwork is inside transparent or white margins, and whether it reads on white, grey or black. Add the **Logo background** field to the Sponsor, to choose it by hand. Add `sponsor_logo` to the sponsors, and `price` to the levels, in the `@sponsors` endpoint. @ericof [#82](https://github.com/collective/tech-event/issues/82)
- Send the roles of a presenter in listings, as `categories`. The `presenter_categories` metadata column holds them, which the upgrade step to 1011 adds. @ericof [#85](https://github.com/collective/tech-event/issues/85)


### Bug fixes:

- Fix deleting a Presenter that a session references, and deleting a Tech Event whose sessions have presenters. Both raised `AttributeError` and deleted nothing. The summary of a session whose presenter was deleted no longer fails either. @ericof [#38](https://github.com/collective/tech-event/issues/38)
- Fix adding content inside a session whose audience or level is empty. The session summary now returns an empty list for these fields, instead of a value that broke the response with a 500. @ericof [#47](https://github.com/collective/tech-event/issues/47)
- Send the room of an open space with its name in listings, as for the other sessions. It was missing. @ericof [#84](https://github.com/collective/tech-event/issues/84)
- Fix the upgrade of the attendee registration to 1001 on a site with several events: an Attendees database outside of every event now takes its registration prefix from the ID of its parent. @ericof [#92](https://github.com/collective/tech-event/issues/92)
- Apply the event settings at once when the add-on is installed or when the support for multiple events changes. Content imported right after the installation no longer loses the tracks, levels, audiences and rooms of its sessions. @ericof [#93](https://github.com/collective/tech-event/issues/93)
- Keep the schedule and the listings working when a session has a room that is private or deleted, or a track, level or audience that the event no longer has. The value is left out, where the request failed with an error 500 before. @ericof [#95](https://github.com/collective/tech-event/issues/95)
- Stop telling anonymous visitors whether an email address is already registered. A registration with such an address gets the same answer as a new one, and the owner of the address gets an email saying there is already a registration for the event. The answer to an anonymous registration leaves out the registration code, which arrives by email. Logged-in users keep their specific messages. @ericof [#97](https://github.com/collective/tech-event/issues/97)
- Fix adding Presenters, Venues and a SponsorsDB inside a Tech Event when multiple events are enabled. Nobody, not even a Manager, could add them. New Tech Events now grant these permissions, and so does enabling multiple events; the upgrade step to 1009 grants them on existing Tech Events. @ericof 
- Rename the empty `__init__py` of the sponsors content package to `__init__.py`, so the package is a regular one. @ericof 


### Internal:

- Upgrade `plonegovbr.socialmedia` to 3.1.0. @ericof [#55](https://github.com/collective/tech-event/issues/55)
- Move the add-on to `packages/collective-techevent`, with its own changelog and towncrier configuration, and `backend/` to a uv app that installs it. @ericof [#57](https://github.com/collective/tech-event/issues/57)
- Upgrade the backend to Plone 6.2.4, the release the add-on is tested and released on. @ericof 


### Documentation:

- Fix the broken screenshots in the README. @ericof 

## 1.0.0b5 (2026-10-28)


### Bug fixes:

- Split whole day trainings around the breaks inside them in `@schedule`, so a training with lunch in the middle shows a morning and an afternoon block that do not overlap the lunch. @ericof [#31](https://github.com/collective/tech-event/issues/31)

## 1.0.0b4 (2026-10-20)


### Bug fixes:

- Fix the `@schedule` endpoint on sites with multiple tech events. It now lists only the slots inside the event it is called on, instead of every slot in the site, and no longer fails when slots exist outside any event. @ericof [#36](https://github.com/collective/tech-event/issues/36)

## 1.0.0b3 (2026-10-14)


### Bug fixes:

- Fix the Keynote duration field, which was declared on the class instead of the IKeynote schema. A Keynote without a duration no longer breaks catalog indexing on sites with a duration index, and its duration now shows in forms and the REST API. @ericof [#34](https://github.com/collective/tech-event/issues/34)

## 1.0.0b2 (2026-10-13)


### Breaking changes:

- Drop support for Plone 6.0 and Python 3.10, and add support for Plone 6.2 and Python 3.14. Require plonegovbr.socialmedia 3.0 or later and pytest-plone 1.1 or later. @ericof [#32](https://github.com/collective/tech-event/issues/32)


### New features:

- Add an upgrade step that creates the social_links catalog column of plonegovbr.socialmedia 3.0, and drop the indexer it now provides. @ericof [#32](https://github.com/collective/tech-event/issues/32)


### Bug fixes:

- Apply the Tech Event setting as soon as it is saved in the control panel, so the Tech Event content type becomes addable, or stops being addable, without reinstalling the add-on. @ericof [#32](https://github.com/collective/tech-event/issues/32)


### Internal:

- Add type hints and reStructuredText docstrings across the backend code. @ericof [#32](https://github.com/collective/tech-event/issues/32)
- Update the translation catalogs, and complete the Brazilian Portuguese translation. @ericof [#32](https://github.com/collective/tech-event/issues/32)
- Use a native namespace package for collective.techevent. @ericof [#32](https://github.com/collective/tech-event/issues/32)
- Align the backend tooling with the cookieplone monorepo add-on template, and check types with mypy and plone-stubs. @ericof [#32](https://github.com/collective/tech-event/issues/32)


### Documentation:

- Rewrite the README as a self-contained package description, with installation steps, features and a link to the documentation. @ericof [#32](https://github.com/collective/tech-event/issues/32)


### Tests

- Test every content type, the services, serializers, vocabularies, upgrade steps and attendee support, raising the coverage to 95%. @ericof [#32](https://github.com/collective/tech-event/issues/32)

## 1.0.0b1 (2025-10-16)


### Internal:

- Update package metadata. @ericof 


### Documentation:

- Update README file. @ericof 

## 1.0.0a23 (2025-10-08)


### Internal:

- Use Products.CMFPlone 6.1.3 by default. @ericof [#24](https://github.com/collective/tech-event/issues/24)
- Remove duplicated license information from trove classifiers. @ericof 

## 1.0.0a22 (2025-09-20)

No significant changes.


## 1.0.0a21 (2025-09-16)

No significant changes.


## 1.0.0a20 (2025-09-15)

No significant changes.


## 1.0.0a19 (2025-09-09)


### New features:

- Refactor schedule to use CSS grid layout @datakurre [#14](https://github.com/collective/tech-event/issues/14)

## 1.0.0a18 (2025-08-27)


### New features:

- Change rooms vocabulary to return rooms in their indexed parent container order and schedule API to return rooms in the order of the vocabulary @datakurre [#13](https://github.com/collective/tech-event/issues/13)


### Internal:

- Require plone.restapi version 9.15.2 or superior. @ericof 
- Start and End on Session items does not have a default value. @ericof 

## 1.0.0a17 (2025-08-21)


### New features:

- Adds new indexes slot_room, session_level, session_track, session_audience, session_language, presenter_categories to the catalog. @ericof 
- Adds new querystring filters. @ericof 


### Bug fixes:

- Fix start and end datetime not being timezone aware in IScheduleSlot and IEventRoot. @ericof [#11](https://github.com/collective/tech-event/issues/11)

## 1.0.0a16 (2025-08-19)


### New features:

- Add initial Membrane based Attendee user support as additionally installable profile and TOTP based login. @datakurre [#7](https://github.com/collective/tech-event/issues/7)


### Bug fixes:

- Restrict adding schedule content types to the subtree under a Schedule. @ericof [#5](https://github.com/collective/tech-event/issues/5)


### Internal:

- Upgrade pytest to version 8.4.1. @ericof 
- Upgrade pytest-plone to version 1.0.0a2. @ericof 

## 1.0.0a15 (2025-08-15)


### Bug fixes:

- Restrict adding schedule content types to the subtree under a Schedule. @ericof [#5](https://github.com/collective/tech-event/issues/5)

## 1.0.0a14 (2025-08-14)


### New features:

- Add setting for including other than 'published' states in schedule. @datakurre [#4](https://github.com/collective/tech-event/issues/4)
- Add optional presenter roles behavior to let sessions inherit local roles from their connected presenters @datakurre [#6](https://github.com/collective/tech-event/issues/6)

## 1.0.0a13 (2025-08-08)


### New features:

- Add list of presentations and video to the LightningTalks content type. @ericof 

## 1.0.0a12 (2025-08-05)


### Bug fixes:

- Fix order of Session fields: Description should be the second field in the default fieldset. @ericof 
- Fix presenter serialization when an activity has no workflow state. @ericof 

## 1.0.0a11 (2025-08-01)


### New features:

- Add video field to IEventSession behavior. @ericof 
- Allow adding a link object to Session objects. @ericof 

## 1.0.0a10 (2025-07-31)

No significant changes.


## 1.0.0a9 (2025-07-16)


### Bug fixes:

- Fix typo in @sponsors service. @ericof 

## 1.0.0a8 (2025-07-16)


### Bug fixes:

- Always use json_compatible to avoid json encoder issues. @ericof 

## 1.0.0a7 (2025-07-16)


### New features:

- Add @schedule endpoint. @ericof 


### Bug fixes:

- Handle an issue during serialization of a None value. @ericof 

## 1.0.0a6 (2025-06-27)


### New features:

- Add new vocabularies to handle Session, Slot and Break categories. @ericof 
- Implement versioning support for collective.techevent content types. @ericof 
- Modify permission rules to support activities being added inside subfolders of the Schedule content type. @ericof 
- Update pt_BR translation. @ericof 


### Bug fixes:

- Display slot category on Slot and Break. @ericof 


### Internal:

- Do not enable barceloneta theme during installation. @ericof 

## 1.0.0a5 (2025-05-27)


### Bug fixes:

- Fix an issue with upgrade steps registration that prevented this package. @ericof 

## 1.0.0a4 (2025-05-27)


### New features:

- Adds Schedule and Venue to portal types displayed in navigation. @ericof 
- Fixes to vocabulary registration. @ericof 
- Improvements to serialization of types Presenter, Talk, Tutorial, Keynote. @ericof 


### Bug fixes:

- Fix issue with DataGrid serialization when an item does not have one of the values. @ericof 

## 1.0.0a3 (2025-05-25)


### New features:

- Added Brazilian Portuguese translation. @ericof 
- Added `volto.navtitle` behavior to the Room content type. @ericof 
- Added `volto.navtitle` behavior to the Venue content type. @ericof 


### Tests

- Increase test coverage for FTI. @ericof 

## 1.0.0a2 (2025-05-23)


### Tests

- Increase test coverage. @ericof 

## 1.0.0a1 (2025-05-23)


### New features:

- Implemented content types (Schedule, Slot, Talk, Keynote, Training, Lightning Talks, Meeting) to support schedule information for each event. @ericof 
- Implemented content types (SponsorDB, SponsorLevel, Sponsor) to support sponsoring information for each event. @ericof 
- Initial release. @ericof
