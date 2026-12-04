# dnd

A dnd website with various tools from bestiary, spells to session-logs and such.

## Quellenangabe

Dieses Werk enthält Material aus dem Systemreferenzdokument 5.2.1 („SRD 5.2.1“) von Wizards of the Coast LLC, verfügbar unter [D&D Beyond](https://www.dndbeyond.com/srd). Das SRD 5.2.1 ist lizenziert gemäß [Creative Commons Namensnennung 4.0 International Public License](https://creativecommons.org/licenses/by/4.0/legalcode.de).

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

## Map and icon catalogs

The map and icon indexes use the asset path as the stable ID. Titles and tags
are searchable in the VTT. Image width and height in pixels are stored in
`image_size`.

Map `grid_size` stores columns and rows, including partial cells on some
terrain tiles. `grid_size_source` records whether the dimensions came from a
filename, a publisher, a visible grid, or an inferred image scale.
For maps with a null grid size, the VTT still supports a manual grid.

Icon `size` is the creature's tabletop size when known or suggested by the
depiction. `size_source` identifies where the value came from. A null size
keeps the artwork searchable by theme and appearance when its scale is unclear.

In the VTT, choose **Karte bearbeiten** for the current map or select an icon
and choose **Icon bearbeiten**. Edit the title and tags, separating tags with
commas or line breaks. Standalone edits are saved in the current browser.
In a shared campaign, DMs can edit assigned maps and published icons. Those
labels are stored in the campaign database and shared with its members.
New tokens use the current icon title by default.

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

## Revised character options

**Charakteroptionen** loads species, classes, and subclasses from
`data/races`, `data/classes`, and `data/classes/subclasses`. The revised catalog
covers the 2024 Player’s Handbook and official releases through December 3,
2026, including Eberron, Forgotten Realms, Lorwyn, Ravenloft, Arcana Unleashed,
World of Warcraft, and the published D&D Beyond Drops in these categories.
Each revised record identifies its release and links to the rules references.
Use the [5e.tools class data](https://5e.tools/data/class/index.json),
[5e.tools species data](https://5e.tools/data/races.json), and
[D&D 2024 Wikidot indexes](https://dnd2024.wikidot.com/species:all) to audit
new releases. Catalog descriptions summarize the rules and link to source
material for full feature text.

## Shared campaigns

Run the Node server from the repository root. It serves the checked player build
and a same-origin API. Campaign memberships give each account the DM or player
role for that campaign. Open **Kampagne öffnen** after signing in to use the
workspace.

- **Kampf** tracks the encounter, initiative, rounds, and the active turn. DMs
  can set conditions, track concentration, and add effects that expire after
  the target's turns or at round end. Damage consumes temporary HP first and
  updates the same HP record used by the linked character sheet.
- **Kampfkarten** lets DMs assign visible tokens to campaign characters. Players
  can drag their own unlocked tokens during their turn on the encounter map,
  and outside active encounters. DMs can undo moves. Use **Nebel** to place a
  fog rectangle and **Bereich verdecken** to toggle it. Players receive the fog
  geometry, while the API withholds objects whose centers it covers, hidden
  objects, and DM notes. Fog masks the displayed map. The published background
  image itself is publicly available.
- **Ressourcen und Inventar** tracks spell slots and hit dice for each character.
  Published character sheets provide initial counters where available. Players
  edit their character inventories. DMs manage the party stash and can transfer
  all or part of a stack between inventories. Players can request loot from
  the stash. DMs can preview group rests and coin splits and decide loot claims.
- **Journal und Kalender** supports quests, dated events, session notes, and
  Markdown handouts. Entries start as drafts unless the DM publishes them.
- **Würfe und Anfragen** rolls expressions on the server and shares the results
  with the campaign. **Charakterwürfe** uses the selected character's saving
  throw, initiative, weapon and spell bonuses. To resolve a spell or item save,
  choose the effect and a character you are authorized to roll for. The log shows
  the target's result against the DC. The DM can mark a regular roll private.
  For a roll request, the selected players roll from the workspace or their
  character sheets. The party sees each result and outcome, and the DC is
  visible to the DM.
- **Begegnungen** saves reusable fight setups and pauses active fights. DMs can
  launch or resume from this tab or from the associated battle map.
- **Aktionsverlauf** lets DMs undo supported HP changes, item transfers, and
  turn advances when their affected state still matches.
- **Sitzungen** adds a dated event to the campaign calendar, tracks each
  player's RSVP, and lets the DM draft a recap for publication from the journal.
- **Verwaltung** lets DMs invite players, withdraw invitations, revoke player
  access, and assign published characters and maps. Invitation links expire
  after three days and work once. Existing accounts must sign in to accept their
  own invitation. When a DM removes a player, that DM becomes the owner of the
  player's characters. Import previews accept JSON exports from the older
  site's battle map, quest tracker, and session notes. The DM maps old map IDs
  to assigned campaign maps. The import saves map layouts and journal drafts.

Open **Verwaltung → JSON-Katalog bearbeiten** as a DM to create and edit monster,
NPC, and item records. Choose an entry, start one with **Neu**, or load a file
with **JSON importieren**. **Speichern** writes to the campaign's DM catalog.
Use **Gespeicherte Vorschau** to open the saved detail view or
**JSON herunterladen** to export the current JSON.

Open an assigned character from the campaign to use **Charakter verwalten**.
Click a linked species, class, subclass, or feature to read its rule on the
sheet while keeping the current form open.
Under **Charakternotizen**, the character's owner and campaign DMs can write
and save notes that are available when they reopen the sheet. Standalone sheets
save notes in the current browser.
The owner and DM can apply healing or damage, spend hit dice, edit temporary
HP, and restore resources. Short and long rests use the resource's recovery
rule. Long rests restore HP and hit dice under the [2024 rest rules](https://www.dndbeyond.com/sources/dnd/br-2024/rules-glossary#LongRest).
Use **Startvorräte übernehmen** to bring published starting consumables into
the shared inventory. Depleted consumables can be restocked from the sheet.
The level-up actions use either average or rolled HP and update hit dice,
proficiency, and supported class counters from the class table. The sheet
lists newly unlocked features when the progression table provides them.
Standalone sheet edits use browser storage.

Build the site and provision the first campaign with the local administration
commands. Each `account` command prints a generated sign-in password once.

```sh
npm run build:public
npm run campaign:admin -- account dm-alex
npm run campaign:admin -- account player-sam
npm run campaign:admin -- campaign demo "Demo Campaign" dm-alex
npm run campaign:admin -- member demo player-sam player
npm run campaign:admin -- character demo abraxas player-sam 20
npm run campaign:admin -- map demo "AdventuresGuild/GuildOffice.png"
npm start
```

Open `http://127.0.0.1:8787/pages/kampagne/campaign.html` and sign in. Character
and map links on that page open the existing tools in shared mode. The console
commands after the first `campaign` command are optional examples. Use the
workspace to invite and assign players from the browser.

To let an existing account create campaigns from the sign-in page, run
`npm run campaign:admin -- host grant dm-alex` against the server's database.
Use `host revoke dm-alex` to remove that permission. The creator becomes the
DM of each campaign they create.

Shared campaign data
starts separately from browser-local saves.

The server stores accounts, sessions and shared state in
`.dnd-server/campaign.sqlite`. Set `DND_DATABASE` on the server and administration
commands to use the same persistent database path outside `dist/public`. The
server binds to `127.0.0.1`, with `DND_PORT` defaulting to `8787`. To make it
available to players remotely, place it behind an HTTPS reverse proxy and set
`DND_ORIGIN` to the exact public HTTPS origin. Run `npm run test:backend` to
verify the API and access boundaries.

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

### Structured rule data

`npm run build:mechanics` fills structured fields in indexed JSON. Item records
use `item_category`, `equip_slot`, `hands_required`, and `tags`. A null slot is
used for items with no regular equipment position, such as a potion. Spell
records use `damage`, `healing`, `scaling`, `effects`, and `tags` for the rules
the extractor can identify. An empty array indicates that no entries were
identified for that field. Conditions and other rules that require context
retain the relevant text.

Fixed DCs and caster-based DCs have separate representations in `rolls`, and
fixed ability checks are separate from saving throws. The shared roller uses
written character values when present. When a spell attack bonus or spell save
DC is missing, it uses the spellcasting ability modifier plus proficiency, with
8 added for the DC. It can use supported skill modifiers, damage and healing
dice, cantrip scaling, and slot-level scaling. These rolls are logged separately
from applying an effect or spending a spell slot.
Imported slot increases marked `verification_required` stay visible for
reference and are omitted from automatic rolls until verified.

Monster and NPC actions store attack bonuses and DCs in `rolls` and damage
components in `damage`. Each damage component can describe its dice, published
average, type, and hit or save outcome. The GM bestiary uses the fields for
roll links. Roll links resolve individual components, and the GM applies their
conditions and updates HP. The public bestiary publishes creature summaries.

To apply a supported item bonus, add the item to the shared character inventory
using its catalog name, alias, or ID. Mark it **Ausgerüstet** and mark it
**Gebunden** if it requires attunement. The roller adds active modifiers to the
character's recorded baseline. Use the source descriptions to adjudicate rules
that depend on distance, reactions, or target traits. Resolving a save records
success or failure in the dice log.

Run `node scripts/enrich-roll-data.mjs` for a dry run. The script replaces
entries marked `inferred_from_text` when the description changes and preserves
manually authored `rolls` and `modifiers`. It also refreshes catalog tags while
keeping legacy tags for search. Rebuild the public site after changes.
