# Collection loading

Detail pages use identity metadata in each collection's `index.json`. Each
`entries` row contains only `id`, `name`, `file` and optional `aliases`, in the
same order as `files`. Item and spell pages request this index and the selected
record. Monster and NPC pages also request the spell index to resolve spell
names and links, without downloading spell descriptions or mechanics.

Canonical IDs, aliases, names, filename IDs and nested filename paths still
resolve through the shared lookup. Unknown references stop after the index.
Legacy indexes without `entries` retain the full-record fallback; generated
source and public indexes include metadata and avoid that scan.

The GM character page loads items, spells, classes and feats once. The item and
spell arrays supply both the lookups and the editing controls, including
inventory weight/value calculations and level-up choices. Player mode only
needs the character record and item/spell indexes for links. Editing controls
remain available on the local GM page.

## Shared requests and freshness

`fetchJson` shares concurrent requests to the same resolved URL, including JSON
parsing. URL fragments do not create separate requests. `loadMany` also shares
concurrent batches with the same collection and file list. Results follow the
index order regardless of completion order; failed records are omitted without
reordering the survivors.

Both pending maps release their entries after success or failure. Later calls
can read changed local files, retry a failed request or reload a partly failed
collection. There is no permanent JavaScript response cache. The existing HTTP
policy remains `no-cache` on localhost/127.0.0.1 and `force-cache` elsewhere.
Revalidation can therefore show a local edit without a browser restart.

## Updating metadata

After changing a record's ID, name or aliases, run:

```sh
npm run build:lookups
npm run check
```

The lookup command preserves every existing file list and its order. It does not
discover or approve new files. Add a new record to its intended source index
before regenerating metadata. The full index builder and character-option
import/normalization scripts also produce metadata. The project checker rejects
stale metadata as well as duplicate canonical IDs and conflicting aliases.

Public publication generates indexes from projected, approved public records;
it does not copy source indexes. Private records and private fields cannot
enter public metadata through this optimization. Publish with
`npm run build:public` and upload only `dist/public/`, as described in the
[publication instructions](../README.md#publish-the-player-site).

## Request measurements

Measured on the same repository records before and after this change. Counts
are JSON `fetch` calls during startup, including indexes and failed probes;
HTML, scripts, styles and images are excluded. Browser HTTP caching can reduce
wire traffic, but still leaves redundant loader/parsing work, so each invocation
is counted.

| Page / selected record | Before | After | Duplicate calls after |
| --- | ---: | ---: | ---: |
| GM character: Abraxas | 1,634 | 877 | 0 |
| Player character: Abraxas | 1,634 | 3 | 0 |
| Item: Zauberstab des Feuerwerks | 532 | 2 | 0 |
| Spell: Brennende Hände | 225 | 2 | 0 |
| Monster: Erwachsener Silberdrache | 808 | 3 | 0 |
| NPC: Amalia Scaleheart | 226 | 3 | 0 |

The former character startup made 757 duplicate calls. The GM page still needs
full catalogs for its selectors and calculations; each record is now loaded
once. Single-record pages use one record plus compact identity indexes.

Reproduce the current measurements with:

```sh
npm ci --ignore-scripts
npm run measure:loading
# Optional machine-readable output:
npm run measure:loading -- dist/loading-after.json
npm test
```

The measurement harness runs the actual page scripts and library against local
JSON in a test DOM, records every fetch call, and checks the rendered heading.
Loading regressions cover concurrent requests, local freshness, network/HTTP/JSON
failures and retries, stable ordering, aliases, public metadata and detail-page
request counts. Character tests exercise inventory persistence and calculations,
spell choices, feat choices and HP drafts, and ensure player mode leaves GM
storage untouched. A localhost browser check also verified two Hoopak items
produce 2 kg and 50 GM after reload, and average HP at level 4 saves a 24 HP draft
with the selected feat and spells. The browser's initial GM startup produced
877 JSON requests for 877 unique paths in the static server log, matching the
measurement harness.
