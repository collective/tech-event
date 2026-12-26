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
| `--theme-high-contrast-color` | Benefits in an accordion | Light grey |
| `--default-container-width` | Width of the blocks | The width of the page |
| `--layout-container-width` | Width of the schedule and of the level comparison | 1440 pixels, and the width of the page |
| `--narrow-container-width` | Width of the text of a sponsor | 620 pixels |

The properties that start with `--techevent-` change the components one by one.

Volto loads the add-ons before the theme.
A rule of your theme with the same specificity as one of the add-on wins.

A theme built with Sass can import `addonsThemeCustomizationsMain`, as Volto Light Theme does.
Then Volto loads the styles of the add-on once more, after your theme and with its Sass variables.

If your theme registers a component with the name `Container`, the pages of the add-on use it.
Otherwise they use the container of Semantic UI, as the pages of Volto do.

## Move a site between themes

The content doesn't change.
A Listing block with the **Grid** variation keeps it, as the variation has the same name on plain Volto and in Volto Light Theme.
