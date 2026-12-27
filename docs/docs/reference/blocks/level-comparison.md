---
myst:
  html_meta:
    "description": "The Level Comparison block of the Volto and Aurora frontends: its settings, the data it stores, and screenshots."
    "property=og:description": "The Level Comparison block of the Volto and Aurora frontends: its settings, the data it stores, and screenshots."
    "property=og:title": "Level Comparison block"
    "keywords": "Plone, tech event, block, sponsors, benefits, prices"
---

(block-level-comparison)=

# Level Comparison block

```{block-summary} levelComparisonBlock
```

```{screenshots} blocks/level-comparison
The Level Comparison block, with a row for each benefit and a column for each level
```

On a narrow page, each level has a card.

```{screenshots} blocks/level-comparison-narrow
The Level Comparison block on a narrow page, with a card for each level
```

(block-level-comparison-placement)=

## Where you can use it

You can add the block to any page with blocks.
It reads the data of the event that the page belongs to.

(block-level-comparison-settings)=

## Settings

Every setting is optional.

```{block-settings} levelComparisonBlock
```

The settings show in the sidebar of the editor.

```{screenshots} blocks/level-comparison-settings
The settings of the Level Comparison block
```

(block-level-comparison-data)=

## Stored data

The page stores the type of the block and the settings that have a value.
Both frontends store the same data.

```{block-examples} levelComparisonBlock
```

(block-level-comparison-empty)=

## When it has nothing to show

Visitors see nothing.
In the editor, the block explains why:

- "No level shows in the navigation. Add a Sponsorship Level to the Sponsors Database, and publish it." shows when the event has no published level, or every level is excluded from the navigation.
- "No benefits are set. Add them in the Benefits field of the Sponsors Database." shows when the database defines no benefit.
