# HTML content safety

Treat edited, imported and fetched JSON as untrusted. `escapeHtml` protects plain
text and quoted attribute values; it does not make an executable URL safe.

`lib.js` now parses rich HTML in an inert browser `<template>` and reconstructs
an approved tree. It never inserts the original tree into the page. The native
HTML parser decodes character references and handles unquoted attributes and
malformed markup before the allowlist examines them. Without a DOM, the helper
escapes the complete input instead of attempting regex sanitization.

Paragraphs, headings, emphasis, lists, quotations, code, table sections/captions,
row/column spans, safe links and ordinary HTTP/relative images are supported.
Approved attributes cover language/direction, titles, image alt text/dimensions,
table structure and list numbering. Only the existing content classes
`table-scroll`, `roll-table`, `muted`, `small` and `mono` survive. Links may use
HTTP, HTTPS, mailto, fragments and relative paths; images may use HTTP, HTTPS
and relative paths. URL parsing and control-character rejection also protect
JSON URL fields outside descriptions. Named/new-window targets get
`noopener noreferrer`.

Scripts, event attributes, inline styles, IDs/names, foreign namespaces, forms,
iframes (including `srcdoc`), embedded documents, templates, media and document
controls are discarded. Executable/data/file/blob URL schemes are disallowed.
Unknown inert HTML wrappers are unwrapped so their text remains readable.
Sanitized output must not be modified by concatenating untrusted markup afterward.

## Rendering audit

| JSON-to-page path | Boundary |
| --- | --- |
| Item and spell detail descriptions (`html`, `description_html`, `description.html`, legacy string `description`) | `normalizeItem` / `normalizeSpell` call `sanitizeHtml`; detail pages consume the normalized `html`. |
| Character-option HTML descriptions | `renderDescription` calls `sanitizeHtml`, including nested `description.html`. Structured entries build trusted table/list markup around `renderRichText` output. |
| Collection cards, search, creature traits/actions, PC notes, option text and map/icon metadata | Text is escaped or rendered with `renderRichText`; arbitrary HTML is not accepted by the text formatter. Markdown/reference links use checked URLs and escaped labels. The older spell-link label helper now also escapes names. |
| Creature/PC ability scores and builder spell-level labels | Values are escaped even when their expected schema is numeric. |
| PC portraits, player creature images, VTT token images and handout image/link parameters | `safeContentUrl` checks the URL before quoted attribute escaping. Map/icon catalog images have a fixed local asset prefix. |
| Random table cells, dice extraction/history, item/vendor summaries and inventory | Structured text is escaped or sent through the text/reference renderer; rich HTML is not interpolated. |
| Character/creature builders, inventory, combat tracker, calendar, quests and session notes | Imported/edited fields use quoted attribute/text escaping, numeric normalization or text/value DOM properties. Templates containing buttons and controls are trusted application markup. |
| PC sheet text extraction | Detached inert template parsing avoids activating temporary HTML during text extraction. |
| Home page Markdown and lazy JSON reference names | Markdown escapes source text; the separate classic-script URL helper parses allowed protocols, and reference names use text/escaping. |

The sanitizer governs rich content, not trusted page layouts containing controls
and styles. The public publication allowlist remains a separate boundary for GM
content; safe HTML does not grant permission to publish private data.

## Regression checks

With Node 22.19 or newer:

```sh
npm ci --ignore-scripts
npm test
npm run check
npm run build:public
```

JSDOM is a pinned development dependency used only by tests. Production remains
a static site with the browser's native parser and no added runtime dependency.
The CI publication workflow runs the sanitizer, collection and privacy tests.

The sanitizer tests include entity-encoded/unquoted/mixed-case JavaScript URLs,
tab/newline obfuscation, unsafe schemes, handlers, `iframe srcdoc`, foreign
namespaces, malformed/mutation markup and legitimate formatted descriptions.
They execute the actual item, spell, option and handout page scripts with fixture
JSON, exercise character/creature fields, and render existing item/spell records
with their real rule text. A separate execution test enables inline handlers only
for the controlled canary fixtures; actual imported records never receive script
execution privileges in JSDOM.

For browser execution verification, serve the source checkout on localhost and
open `/tests/html-sanitizer.html`. Its controlled positive canary proves handlers
are enabled; thirty attack fixtures are sanitized, inserted and exercised, and
the final result requires zero payload executions. The test harness and fixtures
are excluded from the explicit public publication output.
