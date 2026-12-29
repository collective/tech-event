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

The script that creates the development sites loads the example content by default.
It creates two sites, `volto` for the Volto frontend and `aurora` for the Aurora frontend.
Run the target with its default settings.

```shell
make backend-create-site
```

To create the sites without the example content, set the `EXAMPLE_CONTENT` variable to `0` before you run the target.

```shell
EXAMPLE_CONTENT=0 make backend-create-site
```

Each frontend uses its own site by default: the Volto frontend reads `http://localhost:8080/volto`, and the Aurora frontend `http://localhost:8080/aurora`.

## Load the demo profile in an existing site

The example content is a separate package, `demo`, with one profile for each frontend.
Apply the profile of your frontend with the `portal_setup` tool:

- `profile-demo:volto`, titled **Tech Event demo: Volto content**, for the Volto frontend;
- `profile-demo:aurora`, titled **Tech Event demo: Aurora content**, for the Aurora frontend.

Each profile imports its own folder of the package, which is an export of a site.
The Aurora pages are stored the way the Aurora editor stores them, as Plate documents, so the Aurora profile needs no conversion.
The two frontends start with the same kind of content, but the folders are independent: a page that exists in one frontend need not exist in the other.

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

The example content lives in the backend package, in one folder for each frontend: `backend/src/demo/setuphandlers/volto` and `backend/src/demo/setuphandlers/aurora`.
To update both folders with the content of your development sites, run the following target from the root of the repository.

```shell
make backend-update-example-content
```

The target exports each site into a temporary folder first, and replaces the folder of the site only when the export succeeded.
A site that is missing, or a failed export, never empties a folder.
Both folders hold the registration desk, but never the registrations of people: an export that holds one is refused, and the folder stays as it was.
It overwrites the example content that the package ships, so review the changes before you commit them.

## Remove the example content

Delete the example items from the site when you start your own event.
The example items are ordinary content, so you can delete them with the usual Plone tools.
