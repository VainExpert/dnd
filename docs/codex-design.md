# Abenteuerkodex design

The shared shell uses parchment, forest green and brass in light mode, and a midnight-blue base (`#060c1a`), navy surfaces and moonlit blue accents in night mode. Serif headings and readable body text carry through both themes. The existing German interface and campaign tools are retained. Light mode is the default; the existing saved theme preference takes priority. The navigation becomes a keyboard-accessible drawer on small screens. Search can be focused with `/`.

The homepage has an original illustrated hero, collection entrances and shortcuts to the game tools. The welcome text from `content/home.md` appears in the hero; its Schnellzugriff links become campaign cards below it, preserving their Markdown destinations. The duplicate legacy block and collection list are omitted from the rendered homepage. Any additional Markdown sections keep their headings and content in the shared layout. Spell, item and creature catalogs include labeled filters, alphabetical sorting, result counts, a compact view and a reset action. The compact view only changes card presentation; each card links to its full detail page.

Spell, item, monster, NPC, character and character-option detail pages expose a structured, expandable complete record. The original JSON values are retained, including nested properties, unknown future fields, `false` and zero. Item mechanics and additional creature abilities are also shown in the main view. JSON source files are not rewritten. Existing player views and the publication allowlist continue to determine which records are available to a given audience.

## Artwork

- Hero asset: `assets/design/citadel-hero.png`.
- Generated using the built-in imagegen tool, rather than the API or CLI.
- 34 creature portraits are matched to existing artwork in `assets/icons/monsters`; the mapping is in `lib.js`.
- Spell-school and equipment illustrations are original SVG emblems in `lib.js`, requiring no remote requests. Creature entries without a matched portrait use an engraved creature emblem.
- The hero is included in the existing publication asset allowlist.

The final image prompt was:

> Use case: stylized-concept. Asset type: panoramic website hero background for a medieval high fantasy tabletop campaign codex. Primary request: an original, beautifully painted ancient mountain citadel above a winding river and forest valley, with distant mountains and a tiny dragon silhouette high in the sky. Style/medium: atmospheric traditional fantasy book-cover painting, fine engraved detail, tactile brushwork, sophisticated muted colors. Composition: very wide landscape, citadel occupying the right half, left half calm shadowed wooded hills and atmospheric sky suitable for overlaying readable white webpage text. Lighting/mood: warm late-afternoon golden sunlight on the stone towers, mysterious teal shadows and mist, inviting sense of adventure. Color palette: deep forest green, antique brass gold, warm umber and pale blue mist. Constraints: no text, no letters, no logos, no watermark, no interface, no borders. High quality finished landscape illustration.

## Verification

`npm run check` validates the site syntax, links, JSON and collection identities. `npm test` includes the existing dice, routing, collection, loading, sanitizer and publication regression tests, plus `scripts/test-codex.mjs` for nested data preservation and catalog controls. Browser checks cover the homepage, spell and item catalogs, creature artwork and detail pages, mobile navigation, full-record expansion and both themes.

The publishable artifact remains `dist/public/`; no hosting deployment is performed by this redesign.
