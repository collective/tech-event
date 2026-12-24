# Tech Event Support for Plone (collective.techevent)

`collective.techevent` is a Plone add-on for building tech event sites: conferences, symposiums and seminars.
It provides the content types, the behaviors, the vocabularies and the REST endpoints that a tech event needs.

The add-on is designed to be used with one of the two frontends that show the event:

-   [@plone-collective/volto-techevent](https://www.npmjs.com/package/@plone-collective/volto-techevent), the Volto add-on.
-   [@plone-collective/aurora-techevent](https://www.npmjs.com/package/@plone-collective/aurora-techevent), the Plone Aurora add-on, which offers the same components and the same data.

The two frontends show the same content, so you choose the one that fits your project.

| Volto | Aurora |
|---|---|
| ![A session in Volto](https://raw.githubusercontent.com/collective/tech-event/issues-57-58-59/docs/docs/_static/screenshots/volto/talk.png) | ![A session in Aurora](https://raw.githubusercontent.com/collective/tech-event/issues-57-58-59/docs/docs/_static/screenshots/aurora/talk.png) |

Read the documentation at [collective.github.io/tech-event](https://collective.github.io/tech-event/), which shows every component of both frontends side by side.

## Features

-   **Event**: one edition of the event, with its dates, tracks, levels, audiences and durations.
    The site itself is the event, or each edition is a Tech Event item.
-   **Schedule**: a container for the slots of the program.
    Slots are talks, keynotes, trainings, lightning talks, open spaces, meetings, breaks and general slots.
-   **Presenters**: the people who take part in the event, with their biography, email address and labels.
-   **Locations**: venues, and rooms inside each venue.
-   **Sponsors**: a sponsors database with the benefits, the sponsorship levels and the sponsors.
-   **REST endpoints** on the event root:
    -   `@schedule` returns the published slots, grouped by day and by room.
    -   `@sponsors` returns the published sponsors, grouped by sponsorship level, with the benefits of each level.

## Supported versions

Plone 6.2, on Python 3.11 to 3.14.

## Installation

Add the package to your project's dependencies.

```shell
uv add collective.techevent
```

The add-on loads through the `plone.autoinclude.plugin` entry point.
If your project loads its ZCML explicitly, add the include to your configuration.

```xml
<include package="collective.techevent" />
```

Restart the backend after you install the package.

Then install the profile **Tech Event for Plone: Install** in the Add-ons control panel of the Plone site.
The demo package adds example content, which is useful to explore the add-on.
It has one profile for each frontend: **Tech Event demo: Volto content** and **Tech Event demo: Aurora content**.
The demo package is not installed with this package: it lives in the backend app of the repository.

## Frontend

Install the frontend add-on that your project uses.
The Volto add-on needs the Volto theme of your project, and it is tested with `@kitconcept/volto-light-theme` version 8.0.0.

Volto, with the Volto add-on:

```shell
pnpm add @plone-collective/volto-techevent
```

Plone Aurora, with the Aurora add-on and the core package that both frontends share:

```shell
pnpm add @plone-collective/aurora-techevent @plone-collective/techevent
```

## Documentation

-   [Concepts](https://collective.github.io/tech-event/concepts/): how an event site is built.
-   [Tutorial](https://collective.github.io/tech-event/tutorials/first-event.html): create your first event.
-   [How-to guides](https://collective.github.io/tech-event/how-to-guides/): install, configure and run an event.
-   [Reference](https://collective.github.io/tech-event/reference/): content types, behaviors, endpoints, settings and the components of both frontends.

## Contribute

-   [Issue tracker](https://github.com/collective/tech-event/issues)
-   [Source code](https://github.com/collective/tech-event)

To set up a development environment, clone the repository and run `make install` in the root of the repository.
Run `make backend-test` in the root of the repository to run the tests of the backend.

## License

GPL-2.0-only.
