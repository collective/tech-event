# @plone-collective/techevent

The types and helpers of a tech event (conference, symposium or seminar) site for Plone 6, shared by the two frontend add-ons:

- [@plone-collective/volto-techevent](https://www.npmjs.com/package/@plone-collective/volto-techevent), the Volto add-on, which uses this package.
- [@plone-collective/aurora-techevent](https://www.npmjs.com/package/@plone-collective/aurora-techevent), the Aurora add-on, which uses this package.

This package has no components. It is a dependency of both add-ons, so install the add-on you use, and it installs this package with it.

The screenshots show the home page of the event in each frontend, which both add-ons render from this package's types and helpers:

| Volto | Aurora |
|---|---|
| ![The home page in Volto](https://raw.githubusercontent.com/collective/tech-event/issues-57-58-59/docs/docs/_static/screenshots/volto/home.png) | ![The home page in Aurora](https://raw.githubusercontent.com/collective/tech-event/issues-57-58-59/docs/docs/_static/screenshots/aurora/home.png) |

## Installation

Install the package with the package manager of your project:

```bash
pnpm add @plone-collective/techevent
```

## Subpath exports

- `@plone-collective/techevent/types/*`: the types of the schedule, the sponsors, the presenters, the registration and the event settings.
- `@plone-collective/techevent/helpers/*`: the helpers of the dates, the colors, the icons, the schedule, the sponsors and the blocks.
- `@plone-collective/techevent/styles/tokens.css`: the CSS properties that every component shares. Load it before the other styles.
- `@plone-collective/techevent/styles/schedule.css`: the styles of the schedule block, which both add-ons load.

## Documentation

The documentation of the project is at [https://collective.github.io/tech-event/](https://collective.github.io/tech-event/).
