---
myst:
  html_meta:
    "description": "The Event Registration block of the Volto and Aurora frontends: its settings, the data it stores, and screenshots."
    "property=og:description": "The Event Registration block of the Volto and Aurora frontends: its settings, the data it stores, and screenshots."
    "property=og:title": "Event Registration block"
    "keywords": "Plone, tech event, block, registration, attendees"
---

(block-event-registration)=

# Event Registration block

```{block-summary} eventRegistration
```

```{screenshots} blocks/event-registration
The Event Registration block, with its button
```

The button opens the form.

```{screenshots} blocks/event-registration-form
The registration form, with the first name, the last name and the email address
```

(block-event-registration-placement)=

## Where you can use it

You can add the block to any page with blocks.
It reads the data of the event that the page belongs to.
A new **Attendees** database starts with this block on its page.

(block-event-registration-settings)=

## Settings

Every setting is optional.

```{block-settings} eventRegistration
```

The settings show in the sidebar of the editor.

```{screenshots} blocks/event-registration-settings
The settings of the Event Registration block
```

(block-event-registration-data)=

## Stored data

The page stores the type of the block and the settings that have a value.
Both frontends store the same data.

```{block-examples} eventRegistration
```

(block-event-registration-empty)=

## When it has nothing to show

Without an Attendees database, visitors see nothing.
In the editor, the block says "This event has no Attendees container, so visitors don't see this block."
See {doc}`/how-to-guides/enable-attendee-registration` to add one.
