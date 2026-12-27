---
myst:
  html_meta:
    "description": "The blocks of Tech Event Support for Plone, each with its settings, its stored data, and screenshots in Volto and Aurora."
    "property=og:description": "The blocks of Tech Event Support for Plone, each with its settings, its stored data, and screenshots in Volto and Aurora."
    "property=og:title": "Blocks"
    "keywords": "Plone, tech event, blocks, Volto, Aurora, reference"
---

(blocks)=

# Blocks

Editors add these blocks to a page.
The Volto add-on `@plone-collective/volto-techevent` and the Aurora add-on `@plone-collective/aurora-techevent` offer the same blocks, with the same data.

```{toctree}
:maxdepth: 1
:hidden: true

schedule
event-registration
sponsors-showcase
sponsor-level
level-benefits
level-comparison
listing-grid
```

`````{grid} 1 1 2 2
:gutter: 3

````{grid-item-card} 📅 Schedule
:link: schedule
:link-type: doc

The sessions and breaks of the event, one day at a time.
````

````{grid-item-card} 🎟️ Event Registration
:link: event-registration
:link-type: doc

A button that opens the registration form, or the registration of the visitor.
````

````{grid-item-card} 💛 Sponsors Showcase
:link: sponsors-showcase
:link-type: doc

The sponsors of the event, as a wall, with the first level featured, or as a strip.
````

````{grid-item-card} 🏅 Sponsor Level
:link: sponsor-level
:link-type: doc

The price of one level, a button and its sponsors.
````

````{grid-item-card} ✅ Level Benefits
:link: level-benefits
:link-type: doc

The benefits of one level.
````

````{grid-item-card} ⚖️ Level Comparison
:link: level-comparison
:link-type: doc

The levels side by side, with their benefits and prices.
````

````{grid-item-card} 🔲 Grid of the Listing block
:link: listing-grid
:link-type: doc

Presenters and sessions as cards.
````
`````

(blocks-data)=

## Where the data comes from

A block stores only its settings.
It reads the rest from the event when the page shows.
The forms of Volto and Aurora may add settings of their own, such as the theme of the block in Aurora.
The pages of the blocks explain the settings of the add-ons.

| Blocks | Endpoint |
| --- | --- |
| Schedule | `@schedule` |
| Event Registration | `@registration` |
| Sponsors Showcase, Sponsor Level, Level Benefits, Level Comparison | `@sponsors` |

See {doc}`/reference/rest-api` for the data of each endpoint.

(blocks-schema)=

## Descriptions for agents and tools

Volto and Plone Aurora describe the blocks of a site at `/@blocks-schema`, for agents and other tools that write pages.
Both add-ons document their blocks there: what each block shows, the data it stores, and examples.
The **Grid** variation of the Listing block has a description too.

The endpoint needs a logged-in user.
On the path of a content item, it lists only the blocks that suit the item.
Sponsor Level and Level Benefits show only for a sponsor level.
See [the reference of the endpoint](https://6.docs.plone.org/volto/reference/blocks-schema-endpoint.html) in the Volto documentation.
