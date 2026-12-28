---
myst:
  html_meta:
    "description": "Set up the schedule of a tech event: event settings, rooms, durations and the slots that appear on the schedule."
    "property=og:description": "Set up the schedule of a tech event: event settings, rooms, durations and the slots that appear on the schedule."
    "property=og:title": "Set up the schedule"
    "keywords": "Plone, tech event, schedule, slot, room, duration, track"
---

# Set up the schedule

This guide shows you how to prepare the schedule of an event and add its slots.
Work through the steps in this order, because each step uses the values of the previous one.

## Set the event settings

Open the event root, which is the site or the Tech Event item, and edit it.
In the **Event Settings** fieldset, fill in these fields:

-   **Start time** and **End time** for the event.
    The schedule uses these dates to list the days of the event.
-   **Tracks**, with a code, a title and a color, for each track of the program.
-   **Session Levels** and **Session Audience**, with a code, a title and a color each.
-   **Keynote: Slot duration**, **Talk: Slot duration** and **Training: Slot duration**, with a code, a title, the duration in minutes and a color.
-   **Schedule: Additional states**, if you want the schedule to show content in other workflow states than published.

Save the form.

## Add the rooms

Add a **Venue** at the event root, and add a **Room** inside it for each room of the event.
The schedule shows the rooms in the order that they are listed in the venue.
A slot with a room appears in that room's column.

## Add the schedule

Add a **Schedule** at the event root.
The schedule is a container, so add the slots inside it.

## Add the slots

Add the slots inside the schedule.
Each slot needs a start time, an end time and, if the slot happens in a room, the room.

-   Add a **Talk**, a **Keynote**, a **Training**, a **Lightning Talks** item, an **Open Space** or a **Meeting** for each session.
    Choose the track, the level, the audience and the language, and link the presenters.
-   Add a **Break** for each coffee break and each lunch.
-   Add a **Slot** for general moments, such as the registration or the conference photo.

A session with the duration fields keeps the duration that you choose from the list.
Publish each slot that should appear on the schedule.

## Show the schedule on a page

Add a page and add a **Schedule** block.
Set the title, choose whether to show the day index, and filter the days that the block shows.
A block without a day filter shows all the days of the schedule, one tab each.
A block with one day shows the date in place of the tabs.

A day with four or more rooms has a room filter.
When the rooms don't fit in the page, they scroll sideways and the times stay in view.
On a small screen, the day is a list in the order of the times.

To show the picture of each presenter beside the name, or the bio under the name, turn on **Show presenter picture** or **Show presenter description** in the block.
Both are off by default.
A presenter without a picture shows initials.
A session of 20 minutes or less has no room for either, so it keeps the names only; a session of 21 to 40 minutes shows the first two lines of each bio.

## Change the look of the schedule

The Volto and the Aurora add-ons share the styles of the block.
Set these CSS properties in your theme, on `:root` or on any element around the block:

| Property | Default | Use |
|---|---|---|
| `--techevent-color-primary` | `rgb(1, 106, 173)` | The selected day and rooms, and the keynotes. |
| `--techevent-color-on-primary` | `#fff` | The text on that color. |
| `--techevent-color-surface` | The background of the page | The background of the block. |
| `--techevent-color-text` | The text color of the page | The text of the block. |
| `--techevent-font-size` | `16px` | The text size that the others derive from. |
| `--techevent-radius` | `6px` | The corners of the slots and the tabs. |
| `--techevent-tint` | `13%` | How much of the color of its track a slot takes. |
| `--techevent-schedule-minute` | `2.4px` | The height of a minute. |
| `--techevent-schedule-room-min-width` | `200px` | The width under which the rooms scroll. |
| `--techevent-schedule-column-gap` | `8px` | The space between the rooms. |
| `--techevent-schedule-times-width` | `56px` | The width of the time column. |
| `--techevent-schedule-sticky-top` | `0` | The height of a fixed page header, above the names of the rooms. |

The properties without `schedule` in their name change the other components too.
To change the schedule only, set them on `.techeventSchedule`.

The color of each session comes from its track, in the event settings.
The dates and the times follow the language of the site.

The schedule endpoint returns the same data that the block uses.
See {doc}`/reference/rest-api` for its response.
