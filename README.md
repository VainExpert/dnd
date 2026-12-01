# dnd

A dnd website with various tools from bestiary, spells to session-logs and such.

## Collection identities

Each indexed collection has one record per canonical ID. Spelling and translation
aliases belong in that record's `aliases` array, not in another menu entry.
`node scripts/build-indexes.mjs` regenerates indexes and their alias mappings.
Detail pages, inline references and saved-character imports accept aliases and
filename IDs; menus show only canonical records. IDs from different collections
may coincide.

Indexes also contain compact identity metadata for single-record pages. Run
`npm run build:lookups` after changing IDs, names or aliases; it preserves the
existing file lists and order. The [loading audit](docs/collection-loading.md)
documents request sharing, local freshness, measurements and regression checks.

Bestiary filters are generated from normalized records, including equivalent
size labels and every available challenge rating. The [filter audit](docs/bestiary-filters.md)
describes canonical labels and combined-filter regression tests.

Home-page search covers all approved Markdown pages, including individual
recaps. Run `npm run build:search` after public Markdown changes. The
[search and routing audit](docs/home-search.md) documents the manifest, private
content boundary and navigation race tests.

Run `node scripts/check-project.mjs` and `node scripts/test-collections.mjs`
before publication. Duplicate IDs (including case/accent variants used by links)
and aliases that collide with other IDs fail the checker. Publication also
rejects duplicate IDs, and CI runs these checks. The
[identity audit](docs/collection-identities.md) records the repairs, alias decisions
and intentionally distinct records. Game mechanics were preserved.

## Publish the player site

Requires Node.js 22 or newer. From the repository root:

```sh
node scripts/build-public.mjs
```

Upload **only `dist/public/`** to the static host. Set the host's publication
directory to `dist/public`; never serve the repository root publicly. The command
replaces the generated output, checks it, and fails if it contains unapproved
files, private paths, private fields, known GM payloads, or broken local links.
Failed output is removed. Source files are never modified by publication.

For a local public preview and direct-URL verification (Python 3 required):

```sh
python -m http.server 8765 --bind 127.0.0.1 --directory dist/public
# In a second terminal:
node scripts/verify-public-http.mjs
```

Open `http://127.0.0.1:8765/`. Missing files must return HTTP 404: do not enable a
catch-all rewrite to `index.html`. Existing item, character, creature, Markdown
and sheet URLs keep their paths. `view=gm` and `gm=1` on the public output cannot
recover omitted information.

## Approving public content

[`publication/manifest.json`](publication/manifest.json) is the explicit
publication allowlist. It lists public pages, Markdown documents, collection
files, approved images, and nested JSON field schemas. Adding files to a source
index or placing them under `assets/` does **not** approve publication. New files
and new nested JSON fields are omitted until reviewed and added to the manifest.
Existing approved prose and images still require human review when edited; no
automatic check can identify every unmarked spoiler.

The initial approval retains player rules, recaps, items, character mechanics,
maps, icons, and the three general name/tavern generator tables. Creatures publish
identity metadata and explicit `public_text`, without GM stat blocks, inventory,
backgrounds, or private notes. Campaign generator tables and the GM Screen stay
local. General notes, backstory, history, personality, private field names,
GM/DM-only records, and entries marked invisible to players are excluded.
Gold-piece currency `GM` remains valid public data.

Collection indexes and `data/tables/tables-data.js` are generated from projected
public records; source bundles and raw import/template data are not copied.
Images are copied only when an approved public record, catalog or page uses them.
A map marked private is omitted together with its image unless another approved
public record intentionally shares that image. Search is generated from approved
Markdown documents, and the public router refuses other content paths.

Keep mixed Markdown content in separate private files where possible. To omit a
private section from an approved Markdown file, use a complete block:

```md
<!-- PRIVATE:START -->
GM notes go here.
<!-- PRIVATE:END -->
```

Unclosed blocks or unsupported secret markers fail the build. For JSON, use
private fields such as `gm_notes`, or mark a whole record with `gm_only: true`,
`visibility: "gm"`, `public: false`, or `visibleToPlayers: false`. Unknown fields
are also omitted recursively. Public creature descriptions must use
`public_text`; publication never guesses that GM background text is safe.

## Local GM workflow and the access boundary

Continue serving the source checkout locally on a separate origin/port:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Local GM views, builders, imports/exports, browser storage and private files remain
available there. A separate origin also keeps GM browser storage separate from
the public preview. Do not expose this source server to players or the internet.

`.gitignore` only controls which *untracked* files Git adds. It does not stop an
HTTP server serving files and does not untrack files already committed. The two
existing `data/items/gm/*-fluch.json` files remain intact and tracked; this change
does not rewrite Git history. They are absent from the public output, but anyone
with repository access can still read them and earlier commits. Repository
visibility must be managed separately if those existing commits are sensitive.

`view=player` is a browser display preference. Hiding fields, filtering search
results or hiding a link cannot restrict direct HTTP requests, page source or
downloaded JSON. The access boundary is the set of files actually uploaded:
private bytes never enter `dist/public/`.

## Publication checks

```sh
node scripts/test-publication.mjs
node scripts/check-project.mjs
node scripts/build-public.mjs
node scripts/check-publication.mjs
```

The build runs the publication check automatically. The separate check can be
run again before uploading to detect additions or changes to the generated
output. GitHub Actions runs source checks, security regression tests, publication
and HTTP verification on pushes and pull requests. Configure deployment to use
this checked output; a host still deploying the repository root remains exposed.

## HTML content checks

Rich descriptions use the parser-backed allowlist in `lib.js`. Imported HTML,
Markdown links and JSON URL fields cannot bypass the content policy. The
[rendering audit and sanitizer policy](docs/html-content-safety.md) describe
supported formatting and the tested insertion paths.

```sh
npm ci --ignore-scripts
npm test
```

The dependency is used only by tests; the static site uses the native browser
parser. For execution checks in a real browser, serve the source checkout locally
and open `tests/html-sanitizer.html`.

## Dice checks

Table rolls and the dice tool use the shared validated evaluator in `lib.js`.
Multi-die tables sum independent dice; unmatched table ranges show an error.
See [dice evaluation and limits](docs/dice-evaluation.md) for the supported
expressions and deterministic regression tests, included in `npm test`.
