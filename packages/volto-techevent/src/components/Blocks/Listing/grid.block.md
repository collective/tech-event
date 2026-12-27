---
block: listing
variation: grid
---

Shows the items as a grid of cards. A presenter shows with the photo, the roles and the links. A talk, a keynote, a training or an open space shows with its track, date, room and presenters, as far as it has them. Any other item shows with its image, title and description.

A narrow page shows fewer columns. The variation adds no fields.
The `linkTitle` and `linkHref` of the block show as a link below the grid.

### Example

```json
{
  "@type": "listing",
  "variation": "grid",
  "headline": "Presenters",
  "headlineTag": "h2",
  "querystring": {
    "query": [
      {
        "i": "portal_type",
        "o": "plone.app.querystring.operation.selection.any",
        "v": ["Presenter"]
      }
    ],
    "sort_on": "sortable_title",
    "sort_order": "ascending"
  }
}
```
