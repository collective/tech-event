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

With this theme, the add-on takes the container widths and the colors of the theme.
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

```css
:root {
  --techevent-color-primary: #7a1f5c;
  --techevent-radius: 0;
}
```

See {doc}`/reference/css-properties` for every property, with its default.
The Aurora add-on reads the same ones.

Volto loads the add-ons before the theme.
A rule of your theme with the same specificity as one of the add-on wins.

The add-on has no Sass files, so the Sass variables of a theme don't change it.
Set the CSS properties instead.

If your theme registers a component with the name `Container`, the pages of the add-on use it.
Otherwise they use the container of Semantic UI, as the pages of Volto do.

## Move a site between themes

The content doesn't change.
A Listing block with the **Grid** variation keeps it, as the variation has the same name on plain Volto and in Volto Light Theme.
