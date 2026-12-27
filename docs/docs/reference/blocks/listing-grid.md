---
myst:
  html_meta:
    "description": "The Grid variation of the Listing block in the Volto and Aurora frontends: what it shows, the data it stores, and screenshots."
    "property=og:description": "The Grid variation of the Listing block in the Volto and Aurora frontends: what it shows, the data it stores, and screenshots."
    "property=og:title": "Grid of the Listing block"
    "keywords": "Plone, tech event, block, listing, presenters, sessions"
---

(block-listing-grid)=

# Grid of the Listing block

```{block-summary} listing/grid
```

```{screenshots} blocks/listing-grid-presenters
The Grid of the Listing block, with the presenters
```

The sessions show as cards with the color of their track.

```{screenshots} blocks/listing-grid-sessions
The Grid of the Listing block, with the sessions
```

(block-listing-grid-placement)=

## Where you can use it

You can add a Listing block to any page with blocks, and choose **Grid** as its variation.
In Volto, the variation comes from Volto Light Theme, or from this add-on when the project doesn't use that theme.
In Aurora, it comes from this add-on.

These types have a card of their own.

| Portal type | Card |
| --- | --- |
| Presenter | Presenter grid item |
| Keynote, OpenSpace, Talk, Training | Session grid item |

(block-listing-grid-settings)=

## Settings

The variation adds no settings to the ones of the Listing block.

The settings show in the sidebar of the editor.

```{screenshots} blocks/listing-grid-settings
The settings of a Listing block with the Grid variation
```

(block-listing-grid-data)=

## Stored data

The page stores the type of the block and the settings that have a value.
Both frontends store the same data.

```{block-examples} listing/grid
```

(block-listing-grid-empty)=

## When it has nothing to show

The Listing block of the frontend decides what shows without results.
The variation doesn't change it.
