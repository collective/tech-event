---
myst:
  html_meta:
    "description": "Use the example content of Tech Event Support for Plone to explore the add-on, and create a site with or without it."
    "property=og:description": "Use the example content of Tech Event Support for Plone to explore the add-on, and create a site with or without it."
    "property=og:title": "Use the example content"
    "keywords": "Plone, tech event, example content, demo, profile"
---

# Use the example content

This guide shows you how to load the example content that the add-on ships, and how to create a site without it.
The example content lets you explore the add-on before you add your own event.

## Load the example content in a new site

The script that creates the development site loads the example content by default.
Run the target with its default settings.

```shell
make backend-create-site
```

To create the site without the example content, set the `EXAMPLE_CONTENT` variable to `0` before you run the target.

```shell
EXAMPLE_CONTENT=0 make backend-create-site
```

## Load the demo profile in an existing site

The example content is a separate package, `demo`, with one profile for each frontend.
Apply the profile of your frontend with the `portal_setup` tool:

- `profile-demo:volto`, titled **Tech Event demo: Volto content**, for the Volto frontend;
- `profile-demo:aurora`, titled **Tech Event demo: Aurora content**, for the Aurora frontend.

Each profile creates the example pages of its frontend.

The content is an event of three days, with these items:

- a training, talks, an open space, a lightning talks slot and breaks
- a presenter with a photo, and one without
- five sponsorship levels, with sponsors in four of them

Two of the sponsors are made up.
One has a white logo and the other a logo with a transparent background.
They show how the site picks the background of a logo.

```{warning}
The demo profile adds content to the site.
Apply it only on a site that you use for testing, or on a site where the content is welcome.
```

## Export your own content

The example content lives in the backend package.
To update it with the content of your development site, run the following target.
It overwrites the example content that the package ships, so review the changes before you commit them.

```shell
make -C backend update-example-content
```

## Remove the example content

Delete the example items from the site when you start your own event.
The example items are ordinary content, so you can delete them with the usual Plone tools.
