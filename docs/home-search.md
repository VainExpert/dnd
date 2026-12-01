# Home-page search and navigation

`data/search-index.json` is generated from the approved Markdown entries in
`publication/manifest.json`. Each entry includes its path, first H1 title (or the
approved fallback title) and public Markdown body. The current manifest contains
34 pages, including all six individual online session recaps. There is no
separate page list in `app.js` to maintain.

Private paths cannot be approved, unapproved Markdown files are excluded, and
complete `PRIVATE:START/END` sections are removed before indexing. Unsupported
private markers fail generation. Source-checkout search uses the same public
projection, so mixed files cannot expose private sections through search. Local
GM files and direct local GM workflows remain available separately.

After editing public Markdown or approving a new page, regenerate the local
manifest:

```sh
npm run build:search
npm run check
```

The project checker rejects a missing or stale manifest. Public publication
always regenerates it from the approved, stripped Markdown; it never copies the
source manifest. `npm run build:public` checks the resulting index alongside the
other public files. Upload only `dist/public/`.

The browser fetches the manifest once, rather than downloading each Markdown
page to build an index. Input is wired immediately: while the request is pending,
search shows a loading state and uses the newest query when the index arrives.
A failed request can be retried by entering another query. Results keep manifest
order and the existing limit of 30 matches.

Clearing the query reloads the document and heading fragment represented by the
current URL hash. Following a result or a navigation link clears the query;
back/forward restores the corresponding hash route. Clicking a result for the
same hash also restores that page. Heading-only Markdown links retain their
document path. Sidebar highlighting ignores heading fragments and highlights
the closest section index for individual recap or nested Markdown pages.

A shared view revision guards page rendering, search results, errors and heading
scrolls. Only the newest action may update the page. This also covers a page that
has downloaded its Markdown but is still waiting for inline-reference lookups.

`node scripts/test-search.mjs` runs the actual router and navigation code against
real Markdown and controlled delayed responses. It checks recap titles/body
text, clearing, same-hash results, back/forward, rapid routes, delayed index and
inline lookups, stale failures, heading links, retry behavior and private-content
exclusion. `npm test` includes these regressions.
