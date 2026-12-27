---
myst:
  html_meta:
    "description": "The Sponsors Showcase block of the Volto and Aurora frontends: its three layouts, its settings, the data it stores, and screenshots."
    "property=og:description": "The Sponsors Showcase block of the Volto and Aurora frontends: its three layouts, its settings, the data it stores, and screenshots."
    "property=og:title": "Sponsors Showcase block"
    "keywords": "Plone, tech event, block, sponsors, logos"
---

(block-sponsors-showcase)=

# Sponsors Showcase block

```{block-summary} sponsorsShowcaseBlock
```

(block-sponsors-showcase-layouts)=

## Layouts

The images show the same sponsors in each layout.
See {ref}`choose-the-showcase-layout` to pick one.

### Wall

```{screenshots} blocks/sponsors-showcase-wall
The wall layout, with a row for each level and smaller logos as the levels go down
```

### Featured

```{screenshots} blocks/sponsors-showcase-featured
The featured layout, with the sponsor of the first level, its description and a link, above the other levels
```

### Strip

```{screenshots} blocks/sponsors-showcase-strip
The strip layout, with only the logos of the sponsors
```


(block-sponsors-showcase-placement)=

## Where you can use it

You can add the block to any page with blocks.
It reads the data of the event that the page belongs to.

(block-sponsors-showcase-settings)=

## Settings

Every setting is optional.

```{block-settings} sponsorsShowcaseBlock
```

The settings show in the sidebar of the editor.

```{screenshots} blocks/sponsors-showcase-settings
The settings of the Sponsors Showcase block
```

(block-sponsors-showcase-data)=

## Stored data

The page stores the type of the block and the settings that have a value.
Both frontends store the same data.

```{block-examples} sponsorsShowcaseBlock
```

(block-sponsors-showcase-empty)=

## When it has nothing to show

Visitors see nothing.
In the editor, the block explains why:

- "No level has a published sponsor. Add one below a sponsor level." shows when the event has no published sponsor.
- "None of the levels that this block shows has a published sponsor. Choose other levels in its settings." shows when the chosen levels have no published sponsor.
