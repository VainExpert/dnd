# English monster audit findings

These findings record the legacy stat blocks at the end of the missing-data pass. Checkpoint 6 lists the scope of the later 2024 migration. The linked files for revised creatures now carry their 2024 rules. Use this report when reviewing creatures that still use their source stat blocks. [2024 audit checkpoint](english-json-audit.md#checkpoint-6--2024-rules-baseline)

## Grammar and formatting

The following English fragments survive in the supplied import source. The fixes shown here preserve the mechanics.

| Monster | Entry | Text to check | Suggested correction |
| --- | --- | --- | --- |
| [Guardian Portrait](../assets/monsters/eng/guardian-portrait.json) | Innate Spellcasting | `spellcasting ability os` | Use “is” before Intelligence. |
| [Phycomid](../assets/monsters/eng/phycomid.json) | Debilitating Spores (3/day) | `succeed a DC` | Use “succeed on” before the saving throw. |
| [Shadow Mastiff Alpha](../assets/monsters/eng/shadow-mastiff-alpha.json) | Terrifying Howl | `to to` | Remove one copy of the repeated word. |
| [Yakfolk Priest](../assets/monsters/eng/yakfolk-priest.json) | Possession (Recharges after a rest | `succeed a DC` | Use “succeed on” before the saving throw. |
| [Yakfolk Warrior](../assets/monsters/eng/yakfolk-warrior.json) | Possession (Recharges after a rest | `succeed a DC` | Use “succeed on” before the saving throw. |
| [Cave Goblin](../data/monsters/important/cave-goblin.json) | Moss Covered | `advantage when on` | Use “advantage on.” |
| [Swwarm of Zoblins](../data/monsters/important/swwarm-of-zoblins.json) | Gnaw and Claw | `succeed a DC` | Use “succeed on” before the saving throw. |
| [Werecrocodile](../data/monsters/important/werecrocodile.json) | Shapechanger | `is is` | Remove one copy of the repeated word. |

- [Swarm of Zoblins](../data/monsters/important/swwarm-of-zoblins.json) has an extra w in the display name. The archive uses that same spelling. Its Pull Under action also uses “envelope” as a verb where “envelop” is expected. Check canonical and filename aliases if changing the name. [Bestiary source](https://dr-eigenvalue.github.io/bestiary/creature/swarm-of-zoblins)
- The mirrored source gives the expected headings Enlarge, Shock Susceptibility, Army Arcana, and Otherworldly Perception. The local forms appear in [Duergar Spy](../assets/monsters/eng/duergar-spy.json), [Froghemoth](../assets/monsters/eng/froghemoth.json), [Hobgoblin Devastator](../assets/monsters/eng/hobgoblin-devastator.json), and [Kuo-toa](../data/monsters/important/kuo-toa.json) and its Whip and Archpriest variants.
- Yakfolk Priest and Yakfolk Warrior have a truncated Possession heading. The sourcebook transcription specifies recharge after a Short or Long Rest. [2014 Yakfolk Priest](https://2014.5e.tools/bestiary/yakfolk-priest-skt.html) · [2014 Yakfolk Warrior](https://2014.5e.tools/bestiary/yakfolk-warrior-skt.html)

## Rules and game text

- [Kraken](../data/monsters/important/kraken.json) has +7 to hit for Tentacle. Its 2014 stat block has +17. [2014 Kraken](https://www.dndbeyond.com/monsters/16940-kraken)
- [Purple Worm](../assets/monsters/eng/purple-worm.json) has +9 to hit for Tail Stinger. Its 2014 stat block has +14. [2014 Purple Worm](https://www.dndbeyond.com/monsters/16987-purple-worm)
- [Solar](../assets/monsters/eng/solar.json) has a 190 HP threshold for Slaying Longbow. Its 2014 stat block uses 100 HP. [2014 Solar](https://www.dndbeyond.com/monsters/17016-solar)
- [Goblin Boss](../data/monsters/important/goblin-boss.json) reports 5 damage for a Javelin roll of 1d6. The supplied 2014 mirror uses 3 for the +2-to-hit attack. Some printings show a different attack bonus and damage modifier, so compare the full Javelin line together. [2014 Goblin Boss](https://2014.5e.tools/bestiary/goblin-boss-mm.html)
- The matching 2014 stat blocks give [Bone Devil](../assets/monsters/eng/bone-devil.json) CR 9, [Chain Devil](../assets/monsters/eng/chain-devil.json) CR 8, and [Kuo-toa Monitor](../data/monsters/important/kuo-toa-monitor.json) CR 3. This checkout has CR 12, 11, and 2, respectively. Compare each full block before changing its CR, XP, and proficiency bonus together. [Wizards of the Coast SRD 5.1](https://media.wizards.com/2023/downloads/dnd/SRD_CC_v5.1.pdf) · [2014 Kuo-toa Monitor](https://2014.5e.tools/bestiary/kuo-toa-monitor-mm.html)

### Other numerical differences from 2014 sourcebook entries

The automated comparison matched the book tag, name, armor class, hit points, six ability scores, and CR. Differences in the following table can come from rounding, truncation, changed formatting, or a different printing. Number sequences are shown in reading order.

| JSON | Block | Local numbers | Reference numbers | Book code |
| --- | --- | --- | --- | --- |
| [dragonbait](../assets/monsters/eng/dragonbait.json) | Holy Avenger (+3 Longsword) | `8 · 5 · 9 · 8 · 5 · 10 · 5 · 11 · 2d10` | `8 · 5 · 9 · 1d8 · 5 · 10 · 1d10 · 5 · 11 · 2d10` | `ToA` |
| [dragonfang](../assets/monsters/eng/dragonfang.json) | Shortsword | `5 · 5 · 6 · 1d6 · 3 · 7 · 2d6` | `6 · 5 · 6 · 1d6 · 3 · 7 · 2d6` | `RoT` |
| [dragonsoul](../assets/monsters/eng/dragonsoul.json) | Shortsword | `5 · 5 · 6 · 1d6 · 3 · 10 · 3d6` | `7 · 5 · 6 · 1d6 · 3 · 10 · 3d6` | `RoT` |
| [dryad](../assets/monsters/eng/dryad.json) | Club | `2 · 6 · 5 · 2 · 1 · 4 · 8 · 1d8 · 4` | `2 · 6 · 5 · 2 · 1d4 · 8 · 1d8 · 4` | `MM` |
| [giff](../assets/monsters/eng/giff.json) | Musket | `4 · 40 · 120 · 7 · 1d12 · 2` | `4 · 40 · 120 · 8 · 1d12 · 2` | `MTF` |
| [girallon-zombie](../assets/monsters/eng/girallon-zombie.json) | Bite | `6 · 5 · 7 · 6 · 4` | `6 · 5 · 7 · 1d6 · 4` | `ToA` |
| [girallon-zombie](../assets/monsters/eng/girallon-zombie.json) | Claw | `6 · 5 · 6 · 4 · 4` | `6 · 5 · 6 · 1d4 · 4` | `ToA` |
| [gynosphinx](../assets/monsters/eng/gynosphinx.json) | Claw | `9 · 5 · 13 · 2d8 · 4` | `8 · 5 · 13 · 2d8 · 4` | `MM` |
| [halaster-blackcloak](../assets/monsters/eng/halaster-blackcloak.json) | Blast Scepter | `4 · 16` | `4 · 15 · 16 · 5d8 · 10` | `WDMM` |
| [hellfire-engine](../assets/monsters/eng/hellfire-engine.json) | Flesh-Crushing Stride | `18 · 5 · 28 · 8d6 · 5 · 18 · 5` | `18 · 28 · 8d6 · 5 · 18 · 5` | `MTF` |
| [kamadan](../assets/monsters/eng/kamadan.json) | Bite | `5 · 5 · 6 · 6 · 3` | `5 · 5 · 6 · 1d6 · 3` | `ToA` |
| [kamadan](../assets/monsters/eng/kamadan.json) | Claw | `5 · 5 · 6 · 6 · 3` | `5 · 5 · 6 · 1d6 · 3` | `ToA` |
| [kamadan](../assets/monsters/eng/kamadan.json) | Snakes | `5 · 5 · 6 · 6 · 3 · 12 · 21 · 6d6` | `5 · 5 · 6 · 1d6 · 3 · 12 · 21 · 6d6` | `ToA` |
| [monodrone](../assets/monsters/eng/monodrone.json) | Javelin | `2 · 5 · 30 · 120 · 4 · 1d6` | `2 · 5 · 30 · 120 · 3 · 1d6` | `MM` |
| [ogre-chain-brute](../assets/monsters/eng/ogre-chain-brute.json) | Fist | `6 · 9 · 2d4 · 4` | `6 · 5 · 9 · 2d4 · 4` | `MTF` |
| [pterafolk](../assets/monsters/eng/pterafolk.json) | Claw | `4 · 5 · 5 · 6 · 2` | `4 · 5 · 5 · 1d6 · 2` | `ToA` |
| [red-abishai](../assets/monsters/eng/red-abishai.json) | Bite | `12 · 5 · 22 · 5d10 · 6 · 38 · 7d10` | `12 · 5 · 22 · 3d10 · 6 · 38 · 7d10` | `MTF` |
| [rictavio](../assets/monsters/eng/rictavio.json) | Special Equipment | `` | `5` | `CoS` |
| [severin](../assets/monsters/eng/severin.json) | Burning Touch | `5 · 5 · 18 · 4d8` | `9 · 5 · 18 · 4d8` | `RoT` |
| [severin](../assets/monsters/eng/severin.json) | Flaming Orb | `5 · 90 · 40 · 9d8` | `9 · 90 · 40 · 9d8` | `RoT` |
| [sir-braford](../assets/monsters/eng/sir-braford.json) | Longsword | `6 · 5 · 8 · 1d8 · 4 · 9 · 1 · 4` | `6 · 5 · 8 · 1d8 · 4 · 9 · 1d10 · 4` | `TftYP` |
| [su-monster](../assets/monsters/eng/su-monster.json) | Bite | `4 · 5 · 4 · 4 · 2` | `4 · 5 · 4 · 1d4 · 2` | `ToA` |
| [tarul-var](../assets/monsters/eng/tarul-var.json) | Rejuvenation | `5` | `1d10 · 5` | `TftYP` |
| [thayan-warrior](../assets/monsters/eng/thayan-warrior.json) | Longsword | `5 · 5 · 7 · 1d8 · 3 · 8 · 1 · 3` | `5 · 5 · 7 · 1d8 · 3 · 8 · 1d10 · 3` | `TftYP` |
| [titivilus](../assets/monsters/eng/titivilus.json) | Regeneration | `10 · 0 · 60` | `10 · 0` | `MTF` |
| [tressym](../assets/monsters/eng/tressym.json) | Detect Invisibility | `50` | `60` | `SKT` |
| [tyrannosaurus-zombie](../assets/monsters/eng/tyrannosaurus-zombie.json) | Disgorge Zombie | `10 · 6 · 4` | `10 · 6 · 1 · 1d4` | `ToA` |
| [vegepygmy-chief](../assets/monsters/eng/vegepygmy-chief.json) | Spear | `4 · 5 · 20 · 60 · 5 · 1d6 · 2 · 6 · 8 · 2` | `4 · 5 · 20 · 60 · 5 · 1d6 · 2 · 6 · 1d8 · 2` | `VGM` |
| [vegepygmy](../assets/monsters/eng/vegepygmy.json) | Regeneration | `5 · 0` | `3 · 0` | `VGM` |
| [vladimir-horngaard](../assets/monsters/eng/vladimir-horngaard.json) | Greatsword +2 | `9 · 5 · 20 · 4d6 · 4 · 14 · 4d6` | `9 · 5 · 20 · 4d6 · 6 · 14 · 4d6` | `CoS` |
| [yellow-musk-zombie](../assets/monsters/eng/yellow-musk-zombie.json) | Slam | `3 · 5 · 5 · 8 · 1` | `3 · 5 · 5 · 1d8 · 1` | `ToA` |
| [young-kruthik](../assets/monsters/eng/young-kruthik.json) | Tunneler | `2 · 1 · 2` | `2` | `MTF` |
| [young-red-shadow-dragon](../assets/monsters/eng/young-red-shadow-dragon.json) | Bite | `10 · 10 · 17 · 2d10 · 6 · 3 · 1d6` | `11 · 10 · 17 · 2d10 · 6 · 3 · 1d6` | `MM` |
| [young-red-shadow-dragon](../assets/monsters/eng/young-red-shadow-dragon.json) | Claw | `10 · 5 · 13 · 2d6 · 6` | `11 · 5 · 13 · 2d6 · 6` | `MM` |
| [zariel](../assets/monsters/eng/zariel.json) | Javelin | `16 · 30 · 120 · 15 · 2d6 · 8 · 36 · 8d8` | `16 · 10 · 30 · 120 · 15 · 2d6 · 8 · 36 · 8d8` | `MTF` |
| [zorbo](../assets/monsters/eng/zorbo.json) | Destructive Claws | `3 · 5 · 8 · 2d6 · 1 · 11 · -1 · 10 · 0` | `3 · 5 · 8 · 2d6 · 1 · 11 · -1 · 1 · 10 · 0` | `ToA` |
| [druid](../data/monsters/important/druid.json) | Quarterstaff | `2 · 4 · 5 · 3 · 1d6 · 6 · 1d8 · 2` | `2 · 4 · 5 · 3 · 1d6 · 4 · 1d8 · 6 · 1d8 · 2` | `MM` |
| [flying-monkey](../data/monsters/important/flying-monkey.json) | Bite | `5 · 1 · 1d4 · 1` | `1 · 5 · 1 · 1d4 · 1` | `ToA` |
| [kobold-dragonshield](../data/monsters/important/kobold-dragonshield.json) | Spear | `3 · 5 · 20 · 60 · 4 · 6 · 5 · 8` | `3 · 5 · 20 · 60 · 4 · 1d6 · 1 · 5 · 1d8 · 1` | `VGM` |
| [kobold-scale-sorcerer](../data/monsters/important/kobold-scale-sorcerer.json) | Sorcery Points | `3 · 1 · 3 · 1` | `3 · 3 · 1` | `VGM` |
| [mind-flayer-psion](../data/monsters/important/mind-flayer-psion.json) | Tentacles | `7 · 5 · 15 · 2 · 0 · 4 · 15 · 15` | `7 · 5 · 15 · 2d10 · 4 · 15 · 15` | `VGM` |
| [satyr](../data/monsters/important/satyr.json) | Shortsword | `5 · 5 · 6 · 1 · 6 · 3` | `5 · 5 · 6 · 1d6 · 3` | `MM` |
| [strahd-von-zarovich](../data/monsters/important/strahd-von-zarovich.json) | Shapechanger | `5 · 30 · 40 · 30` | `5 · 30 · 40 · 20` | `CoS` |
| [tabaxi-hunter](../data/monsters/important/tabaxi-hunter.json) | Claws | `2 · 5 · 2 · 4` | `2 · 5 · 2 · 1d4` | `ToA` |
| [tabaxi-hunter](../data/monsters/important/tabaxi-hunter.json) | Shortsword | `5 · 5 · 6 · 6 · 3` | `5 · 5 · 6 · 1d6 · 3` | `ToA` |
| [tabaxi-hunter](../data/monsters/important/tabaxi-hunter.json) | Shortbow | `5 · 80 · 320 · 6 · 6 · 3` | `5 · 80 · 320 · 6 · 1d6 · 3` | `ToA` |
| [tabaxi-minstrel](../data/monsters/important/tabaxi-minstrel.json) | Claws | `2 · 5 · 2 · 4` | `2 · 5 · 2 · 1d4` | `ToA` |
| [tabaxi-minstrel](../data/monsters/important/tabaxi-minstrel.json) | Dart | `4 · 20 · 60 · 4 · 4 · 2` | `4 · 20 · 60 · 4 · 1d4 · 2` | `ToA` |

## Average damage and healing

59 distinct entries give a displayed value that differs from the rounded-down average of the dice expression. The arithmetic alone cannot identify which part of the stat block needs a correction. For example, the publisher-derived mirror preserves the same average discrepancy for Bugbear Chief. [2014 Bugbear Chief](https://2014.5e.tools/bestiary/bugbear-chief-mm.html)

| Monster | Block | Displayed | Dice | Computed average |
| --- | --- | --- | --- | --- |
| [Blood Hag](../assets/monsters/eng/blood-hag.json) | Blood-Drinking Hair | 13 | `2d8 + 3` | 12 |
| [Bog Creeper](../assets/monsters/eng/bog-creeper.json) | Acid Spray (3/day) | 14 | `3d8` | 13 |
| [Bone Collective](../assets/monsters/eng/bone-collective.json) | Claw | 25 | `3d12 + 5` | 24 |
| [Bone Crawler](../assets/monsters/eng/bone-crawler.json) | Bone Blade | 17 | `1d10 + 8` | 13 |
| [Brass Man](../assets/monsters/eng/brass-man.json) | Greatsword | 18 | `4d6 + 5` | 19 |
| [Cikavak](../assets/monsters/eng/cikavak.json) | Bite | 7 | `1d4 + 2` | 4 |
| [Coh-Leop](../assets/monsters/eng/coh-leop.json) | Macuahuitl | 11 | `2d6 +2` | 9 |
| [Corlapis Overlord](../assets/monsters/eng/corlapis-overlord.json) | Rupturing Wave (Recharge 5-6) | 22 | `4d8` | 18 |
| [Dark Witness](../assets/monsters/eng/dark-witness.json) | Bite | 5 | `1d8` | 4 |
| [Death Cow](../assets/monsters/eng/death-cow.json) | Bite | 6 | `1d8 + 3` | 7 |
| [Dullahan](../assets/monsters/eng/dullahan.json) | Spine Whip | 10 | `3d10` | 16 |
| [Firebird](../assets/monsters/eng/firebird.json) | Bite | 5 | `1d8 + 4` | 8 |
| [Firebird](../assets/monsters/eng/firebird.json) | Claw | 10 | `2d8 + 4` | 13 |
| [Forest Marauder](../assets/monsters/eng/forest-marauder.json) | Rock | 19 | `3d8 + 5` | 18 |
| [Ghoul, Imperial](../assets/monsters/eng/ghoul-imperial.json) | Light Crossbow | 8 | `1d8 + 2` | 6 |
| [Ghoul, Iron](../assets/monsters/eng/ghoul-iron.json) | Glaive | 20 | `1d10 + 4` | 9 |
| [Giff](../assets/monsters/eng/giff.json) | Musket | 7 | `1d12 + 2` | 8 |
| [Haloed Reaper](../assets/monsters/eng/haloed-reaper.json) | Grand Scythe | 19 | `2d12 + 7` | 20 |
| [Haunted Tome](../assets/monsters/eng/haunted-tome.json) | Bite | 3 | `1d4 + 2` | 4 |
| [Ice Maiden](../assets/monsters/eng/ice-maiden.json) | Ice Dagger | 6 | `1d4 + 3` | 5 |
| [Imix](../assets/monsters/eng/imix.json) | Slam | 18 | `5d6` | 17 |
| [Jaculus](../assets/monsters/eng/jaculus.json) | Jaws | 9 | `2d4 + 2` | 7 |
| [Jaculus](../assets/monsters/eng/jaculus.json) | Claws | 11 | `2d6 + 2` | 9 |
| [Lady Czorgan](../assets/monsters/eng/lady-czorgan.json) | Longsword | 10 | `1d10 + 4` | 9 |
| [Male Steeder (A)](../assets/monsters/eng/male-steeder-a.json) | Bite | 7 | `1d8 + 2` | 6 |
| [Miros Xelbrin](../assets/monsters/eng/miros-xelbrin.json) | Club | 5 | `1d4+1` | 3 |
| [Monodrone](../assets/monsters/eng/monodrone.json) | Javelin | 4 | `1d6` | 3 |
| [Obsidian Golem](../assets/monsters/eng/obsidian-golem.json) | Smelt Intruders (1/Day) | 36 | `8d10` | 44 |
| [Polar Chimera](../assets/monsters/eng/polar-chimera.json) | Cold Breath (Recharge 5–6) | 30 | `7d6` | 24 |
| [Purple Wormling](../assets/monsters/eng/purple-wormling.json) | Bite | 7 | `1d8 + 5` | 9 |
| [Pyre Zombie](../assets/monsters/eng/pyre-zombie.json) | Slam | 9 | `2d6 + 1` | 8 |
| [Red Abishai](../assets/monsters/eng/red-abishai.json) | Bite | 22 | `5d10 + 6` | 33 |
| [Silver Mouse Dragon](../assets/monsters/eng/silver-mouse-dragon.json) | Bite | 5 | `1d4 + 2` | 4 |
| [Silver Mouse Dragon](../assets/monsters/eng/silver-mouse-dragon.json) | Claw | 6 | `1d6 + 2` | 5 |
| [Soul Harvester](../assets/monsters/eng/soul-harvester.json) | Soul Burst | 14 | `3d8` | 13 |
| [Star Spawn Of Cthulhu](../assets/monsters/eng/star-spawn-of-cthulhu.json) | Dimensional Stomp | 18 | `2d20 + 7` | 28 |
| [Stuhac](../assets/monsters/eng/stuhac.json) | Claw | 29 | `5d8 + 6` | 28 |
| [Talis the White](../assets/monsters/eng/talis-the-white.json) | Spear | 6 | `1d6 + 2` | 5 |
| [Urgala Meltimer](../assets/monsters/eng/urgala-meltimer.json) | Shortbow | 5 | `1d6 + 1` | 4 |
| [Vengeful Archangel](../assets/monsters/eng/vengeful-archangel.json) | Storm of Swords (Recharge 5-6) | 28 | `5d10` | 27 |
| [Vladimir Horngaard](../assets/monsters/eng/vladimir-horngaard.json) | Greatsword +2 | 20 | `4d6+4` | 18 |
| [Woodwraith](../assets/monsters/eng/woodwraith.json) | Vine Slash | 8 | `1d8 + 2` | 6 |
| [Yagnoloth](../assets/monsters/eng/yagnoloth.json) | Life Leech | 36 | `7d8 + 4` | 35 |
| [Zaratan](../assets/monsters/eng/zaratan-2.json) | Spit Rock | 31 | `6d8 + 10` | 37 |
| [Bugbear Chief](../data/monsters/important/bugbear-chief.json) | Morningstar | 11 | `2d8 + 3` | 12 |
| [Bugbear Chief](../data/monsters/important/bugbear-chief.json) | Javelin | 9 | `2d6 + 3` | 10 |
| [Bugbear Chief](../data/monsters/important/bugbear-chief.json) | Javelin | 5 | `1d6 + 3` | 6 |
| [Disgraced Sentinel](../data/monsters/important/disgraced-sentinel.json) | Crash of Arrows (1/Day) | 32 | `7d8` | 31 |
| [Drowned Maiden](../data/monsters/important/drowned-maiden.json) | Claw | 6 | `1d8 + 3` | 7 |
| [Goblin Boss](../data/monsters/important/goblin-boss.json) | Javelin | 5 | `1d6` | 3 |
| [Goblin Brute](../data/monsters/important/goblin-brute.json) | Handaxe | 7 | `1d6 + 3` | 6 |
| [Merfolk Hydromancer](../data/monsters/important/merfolk-hydromancer.json) | Staff | 14 | `3d8` | 13 |
| [Paper Drake](../data/monsters/important/paper-drake.json) | Tail (Recharge 5-6) | 16 | `5d6 + 3` | 20 |
| [Ratfolk Rogue](../data/monsters/important/ratfolk-rogue.json) | Rat Dagger Flurry | 7 | `1d4 + 3` | 5 |
| [Remote Traveler](../data/monsters/important/remote-traveler.json) | Slam | 5 | `1d6 + 4` | 7 |
| [Skeleton Knight](../data/monsters/important/skeleton-knight.json) | Melee Weapon | 9 | `2d6 + 1` | 8 |
| [Tribal Tactician](../data/monsters/important/tribal-tactician.json) | Handaxe | 5 | `1d6 + 3` | 6 |
| [Wendigo Spawn](../data/monsters/important/wendigo-spawn.json) | Warhammer | 8 | `1d8 + 3` | 7 |
| [Wendigo](../data/monsters/important/wendigo.json) | Claw | 13 | `1d12 + 6` | 12 |

## Average hit points

37 monster records and 2 mixed-language homebrew NPCs have a displayed HP value that differs from the rounded-down formula. A homebrew NPC may intentionally use a fixed total.

| Monster or NPC | Displayed HP | Dice | Computed average |
| --- | --- | --- | --- |
| [Breex Vandermast](../assets/monsters/eng/breex-vandermast.json) | 71 | `11d8 + 21` | 70 |
| [Demonblood Orc Berserker](../assets/monsters/eng/demonblood-orc-berserker.json) | 45 | `5d12 + 15` | 47 |
| [Elemental Defender](../assets/monsters/eng/elemental-defender.json) | 65 | `7d10 + 28` | 66 |
| [Ferrous Worm](../assets/monsters/eng/ferrous-worm.json) | 27 | `5d8 + 2` | 24 |
| [Gerridae](../assets/monsters/eng/gerridae.json) | 77 | `9d10 + 27` | 76 |
| [Ghoul Wolf](../assets/monsters/eng/ghoul-wolf.json) | 52 | `8d8 + 8` | 44 |
| [Glacial Raptor](../assets/monsters/eng/glacial-raptor.json) | 51 | `7d10 + 14` | 52 |
| [Greater Fire Crab](../assets/monsters/eng/greater-fire-crab.json) | 173 | `15d12 + 75` | 172 |
| [Headstrong Smasher](../assets/monsters/eng/headstrong-smasher.json) | 26 | `3d12 + 9` | 28 |
| [Imbued Magma Mephit](../assets/monsters/eng/imbued-magma-mephit.json) | 34 | `8d6 + 8` | 36 |
| [Kryptydid](../assets/monsters/eng/kryptydid.json) | 75 | `8d10 + 8` | 52 |
| [Mammoth Beetle](../assets/monsters/eng/mammoth-beetle.json) | 116 | `11d12 + 44` | 115 |
| [Mysterious Starcaller](../assets/monsters/eng/mysterious-starcaller.json) | 114 | `16d6 + 48` | 104 |
| [Oculider](../assets/monsters/eng/oculider.json) | 3 | `2d4 - 1` | 4 |
| [Orobas Devil](../assets/monsters/eng/orobas-devil.json) | 261 | `14d10 + 126` | 203 |
| [Pinna](../assets/monsters/eng/pinna.json) | 13 | `3d6` | 10 |
| [Salt Golem](../assets/monsters/eng/salt-golem.json) | 110 | `11d10 + 55` | 115 |
| [Scheznyki](../assets/monsters/eng/scheznyki.json) | 153 | `18d6 + 72` | 135 |
| [Source of Earth](../assets/monsters/eng/source-of-earth.json) | 124 | `13d8 + 65` | 123 |
| [Spire Walker](../assets/monsters/eng/spire-walker.json) | 38 | `11d4 + 22` | 49 |
| [Stone Cursed](../assets/monsters/eng/stone-cursed.json) | 19 | `3d8 + 4` | 17 |
| [Swamp Troll](../assets/monsters/eng/swamp-troll.json) | 63 | `6d10 + 34` | 67 |
| [Swarm of Poisonous Frogs](../assets/monsters/eng/swarm-of-poisonous-frogs.json) | 76 | `17d8 - 8` | 68 |
| [Tainted Servant of Tsathogga](../assets/monsters/eng/tainted-servant-of-tsathogga.json) | 45 | `10d10` | 55 |
| [The Emerald Queen](../assets/monsters/eng/the-emerald-queen.json) | 134 | `16d10 + 48` | 136 |
| [Tigerpede](../assets/monsters/eng/tigerpede.json) | 75 | `8d10 + 8` | 52 |
| [Vladimir Horngaard](../assets/monsters/eng/vladimir-horngaard.json) | 192 | `16d8+64` | 136 |
| [Centaur Scout](../data/monsters/important/centaur-scout.json) | 22 | `4d10 + 6` | 28 |
| [Demilich](../data/monsters/important/demilich.json) | 80 | `20d4` | 50 |
| [Disgraced Sentinel](../data/monsters/important/disgraced-sentinel.json) | 111 | `13d8 + 52` | 110 |
| [Dragon Knight](../data/monsters/important/dragon-knight.json) | 128 | `15d10 + 45` | 127 |
| [Grim Puppeteer](../data/monsters/important/grim-puppeteer.json) | 98 | `15d8 + 30` | 97 |
| [Outlaw Commander](../data/monsters/important/outlaw-commander.json) | 98 | `14d8 + 42` | 105 |
| [Outlaw Warlord](../data/monsters/important/outlaw-warlord.json) | 108 | `18d8 + 36` | 117 |
| [Savager](../data/monsters/important/savager.json) | 115 | `1d10 + 60` | 65 |
| [Sly Songwriter](../data/monsters/important/sly-songwriter.json) | 24 | `4d8 + 4` | 22 |
| [Tranquil Spellshield](../data/monsters/important/tranquil-spellshield.json) | 34 | `8d6 + 8` | 36 |
| [Amalia Scaleheart](../data/monsters/npc/amalia-scaleheart.json) | 160 | `15d10+60` | 142 |
| [Bessie](../data/monsters/npc/bessie.json) | 80 | `15d10+30` | 112 |

## Experience points

13 records have XP that differs from the 2014 table for the stored CR. The source may have a CR typo, an XP typo, or custom encounter values. Use the same printing or homebrew notes to resolve the conflict. [2014 monster rules](https://www.dndbeyond.com/sources/dnd/basic-rules-2014/monsters#Challenge)

| Monster | Stored CR | Stored XP | Standard XP for stored CR |
| --- | --- | --- | --- |
| [Cerebug](../assets/monsters/eng/cerebug.json) | `2` | 700 | 450 |
| [Corlapis Overlord](../assets/monsters/eng/corlapis-overlord.json) | `7` | 2700 | 2900 |
| [Living Temple](../assets/monsters/eng/living-temple.json) | `20` | 24500 | 25000 |
| [Lord Rall](../assets/monsters/eng/lord-rall.json) | `8` | 2900 | 3900 |
| [Margoyle](../assets/monsters/eng/margoyle.json) | `4` | 1800 | 1100 |
| [Monk of the Scattered Sands](../assets/monsters/eng/monk-of-the-scattered-sands.json) | `4` | 450 | 1100 |
| [Triceratops Zombie](../assets/monsters/eng/triceratops-zombie.json) | `5` | 1700 | 1800 |
| [Young Sapphire Dragon](../assets/monsters/eng/young-sapphire-dragon.json) | `10` | 18000 | 5900 |
| [Zealoraptor Zombie](../assets/monsters/eng/zealoraptor-zombie.json) | `2` | 200 | 450 |
| [Cerberus](../data/monsters/important/cerberus.json) | `24` | 62500 | 62000 |
| [Goblin War Shaman](../data/monsters/important/goblin-war-shaman.json) | `2` | 100 | 450 |
| [Kobold Ringleader](../data/monsters/important/kobold-ringleader.json) | `1` | 100 | 200 |
| [The Nameless Goose](../data/monsters/important/the-nameless-goose.json) | `7` | 3900 | 2900 |

