---
myst:
  html_meta:
    "description": "The components of the Volto and Aurora frontends of Tech Event Support for Plone, side by side, with screenshots of each one."
    "property=og:description": "The components of the Volto and Aurora frontends of Tech Event Support for Plone, side by side, with screenshots of each one."
    "property=og:title": "Components, side by side"
    "keywords": "Plone, Volto, Aurora, tech event, blocks, views, listing, registration, screenshots"
---

(components)=

# Components, side by side

The Volto add-on and the Aurora add-on offer the same components, on the same content.
This page shows each component in both frontends, one after the other.
The screenshots come from the same demo site, captured by the script in `docs/scripts/capture_screenshots.py`.

Each table has the Volto screenshot on the left and the Aurora screenshot on the right.

## Blocks

Editors add the blocks to a page.
The blocks read their data from the `@schedule` and `@sponsors` endpoints of the event.

### Schedule block

The schedule block lists the days of the event, with the slots of each day.
It is the `scheduleBlock` of the Volto add-on, and the schedule block of the Aurora add-on.

| Volto | Aurora |
|---|---|
| ![The schedule block in Volto](../_static/screenshots/volto/schedule.png) | ![The schedule block in Aurora](../_static/screenshots/aurora/schedule.png) |

### Sponsors showcase block

The sponsors showcase block shows the sponsors, grouped by sponsorship level.
It has three layouts: a wall, the first level featured, or a strip of logos.
It is `sponsorsShowcaseBlock` in Volto.

| Volto | Aurora |
|---|---|
| ![The sponsors showcase in Volto](../_static/screenshots/volto/sponsors.png) | ![The sponsors showcase in Aurora](../_static/screenshots/aurora/sponsors.png) |

### Level comparison block

The level comparison block compares the benefits and the prices of the sponsorship levels in a table.
On a narrow page, it shows a card for each level.
It is `levelComparisonBlock` in Volto.
The demo site shows it on the **Sponsor Us** page, with the sponsors showcase.

| Volto | Aurora |
|---|---|
| ![The level comparison in Volto](../_static/screenshots/volto/sponsors.png) | ![The level comparison in Aurora](../_static/screenshots/aurora/sponsors.png) |

### Sponsor level block

The sponsor level block shows the price of one level, a button and its sponsors.
It is `sponsorLevelBlock` in Volto.

| Volto | Aurora |
|---|---|
| ![The sponsor level block in Volto](../_static/screenshots/volto/sponsor-level.png) | ![The sponsor level block in Aurora](../_static/screenshots/aurora/sponsor-level.png) |

### Level benefits block

The level benefits block lists the benefits of one sponsorship level.
It is `levelBenefitsBlock` in Volto.
The demo site shows it on the **Gold** level page, with the sponsor level block.

| Volto | Aurora |
|---|---|
| ![The level benefits block in Volto](../_static/screenshots/volto/sponsor-level.png) | ![The level benefits block in Aurora](../_static/screenshots/aurora/sponsor-level.png) |

### Attendee registration block

The attendee registration block shows the registration form and the state of the registration desk.
It is `eventRegistration` in Volto.
It replaces the former `/attendee-login` route: attendees register without a login.

| Volto | Aurora |
|---|---|
| ![The attendee registration in Volto](../_static/screenshots/volto/registration.png) | ![The attendee registration in Aurora](../_static/screenshots/aurora/registration.png) |

## Listing items

The listing items show each content item of a folder in a grid.

### Presenter grid item

The presenter grid item shows a presenter in the listing of the presenters: the photo, the name, the description, the roles and the social networks.
Without a photo, it shows the initials.
It is `PresenterGridItem` in Volto.

| Volto | Aurora |
|---|---|
| ![The presenter listing in Volto](../_static/screenshots/volto/presenters.png) | ![The presenter listing in Aurora](../_static/screenshots/aurora/presenters.png) |

### Session grid item

The session grid item shows a keynote, a talk, a training or an open space as a card, in the listing of a schedule day.
The card has the color of the track, and the primary color for a keynote.
It is `SessionGridItem` in Volto.

| Volto | Aurora |
|---|---|
| ![The session listing in Volto](../_static/screenshots/volto/schedule-day.png) | ![The session listing in Aurora](../_static/screenshots/aurora/schedule-day.png) |

## Views

Each content type has its own view.

### Presenter view

The presenter view shows one presenter: the photo, the roles, the name, the biography and the links.
The activities follow as session cards, with a tab for each type when there are more than one.
It is `PresenterView` in Volto.

| Volto | Aurora |
|---|---|
| ![The presenter view in Volto](../_static/screenshots/volto/presenter.png) | ![The presenter view in Aurora](../_static/screenshots/aurora/presenter.png) |

### Session view

The session view shows one keynote, talk, training or open space.
A header in the color of the track has the title, the description, the time, the room, the language, the audience and the level.
The details, the requirements, the video and the materials follow, with the presenters beside them.
It is `SessionView` in Volto, used for Keynote, OpenSpace, Talk and Training.

| Session | Volto | Aurora |
|---|---|---|
| Talk | ![The talk in Volto](../_static/screenshots/volto/talk.png) | ![The talk in Aurora](../_static/screenshots/aurora/talk.png) |
| Training | ![The training in Volto](../_static/screenshots/volto/training.png) | ![The training in Aurora](../_static/screenshots/aurora/training.png) |
| Open space | ![The open space in Volto](../_static/screenshots/volto/open-space.png) | ![The open space in Aurora](../_static/screenshots/aurora/open-space.png) |

### Slot view

The slot view shows a slot that is not a session: a break, a meeting or a general slot.
It has the header of the session view, without a track.
It is `SlotView` in Volto, used for Break, Meeting and Slot.

| Slot | Volto | Aurora |
|---|---|---|
| Slot | ![The slot in Volto](../_static/screenshots/volto/slot.png) | ![The slot in Aurora](../_static/screenshots/aurora/slot.png) |
| Break | ![The break in Volto](../_static/screenshots/volto/break.png) | ![The break in Aurora](../_static/screenshots/aurora/break.png) |

### Lightning talks view

The lightning talks view shows the short talks of one lightning talks slot, as a numbered list.
It is `LightningTalksView` in Volto.
The demo content has no lightning talks, so this page has no screenshots yet.

### Sponsor view

The sponsor view shows one sponsor: its logo, and beside it the level, the name, the summary, the text and the links.
It is `SponsorView` in Volto.

| Volto | Aurora |
|---|---|
| ![The sponsor view in Volto](../_static/screenshots/volto/sponsor.png) | ![The sponsor view in Aurora](../_static/screenshots/aurora/sponsor.png) |

## Edit widgets

The edit widgets work in the edit form of the content, in the CMS.
They have no page of their own, so this page has no screenshots of them.
Each widget is covered by its Storybook story and its unit tests, in the frontend that offers it.

- `DataGridList` edits a list of rows, each with its own fields.
- `DndSortableList` edits a list whose order is set by dragging, or by moving the items up and down.
- `EventDaysWidget` chooses the days of the event that a schedule block shows.

## Home page and screenshots

The home page and the installation pages show both frontends.
Every screenshot of this page, and of the other pages, comes from the capture script, which runs against the demo site.
Run it again after a change to a component, so the screenshots match the code.
