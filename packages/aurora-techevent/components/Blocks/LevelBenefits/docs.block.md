---
block: levelBenefitsBlock
---

Shows the benefits of the sponsorship package of the page it is placed on as a list, each with its value, or with “Included” when it has none. The block stores only its texts. The benefits are read from the package and from the event when the block renders, so to change what it shows, change the benefits. On any other type of content, the block has no benefits to show.

### Fields

- `title`: a heading above the list. Without a value, no heading is shown.
- `tableTitle`: has no effect, so leave it out. The list doesn't show it, and it stays for the blocks that have one stored.

### Examples

```json
{ "@type": "levelBenefitsBlock" }
```

```json
{
  "@type": "levelBenefitsBlock",
  "title": "Our Packages",
  "tableTitle": "Compare"
}
```
