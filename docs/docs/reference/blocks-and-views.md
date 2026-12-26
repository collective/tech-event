---
myst:
  html_meta:
    "description": "Blocks, views and listing templates of the Volto add-on Tech Event Support for Plone."
    "property=og:description": "Blocks, views and listing templates of the Volto add-on Tech Event Support for Plone."
    "property=og:title": "Blocks and views"
    "keywords": "Volto, tech event, blocks, views, listing, reference"
---

(blocks-and-views)=

# Blocks and views

The Volto add-on `@plone-collective/volto-techevent` registers these blocks, views and listing templates.
The Aurora add-on `@plone-collective/aurora-techevent` offers the same components, with the same data.
See {doc}`components` for each of them, side by side with its screenshots.

## Blocks

The blocks are in two groups: **Event** and **Event Sponsors**.

| Block | Group | Block type | Description |
| --- | --- | --- | --- |
| Schedule | Event | `scheduleBlock` | Shows the schedule from the `@schedule` endpoint. Options: title, show the day index, filter by day. |
| Event Registration | Event | `eventRegistration` | Shows whether the event takes registrations, and a button that opens the registration form, or the visitor's registration, in a modal, from the `@registration` endpoint. Options: title, button label. |
| Sponsors Showcase | Event Sponsors | `sponsorsShowcaseBlock` | Shows the sponsors by level, as a wall, with the first level featured, or as a strip of logos. |
| Sponsor Level | Event Sponsors | `sponsorLevelBlock` | Shows the price of one level, a button and its sponsors. |
| Level Benefits | Event Sponsors | `levelBenefitsBlock` | Shows the benefits of one level. |
| Level Comparison | Event Sponsors | `levelComparisonBlock` | Compares the levels, their benefits and their prices, in a table or, on a narrow page, in cards. |

The sponsor blocks read the data from the `@sponsors` endpoint.
The Schedule block reads the data from the `@schedule` endpoint.

The Event Registration block takes its modal and its form from the component registry, as `TechEventRegistrationModal` and `TechEventRegistrationForm`, so another add-on can replace them.

### Descriptions for agents and tools

Volto and Plone Aurora describe the blocks of a site at `/@blocks-schema`, for agents and other tools that write pages.
Both add-ons document their blocks there: what each block shows, the data it stores, and examples.
The **Grid** variation of the Listing block has a description too.

The endpoint needs a logged-in user.
On the path of a content item, it lists only the blocks that suit the item, so Sponsor Level and Level Benefits show only for a sponsor level.
See [the reference of the endpoint](https://6.docs.plone.org/volto/reference/blocks-schema-endpoint.html) in the Volto documentation.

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

## Listing templates

The Listing block can show presenters and sessions in a grid, with its **Grid** variation.
In Volto, the variation comes from Volto Light Theme, or from this add-on when the project doesn't use that theme.
In Aurora, it comes from this add-on.
These templates are registered for the types below.

| Portal type | Template |
| --- | --- |
| Presenter | Presenter grid item |
| Keynote | Session grid item |
| OpenSpace | Session grid item |
| Talk | Session grid item |
| Training | Session grid item |

## Routes

The add-on registers the route `registration/verify`, at the site root and below any event root, which is also excluded from the content routes.
It is the target of the link in the confirmation email, and verifies the registrant's email address.

It also registers the route `manage-registrations`, also excluded from the content routes.
Below an Attendees database, it is the registration desk: the registrations, with their tickets, filters by state, a search, and the workflow actions. On a narrow page, each registration is a card.
Anywhere else, it shows the page not found.
On an Attendees database, a **Manage registrations** button in the toolbar leads to it, for the organizers.
