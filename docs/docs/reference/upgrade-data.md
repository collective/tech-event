---
myst:
  html_meta:
    "description": "The format of upgrades.json, the file that lists the changes between two releases of Tech Event Support for Plone for scripts and other tools."
    "property=og:description": "The format of upgrades.json, the file that lists the changes between two releases of Tech Event Support for Plone for scripts and other tools."
    "property=og:title": "Upgrade data"
    "keywords": "Plone, upgrade, JSON, JSON Schema, automation"
---

# Upgrade data

The documentation publishes the changes between two releases as a JSON file.
The tables of {doc}`/how-to-guides/upgrade-the-add-on` come from the same file.

| File | Address |
| --- | --- |
| Data | <https://collective.github.io/tech-event/upgrades.json> |
| JSON Schema | <https://collective.github.io/tech-event/upgrades.schema.json> |

## The file

```{upgrade-schema}
```

## A profile

Each item of `profiles` has these fields.

```{upgrade-schema} profile
```

## A change

Each item of `changes` has these fields.

```{upgrade-schema} change
```

## Example

This command lists the CSS properties that a theme has to replace.

```shell
curl -s https://collective.github.io/tech-event/upgrades.json |
  jq -r '.changes[] | select(.kind == "css-property" and .old) | "\(.old) -> \(.new)"'
```
