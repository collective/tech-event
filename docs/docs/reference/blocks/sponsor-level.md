---
myst:
  html_meta:
    "description": "The Sponsor Level block of the Volto and Aurora frontends: its settings, the data it stores, and screenshots."
    "property=og:description": "The Sponsor Level block of the Volto and Aurora frontends: its settings, the data it stores, and screenshots."
    "property=og:title": "Sponsor Level block"
    "keywords": "Plone, tech event, block, sponsors, sponsorship level"
---

(block-sponsor-level)=

# Sponsor Level block

```{block-summary} sponsorLevelBlock
```

```{screenshots} blocks/sponsor-level
The Sponsor Level block, with the price of the level, a button and the sponsors
```

(block-sponsor-level-placement)=

## Where you can use it

The editor offers the block only on a **Sponsorship Level**.
It shows the level of the page it is on.

(block-sponsor-level-settings)=

## Settings

Every setting is optional.

```{block-settings} sponsorLevelBlock
```

The settings show in the sidebar of the editor.

```{screenshots} blocks/sponsor-level-settings
The settings of the Sponsor Level block
```

(block-sponsor-level-data)=

## Stored data

The page stores the type of the block and the settings that have a value.
Both frontends store the same data.

```{block-examples} sponsorLevelBlock
```

(block-sponsor-level-empty)=

## When it has nothing to show

Without a price, a call to action and a sponsor, visitors see nothing.
Without a sponsor, the block still shows the price and the call to action.
In the editor, it then says "This level has no published sponsor."
