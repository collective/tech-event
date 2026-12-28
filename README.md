# Tech Event Support for Plone

Tech Event Support for Plone helps you build tech event sites (conference, symposium or seminar) with Plone 6, and Volto or Plone Aurora.
It is a monorepo with a backend add-on, an add-on for each frontend and the documentation.

- The backend, [collective.techevent](https://pypi.org/project/collective.techevent), is a Plone add-on.
  It provides the content types, the behaviors and the REST endpoints `@schedule` and `@sponsors`.
- The Volto frontend, [@plone-collective/volto-techevent](https://www.npmjs.com/package/@plone-collective/volto-techevent), is a Volto add-on.
  It provides the views, the blocks and the listings for the schedule and the sponsors.
- The Aurora frontend, [@plone-collective/aurora-techevent](packages/aurora-techevent), is a Plone Aurora add-on.
  It offers the same components and the same data as the Volto add-on.
- The documentation is at [collective.github.io/tech-event](https://collective.github.io/tech-event/).

Each frontend needs the backend.
The backend is designed to be used with one of the frontends.

[![CI](https://github.com/collective/tech-event/actions/workflows/main.yml/badge.svg)](https://github.com/collective/tech-event/actions/workflows/main.yml)
[![Docs](https://img.shields.io/badge/docs-collective.github.io-0083be.svg)](https://collective.github.io/tech-event/)
[![PyPI](https://img.shields.io/pypi/v/collective.techevent)](https://pypi.org/project/collective.techevent)
[![npm](https://img.shields.io/npm/v/@plone-collective/volto-techevent)](https://www.npmjs.com/package/@plone-collective/volto-techevent)
[![Built with Cookieplone](https://img.shields.io/badge/built%20with-Cookieplone-0083be.svg?logo=cookiecutter)](https://github.com/plone/cookieplone-templates/)

## Supported versions

| Component | Versions |
| --- | --- |
| Plone | 6.2 |
| Python | 3.11 to 3.14 |
| Volto | 19.9 |
| Plone Aurora | 1.0.0-alpha.40 |

## Quick start

### Prerequisites

-   An [operating system](https://6.docs.plone.org/install/create-project-cookieplone.html#prerequisites-for-installation) that runs all the requirements mentioned.
-   [uv](https://docs.astral.sh/uv/)
-   [Node.js 24 and pnpm](https://6.docs.plone.org/install/create-project.html#node-js)
-   [Make](https://6.docs.plone.org/install/create-project-cookieplone.html#make)
-   [Git](https://6.docs.plone.org/install/create-project-cookieplone.html#git)
-   [Docker](https://docs.docker.com/get-started/get-docker/) (optional)

### Install the code base

Clone the repository and change into it.

```shell
git clone git@github.com:collective/tech-event.git
cd tech-event
```

Install the backend and the frontends.

```shell
make install
```

### Start the servers

Create a Plone site on your first run.
The site comes with example content.

```shell
make backend-create-site
```

Start the backend at http://localhost:8080/.

```shell
make backend-start
```

In a new terminal, start the Volto frontend at http://localhost:3000/.

```shell
make volto-start
```

Or start the Aurora frontend at http://localhost:3100/.

```shell
make aurora-start
```

To learn more, follow the [first event tutorial](https://collective.github.io/tech-event/tutorials/first-event.html).

## Local stack deployment

The Docker Compose stack runs the backend and both frontends behind a Traefik router, with a Postgres database.
Volto is at http://tech-event.localhost, and Aurora at http://aurora.tech-event.localhost.

```shell
make stack-start
make stack-create-site
```

## Project structure

The add-ons are in `packages/`:

-   `packages/collective-techevent/`: the Python package `collective.techevent`, with the content types, behaviors, vocabularies and REST endpoints.
-   `packages/volto-techevent/`: the Volto add-on.
-   `packages/aurora-techevent/`: the Aurora add-on.
-   `packages/techevent/`: the types, helpers and styles that both frontend add-ons share.

The apps that develop and test them, and the documentation, have their own folders:

-   `backend/`: the Plone backend, with the example content.
-   `volto/`: the Volto app.
-   `aurora/`: the Aurora app.
-   `docs/`: the Sphinx documentation, published on GitHub Pages.

## Development commands

Run `make help` to list all the commands.

| Command | Description |
| --- | --- |
| `make install` | Install the backend and the frontends. |
| `make backend-create-site` | Create a Plone site, with the example content. |
| `make backend-start` | Start the backend at http://localhost:8080/. |
| `make volto-start` | Start the Volto frontend at http://localhost:3000/. |
| `make aurora-start` | Start the Aurora frontend at http://localhost:3100/. |
| `make format` | Format the backend and the frontends. |
| `make lint` | Lint the backend and the frontends. |
| `make check` | Format and lint the code base. |
| `make test` | Run the tests of the backend and the frontends. |
| `make docs-install` | Install the documentation toolchain. |
| `make docs-html` | Build the documentation, with warnings as errors. |
| `make docs-livehtml` | Build the documentation, with live reload in the browser. |
| `make -C docs clean` | Remove the documentation build. |

### Code quality

The backend uses Ruff, Pyroma, check-python-versions and zpretty.
The frontends use ESLint and Prettier, and Volto also uses Stylelint.
Each section can also be formatted and linted from its own folder.

## Documentation

The documentation covers the concepts, the tutorial, the how-to guides and the reference.
It also shows how to plan the content of a conference, and how to use the example content.

Build it locally with the following command.

```shell
make docs-html
```

## Credits and acknowledgements

Generated using [Cookieplone](https://github.com/plone/cookieplone) and [cookieplone-templates](https://github.com/plone/cookieplone-templates/).
A special thanks to all contributors and supporters!
