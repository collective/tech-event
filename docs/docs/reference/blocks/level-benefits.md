---
myst:
  html_meta:
    "description": "The Level Benefits block of the Volto and Aurora frontends: its settings, the data it stores, and screenshots."
    "property=og:description": "The Level Benefits block of the Volto and Aurora frontends: its settings, the data it stores, and screenshots."
    "property=og:title": "Level Benefits block"
    "keywords": "Plone, tech event, block, sponsors, benefits"
---

(block-level-benefits)=

# Level Benefits block

```{block-summary} levelBenefitsBlock
```

```{screenshots} blocks/level-benefits
The Level Benefits block, with the benefits of the Gold level
```

(block-level-benefits-placement)=

## Where you can use it

The editor offers the block only on a **Sponsorship Level**.
It shows the level of the page it is on.

(block-level-benefits-settings)=

## Settings

Every setting is optional.

```{block-settings} levelBenefitsBlock
```

The settings show in the sidebar of the editor.

```{screenshots} blocks/level-benefits-settings
The settings of the Level Benefits block
```

(block-level-benefits-data)=

## Stored data

The page stores the type of the block and the settings that have a value.
Both frontends store the same data.

```{block-examples} levelBenefitsBlock
```

(block-level-benefits-empty)=

## When it has nothing to show

Visitors see nothing.
In the editor, the block explains why:

- "This level has no benefits. Add them in its Benefits field." shows when the level lists no benefit.
- "The benefits of this level are no longer in the Sponsors Database. Choose them again in its Benefits field." shows when the database no longer defines the benefits of the level.
