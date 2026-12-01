# Collection identity audit

The audit covered every `data/**/index.json`: items, spells, PCs, tables,
classes, subclasses, metamagic options, races, backgrounds, feats, both monster
indexes, NPCs, maps and icons. IDs were compared within each collection, using
the same normalization as links. Filenames, names, source URLs, original English
names and payloads were also compared to distinguish aliases from copy errors.

## Distinct item records restored

These four files had copied IDs and names, but already held different payloads.
Their filenames and existing prices, tags and rule text identify the intended
records. Only `id` and `name` changed; no damage, charges, prices or other mechanics
were supplied or changed.

| File / restored ID | Copied identity | Existing distinguishing payload |
| --- | --- | --- |
| `hoopak` | `schleuder` | 25 GM / 1 kg and martial, piercing and melee tags; the sling is 1 SM / 0 kg |
| `verbrannte-othurendaempfe` | `niedertracht` | 500 GM; initial 3W6 poison damage followed by 1W6; Malice costs 250 GM and causes blindness |
| `wyvern-gift` | `schlangengift` | 1200 GM and 7W6 poison damage; serpent venom costs 200 GM and causes 3W6 |
| `zauberstab-des-feuerwerks` | `zauberstab-des-dirigierens` | Seven charges and light flashes; the conducting wand has three charges and orchestral music |

Hoopak's existing structured weapon statistics and description are empty; they
remain empty rather than inventing missing statistics. Old ambiguous copied IDs
continue to identify the original sling, Malice, serpent venom and conducting
wand. Links using the four intended filename IDs now open their distinct records.

Five other item IDs contained spelling errors: `grossxaxt`,
`bamherziger-streitkolben`, `mechanisches-mobolitaets-wunder`,
`mondberuehrete-waffe` and `mythallar-armbard`. Their canonical IDs now match the
existing filenames. The old IDs remain aliases; the misspelled display name of
Barmherziger Streitkolben was also corrected.

## Aliases merged

`waldlaufer.json` and `waldlaeufer.json` were identical Ranger records, including
their ID, source URL and complete mechanics. `drachenbluetig.json` and
`drachenbluetige.json` were likewise identical Dragonborn records. The populated
canonical records are `waldlaeufer` and `drachenbluetige`; the alternate filenames
remain aliases. The redundant source copies and index entries were removed.

Twenty empty feat placeholders were alternate spellings or translations of
existing populated feats. The mappings below follow the existing English
`original_name` and `source_url` on the canonical record. Translation matches
are an identity inference from those local records; no external rules or new
statistics were imported. Canonical payloads were retained in full.

| Old ID | Canonical ID | Existing original name |
| --- | --- | --- |
| `fuerstliche-entschlossenheit` | `herrliche-entschlossenheit` | Lordly Resolve |
| `magiefeuer-adept` | `zauberfeuer-experte` | Spellfire Adept |
| `magiefeuer-funke` | `zauberfeuerfunke` | Spellfire Spark |
| `segen-der-blendende-sonne` | `segen-der-hellen-sonne` | Boon of the Bright Sun |
| `segen-der-exquisisten-ausstrahlung` | `segen-exquisiter-ausstrahlung` | Boon of Exquisite Radiance |
| `segen-der-feierlaune` | `segen-der-ausgelassenheit` | Boon of Revelry |
| `segen-der-flüssigen-formen` | `segen-der-flussigen-formen` | Boon of Fluid Forms |
| `segen-der-giftmeisterung` | `segen-der-giftbeherrschung` | Boon of Poison Mastery |
| `segen-der-langen-schatten` | `segen-drohender-schatten` | Boon of Looming Shadows |
| `segen-der-nebelichen-flucht` | `segen-von-misty-escape` | Boon of Misty Escape |
| `segen-der-standhaftigkeit` | `segen-der-starke` | Boon of Fortitude |
| `segen-der-verzweifelten-widerstandskraft` | `segen-der-verzweifelten-widerstandsfahigkeit` | Boon of Desperate Resilience |
| `segen-der-wahrsicht` | `segen-der-wahrhaftigkeit` | Boon of Truesight |
| `segen-der-wiederherstellung` | `segen-der-genesung` | Boon of Recovery |
| `segen-des-brennenden-morgens` | `segen-der-lodernden-morgenrote` | Boon of Blazing Dawn |
| `segen-des-dimensionreisens` | `segen-der-dimensionsreise` | Boon of Dimensional Travel |
| `segen-des-seelen-trinkers` | `segen-des-seelentrinkers` | Boon of the Soul Drinker |
| `segen-des-talents` | `segen-der-geschicklichkeit` | Boon of Skill |
| `segen-des-wuetenden-sturms` | `segen-des-wutenden-sturms` | Boon of the Furious Storm |
| `segen-des-zauber-wiederrufens` | `segen-der-zauberruckrufung` | Boon of Spell Recall |

## Records intentionally kept separate

- Giant Sea Horse and Giant Seahorse have different AC, HP, movement, abilities
  and attacks. Their source tags identify Monster Manual and Tome of Horrors.
- Cave Bear and Polar Bear share mechanics but have distinct creature names and
  filenames. Equal statistics alone do not establish an accidental copy.
- `abraxas-pre` and `abraxas` are distinct PC snapshots with different backstory
  and equipment. They have different explicit IDs despite the same character name.
- Metamagic options share a source page but have distinct IDs, names and effects.
- Spell scrolls share description text across levels but have different names,
  prices and rarity. Shared prose does not make these records aliases.
- Generic races and feat placeholders with empty payloads were not merged merely
  because those payloads match. In particular, `klebriger-nebel`,
  `meister-leichter-ruestungen`, `segen-der-gesundheit`, `segen-des-gluecks` and
  `verfuehrerische-gefahr` lack enough source identity to assign a canonical alias
  confidently. Their missing rules remain missing.
- Filename/ID differences caused by `magicitem-` prefixes, underscores, singular
  and plural names, or documented color/edition distinctions were retained.
  For example, `elementarjuwel` and `elementarer-edelstein` have different existing
  summoning rule text; they were not collapsed by a similar name.

## Compatibility and checks

Canonical records carry `aliases`; generated indexes carry an alias-to-file
mapping for lazy inline references. These are not additional selection entries.
Their ordered `entries` metadata contains each canonical ID, name, file and
aliases, allowing detail pages to resolve old links without fetching all records.
Run `npm run build:lookups` after identity changes; the checker rejects stale
metadata. See the [collection loading audit](collection-loading.md).
For example, `option.html?type=class&id=waldlaufer`,
`option.html?type=race&id=drachenbluetig` and old feat-ID URLs open the canonical
records, including `.json` filename forms. Saved-character imports resolve these
aliases too. Raw duplicate JSON URLs are retired; consumers should use collection
indexes and canonical files.

The character normalizer and importer retain alias metadata. Index generation
and the project checker reject duplicate canonical IDs and conflicting aliases.
The public publication manifest approves alias fields and only canonical files;
publication generates the same alias mappings and independently rejects duplicate
IDs. `node scripts/test-collections.mjs` checks every indexed collection, menu
labels, filename/alias resolution, the eight collision records, and the public
projection. CI runs it before building the public site.
