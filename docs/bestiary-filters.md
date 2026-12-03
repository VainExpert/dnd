# Bestiary normalization and filters

The shared monster normalizer maps equivalent English and German sizes to
`Winzig`, `Klein`, `Mittel`, `Groß`, `Riesig` and `Gigantisch`. In particular,
`Mittelgroß`, `mittelgross`, `Mittel` and `medium` all become `Mittel`, including
case and surrounding whitespace variations. Unknown size labels remain available
instead of being discarded. Creature types use the existing German canonical
labels; `swarm` becomes `Schwarm`.

The bestiary generates size, type and challenge-rating options from its normalized
collection. Sizes follow increasing size order, other labels sort alphabetically,
and challenge ratings sort numerically, including fractions. Numeric CR values
become strings for reliable matching, including zero. Missing CR markers `--`
and `—` share the `—` option after numeric ratings. Unknown labels and future
ratings appear automatically when present in an indexed record.

Revised stat blocks can list multiple valid sizes in `size_options`. The
bestiary displays these sizes together and matches each of them in the size
filter. Records with a single size use the existing `size` field.

Text, size, type and CR constraints combine with AND. Clearing a dropdown removes
only that constraint. Result ordering and existing monster links are preserved.
Source records and their game statistics remain unchanged. Public publication
still omits challenge ratings; its bestiary keeps only the size/type options
available from approved records and hides the CR control.

The current audit covered 579 indexed monsters: all 40 records whose source size
is `Mittelgroß` are discoverable under `Mittel`; 37 records have CR above 10,
with selectable ratings through 30. Aarakocra matches text `aarakocra`, size
`Mittel`, type `Humanoid` and CR `1/4` together. `Schwarm` records are now selectable
too.

Run `node scripts/test-bestiary.mjs` for focused regressions, or `npm test` for all
checks. The tests use the actual collection and page code to verify all 40 size
repairs, fractions, high CRs, combined matches and exclusions, stable links,
dynamic future labels and the public publication boundary.
