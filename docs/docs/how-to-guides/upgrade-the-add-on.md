---
myst:
  html_meta:
    "description": "Upgrade a site on Tech Event Support for Plone 1.0.0b5 or earlier: what to do before, during and after, and every name that changes."
    "property=og:description": "Upgrade a site on Tech Event Support for Plone 1.0.0b5 or earlier: what to do before, during and after, and every name that changes."
    "property=og:title": "Upgrade the add-on"
    "keywords": "Plone, Volto, upgrade, migration, upgrade steps, Membrane, CSS properties"
---

(upgrade-the-add-on)=

# Upgrade the add-on

This guide shows you how to move a site from version 1.0.0b5 to the next release.
A site on an earlier version takes the same path, because Plone runs every upgrade step that the site is missing.

Try the upgrade on a copy of the site first.

```{seealso}
A script or a coding assistant can read the same facts from <https://collective.github.io/tech-event/upgrades.json>.
See {doc}`/reference/upgrade-data` for its format.
```

## Check the requirements

```{upgrade-changes}
:kind: requirement
```

Plone Aurora is a second frontend, and you don't need it to upgrade.
See {doc}`install-the-add-on` to use it.

## Before the upgrade

1.  Back up the database and the blobs of the site.
1.  Find out whether the site has attendees.
    It does when **Tech Event for Plone: Attendee support** is active in the **Add-ons** control panel.
1.  If it has, uninstall Products.membrane in the same control panel, while the old version still runs.
1.  Search your project for the names in the tables of this page.
    Look in your theme, in the components that you customize, in your translations, and in your dependencies.

```{warning}
Uninstall Products.membrane before you upgrade the package.
Otherwise the site keeps a `membrane_tool` and five login plugins in `acl_users` that are broken objects.
```

## Upgrade the backend

1.  Upgrade your project to Plone 6.2.
    Check that it installs `plone.app.upgrade`, which upgrades the site itself.
1.  Remove the `users` extra from the dependency on `collective.techevent`.
    Remove `Products.membrane` and `pyotp` too, if your project lists them for this add-on.
1.  Install the new version of `collective.techevent`, and restart the backend.
1.  Upgrade the Plone site, at `/@@plone-upgrade` in the backend.
1.  In the **Add-ons** control panel, upgrade **Tech Event for Plone: Install**.
1.  Upgrade **Tech Event for Plone: Attendee support**, if it is active.

```{upgrade-changes}
:kind: python-extra profile
```

### Upgrade steps

The control panel runs the steps that move each profile to its new version.

```{upgrade-profiles}
```

These are the steps that are new since version 1.0.0b5.

```{upgrade-changes}
:kind: upgrade-step
```

## Upgrade the Volto project

1.  Upgrade your project to Volto 19.9.
1.  Install the new version of `@plone-collective/volto-techevent`.
    If your own code imports the helpers or the types that moved, add `@plone-collective/techevent` to your project too.
1.  Remove the imports of the Sass files of the add-on, and the Sass variables that you changed for it.
    The add-on has no Sass now, and Volto loads its styles.
1.  Set `--techevent-color-primary` to the main color of your event, on `:root` in your theme.
1.  Compare each component that you customize with the new one.
1.  Rename or remove what the following tables list.
1.  Build the project, and start it.

Volto Light Theme is now optional.
See {doc}`/reference/css-properties` for the properties that style the add-on.

### Dependencies

```{upgrade-changes}
:kind: npm-dependency
```

### Blocks

A saved block needs no change.

```{upgrade-changes}
:kind: block
```

These settings change.

```{upgrade-changes}
:kind: block-setting
```

### Routes

```{upgrade-changes}
:kind: route
```

### Components and helpers

The paths are inside the `src` folder of `@plone-collective/volto-techevent`, unless they start with the name of a package.
These modules move or go away.
A customization of one of them does nothing.

```{upgrade-changes}
:kind: module
:change: renamed removed
```

These components keep their name, and have new markup or new properties.
A customization of one of them still replaces it, and keeps the old markup without its styles.

```{upgrade-changes}
:kind: module
:change: changed
```

These names are gone from modules that you can still import.

```{upgrade-changes}
:kind: export
```

### CSS properties

These names change.
Some old names still work in this release, each one only in its own component.
They stop working in the next release.
Every other old name does nothing.
See {ref}`css-properties-old-names` for the component of each one.

```{upgrade-changes}
:kind: css-property
:change: renamed removed
```

These properties are new.

```{upgrade-changes}
:kind: css-property
:change: added
```

### CSS classes

```{upgrade-changes}
:kind: css-class
```

### Sass files, variables, and mixins

The build fails when your theme imports one of these files, or uses a variable or a mixin from them.

```{upgrade-changes}
:kind: source-file
```

```{upgrade-changes}
:kind: sass-variable sass-mixin
```

### Translations

These are the IDs of the messages that are gone, from the backend too.

```{upgrade-changes}
:kind: message
```

## After the upgrade

1.  Open the schedule on a wide screen and on a phone, and check the colors of your theme.
1.  Open a page with the Sponsors Showcase block, which now shows a wall of logos.
    To choose another layout, edit the block and set **Layout**.
1.  Open a page with sponsors.
    Each logo is now measured, and shows on white, grey or black.
    To choose another background, edit the sponsor and set **Logo background**.
1.  If the site has attendees, open the page of the Attendees database.
    The upgrade closes it.
    Nobody can register until you open it.
    Check its registration prefix, which the upgrade takes from the ID of the event.
1.  If the site has multiple events, move the Attendees database from the root of the site into its event.
    The old version created it at the root, where registration doesn't work.
    Then change its registration prefix, which the upgrade took from the ID of the site.
1.  Connect the attendees who registered before the upgrade to an account.
    They logged in through Membrane, and have no account now.
    They can't register again with the same email address.
    Create an account for each one, and enter its ID in the **User ID** field of the attendee.
    The upgrade doesn't mark their email address as confirmed.
1.  Check the price of each sponsor level, because the REST API now sends it.

See {doc}`enable-attendee-registration` for the states of the database, and for the registration block.

## Changes in the REST API

The one-time password login of the attendees is gone.
Every other change is an addition.
An existing client keeps working.

```{upgrade-changes}
:kind: rest-api
```

See {doc}`/reference/rest-api` for the requests and the responses.
