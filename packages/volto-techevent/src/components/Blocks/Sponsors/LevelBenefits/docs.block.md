---
block: levelBenefitsBlock
---

Shows the benefits of the sponsorship package of the page it is placed on as a list, each with its value, or with “Included” when it has none. The block stores only its texts. The benefits are read from the package and from the event when the block renders, so to change what it shows, change the benefits. On any other type of content, the block has no benefits to show.

### Fields

- `title`: a heading above the list. Without a value, no heading is shown. The sidebar stores `Our Packages` when a block is opened without one, so the heading appears in a block stored before this field had a value once it is edited.
- `tableTitle`: has no effect, so leave it out. The list doesn't show it, and it stays for the blocks that have one stored. The sidebar stores `Compare` when a block is opened without a value.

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
