---
myst:
  html_meta:
    "description": "The CSS properties of the Volto and Aurora add-ons of Tech Event Support for Plone, with their defaults, examples and old names."
    "property=og:description": "The CSS properties of the Volto and Aurora add-ons of Tech Event Support for Plone, with their defaults, examples and old names."
    "property=og:title": "CSS properties"
    "keywords": "Plone, Volto, Aurora, CSS, theme, custom properties"
---

(css-properties)=

# CSS properties

A theme changes the components of the add-ons with these CSS properties.
Volto and Aurora read the same ones.
Set them on `:root`, or on any element around a component.

```css
:root {
  --techevent-color-primary: #7a1f5c;
  --techevent-color-on-primary: #fff;
}

.my-sponsors {
  --techevent-sponsor-background: #f5f5f5;
}
```

(css-properties-colors)=

## Colors

| Property | Default | Example | Used for |
| --- | --- | --- | --- |
| `--techevent-color-primary` | `rgb(1, 106, 173)` | `#7a1f5c` | Selected tabs, keynotes, the focus ring, links and main buttons |
| `--techevent-color-on-primary` | `#fff` | `#fff8e7` | Text on the primary color |
| `--techevent-color-surface` | The background of the page | `#fffdf5` | Background |
| `--techevent-color-text` | The text color of the page | `#222` | Text |
| `--techevent-color-text-soft` | The text at 78% on the background | `#555` | Dates, rooms and captions |
| `--techevent-color-line` | The text at 16% on the background | `#ccc` | Borders, and labels without a color |
| `--techevent-color-quiet` | The text at 6% on the background | `#f3f3f3` | Session cards without a track, breaks and roles |
| `--techevent-color-success` | `#0f5132` | `#14532d` | An included benefit, a person who attended, and an action that worked |
| `--techevent-color-info` | `#0b3b6f` | `#1e3a8a` | A person who is registered, and what a registration waits for |
| `--techevent-color-warning` | `#5c3b00` | `#713f12` | A pending registration, and the question before cancelling |
| `--techevent-color-danger` | `#8a1c1c` | `#7f1d1d` | A cancelled registration, errors, and the button that cancels |

The success, info, warning and danger colors are the color of a text on a light tint of the same color.
Pick dark ones, with a contrast of at least 4.5:1.
On a page with light text, the components mix them with the text color, and they read there too.

(css-properties-sizes)=

## Text, corners and space

| Property | Default | Example | Used for |
| --- | --- | --- | --- |
| `--techevent-font-size` | `16px` | `18px` | The text size that the others derive from |
| `--techevent-radius` | `6px` | `0` | Corners |
| `--techevent-space` | `8px` | `10px` | Gaps, which are multiples of it |
| `--techevent-tint` | `13%` | `20%` | How much of the color of its track a slot, a session card and the header of a session take |

(css-properties-schedule)=

## Schedule

| Property | Default | Example | Used for |
| --- | --- | --- | --- |
| `--techevent-schedule-minute` | `2.4px` | `3px` | The height of a minute |
| `--techevent-schedule-room-min-width` | `200px` | `240px` | The width under which the rooms scroll |
| `--techevent-schedule-column-gap` | `8px` | `4px` | The space between the rooms |
| `--techevent-schedule-times-width` | `56px` | `72px` | The width of the column with the times |
| `--techevent-schedule-sticky-top` | `0` | `80px` | The height of a page header that stays in place, so the names of the rooms stay below it |

(css-properties-listings)=

## Presenters and sessions

| Property | Default | Example | Used for |
| --- | --- | --- | --- |
| `--techevent-session-card-min-width` | `300px` | `260px` | The width from which one more card fits in a row of the **Grid** variation. Volto Light Theme sets the columns itself |
| `--techevent-presenter-photo-width` | `200px` | `160px` | The widest that the photo of a presenter gets in a listing |

(css-properties-sponsors)=

## Sponsors

| Property | Default | Example | Used for |
| --- | --- | --- | --- |
| `--techevent-sponsor-width` | `180px`, and wider for a higher level | `220px` | The width of the tile of a sponsor, outside the showcase |
| `--techevent-sponsor-background` | `#fff`, grey or black | `#f5f5f5` | The background of the tile of a sponsor. By default, the one that the logo reads on |
| `--techevent-sponsor-padding` | `6% 8%` | `12px` | The space around the logo |

By default, the tile of a sponsor is `260px` wide for the level `silver` and `320px` for `gold`.
It is `400px` wide for `platinum` and `organizer`, and `480px` for `diamond`.
A sponsor of any other level has a tile of `180px`.
In the showcase, the order of the levels sets the size.

(css-properties-track)=

## Color of a track

The colors of the tracks, the levels and the audiences come from the event settings.
The add-ons set these properties on each element that has a color.
A theme reads them and doesn't set them.

| Property | Value | Example | Meaning |
| --- | --- | --- | --- |
| `--techevent-track-color` | From the event settings | `border-color: var(--techevent-track-color);` | The color of the track, the level or the audience |
| `--techevent-on-track-color` | `#000000` or `#ffffff` | `color: var(--techevent-on-track-color);` | The text color that reads on that color |

A session shows the color of its track in a small square and as a light tint.
The text is never on the color itself.
Any color works.

(css-properties-old-names)=

## Old names

These are the names of 1.0.0b5 and earlier versions.
They still work in this release, only in the component that read them before.

```{warning}
The old names stop working in the next release.
```

When a theme sets both names, the new one wins.

| Old name | New name | Where it still works |
| --- | --- | --- |
| `--techevent-schedule-color` | `--techevent-color-primary` | Schedule |
| `--techevent-schedule-reverse-color` | `--techevent-color-on-primary` | Schedule |
| `--techevent-schedule-surface-color` | `--techevent-color-surface` | Schedule |
| `--techevent-schedule-text-color` | `--techevent-color-text` | Schedule |
| `--techevent-schedule-font-size` | `--techevent-font-size` | Schedule |
| `--techevent-schedule-radius` | `--techevent-radius` | Schedule |
| `--techevent-sessionTile-background-color` | `--techevent-color-quiet` | Session cards |
| `--techevent-slotInfo-color` | `--techevent-color-text-soft` | Date, room and language of a session |
| `--techevent-presenter-category-background-color` | `--techevent-color-quiet` | Roles of a presenter |
| `--techevent-sponsorlevel-border-color` | `--techevent-color-primary` | Sponsors Showcase |
| `--techevent-sponsortile-background-main` | `--techevent-sponsor-background` | Tile of a sponsor |
| `--techevent-sponsortile-padding` | `--techevent-sponsor-padding` | Tile of a sponsor |
| `--techevent-sponsortile-max-width` | `--techevent-sponsor-width` | Tile of a sponsor |
