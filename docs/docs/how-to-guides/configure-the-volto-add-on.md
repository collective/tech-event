---
myst:
  html_meta:
    "description": "Use the Volto add-on of Tech Event Support for Plone on plain Volto, with Volto Light Theme, or with your own theme."
    "property=og:description": "Use the Volto add-on of Tech Event Support for Plone on plain Volto, with Volto Light Theme, or with your own theme."
    "property=og:title": "Configure the Volto add-on"
    "keywords": "Volto, theme, volto-light-theme, volto-techevent, configuration"
---

(configure-the-theme)=

# Configure the Volto add-on

The Volto add-on works on plain Volto, and with the theme of your project.
It brings the styles of its own blocks and pages, and you don't need to import them.

## Use plain Volto

Add the add-on to your project.
There is nothing else to configure.

```json
{
  "addons": [
    "@plone-collective/volto-techevent"
  ]
}
```

Plain Volto has no grid for the Listing block, so the add-on adds one.
Choose the **Grid** variation to show the sessions and the presenters as cards.

## Use Volto Light Theme

[Volto Light Theme](https://github.com/kitconcept/volto-light-theme) is optional.
The add-on supports its version 8.

```shell
pnpm add @kitconcept/volto-light-theme@^8.0.0
```

Set it as the theme of your project, in {file}`volto.config.js`.

```js
module.exports = {
  addons: [
    '@kitconcept/volto-light-theme',
    '@plone-collective/volto-techevent',
  ],
  theme: '@kitconcept/volto-light-theme',
};
```

With this theme, the add-on takes the container widths, the colors and the Sass variables of the theme.
The Listing block has the grid of the theme.

## Use your own theme

The add-on reads these CSS properties, when your theme sets them on `:root` or on a block.

| Property | Used for | Without it |
| --- | --- | --- |
| `--theme-color` | Background | White |
| `--theme-foreground-color` | Text and lines | Black |
| `--theme-high-contrast-color` | Session cards | Light grey |
| `--default-container-width` | Width of the blocks | The width of the page |
| `--layout-container-width` | Width of the schedule | 1440 pixels, and the width of the page |

The properties that start with `--techevent-` change the components of the add-on.
Set them on `:root`, or on any element around a component.
The Aurora add-on reads the same ones.

| Property | Default | Used for |
| --- | --- | --- |
| `--techevent-color-primary` | `rgb(1, 106, 173)` | Selected tabs, keynotes, the focus ring, the button and the links of the sponsors, and the main buttons of the registration |
| `--techevent-color-success` | `#0f5132` | The benefits that a sponsor level includes, a person who attended, and an action that worked |
| `--techevent-color-info` | `#0b3b6f` | A person who is registered, and what a registration waits for |
| `--techevent-color-warning` | `#5c3b00` | A pending registration, and the question before cancelling |
| `--techevent-color-danger` | `#8a1c1c` | A cancelled registration, errors, and the button that cancels |
| `--techevent-color-on-primary` | `#fff` | Text on the primary color |
| `--techevent-color-surface` | The background of the page | Background |
| `--techevent-color-text` | The text color of the page | Text |
| `--techevent-color-text-soft` | The text at 78% on the background | The type of a session, and captions |
| `--techevent-color-line` | The text at 16% on the background | Borders, and labels without a color |
| `--techevent-color-quiet` | The text at 6% on the background | Session cards, breaks and roles |
| `--techevent-font-size` | `16px` | The text size that the others derive from |
| `--techevent-radius` | `6px` | Corners |
| `--techevent-space` | `8px` | Gaps, which are multiples of it |
| `--techevent-tint` | `13%` | How much of the color of its track a slot, a session card and the header of a session take |
| `--techevent-session-card-min-width` | `300px` | The width from which one more card fits in a row of the **Grid** variation. Volto Light Theme sets the columns itself |
| `--techevent-presenter-photo-width` | `200px` | The widest that the photo of a presenter gets in a listing |
| `--techevent-sponsor-width` | `180px` | The width of the tile of a sponsor, outside the showcase |
| `--techevent-sponsor-background` | White, grey or black | The background of the tile of a sponsor. By default, the one that the logo reads on |
| `--techevent-sponsor-padding` | `6% 8%` | The space around the logo |

The success, info, warning and danger colors are the color of a text on a light tint of the same color.
Pick dark ones, with a contrast of at least 4.5:1.
On a page with light text, the components mix them with the text color, so they read there too.

The colors of the tracks, the levels and the audience come from the event settings.
A session shows the color of its track in a small square and as a light tint, and the colors of its levels and audience in a dot.
The text is never on the color itself, so any color works.

Volto loads the add-ons before the theme.
A rule of your theme with the same specificity as one of the add-on wins.

A theme built with Sass can import `addonsThemeCustomizationsMain`, as Volto Light Theme does.
Then Volto loads the styles of the add-on once more, after your theme and with its Sass variables.

If your theme registers a component with the name `Container`, the pages of the add-on use it.
Otherwise they use the container of Semantic UI, as the pages of Volto do.

## Move a site between themes

The content doesn't change.
A Listing block with the **Grid** variation keeps it, as the variation has the same name on plain Volto and in Volto Light Theme.
