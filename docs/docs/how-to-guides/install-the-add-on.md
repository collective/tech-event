---
myst:
  html_meta:
    "description": "Install the backend and frontend add-ons of Tech Event Support for Plone in an existing Plone 6 and Volto project."
    "property=og:description": "Install the backend and frontend add-ons of Tech Event Support for Plone in an existing Plone 6 and Volto project."
    "property=og:title": "Install the add-on in an existing project"
    "keywords": "Plone, Volto, installation, collective.techevent, volto-techevent"
---

(install-the-add-on)=

# Install the add-on in an existing project

This guide shows you how to add Tech Event Support for Plone to a Plone 6 project.
It assumes that you have a working Plone 6.2 backend.
The frontend is one of two: Volto, with the Volto add-on, or Plone Aurora, with the Aurora add-on.
Both frontends show the same content, so you can pick the one that fits your project.

Supported versions are Plone 6.2 on Python 3.11 to 3.14, Volto 19.9, and Plone Aurora 1.0.0-alpha.40.

## Choose the frontend

| Volto | Aurora |
|---|---|
| ![The home page in Volto](../_static/screenshots/volto/home.png) | ![The home page in Aurora](../_static/screenshots/aurora/home.png) |

| | Volto | Aurora |
|---|---|---|
| Frontend add-on | `@plone-collective/volto-techevent` | `@plone-collective/aurora-techevent` |
| Built with | Semantic UI and the Volto block editor | Quanta and `@plone/components` |
| Install with | `pnpm add` in the Volto project | `pnpm add` in the Aurora project |

Install the backend in both cases.
Then follow the section for your frontend.

## Install the backend add-on

Add the backend package to your project's Python dependencies.
Use uv, as in the following command.

```shell
uv add collective.techevent
```

The add-on loads through the `plone.autoinclude.plugin` entry point, so you do not need to change your ZCML.
If your project loads its ZCML explicitly, add the include to your configuration.

```xml
<include package="collective.techevent" />
```

Restart the backend after installing the package.
ZCML changes only take effect after a restart.

Then install the profile in the Plone site.
In the Add-ons control panel, activate **Tech Event for Plone: Install**.

## Install the Volto add-on

Add the Volto add-on to your frontend project with `pnpm`.

```shell
pnpm add @plone-collective/volto-techevent
```

Add the add-on to the `addons` list in the project's `package.json`.

```json
{
  "addons": [
    "@plone-collective/volto-techevent"
  ]
}
```

The add-on works on plain Volto, so a theme is optional.
See {doc}`configure-the-volto-add-on` to use it with Volto Light Theme or with your own theme.

## Install the Aurora add-on

Add the Aurora add-on and the core package it needs to your Plone Aurora project with `pnpm`.

```shell
pnpm add @plone-collective/aurora-techevent @plone-collective/techevent
```

Then add the add-on to the `addons` list of the project's `registry.config.ts`, as the Aurora app of this project does.

```typescript
import { addons } from '@plone/aurora/registry.config';

addons.push('@plone-collective/aurora-techevent');

export { addons };
```

The Aurora add-on reads the same `@schedule` and `@sponsors` endpoints as the Volto add-on, so the content is the same.
See {doc}`/reference/blocks/index` and {doc}`/reference/components` for the blocks and the components that it offers.

## Check the installation

Start the backend and the frontend.
Open the Plone site in the browser.
The **Schedule** and the sponsor blocks appear in the block chooser, in the **Event** and **Event Sponsors** groups.

```{note}
This guide describes the target state of version 1.0.0.
Check the release notes if you install an earlier version.
```
