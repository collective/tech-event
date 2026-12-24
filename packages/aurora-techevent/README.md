# @plone-collective/aurora-techevent

The Aurora frontend of a tech event (conference, symposium or seminar) site for Plone 6. It offers the same components and the same data as the Volto add-on, [@plone-collective/volto-techevent](https://www.npmjs.com/package/@plone-collective/volto-techevent), so the content of a site shows in either frontend.

It is built with Quanta and `@plone/components`, and it uses the types and helpers of [@plone-collective/techevent](https://www.npmjs.com/package/@plone-collective/techevent), the core package that both frontends share.

## Installation

Install the add-on in a Plone Aurora project, with the core package it needs:

```bash
pnpm add @plone-collective/aurora-techevent @plone-collective/techevent
```

Then add the add-on to the registry of the project, as the Aurora add-ons do.

The backend is [collective.techevent](https://pypi.org/project/collective.techevent/), the Python add-on that serves the content and the `@schedule` and `@sponsors` endpoints.

## Documentation

The documentation of the project is at [https://collective.github.io/tech-event/](https://collective.github.io/tech-event/).
