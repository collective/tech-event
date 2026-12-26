---
block: sponsorsShowcaseBlock
---

Shows the sponsors of the event, by sponsorship package, in one of three layouts. The block stores only its settings. The packages and sponsors are read from the event when the block renders, so to change what it shows, change the sponsors.

### Fields

- `title`: a heading above the packages. Without a value, no heading is shown.
- `layout`: `wall` shows a row for each package, with smaller logos as the packages go down. `featured` shows the sponsors of the first package with their description and a link, and the other packages as a wall. `strip` shows only the logos, without the names of the packages. Without a value, or with any other value, the block is a wall.
- `levels`: a list with the ids of the packages to show, such as `["gold", "silver"]`. They show in the order of the event. Without a value, or with an empty list, every package with sponsors shows. An id that the event doesn't have is ignored. The schema lists the packages as choices only in the sidebar.
- `href`: a list with at most one `{ "@id": url }` object, where `url` is the path of an item or an external URL. It is the target of a link beside the title. Without a value, no link is shown.
- `label`: the text of the link. Without a value, it is `Become a sponsor`, or `All sponsors` in the `strip` layout.

Blocks saved by earlier versions may have an alignment in `styles`. It has no effect, and does no harm.

### Examples

```json
{ "@type": "sponsorsShowcaseBlock" }
```

```json
{
  "@type": "sponsorsShowcaseBlock",
  "title": "Our sponsors",
  "href": [{ "@id": "/become-a-sponsor" }],
  "label": "Join them"
}
```

```json
{
  "@type": "sponsorsShowcaseBlock",
  "layout": "strip",
  "levels": ["gold", "silver"]
}
```
