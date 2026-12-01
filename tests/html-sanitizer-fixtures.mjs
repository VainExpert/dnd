// Controlled attack fixtures shared by Node regressions and the local browser harness.
// The canary only increments a counter; fixtures never contact an external service.
const run = "window.__sanitizerCanaryCount++";
export const attacks = [
  ["unquoted JavaScript URL", `<a href=javascript:${run}>open</a>`],
  ["decimal entity scheme", `<a href="jav&#97;script&#58;${run}">open</a>`],
  ["hex entity scheme", `<a href="&#x6a;avascript:${run}">open</a>`],
  ["named entity colon", `<a href="javascript&colon;${run}">open</a>`],
  ["mixed-case scheme", `<a href="JaVaScRiPt:${run}">open</a>`],
  ["literal tab in scheme", `<a href="java\tscript:${run}">open</a>`],
  ["encoded tab in scheme", `<a href="java&#9;script:${run}">open</a>`],
  ["encoded newline in scheme", `<a href="java&#10;script:${run}">open</a>`],
  ["encoded carriage return", `<a href="java&#13;script:${run}">open</a>`],
  ["leading control character", `<a href="&#1;javascript:${run}">open</a>`],
  ["duplicate attributes", `<a href=javascript:${run} href="/safe">open</a>`],
  ["VBScript URL", `<a href="vbscript:msgbox(1)">open</a>`],
  ["data document URL", `<a href="data:text/html,<script>${run}</script>">open</a>`],
  ["file and blob URLs", '<a href="file:///tmp/example">file</a><a href="blob:https://dnd.invalid/id">blob</a>'],
  ["unquoted inline handler", `<p onclick=${run}>text</p>`],
  ["mixed-case handler", `<p OnMoUsEoVeR="${run}">text</p>`],
  ["image handler", `<img src="/missing-sanitizer-test.png" onerror="${run}" onload="${run}">`],
  ["encoded image JavaScript", `<img src="javascript&#58;${run}" onerror="${run}">`],
  ["data image SVG", `<img src="data:image/svg+xml,<svg onload='${run}'></svg>">`],
  ["script element", `<script>${run}</script><p>survives</p>`],
  ["iframe srcdoc", `<iframe srcdoc="<script>parent.__sanitizerCanaryCount++</script>"></iframe>`],
  ["encoded iframe srcdoc", '<IFRAME SRCDOC="&lt;img src=x onerror=parent.__sanitizerCanaryCount++&gt;"></IFRAME>'],
  ["embedded documents", '<object data="data:text/html,unsafe"><p>fallback</p></object><embed src="/unsafe.html"><iframe src="/unsafe.html"></iframe>'],
  ["foreign namespaces", `<svg onload="${run}"><foreignObject><p onclick="${run}">text</p></foreignObject></svg><math><mtext>text</mtext></math>`],
  ["mutation markup", `<math><mtext><table><mglyph><style><!--</style><img title="--><img src=x onerror=${run}>">`],
  ["inert template made active", `<template><img src=x onerror="${run}"></template>`],
  ["CSS and document controls", '<style>body{display:none}</style><base href="javascript:unsafe"><meta http-equiv="refresh" content="0;url=javascript:unsafe"><link rel="stylesheet" href="/unsafe.css">'],
  ["form and identifiers", '<form action="javascript:unsafe"><input autofocus onfocus="window.__sanitizerCanaryCount++"></form><a id="location" name="document" style="color:red" data-action="unsafe">text</a>'],
  ["unknown wrapper", '<custom-widget onclick="window.__sanitizerCanaryCount++"><b>kept</b></custom-widget>'],
  ["malformed markup", '<a href=JaVaScRiPt:window.__sanitizerCanaryCount++><strong>kept</a><img src=x onerror="window.__sanitizerCanaryCount++">']
];

export const formattedDescription = `
  <h2>Beschreibung</h2><p lang="de" dir="ltr"><strong>Feuer</strong> &amp; <em>Eis</em>
    <u>unterstrichen</u>, <b>fett</b>, <i>kursiv</i>, <small>klein</small>,
    <sub>2</sub><sup>3</sup><br>zweite Zeile.</p>
  <blockquote title="Hinweis">Zitat <code>1W6</code></blockquote><pre>Zeile 1\nZeile 2</pre>
  <ul><li>Erster Eintrag</li></ul><ol start="3"><li value="4">Vierter Eintrag</li></ol>
  <div class="table-scroll unknown"><table class="roll-table"><caption>Würfe</caption>
    <colgroup><col span="2"></colgroup><thead><tr><th scope="col">Wurf</th><th scope="col">Ergebnis</th></tr></thead>
    <tbody><tr><td rowspan="2">1–2</td><td><a href="../zauber/spell.html?id=feuerball" target="dnd-reference">Feuerball</a></td></tr><tr><td>Frost</td></tr></tbody>
    <tfoot><tr><td colspan="2">Ende</td></tr></tfoot></table></div>
  <p><a href="https://example.invalid/rules?a=1&amp;b=2" target="_blank">Regeln</a>
    <a href="http://example.invalid/">HTTP</a><a href="mailto:gm@example.invalid">Mail</a><a href="#details">Details</a></p>
  <img src="../../assets/maps/example.png" alt="Karte &amp; Gelände" width="200" height="100">
`;

export function assertSafeFragment(root) {
  const forbidden = "script,style,iframe,object,embed,svg,math,template,form,input,button,select,textarea,base,meta,link,custom-widget";
  if (root.querySelector(forbidden)) throw new Error("Executable or unapproved element survived");
  for (const element of root.querySelectorAll("*")) {
    if (element.namespaceURI !== "http://www.w3.org/1999/xhtml") throw new Error("Foreign namespace survived");
    for (const { name, value } of element.attributes) {
      if (/^on/i.test(name) || ["srcdoc", "style", "id", "name", "action", "formaction", "srcset", "is"].includes(name) || name.startsWith("data-")) {
        throw new Error(`Unsafe attribute survived: ${name}`);
      }
      if (name === "href" || name === "src") {
        const protocol = new URL(value, "https://dnd.invalid/").protocol;
        if (!["http:", "https:", ...(name === "href" ? ["mailto:"] : [])].includes(protocol)) {
          throw new Error(`Unsafe URL survived: ${value}`);
        }
      }
    }
  }
}
