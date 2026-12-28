---
myst:
  html_meta:
    "description": "The Schedule block of the Volto and Aurora frontends: its settings, the data it stores, and screenshots."
    "property=og:description": "The Schedule block of the Volto and Aurora frontends: its settings, the data it stores, and screenshots."
    "property=og:title": "Schedule block"
    "keywords": "Plone, tech event, block, schedule, sessions"
---

(block-schedule)=

# Schedule block

```{block-summary} scheduleBlock
```

```{screenshots} blocks/schedule
The Schedule block, with a tab for each day and the slots of the first day
```

(block-schedule-placement)=

## Where you can use it

You can add the block to any page with blocks.
It reads the data of the event that the page belongs to.

(block-schedule-settings)=

## Settings

Every setting is optional.

```{block-settings} scheduleBlock
```

The settings show in the sidebar of the editor.

```{screenshots} blocks/schedule-settings
The settings of the Schedule block
```

(block-schedule-presenters)=

## Picture and description of the presenters

**Show presenter picture** and **Show presenter description** add the picture and the description of each presenter to the sessions.
Both are off by default.
A presenter without a picture shows initials.

```{screenshots} blocks/schedule-presenters
The sessions of a day with both settings on, for a presenter with a picture and one without
```

A session of 20 minutes or less shows the names only.
A session of 21 to 40 minutes shows two lines of each description at most.

On a small screen, the sessions show the same details in a list.

```{screenshots} blocks/schedule-presenters-narrow
The same day on a small screen
```

(block-schedule-data)=

## Stored data

The page stores the type of the block and the settings that have a value.
Both frontends store the same data.

```{block-examples} scheduleBlock
```

(block-schedule-empty)=

## When it has nothing to show

Visitors see nothing.
In the editor, the block explains why:

- "No published slot has a start time. Add slots to the schedule, and publish them." shows when the event has no slot to show.
- "The schedule has nothing on the days that this block shows. Choose other days in its settings." shows when the chosen days have no slot.
