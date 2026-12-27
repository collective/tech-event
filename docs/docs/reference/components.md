---
myst:
  html_meta:
    "description": "The components of the Volto and Aurora frontends of Tech Event Support for Plone, side by side, with screenshots of each one."
    "property=og:description": "The components of the Volto and Aurora frontends of Tech Event Support for Plone, side by side, with screenshots of each one."
    "property=og:title": "Components, side by side"
    "keywords": "Plone, Volto, Aurora, tech event, views, listing, registration, screenshots"
---

(components)=

# Components, side by side

The Volto add-on and the Aurora add-on offer the same components, on the same content.
This page shows each component in both frontends, one after the other.
The screenshots come from the example content.
Each one has a tab for Volto and a tab for Aurora.

See {doc}`blocks/index` for the blocks, which have a page each, with their settings.

## Listing items

The listing items show each content item of a folder in a grid.

### Presenter grid item

The presenter grid item shows a presenter in the listing of the presenters: the photo, the name, the description, the roles and the social networks.
Without a photo, it shows the initials.
It is `PresenterGridItem` in Volto.

```{screenshots} presenters
The listing of the presenters, one of them without a photo
```

### Session grid item

The session grid item shows a keynote, a talk, a training or an open space as a card, in the listing of a schedule day.
The card has the color of the track, and the primary color for a keynote.
It is `SessionGridItem` in Volto.

```{screenshots} schedule-day
The session listing
```

## Views

Each content type has its own view.

### Presenter view

The presenter view shows one presenter: the photo, the roles, the name, the biography and the links.
The activities follow as session cards, with a tab for each type when there are more than one.
Without a photo, the page shows the initials.
It is `PresenterView` in Volto.

```{screenshots} presenter
A presenter, with the activities in tabs
```

```{screenshots} presenter-without-photo
A presenter without a photo
```

### Session view

The session view shows one keynote, talk, training or open space.
A header in the color of the track has the title, the description, the time, the room, the language, the audience and the level.
The details, the requirements, the video and the materials follow, with the presenters beside them.
It is `SessionView` in Volto, used for Keynote, OpenSpace, Talk and Training.

```{screenshots} talk
The talk
```

```{screenshots} training
The training
```

```{screenshots} open-space
The open space
```

### Slot view

The slot view shows a slot that is not a session: a break, a meeting or a general slot.
It has the header of the session view, without a track.
It is `SlotView` in Volto, used for Break, Meeting and Slot.

```{screenshots} slot
The slot
```

```{screenshots} break
The break
```

### Lightning talks view

The lightning talks view shows the short talks of one lightning talks slot, as a numbered list.
It is `LightningTalksView` in Volto.

```{screenshots} lightning-talks
A lightning talks slot, with the list of its talks
```

### Sponsor view

The sponsor view shows one sponsor: its logo, and beside it the level, the name, the summary, the text and the links.
It is `SponsorView` in Volto.

```{screenshots} sponsor
The sponsor view
```

### Registration page

The page of an Attendees database shows the {doc}`blocks/event-registration`.

```{screenshots} registration
The registration page of the event
```

### Registration desk

The registration desk lists the registrations, for the organizers.
It filters them by state, searches them, and confirms, checks in or cancels each one.
It is the route `manage-registrations`, below the Attendees database.

```{screenshots} registration-desk
The registration desk, with the registrations of invented people
```

### Attendee view

The attendee view shows one registration: the name, the code, the state and the email address.
Only the organizers and the attendee can open it.

```{screenshots} attendee
The registration of an invented person
```

## Edit widgets

The edit widgets work in the edit form of the content.

### Rows of a table

`DataGridList` edits a list of rows, each with its own fields, such as the audiences and the tracks of the event.
A row opens to show its fields.
`DndSortableList` sets the order of the rows, with the pointer or with the keyboard.

```{screenshots} widgets/data-grid-list
The list of the audiences in the event settings, with one row open
```

### Days of the event

`EventDaysWidget` chooses the days that a Schedule block shows.

```{screenshots} widgets/event-days
The choice of the days of a Schedule block
```

## Pages of the example content

The home page of the example content shows the sponsors showcase.

```{screenshots} home
The home page of the example content
```

The schedule page has every day, and a page for each day shows one.

```{screenshots} schedule
The schedule page, with a tab for each day
```

The sponsors page has the levels and their sponsors, and each level has a page.

```{screenshots} sponsors
The sponsors page, with the levels
```

```{screenshots} sponsor-level
The page of the Gold level, with its benefits and its sponsors
```
