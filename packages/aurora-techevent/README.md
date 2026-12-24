# @plone-collective/aurora-techevent

The Aurora frontend of a tech event (conference, symposium or seminar) site for Plone 6.
It offers the same components and the same data as the Volto add-on, [@plone-collective/volto-techevent](https://www.npmjs.com/package/@plone-collective/volto-techevent), so the content of a site shows in either frontend.

It is built with Quanta and `@plone/components`, and it uses the types and helpers of [@plone-collective/techevent](https://www.npmjs.com/package/@plone-collective/techevent), the core package that both frontends share.

| Volto | Aurora |
|---|---|
| ![A session in Volto](https://raw.githubusercontent.com/collective/tech-event/issues-57-58-59/docs/docs/_static/screenshots/volto/talk.png) | ![A session in Aurora](https://raw.githubusercontent.com/collective/tech-event/issues-57-58-59/docs/docs/_static/screenshots/aurora/talk.png) |

The documentation shows every component of this add-on next to its Volto counterpart: [Components, side by side](https://collective.github.io/tech-event/reference/components.html).

## Installation

Install the add-on in a Plone Aurora project, with the core package it needs:

```shell
pnpm add @plone-collective/aurora-techevent @plone-collective/techevent
```

Then add the add-on to the `addons` list of the project's `registry.config.ts`:

```typescript
import { addons } from '@plone/aurora/registry.config';

addons.push('@plone-collective/aurora-techevent');

export { addons };
```

The backend is [collective.techevent](https://pypi.org/project/collective.techevent/), the Python add-on that serves the content and the `@schedule` and `@sponsors` endpoints.
Install it in the Plone site first, as described in the [installation guide](https://collective.github.io/tech-event/how-to-guides/install-the-add-on.html).

## Documentation

The documentation of the project is at [https://collective.github.io/tech-event/](https://collective.github.io/tech-event/).
