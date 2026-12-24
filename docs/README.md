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

## Screenshots

The screenshots of the components are in `_static/screenshots`, one folder for each frontend.
They are captured by `scripts/capture_screenshots.py` from the demo site, with the Volto and Aurora frontends running.
From the root of the repository, run `make docs-screenshots`.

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
