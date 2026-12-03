# English D&D JSON audit

## Checkpoint 1 — Inventory and import format

Baseline `ec929c7`, 1 December 2026. This is a review of the English rules and game text in the checkout.

- The English monster archive has 1,365 records under `assets/monsters/eng/`. The indexed bestiary has 504 English records and 75 German records in `data/monsters/important/`. Three mixed-language homebrew NPCs have substantial English game text.
- The item catalogue, spells, campaign character sheets, and most character options use German game text. The 28 archived Warlock invocations and 10 Sorcerer metamagic options also carry English originals. The archived player options include 43 empty files, which have no game text to check.
- The project checker passes. The monster import uses a consistent legacy shape that differs from `assets/json-templates/monster.template.json`. The importer assigns `source` from the Markdown `layout` field, reads only the preamble and Actions section into the output, and drops several front-matter fields. The book tags, when present, are more useful than `source: "creature"` for identifying the original.

## Checkpoint 2 — Source matches and missing data

Matched all 1,869 English monster records to the supplied Bestiary archive at revision `86f43f309a6ec63b4a18deae6ef78f59489f4fdf`. When a name had multiple versions, the original importer output identified which book variant produced each JSON. This matters for Iron Cobra, Lava Child, Redcap and Zaratan. City Watch Captain already had its spelling corrected locally. [Bestiary source snapshot](https://github.com/Dr-Eigenvalue/bestiary/tree/86f43f309a6ec63b4a18deae6ef78f59489f4fdf/_creatures)

The legacy import left the hit dice formula blank in every English record. It omitted walking speed in 1,864 records, left XP blank in 706, and stored only Traits and Actions even when the source contained additional sections. Compare absent fields to the stat block before adding them. Some creatures can only fly, some entries are templates, and some sources omit information themselves.

For core 2014 entries, an additional comparison checked the name, AC, HP, six ability scores, and CR against the official SRD. The stats matched in 262 cases. The SRD filled gaps in the supplied archive, including Giant Ape’s passive Perception. [Wizards of the Coast SRD 5.1](https://media.wizards.com/2023/downloads/dnd/SRD_CC_v5.1.pdf)

## Checkpoint 3 — Missing data restored

Updated all 1,869 English monster files with recoverable data. The additions include movement, hit dice, XP, armor notes, saving throws, senses, defenses, actions and reactions, and source page numbers where supplied. The restoration also recovered 432 named traits and actions that the importer skipped. Where the core 2014 SRD matched the record and supplied a different defense, the restored field uses the publisher’s version. Shrieker’s Shriek is filed under Reactions, where it appears in the 2014 block. [2014 Shrieker](https://www.dndbeyond.com/monsters/17013-shrieker)

## Checkpoint 4 — Items and player-character options

- **Items.** The 677 item records use German game text or contain only structured statistics. English titles, source codes, and schema keys do not provide an English item description to proofread.
- **Player characters.** The campaign sheets, species, backgrounds, feats, classes, subclasses, and spells use German game text. The retained English paragraphs are in Warlock invocations and Sorcerer metamagic. Compared all 38 options against their 2024 Wikidot pages and the official class rules, including prerequisites and metamagic costs. [Wikidot invocations](https://dnd2024.wikidot.com/warlock:eldritch-invocation) · [Wikidot metamagic](https://dnd2024.wikidot.com/sorcerer:metamagic) · [D&D Beyond 2024 class rules](https://www.dndbeyond.com/sources/dnd/br-2024/character-classes)
- **Missing rule text.** Armor of Shadows and Eldritch Mind had empty `entries` arrays because the importer placed the rules sentence in `source`. Moved each sentence into its own English `entries[].text` field and restored the source label.
- **English punctuation.** Investment of the Chain Master and Twinned Spell have a space before a comma after a spell name. Lessons of the First Ones has a space before a period. Its English mechanics match Wikidot. The D&D Beyond version also links to the Feats chapter. Devil’s Sight has an equivalent em dash with different link spacing on D&D Beyond.

## Checkpoint 5 — Sourcebook comparison and remaining findings

- **Missing data.** The legacy 5e.tools cross-check found 768 records with the same book, name, AC, HP, six ability scores, and CR. It supplied 353 additional passive Perception values and missing traits, actions, and reactions. The Vampire Warrior and Vampire Spellcaster also recovered their legendary actions. The sourcebook comparison resolved Choker and Scaladar’s XP and Horizonback Tortoise’s CR. The Clawfish Companion’s record now carries the HP, skill, and proficiency rules that scale with its caregiver. [2014 5e.tools bestiary](https://2014.5e.tools/bestiary.html) · [Clawfish Companion](https://dr-eigenvalue.github.io/bestiary/creature/clawfish-companion)
- **Template fit.** The restored monsters use the legacy shape accepted by the bestiary. The authoring template uses `id`, `rules_version`, and `type_data` where legacy records rely on filename identity, book tags, and the `type` object. The imported `special` label appears on 2,970 weapon or spell attack entries. Their attack text is present, and the template’s narrative action shape also permits action text without parsed attack fields. The two bilingual character-option types use their own record shape with `kind`, `entries`, and original prerequisite or cost fields.
- **Grammar and rules.** The findings list links to the files and action names. It includes missing words, typos, and rules discrepancies against the matched edition, including the Kraken’s attack bonus and the Solar’s hit-point threshold. It also records 59 damage or healing averages, 37 monster hit-point averages, two mixed-language NPC hit-point averages, and 13 XP values that disagree with their formulas or the standard CR table. [Detailed monster findings](english-json-monster-findings.md)
- **Sources for the next batch.** The publisher pages or exact printings for *Tome of Beasts*, *Tome of Horrors*, *Nerzugal’s Extended Bestiary*, and *Strongholds & Followers* would resolve remaining third-party discrepancies that the supplied archive reproduces. Start with the indexed entries in the findings, especially Goblin War Shaman and Kobold Ringleader. Shadow Mastiff Alpha’s archive entry gives a range of 42–54 HP, and Vampire Warlock gives a fixed 144 HP. Both need their source variant before assigning hit dice. Homebrew values require the campaign’s intended stat blocks.

## Verification

All 1,869 restored monsters parsed with unique JSON keys. `node scripts/check-project.mjs`, `npm test`, and `git diff --check` for the changed JSON passed. This verification covered the missing-data pass above.

## Checkpoint 6 — 2024 rules baseline

Updated 387 English monster records (174 indexed and 213 archived) to their revised *Monster Manual* stat blocks and set `rules_version` to `2024`. The 2025 book implements the 2024 rules revision. Reprints and the official conversion table identify replacements, including Goblin Warrior, Shrieker Fungus, and Lizardfolk Sovereign. Existing filenames and encounter IDs remain usable. Records that use a differently named block show the published name in `stat_block_name`. Both bestiary indexes include 23 unambiguous revised names as aliases. [Monster Manual](https://www.dndbeyond.com/sources/dnd/mm-2024) · [Wizards’ conversion guidance](https://www.dndbeyond.com/posts/1913-updates-in-the-monster-manual-2025) · [5e.tools stat block data](https://github.com/5etools-mirror-3/5etools-src/blob/main/data/bestiary/bestiary-xmm.json)

The 2024 records include initiative, conditional movement, gear, revised action and spellcasting sections, and legendary action uses, lair XP, and regional effects where supplied. The bestiary size filter supports every listed size for entries such as Commoner. The template includes the new fields. The 28 Eldritch Invocations and 10 Metamagic options had already passed the 2024 text comparison and now declare that edition in JSON. [2024 class rules](https://www.dndbeyond.com/sources/dnd/br-2024/character-classes)

Cross-checked 280 records against the published SRD. The comparable AC, HP, initiative, and challenge fields matched in 278 records. The Gray Ooze and Invisible Stalker use the current digital Monster Manual initiative scores of 8 and 17. The PDF SRD prints 13 and 22. [SRD 5.2.1](https://www.dndbeyond.com/srd) · [Gray Ooze](https://www.dndbeyond.com/monsters/4904776-gray-ooze) · [Invisible Stalker](https://www.dndbeyond.com/monsters/5195089-invisible-stalker)

The other 1,482 English monsters still use their source stat blocks. Some, such as Vampire Spellcaster and Vampire Warrior, have distinct mechanics that a generic conversion would replace. The combined Succubus/Incubus entry corresponds to two distinct 2024 stat blocks. The item and translation work remains at checkpoint 4.

## Checkpoint 7 — Legacy interactions under 2024 rules

- Updated Feeblemind to Befuddlement and Branding Smite to Shining Smite in 12 retained English spellcasting entries. The published 2024 spells supply their effects. [2024 Player’s Handbook changes](https://www.dndbeyond.com/posts/1810-updates-in-the-players-handbook-2024)
- Screened the 330 indexed English records still using their source profiles. Orc Red Fang of Shargaas’s Slayer trait keys off a creature that was surprised. Under 2024 rules the creature has Disadvantage on its Initiative roll, and Slayer still specifies the first round and its own critical-hit trigger. [2024 surprise rule](https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf#page=189)
- Encounter-specific spell adaptations need an explicit ruling. Start with [Dagon](../assets/monsters/eng/dagon-demon-prince-of-the-sea.json), whose older spell list specifies which aquatic creatures and elementals can appear. The revised Conjure Animals and Conjure Elemental use different mechanics. [2024 Player’s Handbook changes](https://www.dndbeyond.com/posts/1810-updates-in-the-players-handbook-2024)
- The project checker and full `npm test` suite passed for the 2024 migration. The old Goblin ID and new Goblin Warrior alias both opened the revised detail page in a rendering check.

## Checkpoint 8 — German JSON conversion

The conversion covers the German JSON collections and uses the 2024 rules baseline for published material with a revised equivalent. The monster batch restored all 270 records from their English sources. It uses 58 revised Monster Manual blocks and 212 legacy source blocks. The archived and active records keep their file locations and existing encounter IDs. [Bestiary archive](https://dr-eigenvalue.github.io/bestiary/) · [2024 Monster Manual](https://www.dndbeyond.com/sources/dnd/mm-2024)

The spell batch restored all 224 indexed JSON records, including 163 matches to the 2024 Player’s Handbook. The rest use their respective supplement texts. Hellish Rebuke is a level 1 spell. The two records corresponding to Starry Wisp keep their separate IDs so both still resolve. [2024 Player’s Handbook spell data](https://github.com/5etools-mirror-3/5etools-src/blob/main/data/spells/spells-xphb.json)

## Checkpoint 9 — Items, character options, and campaign JSON

- Restored English for 677 item records. Matched 555 to entries in the English equipment data, including 517 matches to the revised Player’s Handbook or Dungeon Master’s Guide. Translated the campaign-specific descriptions without changing catalogue prices and weights. The two Grappling Hook records retain their separate IDs and a distinct variant label. [5e.tools equipment data](https://github.com/5etools-mirror-3/5etools-src/tree/main/data)
- Restored English for the 356 populated character-option records, including 305 sourced from their Wikidot pages and 38 that already carried their English text. Restored source material in 49 empty or placeholder records, including 43 empty archive files. The distinct 2014 Half-Elf, Half-Orc, and Monsters of the Multiverse species use their documented legacy profiles. The campaign adaptations of Pirate and Rune Carver keep their 2024 background fields and legacy features. [2024 character options](https://dnd2024.wikidot.com/) · [Legacy character options](https://dnd5e.wikidot.com/)
- Translated the campaign JSON for 12 character sheets, 15 NPC records, archived homebrew, 18 roll tables, and map and icon labels. Preserved entity IDs, references, dice formulas, and campaign proper names. Rebuilt the lookup indexes and the local tables bundle. The German glossary, legacy aliases, and generated search snippets from German Markdown still serve their original purposes.
- Five active feat placeholders still need a source or the intended house rules. The names alone do not identify distinct rules for [Sticky Fog](../data/feats/klebriger-nebel.json), [Light Armor Master](../data/feats/meister-leichter-ruestungen.json), [Boon of Health](../data/feats/segen-der-gesundheit.json), [Boon of Luck](../data/feats/segen-des-gluecks.json), or [Seductive Danger](../data/feats/verfuehrerische-gefahr.json). The catalogue already has separate records for related published feats, including Cloying Mists, Lightly Armored, Boon of Bountiful Health, Boon of Fortune's Favor, and Treacherous Allure.

The project checker and full `npm test` suite passed. All 3,522 tracked JSON files under `assets` and `data` parse with unique keys. The checks confirmed existing item IDs, price amounts and weights, and the original reference targets in player sheets, NPCs, and archived homebrew.

One homebrew number remains ambiguous. Edison Pulver’s Healing Bomb uses a roll of `4W4+4` with a display label of `12 (4W4 +12)`. The conversion preserves both values pending the intended rule. [Edison Pulver](../data/monsters/npc/edison-eddie-pulver.json)
