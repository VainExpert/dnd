(function () {
  // Capture once: document.currentScript is null during later route changes.
  const scriptUrl = document.currentScript?.src || document.querySelector('script[src*="nav.js"]')?.src;
  const siteRoot = new URL(".", scriptUrl || location.href);
  const NAV_GROUPS = [
    {
      title: "Start",
      links: [
        { label: "Startseite", href: "index.html#content/home.md" }
      ]
    },
    {
      title: "Regeln",
      links: [
        { label: "Regelübersicht", href: "index.html#content/rules/index.md" },
        { label: "Hausregeln", href: "index.html#content/rules/house-rules/index.md" },
        { label: "Gegenstände & Fertigung", href: "index.html#content/rules/treasure-crafting/index.md" },
        { label: "Reise & Auszeit", href: "index.html#content/rules/travel-downtime/index.md" },
        { label: "Charakteroptionen", href: "index.html#content/rules/character-options/index.md" },
        { label: "Kampfregeln", href: "index.html#content/rules/combat.md" },
        { label: "Zauberregeln", href: "index.html#content/rules/spells.md" },
        { label: "Statuseffekte", href: "index.html#content/rules/status-effects.md" }
      ]
    },
    {
      title: "Kampagne",
      links: [
        { label: "Sicherheit", href: "index.html#content/safety/index.md" },
        { label: "Lore", href: "index.html#content/lore/index.md" },
        { label: "Kampagnenkalender", href: "pages/kampagne/calendar.html" },
        { label: "Quests & Fronten", href: "pages/kampagne/quests.html" },
        { label: "Handouts", href: "index.html#content/handouts/index.md" },
        { label: "Rückblicke", href: "index.html#content/recaps/index.md" }
      ]
    },
    {
      title: "Sammlungen",
      links: [
        { label: "Bestiarium", href: "pages/bestiarium/bestiary.html" },
        { label: "Monster", href: "pages/bestiarium/monster.html", match: ["pages/bestiarium/monster.html"], child: true, detail: true },
        { label: "NPCs", href: "pages/bestiarium/npcs.html", child: true },
        { label: "NPC", href: "pages/bestiarium/npc.html", match: ["pages/bestiarium/npc.html"], child: true, detail: true },
        { label: "Zauber", href: "pages/zauber/spells.html" },
        { label: "Zauber-Detail", href: "pages/zauber/spell.html", match: ["pages/zauber/spell.html"], child: true, detail: true },
        { label: "Gegenstände", href: "pages/items/items.html" },
        { label: "Gegenstand", href: "pages/items/item.html", match: ["pages/items/item.html"], child: true, detail: true },
        { label: "Händlersortimente", href: "pages/items/vendors.html", child: true },
        { label: "Charakteroptionen", href: "pages/charakteroptionen/options.html" },
        { label: "Charakteroption", href: "pages/charakteroptionen/option.html", match: ["pages/charakteroptionen/option.html"], child: true, detail: true },
        { label: "Spieler", href: "pages/spieler/pcs.html" },
        { label: "Spieler-Charakter", href: "pages/spieler/pc.html", match: ["pages/spieler/pc.html"], child: true, detail: true },
        { label: "Karten", href: "pages/maps.html" },
        { label: "Symbole", href: "pages/icons.html" }
      ]
    },
    {
      title: "Werkzeuge",
      links: [
        { label: "GM Screen", href: "pages/werkzeuge/gm-screen.html" },
        { label: "Session-Notizen", href: "pages/werkzeuge/session-notes.html" },
        { label: "Kartenmodus", href: "pages/werkzeuge/vtt-map.html" },
        { label: "Generatoren", href: "pages/werkzeuge/tools.html" },
        { label: "Kampftracker", href: "pages/werkzeuge/combat-tracker.html" },
        { label: "Inventar", href: "pages/werkzeuge/inventory.html" },
        { label: "Charakter erstellen", href: "pages/werkzeuge/character-builder.html", child: true },
        { label: "NSC/Monster erstellen", href: "pages/werkzeuge/creature-builder.html", child: true },
        { label: "Würfel", href: "pages/werkzeuge/dice.html" },
        { label: "Einheiten", href: "pages/werkzeuge/units.html" }
      ]
    }
  ];

  function rootUrl(path) {
    return new URL(path, siteRoot).href;
  }

  function currentPathFromRoot() {
    const root = rootUrl("");
    const here = new URL(location.href);
    if (here.href.startsWith(root)) {
      return decodeURIComponent(here.href.slice(root.length).split("#")[0].split("?")[0]);
    }
    return decodeURIComponent(here.pathname.replace(/^.*?\/(?=pages\/|index\.html$)/, ""));
  }

  function pathFromUrl(url) {
    try {
      const root = rootUrl("");
      const parsed = new URL(url, location.href);
      if (!parsed.href.startsWith(root)) return "";
      return decodeURIComponent(parsed.href.slice(root.length).split("#")[0].split("?")[0]);
    } catch {
      return "";
    }
  }

  function contentPathFromHash(hash) {
    try { return decodeURIComponent(hash.replace(/^#/, "")).split("#", 1)[0] || "content/home.md"; }
    catch { return "content/home.md"; }
  }

  function activeContentLink() {
    const current = contentPathFromHash(location.hash);
    const paths = NAV_GROUPS.flatMap(group => group.links)
      .filter(link => link.href.includes("#"))
      .map(link => contentPathFromHash(link.href.slice(link.href.indexOf("#"))));
    if (paths.includes(current)) return current;
    // Highlight the closest collection/section index for an individual page.
    return paths.filter(path => path.endsWith("/index.md") && current.startsWith(path.slice(0, -"index.md".length)))
      .sort((a, b) => b.length - a.length)[0] || "";
  }

  function makeLink(link, activePath, activeContent) {
    const a = document.createElement("a");
    a.href = link.detail && (link.match || []).includes(activePath)
      ? location.href
      : rootUrl(link.href);
    a.textContent = link.label;
    if (link.child) a.classList.add("nav-child");

    const matches = link.match || [link.href.split("#")[0]];
    const linkHash = link.href.includes("#") ? "#" + link.href.split("#")[1] : "";
    const isIndexHash = activePath === "index.html";
    const isActive = !isIndexHash
      && matches.some(path => activePath === path);
    const isHashActive = isIndexHash && !!linkHash && contentPathFromHash(linkHash) === activeContent;
    if (isActive || isHashActive) {
      a.classList.add("active");
      a.setAttribute("aria-current", "page");
    }

    return a;
  }

  function buildSidebar() {
    const aside = document.createElement("aside");
    aside.className = "sidebar site-sidebar";
    aside.id = "site-navigation";
    const masthead = document.createElement("a");
    masthead.className = "codex-brand";
    masthead.href = rootUrl("index.html");
    masthead.innerHTML = '<span class="codex-seal" aria-hidden="true">✧</span><span>Abenteuerkodex<small>DEIN WISSEN. DEINE WELT.</small></span>';
    aside.appendChild(masthead);

    const nav = document.createElement("nav");
    nav.className = "nav site-nav";
    nav.setAttribute("aria-label", "Seitennavigation");

    const activePath = currentPathFromRoot() || "index.html";
    const activeContent = activePath === "index.html" ? activeContentLink() : "";
    const orderedGroups = [NAV_GROUPS[0], NAV_GROUPS[3], NAV_GROUPS[1], NAV_GROUPS[2], NAV_GROUPS[4]];
    for (const group of orderedGroups) {
      const wrap = document.createElement("div");
      wrap.className = "group";

      const title = document.createElement("div");
      title.className = "group-title";
      title.textContent = group.title;
      wrap.appendChild(title);

      for (const link of group.links) {
        if (window.DND_PUBLICATION) {
          const [page, hash = ""] = link.href.split("#", 2);
          if (!window.DND_PUBLICATION.pageFiles.includes(page)) continue;
          if (hash.startsWith("content/") && !window.DND_PUBLICATION.contentFiles.includes(hash)) continue;
        }
        if (link.detail && !(link.match || []).includes(activePath)) continue;
        wrap.appendChild(makeLink(link, activePath, activeContent));
      }
      nav.appendChild(wrap);
    }

    aside.appendChild(nav);
    const note = document.createElement("div");
    note.className = "sidebar-note";
    note.innerHTML = '<span aria-hidden="true">✦</span> Ein guter Plan beginnt mit einer guten Geschichte.';
    aside.appendChild(note);
    return aside;
  }

  function ensureLayout() {
    const sidebar = buildSidebar();
    const existingLayout = document.querySelector(".layout");
    const existingSidebar = document.querySelector(".sidebar");

    if (existingLayout) {
      if (existingSidebar) existingSidebar.replaceWith(sidebar);
      else existingLayout.prepend(sidebar);
      return;
    }

    const main = document.querySelector("main.main") || document.querySelector("main");
    if (!main) return;

    const layout = document.createElement("div");
    layout.className = "layout";
    main.parentNode.insertBefore(layout, main);
    layout.appendChild(sidebar);
    layout.appendChild(main);
  }

  function render() {
    ensureLayout();
    enhanceShell();
  }

  function enhanceShell() {
    document.documentElement.lang ||= "de";
    const main = document.querySelector("main");
    if (main) { main.id ||= "main-content"; main.tabIndex = -1; }
    const header = document.querySelector(".topbar");
    if (!header || header.querySelector(".nav-toggle")) return;
    const skip = document.createElement("a");
    skip.href = "#main-content";
    skip.className = "skip-link";
    skip.textContent = "Zum Inhalt springen";
    skip.addEventListener("click", event => { event.preventDefault(); main?.focus(); main?.scrollIntoView(); });
    document.body.prepend(skip);
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "nav-toggle";
    toggle.textContent = "☰";
    toggle.setAttribute("aria-label", "Navigation öffnen");
    toggle.setAttribute("aria-controls", "site-navigation");
    toggle.setAttribute("aria-expanded", "false");
    header.prepend(toggle);
    const backdrop = document.createElement("button");
    backdrop.type = "button";
    backdrop.className = "nav-backdrop";
    backdrop.tabIndex = -1;
    backdrop.setAttribute("aria-label", "Navigation schließen");
    document.body.appendChild(backdrop);
    function setOpen(open) {
      document.body.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Navigation schließen" : "Navigation öffnen");
      if (open) requestAnimationFrame(() => document.querySelector(".site-sidebar a")?.focus());
      else toggle.focus();
    }
    toggle.addEventListener("click", () => setOpen(!document.body.classList.contains("nav-open")));
    backdrop.addEventListener("click", () => setOpen(false));
    document.addEventListener("keydown", event => {
      if (!document.body.classList.contains("nav-open")) return;
      if (event.key === "Escape") setOpen(false);
      if (event.key === "Tab") {
        const links = [...document.querySelectorAll(".site-sidebar a")];
        const focusables = [toggle, ...links];
        const current = focusables.indexOf(document.activeElement);
        const next = (current + (event.shiftKey ? -1 : 1) + focusables.length) % focusables.length;
        event.preventDefault();
        focusables[next]?.focus();
      }
    });
    document.addEventListener("click", event => {
      if (event.target.closest?.(".site-sidebar a") && document.body.classList.contains("nav-open")) setOpen(false);
    });
    window.matchMedia?.("(min-width: 861px)").addEventListener("change", event => {
      if (event.matches && document.body.classList.contains("nav-open")) setOpen(false);
    });
    const search = header.querySelector('input[type="search"]');
    if (search) {
      search.setAttribute("aria-label", search.id === "search" ? "Regeln und Kampagnenseiten durchsuchen" : "Sammlung durchsuchen");
      search.placeholder = search.id === "search" ? "Regeln, Geschichten, Wissen …" : "Name, Eigenschaft, Beschreibung …";
      document.addEventListener("keydown", event => {
        if (event.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) && !document.activeElement?.isContentEditable) {
          event.preventDefault(); search.focus();
        }
      });
    }
    const detail = document.getElementById("view");
    if (detail) {
      const path = currentPathFromRoot();
      const parents = {
        "pages/zauber/spell.html": ["pages/zauber/spells.html", "Zauberbuch"],
        "pages/items/item.html": ["pages/items/items.html", "Schatzkammer"],
        "pages/bestiarium/monster.html": ["pages/bestiarium/bestiary.html", "Bestiarium"],
        "pages/bestiarium/npc.html": ["pages/bestiarium/npcs.html", "NSC"],
        "pages/charakteroptionen/option.html": ["pages/charakteroptionen/options.html", "Charakteroptionen"]
      };
      if (parents[path]) {
        const trail = document.createElement("nav");
        trail.className = "breadcrumbs";
        trail.setAttribute("aria-label", "Brotkrümelnavigation");
        const link = document.createElement("a");
        link.href = rootUrl(parents[path][0]);
        link.textContent = "← " + parents[path][1];
        trail.appendChild(link);
        detail.before(trail);
        detail.classList.add("record-view");
      }
    }
  }

  window.DND_NAV_GROUPS = NAV_GROUPS;
  window.DND_RENDER_NAV = render;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", render, { once: true });
  } else {
    render();
  }
  window.addEventListener("hashchange", render);
})();
