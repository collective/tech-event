---
myst:
  html_meta:
    "description": "Views and routes of the frontend add-ons of Tech Event Support for Plone."
    "property=og:description": "Views and routes of the frontend add-ons of Tech Event Support for Plone."
    "property=og:title": "Views and routes"
    "keywords": "Volto, tech event, Aurora, views, routes, reference"
---

(blocks-and-views)=

# Views and routes

The Volto add-on `@plone-collective/volto-techevent` registers these views and routes.
The Aurora add-on `@plone-collective/aurora-techevent` offers the same ones.
See {doc}`components` for each view in both frontends, and {doc}`blocks/index` for the blocks.

## Views

The Attendees type is a page with blocks, and uses the default view.
A new Attendees database starts with a title block and an Event Registration block.

Each other content type has a view.
The views are registered for these portal types.

| Portal type | View |
| --- | --- |
| Attendee | Attendee view: the name, registration code, ticket, state and email address of a registration |
| Break | Slot view |
| Keynote | Session view |
| LightningTalks | Lightning talks view |
| Meeting | Slot view |
| OpenSpace | Session view |
| Presenter | Presenter view |
| Slot | Slot view |
| Sponsor | Sponsor view |
| Talk | Session view |
| Training | Session view |

## Routes

The add-on registers the route `registration/verify`, at the site root and below any event root, which is also excluded from the content routes.
It is the target of the link in the confirmation email, and verifies the registrant's email address.

It also registers the route `manage-registrations`, also excluded from the content routes.
Below an Attendees database, it is the registration desk: the registrations, with their tickets, filters by state, a search, and the workflow actions. On a narrow page, each registration is a card.
Anywhere else, it shows the page not found.
On an Attendees database, a **Manage registrations** button in the toolbar leads to it, for the organizers.
