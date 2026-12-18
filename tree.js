/* The Werremeyer Journey — interactive family tree. */
(function () {
  "use strict";
  var D = window.WJ;
  if (!D || !D.PEOPLE) return;
  var P = D.PEOPLE;
  var byId = {};
  P.forEach(function (p) { byId[p.id] = p; });

  var CARD_W = 178, CARD_H = 100, COUPLE_GAP = 10, SIB_GAP = 30, ROW_GAP = 62, PAD = 22, LABEL_W = 104;

  var state = { filter: "all", selected: "mark", view: "tree", zoom: 1, fit: false };

  function $(s, r) { return (r || document).querySelector(s); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function svgEl(tag, attrs) { var e = document.createElementNS("http://www.w3.org/2000/svg", tag); Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); }); return e; }

  /* ---------- Graph helpers ---------- */
  function parentsOf(id) { return (byId[id] && byId[id].parents) || []; }
  function childrenOf(id) { return P.filter(function (p) { return p.parents && p.parents.indexOf(id) >= 0; }).map(function (p) { return p.id; }); }
  function spousesOf(id) { return (byId[id] && byId[id].spouses) || []; }

  function lineageOf(id) {
    var set = {}; set[id] = true;
    (function up(x) { parentsOf(x).forEach(function (p) { if (!set[p]) { set[p] = true; up(p); } }); })(id);
    (function down(x) { childrenOf(x).forEach(function (c) { if (!set[c]) { set[c] = true; down(c); } }); })(id);
    return set;
  }

  function visible(p) {
    if (state.filter === "direct") return p.group === "direct" && p.id !== "melissa";
    if (state.filter === "siblings") return p.group !== "collateral";
    return true;
  }
  function isVis(id) { return byId[id] && visible(byId[id]); }

  /* ---------- Layout ---------- */
  // Fixed pedigree slots. Each slot is a column index; a column is one card wide plus a gap.
  // Blood-line couples sit in columns 2-3, their children spread left and right below,
  // and a wife's own parents sit in columns 4-5 on the row above her.
  var COLS = {
    all: {
      hermann: 3, maryw: 4, stephen: 2, mena: 3,
      ernst: 2, catharina: 3, franz: 5, fredelina: 6,
      otto: 2, viola: 3, kermith: 2, loretta: 3,
      father: 0, kathleen: 1, kjr: 2, marilyn: 3, jack: 4.5,
      mark: 0, melissa: 1
    },
    siblings: {
      stephen: 2, mena: 3,
      ernst: 2, catharina: 3,
      otto: 2, viola: 3, kermith: 2, loretta: 3,
      father: 0, kathleen: 1, kjr: 2, marilyn: 3, jack: 4.5,
      mark: 0, melissa: 1
    },
    direct: {
      stephen: 0, mena: 1,
      ernst: 0, catharina: 1,
      otto: 0, viola: 1, kermith: 0, loretta: 1,
      father: 0, kathleen: 1,
      mark: 0
    }
  };
  var PITCH = CARD_W + 22;

  function layout() {
    var slots = COLS[state.filter] || COLS.all;
    var gensAll = [];
    P.forEach(function (p) { if (visible(p) && gensAll.indexOf(p.gen) < 0) gensAll.push(p.gen); });
    var gens = gensAll.sort(function (a, b) { return b - a; });
    function rowY(g) { return PAD + gens.indexOf(g) * (CARD_H + ROW_GAP); }
    var pos = {}, units = [], unitOf = {};
    var maxX = 0;
    P.forEach(function (p) {
      if (!visible(p)) return;
      var col = slots[p.id];
      if (col == null) col = 0;
      var x = LABEL_W + col * PITCH;
      pos[p.id] = { x: x, y: rowY(p.gen) };
      maxX = Math.max(maxX, x + CARD_W);
    });
    // Units (person + visible spouse) for connector drawing.
    P.forEach(function (p) {
      if (!visible(p) || unitOf[p.id]) return;
      var members = [p.id];
      var sp = spousesOf(p.id).filter(isVis)[0];
      if (sp && !unitOf[sp]) {
        if (pos[sp].x < pos[p.id].x) members = [sp, p.id]; else members.push(sp);
      }
      var u = { id: "u_" + members[0], members: members, gen: p.gen, kids: [] };
      members.forEach(function (m) { unitOf[m] = u; });
      units.push(u);
    });
    units.forEach(function (u) {
      u.members.forEach(function (m) {
        childrenOf(m).forEach(function (c) {
          if (!isVis(c)) return;
          var cu = unitOf[c];
          if (u.kids.indexOf(cu) < 0 && cu !== u) u.kids.push(cu);
        });
      });
      u.y = pos[u.members[0]].y;
    });
    Object.keys(pos).forEach(function (id) { pos[id].unit = unitOf[id]; });
    var maxY = 0;
    Object.keys(pos).forEach(function (id) { maxY = Math.max(maxY, pos[id].y + CARD_H); });
    return { L: { units: units, unitOf: unitOf }, pos: pos, gens: gens, width: maxX + PAD, height: maxY + PAD, rowY: rowY };
  }

  /* ---------- Rendering ---------- */
  var GEN_LABEL = {
    7: "4× great grandparents", 6: "3× great grandparents", 5: "2× great grandparents",
    4: "Great-grandparents", 3: "Grandparents", 2: "Parents, uncles & aunt", 1: "Mark & Melissa"
  };

  function lifespan(p) {
    if (p.living) return p.lifespan || "Living";
    if (p.born && p.died) return p.born + "–" + p.died;
    if (p.born) return "b. " + p.born;
    if (p.died) return "d. " + p.died;
    return "Dates not recorded yet";
  }

  function render() {
    var stage = $("#tree-stage"), inner = $("#tree-inner"), svg = $("#tree-svg"), cards = $("#tree-cards");
    if (!stage) return;
    svg.innerHTML = ""; cards.innerHTML = "";
    var T = layout();
    inner.style.width = T.width + "px";
    inner.style.height = T.height + "px";
    svg.setAttribute("width", T.width); svg.setAttribute("height", T.height);
    svg.setAttribute("viewBox", "0 0 " + T.width + " " + T.height);

    var lineSet = lineageOf(state.selected);
    var pos = T.pos;

    // Generation labels
    T.gens.forEach(function (g) {
      var t = svgEl("text", { x: 8, y: T.rowY(g) + CARD_H / 2 - 12, "class": "tree-gen-label" });
      t.textContent = "Gen. " + g;
      svg.appendChild(t);
      var t2 = svgEl("text", { x: 8, y: T.rowY(g) + CARD_H / 2 + 4, "class": "tree-gen-sub" });
      var words = (GEN_LABEL[g] || "").split(" ");
      var lab = GEN_LABEL[g] || "";
      var lines = lab.length > 15 && words.length > 1 ? [words.slice(0, -1).join(" "), words[words.length - 1]] : [lab];
      lines.forEach(function (ln, i) {
        var ts = svgEl("tspan", { x: 8, dy: i ? 13 : 0 });
        ts.textContent = ln;
        t2.appendChild(ts);
      });
      svg.appendChild(t2);
    });

    function onLine(id) { return !!lineSet[id]; }

    // Couple bars
    T.L.units.forEach(function (u) {
      if (u.members.length < 2) return;
      var a = pos[u.members[0]], b = pos[u.members[1]];
      var x1 = a.x + CARD_W, x2 = b.x, y = u.y + CARD_H / 2;
      var hot = onLine(u.members[0]) && onLine(u.members[1]);
      svg.appendChild(svgEl("line", { x1: x1, y1: y, x2: x2, y2: y, "class": "tree-link tree-couple" + (hot ? " is-hot" : "") }));
      svg.appendChild(svgEl("circle", { cx: (x1 + x2) / 2, cy: y, r: 3.5, "class": "tree-knot" + (hot ? " is-hot" : "") }));
    });

    // Parent -> children connectors
    T.L.units.forEach(function (u) {
      u.kids.forEach(function (k) {
        // Blood child: the member of k whose parent is in u.
        var childId = k.members.filter(function (m) { return parentsOf(m).some(function (pp) { return u.members.indexOf(pp) >= 0; }); })[0] || k.members[0];
        var cp = pos[childId];
        var cx = cp.x + CARD_W / 2, cy = cp.y;
        var startX, startY;
        if (u.members.length === 2 && pos[u.members[1]]) {
          startX = pos[u.members[0]].x + CARD_W + COUPLE_GAP / 2; startY = u.y + CARD_H / 2;
        } else { startX = pos[u.members[0]].x + CARD_W / 2; startY = u.y + CARD_H; }
        var parentsHot = parentsOf(childId).some(onLine) || u.members.some(function (m) { return onLine(m) && childrenOf(m).indexOf(childId) >= 0; });
        var hot = onLine(childId) && parentsHot;
        var midY = u.y + CARD_H + ROW_GAP / 2;
        if (u.members.length === 2) midY = Math.max(midY, u.y + CARD_H + 14);
        var d;
        if (u.members.length === 2) {
          // down from the couple knot to the bus, across, then down to the child
          d = "M" + startX + " " + startY + " V" + midY + " H" + cx + " V" + cy;
        } else {
          d = "M" + startX + " " + startY + " V" + midY + " H" + cx + " V" + cy;
        }
        svg.appendChild(svgEl("path", { d: d, "class": "tree-link" + (hot ? " is-hot" : "") }));
      });
    });

    // Cards
    Object.keys(pos).forEach(function (id) {
      var p = byId[id], q = pos[id];
      var b = el("button", "tree-card");
      b.type = "button";
      b.style.left = q.x + "px"; b.style.top = q.y + "px";
      b.style.width = CARD_W + "px"; b.style.height = CARD_H + "px";
      b.setAttribute("data-person", id);
      b.setAttribute("aria-pressed", state.selected === id ? "true" : "false");
      if (state.selected === id) b.classList.add("is-selected");
      else if (lineSet[id]) b.classList.add("is-line");
      else b.classList.add("is-dim");
      if (p.placeholder) b.classList.add("is-placeholder");
      if (p.group === "collateral") b.classList.add("is-collateral");
      b.appendChild(el("span", "tree-card-rel", p.shortRel));
      b.appendChild(el("span", "tree-card-name", p.name));
      b.appendChild(el("span", "tree-card-life", lifespan(p)));
      b.addEventListener("click", function () { selectPerson(id, { focus: false }); });
      cards.appendChild(b);
    });

    applyZoom();
  }

  function applyZoom() {
    var stage = $("#tree-stage"), inner = $("#tree-inner"), scaler = $("#tree-scaler");
    if (!stage) return;
    var w = parseFloat(inner.style.width) || 1, h = parseFloat(inner.style.height) || 1;
    var z = state.zoom;
    if (state.fit) {
      var avail = stage.clientWidth - 2;
      z = Math.min(1, Math.max(0.42, avail / w));
      state.zoom = z;
    }
    scaler.style.width = (w * z) + "px";
    scaler.style.height = (h * z) + "px";
    inner.style.transform = "scale(" + z + ")";
    var lab = $("#tree-zoom-label"); if (lab) lab.textContent = Math.round(z * 100) + "%";
  }

  /* ---------- Detail panel ---------- */
  function personLink(id) {
    var p = byId[id];
    var b = el("button", "tree-rel-link", p.name);
    b.type = "button";
    b.addEventListener("click", function () { selectPerson(id, { focus: true, scroll: true }); });
    return b;
  }
  function relRow(dl, label, ids, emptyText) {
    var dt = el("dt", null, label), dd = el("dd");
    var shown = ids.filter(function (id) { return byId[id]; });
    if (!shown.length) dd.appendChild(el("span", "tree-unknown", emptyText || "Not recorded yet"));
    shown.forEach(function (id, i) {
      if (i) dd.appendChild(document.createTextNode(", "));
      dd.appendChild(personLink(id));
      if (!isVis(id)) dd.appendChild(el("span", "tree-hidden-note", " (hidden by filter)"));
    });
    dl.appendChild(dt); dl.appendChild(dd);
  }
  function factRow(dl, label, value) {
    dl.appendChild(el("dt", null, label));
    var dd = el("dd");
    if (value) dd.textContent = value; else dd.appendChild(el("span", "tree-unknown", "Not recorded yet"));
    dl.appendChild(dd);
  }

  function renderDetail() {
    var box = $("#tree-detail");
    var p = byId[state.selected] || byId.mark;
    box.innerHTML = "";
    var head = el("div", "tree-detail-head");
    var h = el("h3", "tree-detail-name", p.name);
    head.appendChild(h);
    var badge = el("span", "badge " + (p.statusClass || "badge-likely"), p.status);
    head.appendChild(badge);
    box.appendChild(head);
    box.appendChild(el("div", "tree-detail-rel", p.rel));

    var dl = el("dl", "tree-facts");
    factRow(dl, "Born", p.birth);
    factRow(dl, "Died", p.living ? "Living" : p.death);
    box.appendChild(dl);

    var dl2 = el("dl", "tree-facts");
    relRow(dl2, "Parents", parentsOf(p.id), p.parentsNote || "Not recorded yet");
    relRow(dl2, p.spouses && p.spouses.length > 1 ? "Spouses" : "Spouse", spousesOf(p.id));
    relRow(dl2, "Children", childrenOf(p.id), p.childrenNote || "Not recorded yet");
    box.appendChild(dl2);

    if (p.notes && p.notes.length) {
      var ul = el("ul", "tree-notes");
      p.notes.forEach(function (n) { ul.appendChild(el("li", null, n)); });
      box.appendChild(ul);
    }
    if (p.sources && p.sources.length) {
      var s = el("p", "tree-sources");
      s.appendChild(document.createTextNode("Sources: "));
      p.sources.forEach(function (src, i) {
        if (i) s.appendChild(document.createTextNode(" · "));
        var a = el("a", null, src.label); a.href = src.href; a.target = "_blank"; a.rel = "noopener noreferrer";
        s.appendChild(a);
      });
      box.appendChild(s);
    } else {
      box.appendChild(el("p", "tree-sources", p.sourceNote || "Source: family information from Mark."));
    }
    if (p.mapStop) {
      var btn = el("button", "tree-map-btn", "Show on map: " + p.mapLabel);
      btn.type = "button";
      btn.addEventListener("click", function () {
        if (window.WJMap && window.WJMap.showStop) window.WJMap.showStop(p.mapStop);
        var m = $("#map");
        if (m && m.scrollIntoView) m.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      box.appendChild(btn);
    }
    var hint = el("p", "tree-hint", "Highlighted cards are this person's ancestors and descendants.");
    box.appendChild(hint);
  }

  function selectPerson(id, opts) {
    opts = opts || {};
    if (!byId[id]) return;
    state.selected = id;
    if (!visible(byId[id])) { state.filter = "all"; syncFilter(); }
    render();
    renderDetail();
    if (opts.scroll || opts.focus) {
      var card = $('#tree-cards [data-person="' + id + '"]');
      if (card) {
        var stage = $("#tree-stage");
        var z = state.zoom;
        var left = parseFloat(card.style.left) * z, w = CARD_W * z;
        if (stage.scrollWidth > stage.clientWidth) stage.scrollLeft = Math.max(0, left + w / 2 - stage.clientWidth / 2);
        if (opts.focus) card.focus({ preventScroll: true });
        if (opts.scroll && window.innerWidth < 900) card.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
      }
    }
  }

  function syncFilter() {
    document.querySelectorAll(".tree-filter-btn").forEach(function (b) {
      var on = b.getAttribute("data-filter") === state.filter;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }
  function syncView() {
    document.querySelectorAll(".tree-view-btn").forEach(function (b) {
      var on = b.getAttribute("data-treeview") === state.view;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    $("#tree-interactive").hidden = state.view !== "tree";
    $("#tree-list").hidden = state.view !== "list";
  }

  function init() {
    if (!$("#tree-stage")) return;
    document.querySelectorAll(".tree-filter-btn").forEach(function (b) {
      b.addEventListener("click", function () {
        state.filter = b.getAttribute("data-filter");
        if (!visible(byId[state.selected])) state.selected = "mark";
        syncFilter(); render(); renderDetail();
      });
    });
    document.querySelectorAll(".tree-view-btn").forEach(function (b) {
      b.addEventListener("click", function () { state.view = b.getAttribute("data-treeview"); syncView(); if (state.view === "tree") render(); });
    });
    $("#tree-zoom-in").addEventListener("click", function () { state.fit = false; state.zoom = Math.min(1.6, state.zoom + 0.15); applyZoom(); });
    $("#tree-zoom-out").addEventListener("click", function () { state.fit = false; state.zoom = Math.max(0.35, state.zoom - 0.15); applyZoom(); });
    $("#tree-zoom-fit").addEventListener("click", function () { state.fit = true; applyZoom(); });
    $("#tree-reset").addEventListener("click", function () { state.filter = "all"; syncFilter(); selectPerson("mark", { scroll: false }); });

    var h = (location.hash.match(/^#person-([a-z_]+)$/) || [])[1];
    if (h && byId[h]) state.selected = h;
    syncFilter(); syncView(); render(); renderDetail();
    window.addEventListener("resize", function () { if (state.fit) applyZoom(); });

    window.WJTree = { select: selectPerson, layout: layout, state: state };
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
