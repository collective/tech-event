# Tech Event Support for Plone: documentation

This folder contains the Sphinx documentation of Tech Event Support for Plone.
It is built with the [Plone Sphinx Theme](https://github.com/plone/plone-sphinx-theme) and written in MyST.

The documentation is published at [collective.github.io/tech-event](https://collective.github.io/tech-event/).

The documentation has no environment of its own.
Its requirements are in `requirements.txt`, and they are installed into the root `.venv` of the repository, the environment that the backend uses.

## Prerequisites

-   [uv](https://docs.astral.sh/uv/) installs the requirements and creates the root `.venv`.

Install uv with the following command, or follow the [uv installation page](https://docs.astral.sh/uv/getting-started/installation/).

```shell
curl -LsSf https://astral.sh/uv/install.sh | sh
```

## Install the toolchain

Install the requirements from this folder or from the root of the repository.

```shell
make install
```

From the root of the repository, the equivalent command is `make docs-install`.

## Build the documentation

To build the HTML documentation, with warnings as errors as the continuous integration does, run the following command.
The output goes to `_build/html`.

```shell
make html
```

To build the documentation with live reload in the browser, on port 8050, run the following command.

```shell
make livehtml
```

## Check the documentation

To check the links, and fail on the broken ones, run the following command.
The link to the published site is not checked, because the site is published by the same pipeline.

```shell
make linkcheckbroken
```

To check the style, run the following command.
Vale reads the configuration in `.vale.ini`.

```shell
make vale
```

## Blocks

Each block has a page in `docs/reference/blocks`.
The settings and the examples of the page come from the `docs.block.md` files of the add-ons, and from `data/blocks`, which has the settings that each add-on registers.
When you change the settings of a block, change its `docs.block.md` in both add-ons.
Then write `data/blocks` again, from the root of the repository.

```shell
make docs-block-facts
```

The following test fails when a block has no page, no screenshots, or a setting that its page doesn't explain.
It also compares the page of the CSS properties with the stylesheets.

```shell
make docs-test
```

## Screenshots

The screenshots are in `docs/_static/screenshots`, one folder for each frontend.
The script `scripts/capture_screenshots.py` captures them from the example content.
Start the backend and both frontends, each in its terminal, from the root of the repository.

```shell
make -C aurora ci-acceptance-backend-start
```

```shell
make -C volto acceptance-frontend-prod-start
```

```shell
PORT=3001 make -C aurora acceptance-frontend-prod-start
```

Then capture every image, or only the ones whose names start with a word.

```shell
make docs-screenshots
make docs-screenshots ARGS="--only blocks/schedule"
```

The script needs a site without registrations.
It registers invented people, and deletes them at the end.
Look at each image before you commit it.

## Clean the build

To remove the build, run the following command.

```shell
make clean
```

## Structure

The pages follow the Diátaxis framework, in four sections: tutorials, how-to guides, concepts and reference.
The Appendices hold the glossary and the index.
The file `docs/conf.py` controls the configuration of the documentation.
To add a dependency, add it to `requirements.txt`, install it with `make install`, and add its extension to the `extensions` list of `docs/conf.py`.

## Record a change that affects an upgrade

The facts of the upgrade guide are in `upgrades/upgrades.json`, and the tables of the pages come from it.
Add an entry there when a change adds an upgrade step, or adds, renames or removes a name that a project uses.
A new kind of change also needs a table in `docs/how-to-guides/upgrade-the-add-on.md`.

Then compare the file with the code.
The test fails when one of these has no entry:

- an upgrade step
- a `--techevent-*` CSS property that is new, renamed or gone
- a component of the Volto add-on that changed since the baseline
- a module, an export, a file, a CSS class, a Sass name, a message or a dependency of the Volto add-on that is gone

```shell
make test
```

Before a release, replace `unreleased` with its version in the new entries.
To start from a later release, change `baseline` in the file, and record what that release has with the following command.

```shell
uv run --script scripts/upgrade_baseline.py 1.0.0b5
```
