---
block: scheduleBlock
---

Shows the sessions and breaks of the event as a schedule, one day at a time. The block stores only its title and how it is shown. The sessions are read from the event when the block renders, so to change what it shows, change the sessions.

### Fields

- `title`: a heading above the schedule. Without a value, no heading is shown.
- `displayDayIndex`: `true` numbers the days in their tabs, as in `Day 1`. Without a value, or with `false`, a tab shows the day of the week instead. An event with a single day has no tabs. The sidebar stores `true` when a block is opened without a value, so the numbers appear once such a block is edited.
- `filterByDay`: a list with the dates of the days to show, such as `["2026-11-06"]`. An empty list, the default, shows every day. Use the days of the event, from the event settings. The schema lists them as choices only in the sidebar.
- `styles`: the styling options of the block, such as its alignment, as set by Volto's styling widget.

### Examples

```json
{ "@type": "scheduleBlock" }
```

```json
{
  "@type": "scheduleBlock",
  "title": "Programme",
  "displayDayIndex": true,
  "filterByDay": []
}
```
