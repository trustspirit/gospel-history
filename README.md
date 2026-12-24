# Prophets Timeline

An interactive transit-map timeline of prophets from Adam to today — Old Testament, New Testament, Book of Mormon and the Restoration — shown alongside world history from the same period. The interface is in Korean.

This is a personal study aid made for ward members of The Church of Jesus Christ of Latter-day Saints. It is not an official Church resource.

**Live site:** https://trustspirit.github.io/gospel-history/

## How it works
- The red line in the middle of the screen marks the current year. Scroll down, drag the slider, or press ▶ to let time flow.
- Lines branch and rejoin like a subway map: the divided kingdom, the Babylonian exile, and the Book of Mormon line that leaves with Lehi and returns with the gold plates in 1827.
- Tap a station (person) for a summary, key events, scripture links and, for Church presidents, Church statistics. A regional statistics table is available in the modern era.
- On phones the bottom dock shows world events from the same years; on wide screens they sit beside the map, aligned by year.

## Links
`#<era id>` (`#restoration`, `#bom`) goes to an era. `#person=<id>` (`#person=nephi`, `#person=brigham-young`) goes to a person or event on the map and opens its sheet; the ids are in `data/people.js`.

A page that shows this site in a frame can keep the links to Scripture Atlas for itself: it posts `{type: 'companion:hello'}` to the frame (which says `companion:ready` when it can listen) and gets `{type: 'companion:open', url}` for each one pressed (`js/host.js`). Everywhere else they open as usual. It is also told where the reader is, once they have come to rest there: `{type: 'companion:at', url}`, whose address opens the same place again in a frame, for browsers that forget everything a frame keeps between two visits (`#at=<year>`).

## Editing content
All content lives in `data/`:

| File | Contents |
|---|---|
| `eras.js` | Eras and line colours |
| `people.js` | People and events on the map |
| `events.js` | Key events per person |
| `world.js` | World history |
| `stats.js` | Church statistics by president and by region (with sources) |
| `atlas.js` | Which people link to [Scripture Atlas](https://trustspirit.github.io/scripture-atlas/), and under which id there |

After editing, run `npm test` to validate the data. `node scripts/export-review.mjs` writes every name, date and summary to `review.md` for proofreading.

## Development
No build step: static HTML, CSS and ES modules. Serve the folder with any static server (e.g. `python3 -m http.server`). In the browser console, `(await import('/tests/browser/overlap-check.js')).default()` reports any label that collides with a line or other text. The site is deployed with GitHub Pages from `main`.
