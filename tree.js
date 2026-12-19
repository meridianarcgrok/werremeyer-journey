/* The Werremeyer Journey — interactive family tree, with focus on any person's own tree. */
(function () {
  "use strict";
  var D = window.WJ;
  if (!D || !D.PEOPLE) return;
  var P = D.PEOPLE;
  var byId = {};
  P.forEach(function (p) { byId[p.id] = p; });

  var CARD_W = 178, CARD_H = 100, COUPLE_GAP = 10, ROW_GAP = 62, PAD = 22, LABEL_W = 104;
  var UNIT_GAP = 30, GROUP_GAP = 64;

  var state = { filter: "all", selected: "mark", view: "tree", zoom: 1, fit: false, focus: null };

  function $(s, r) { return (r || document).querySelector(s); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function svgEl(tag, attrs) { var e = document.createElementNS("http://www.w3.org/2000/svg", tag); Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); }); return e; }

  /* ---------- Graph helpers ---------- */
  function parentsOf(id) { return (byId[id] && byId[id].parents) || []; }
  function childrenOf(id) { return P.filter(function (p) { return p.parents && p.parents.indexOf(id) >= 0; }).map(function (p) { return p.id; }); }
  function spousesOf(id) { return (byId[id] && byId[id].spouses) || []; }
  function siblingsOf(id) {
    var ps = parentsOf(id);
    if (!ps.length) return [];
    return P.filter(function (p) { return p.id !== id && parentsOf(p.id).some(function (q) { return ps.indexOf(q) >= 0; }); }).map(function (p) { return p.id; });
  }
  function descendantsOf(id) {
    var out = [];
    (function down(x) { childrenOf(x).forEach(function (c) { if (out.indexOf(c) < 0) { out.push(c); down(c); } }); })(id);
    return out;
  }
  function ancestorsOf(id) {
    var out = [];
    (function up(x) { parentsOf(x).forEach(function (p) { if (out.indexOf(p) < 0) { out.push(p); up(p); } }); })(id);
    return out;
  }

  function lineageOf(id) {
    var set = {}; set[id] = true;
    ancestorsOf(id).forEach(function (a) { set[a] = true; });
    descendantsOf(id).forEach(function (d) { set[d] = true; });
    return set;
  }

  // People shown when the tree is focused on one person: that person, their ancestors,
  // descendants, spouse, siblings and the siblings' spouses, and the spouses of descendants.
  function focusSet(f) {
    var set = {};
    set[f] = true;
    ancestorsOf(f).forEach(function (a) { set[a] = true; });
    var desc = descendantsOf(f);
    desc.forEach(function (d) { set[d] = true; });
    spousesOf(f).forEach(function (s) { set[s] = true; });
    desc.forEach(function (d) { spousesOf(d).forEach(function (s) { set[s] = true; }); });
    if (state.filter !== "direct") {
      siblingsOf(f).forEach(function (s) {
        set[s] = true;
        spousesOf(s).forEach(function (q) { set[q] = true; });
      });
    }
    return set;
  }

  function visible(p) {
    if (state.focus) {
      if (!focusSet(state.focus)[p.id]) return false;
      if (state.filter === "direct" && p.id === "melissa" && state.focus !== "melissa" && descendantsOf(state.focus).indexOf("melissa") < 0) return false;
      return true;
    }
    if (state.filter === "direct") return (p.group === "direct" || p.group === "maternal") && p.id !== "melissa";
    if (state.filter === "siblings") return p.group !== "collateral";
    return true;
  }
  function isVis(id) { return byId[id] && visible(byId[id]); }

  /* ---------- Layout ---------- */
  // Units: a visible person plus their visible spouse (left-to-right by data order).
  function buildUnits() {
    var units = [], unitOf = {};
    P.forEach(function (p) {
      if (!visible(p) || unitOf[p.id]) return;
      var members = [p.id];
      spousesOf(p.id).filter(isVis).forEach(function (sp) { if (!unitOf[sp] && members.indexOf(sp) < 0) members.push(sp); });
      var u = { id: "u_" + members[0], members: members, gen: p.gen, kids: [], parents: [], w: members.length * CARD_W + (members.length - 1) * COUPLE_GAP, x: 0, sub: null };
      members.forEach(function (m) { unitOf[m] = u; });
      units.push(u);
    });
    // Parent units of each unit.
    units.forEach(function (u) {
      u.members.forEach(function (m) {
        parentsOf(m).forEach(function (pp) {
          if (!isVis(pp)) return;
          var pu = unitOf[pp];
          if (pu && pu !== u && u.parents.indexOf(pu) < 0) u.parents.push(pu);
          if (pu && pu !== u && pu.kids.indexOf(u) < 0) pu.kids.push(u);
        });
      });
    });
    return { units: units, unitOf: unitOf };
  }

  // Blood child of unit k with respect to parent unit u.
  function bloodChild(u, k) {
    return k.members.filter(function (m) { return parentsOf(m).some(function (pp) { return u.members.indexOf(pp) >= 0; }); })[0] || k.members[0];
  }
  function centerOfMember(k, m) { return k.x + k.members.indexOf(m) * (CARD_W + COUPLE_GAP) + CARD_W / 2; }

  function layout() {
    var B = buildUnits();
    var units = B.units;
    var gensAll = [];
    units.forEach(function (u) { if (gensAll.indexOf(u.gen) < 0) gensAll.push(u.gen); });
    var gens = gensAll.sort(function (a, b) { return b - a; });
    function rowY(g) { return PAD + gens.indexOf(g) * (CARD_H + ROW_GAP); }

    // Child order: keep data order, but put children whose spouse has visible parents after
    // the others? Keep data order for stability.
    units.forEach(function (u) {
      u.kids.sort(function (a, b) { return P.indexOf(byId[a.members[0]]) - P.indexOf(byId[b.members[0]]); });
    });

    // Which parent unit "owns" a child for the tidy layout: the first parent unit.
    units.forEach(function (u) { u.owner = u.parents[0] || null; });

    function ownedKids(u) { return u.kids.filter(function (k) { return k.owner === u; }); }

    // Subtree width.
    function measure(u) {
      var kids = ownedKids(u);
      var kw = 0;
      kids.forEach(function (k, i) { kw += measure(k) + (i ? UNIT_GAP : 0); });
      u.kw = kw;
      u.sub = Math.max(u.w, kw);
      return u.sub;
    }

    var placed = {};
    function placeOwned(u, left) {
      // place u's owned subtree starting at left; returns nothing
      var kids = ownedKids(u);
      placed[u.id] = true;
      if (!kids.length) { u.x = left + (u.sub - u.w) / 2; return; }
      var kl = left + (u.sub - u.kw) / 2;
      var centres = [];
      kids.forEach(function (k) {
        placeOwned(k, kl);
        centres.push(centerOfMember(k, bloodChild(u, k)));
        kl += k.sub + UNIT_GAP;
      });
      var mid = (centres[0] + centres[centres.length - 1]) / 2;
      u.x = mid - u.w / 2;
    }

    // Primary roots: units with no owner, placed left to right, oldest first.
    // Spouse-parent units whose children are owned by the other parent's unit are placed afterwards.
    function secondaryRoot(u) {
      return !u.owner && u.kids.length > 0 && u.kids.every(function (k) { return k.owner && k.owner !== u; });
    }
    var roots = units.filter(function (u) { return !u.owner && !secondaryRoot(u); });
    roots.sort(function (a, b) { return b.gen - a.gen || P.indexOf(byId[a.members[0]]) - P.indexOf(byId[b.members[0]]); });
    var cursor = 0;
    roots.forEach(function (r) {
      measure(r);
      placeOwned(r, cursor);
      cursor += r.sub + GROUP_GAP;
    });

    function shift(u, dx) {
      u.x += dx;
      ownedKids(u).forEach(function (k) { shift(k, dx); });
    }

    // Secondary parent units (a spouse's own parents when the child unit is owned by the other side).
    // Place them above the spouse, just to the right of what is already on their row.
    function rowOf(g) { return units.filter(function (u) { return u.gen === g && placed[u.id]; }); }
    function subtreeUnits(u, acc) { acc.push(u); ownedKids(u).forEach(function (k) { subtreeUnits(k, acc); }); return acc; }

    var guard = 0;
    var pending = units.filter(function (u) { return !placed[u.id]; });
    while (pending.length && guard++ < 50) {
      var progressed = false;
      pending.forEach(function (u) {
        if (placed[u.id]) return;
        // child units that are placed
        var k = u.kids.filter(function (c) { return placed[c.id]; })[0];
        if (!k) return;
        measure(u);
        placeOwned(u, 0);
        var blood = bloodChild(u, k);
        var want = centerOfMember(k, blood) - u.w / 2;
        shift(u, want - u.x);
        // avoid overlaps with units already on the same rows; move this subtree right if needed
        subtreeUnits(u, []).forEach(function (su) {
          rowOf(su.gen).forEach(function (o) {
            if (subtreeUnits(u, []).indexOf(o) >= 0) return;
            var overlapRight = o.x < su.x + su.w + UNIT_GAP && o.x + o.w + UNIT_GAP > su.x;
            if (overlapRight) shift(u, (o.x + o.w + UNIT_GAP) - su.x);
          });
        });
        progressed = true;
      });
      pending = units.filter(function (u) { return !placed[u.id]; });
      if (!progressed) { pending.forEach(function (u) { measure(u); placeOwned(u, cursor); cursor += u.sub + GROUP_GAP; }); break; }
    }

    // Separate overlaps within each row (left to right), moving owned subtrees along.
    gens.forEach(function (g) {
      var row = units.filter(function (u) { return u.gen === g; }).sort(function (a, b) { return a.x - b.x; });
      for (var i = 1; i < row.length; i++) {
        var min = row[i - 1].x + row[i - 1].w + UNIT_GAP;
        if (row[i].x < min) {
          var dx = min - row[i].x;
          // move row[i] and its descendants, unless a descendant is anchored elsewhere; simple shift
          shift(row[i], dx);
        }
      }
    });

    var minX = Infinity;
    units.forEach(function (u) { minX = Math.min(minX, u.x); });
    if (minX !== Infinity && minX < LABEL_W) units.forEach(function (u) { u.x += LABEL_W - minX; });

    var pos = {};
    units.forEach(function (u) {
      u.y = rowY(u.gen);
      u.members.forEach(function (m, i) { pos[m] = { x: u.x + i * (CARD_W + COUPLE_GAP), y: u.y, unit: u }; });
    });
    var maxX = 0, maxY = 0;
    units.forEach(function (u) { maxX = Math.max(maxX, u.x + u.w); maxY = Math.max(maxY, u.y + CARD_H); });
    return { L: { units: units, unitOf: B.unitOf }, pos: pos, gens: gens, width: maxX + PAD, height: maxY + PAD, rowY: rowY };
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

  function firstName(p) {
    if (p.id === "father") return "Mark (father)";
    if (p.id === "kjr") return "Kermith Jr.";
    return p.name.split(" ")[0];
  }

  // Relationship label relative to the focal person when a tree is focused.
  function relToFocus(p) {
    var f = state.focus;
    if (!f) return p.shortRel;
    if (p.id === f) return "Focus";
    var anc = ancestorsOf(f), desc = descendantsOf(f);
    if (spousesOf(f).indexOf(p.id) >= 0) return "Spouse";
    if (anc.indexOf(p.id) >= 0) {
      // generations up
      var depth = 0;
      (function find(x, d) { parentsOf(x).forEach(function (q) { if (q === p.id && (!depth || d + 1 < depth)) depth = d + 1; find(q, d + 1); }); })(f, 0);
      var fp = byId[f];
      var side = "";
      var names = { 1: ["Parent", "Parent"], 2: ["Grandparent", "Grandparent"], 3: ["Great-grandparent"] };
      var label = depth === 1 ? "Parent" : depth === 2 ? "Grandparent" : depth === 3 ? "Great-grandparent" : (depth - 1) + "× great-grandparent";
      return label;
    }
    if (desc.indexOf(p.id) >= 0) {
      var dd = 0;
      (function find(x, d) { childrenOf(x).forEach(function (q) { if (q === p.id && (!dd || d + 1 < dd)) dd = d + 1; find(q, d + 1); }); })(f, 0);
      return dd === 1 ? "Child" : dd === 2 ? "Grandchild" : dd === 3 ? "Great-grandchild" : "Descendant";
    }
    if (siblingsOf(f).indexOf(p.id) >= 0) return "Sibling";
    // spouse of a descendant or sibling
    var sp = spousesOf(p.id);
    for (var i = 0; i < sp.length; i++) {
      if (desc.indexOf(sp[i]) >= 0) return "Spouse of descendant";
      if (siblingsOf(f).indexOf(sp[i]) >= 0) return "Sibling's spouse";
    }
    return p.shortRel;
  }

  var lastTap = { id: null, t: 0 };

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
      for (var i = 1; i < u.members.length; i++) {
        var a = pos[u.members[i - 1]], b = pos[u.members[i]];
        var x1 = a.x + CARD_W, x2 = b.x, y = u.y + CARD_H / 2;
        var hot = onLine(u.members[i - 1]) && onLine(u.members[i]);
        svg.appendChild(svgEl("line", { x1: x1, y1: y, x2: x2, y2: y, "class": "tree-link tree-couple" + (hot ? " is-hot" : "") }));
        svg.appendChild(svgEl("circle", { cx: (x1 + x2) / 2, cy: y, r: 3.5, "class": "tree-knot" + (hot ? " is-hot" : "") }));
      }
    });

    // Parent -> children connectors
    T.L.units.forEach(function (u) {
      u.kids.forEach(function (k) {
        var childId = bloodChild(u, k);
        var cp = pos[childId];
        if (!cp) return;
        var cx = cp.x + CARD_W / 2, cy = cp.y;
        var startX, startY;
        if (u.members.length >= 2) {
          startX = pos[u.members[0]].x + CARD_W + COUPLE_GAP / 2; startY = u.y + CARD_H / 2;
        } else { startX = pos[u.members[0]].x + CARD_W / 2; startY = u.y + CARD_H; }
        var hot = onLine(childId) && parentsOf(childId).some(onLine);
        var midY = u.y + CARD_H + ROW_GAP / 2;
        var d = "M" + startX + " " + startY + " V" + midY + " H" + cx + " V" + cy;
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
      b.title = "Double-click or double-tap to " + (state.focus === id ? "return to the full family tree" : "view " + p.name + "'s family tree");
      if (state.selected === id) b.classList.add("is-selected");
      else if (lineSet[id]) b.classList.add("is-line");
      else b.classList.add("is-dim");
      if (state.focus === id) b.classList.add("is-focus");
      if (p.group === "collateral" || p.group === "maternal") b.classList.add("is-collateral");
      b.appendChild(el("span", "tree-card-rel", relToFocus(p)));
      b.appendChild(el("span", "tree-card-name", p.name));
      b.appendChild(el("span", "tree-card-life", lifespan(p)));
      b.addEventListener("click", function () { selectPerson(id, { focus: false }); });
      b.addEventListener("dblclick", function (e) { e.preventDefault(); toggleFocus(id); });
      b.addEventListener("pointerup", function (e) {
        if (e.pointerType === "mouse") return;
        var now = Date.now();
        if (lastTap.id === id && now - lastTap.t < 650) { lastTap = { id: null, t: 0 }; toggleFocus(id); }
        else lastTap = { id: id, t: now };
      });
      cards.appendChild(b);
    });

    renderBanner();
    applyZoom();
  }

  function renderBanner() {
    var bar = $("#tree-focus-bar");
    if (!bar) return;
    bar.innerHTML = "";
    if (!state.focus) { bar.hidden = true; return; }
    bar.hidden = false;
    var p = byId[state.focus];
    bar.appendChild(el("span", "tree-focus-text", "Viewing " + p.name + "'s family tree"));
    var back = el("button", "tree-focus-back", "Back to full family tree");
    back.type = "button";
    back.addEventListener("click", function () { clearFocus(); });
    bar.appendChild(back);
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
      if (!isVis(id)) dd.appendChild(el("span", "tree-hidden-note", state.focus ? " (not in this tree)" : " (hidden by filter)"));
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
    var actions = el("div", "tree-actions");
    if (state.focus === p.id) {
      var backBtn = el("button", "tree-map-btn tree-view-tree-btn", "Back to full family tree");
      backBtn.type = "button";
      backBtn.addEventListener("click", function () { clearFocus(); });
      actions.appendChild(backBtn);
    } else {
      var viewBtn = el("button", "tree-map-btn tree-view-tree-btn", "View " + firstName(p) + "'s tree");
      viewBtn.type = "button";
      viewBtn.addEventListener("click", function () { setFocus(p.id); });
      actions.appendChild(viewBtn);
    }
    if (p.mapStop) {
      var btn = el("button", "tree-map-btn", "Show on map: " + p.mapLabel);
      btn.type = "button";
      btn.addEventListener("click", function () {
        if (window.WJMap && window.WJMap.showStop) window.WJMap.showStop(p.mapStop);
        var m = $("#map");
        if (m && m.scrollIntoView) m.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      actions.appendChild(btn);
    }
    box.appendChild(actions);
    box.appendChild(el("p", "tree-hint", "Highlighted cards are this person's ancestors and descendants."));
    box.appendChild(el("p", "tree-hint", "Tip: double-tap any person to focus on their tree."));
  }

  function scrollCardIntoView(id) {
    var card = $('#tree-cards [data-person="' + id + '"]');
    if (!card) return;
    var stage = $("#tree-stage");
    var z = state.zoom;
    var left = parseFloat(card.style.left) * z, w = CARD_W * z;
    if (stage.scrollWidth > stage.clientWidth) stage.scrollLeft = Math.max(0, left + w / 2 - stage.clientWidth / 2);
    return card;
  }

  function selectPerson(id, opts) {
    opts = opts || {};
    if (!byId[id]) return;
    state.selected = id;
    if (state.focus && !visible(byId[id])) state.focus = null;
    if (!state.focus && !visible(byId[id])) { state.filter = "all"; syncFilter(); }
    render();
    renderDetail();
    if (opts.scroll || opts.focus) {
      var card = scrollCardIntoView(id);
      if (card) {
        if (opts.focus) card.focus({ preventScroll: true });
        if (opts.scroll && window.innerWidth < 900) card.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
      }
    }
  }

  function setFocus(id) {
    if (!byId[id]) return;
    state.focus = id;
    state.selected = id;
    render();
    renderDetail();
    // Fit the focused tree when it is wider than the stage; otherwise keep 100%.
    var stage = $("#tree-stage");
    var w = parseFloat($("#tree-inner").style.width) || 1;
    if (w > stage.clientWidth) { state.fit = true; applyZoom(); } else { state.fit = false; state.zoom = 1; applyZoom(); }
    scrollCardIntoView(id);
  }
  function clearFocus() {
    var prev = state.focus;
    state.focus = null;
    state.fit = false; state.zoom = 1;
    render();
    renderDetail();
    if (prev) scrollCardIntoView(state.selected);
  }
  function toggleFocus(id) {
    if (state.focus === id) clearFocus(); else setFocus(id);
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
        if (!visible(byId[state.selected])) state.selected = state.focus && visible(byId[state.focus]) ? state.focus : "mark";
        syncFilter(); render(); renderDetail();
      });
    });
    document.querySelectorAll(".tree-view-btn").forEach(function (b) {
      b.addEventListener("click", function () { state.view = b.getAttribute("data-treeview"); syncView(); if (state.view === "tree") render(); });
    });
    $("#tree-zoom-in").addEventListener("click", function () { state.fit = false; state.zoom = Math.min(1.6, state.zoom + 0.15); applyZoom(); });
    $("#tree-zoom-out").addEventListener("click", function () { state.fit = false; state.zoom = Math.max(0.35, state.zoom - 0.15); applyZoom(); });
    $("#tree-zoom-fit").addEventListener("click", function () { state.fit = true; applyZoom(); });
    $("#tree-reset").addEventListener("click", function () { state.focus = null; state.fit = false; state.zoom = 1; state.filter = "all"; syncFilter(); state.selected = "mark"; render(); renderDetail(); $("#tree-stage").scrollLeft = 0; });

    var h = (location.hash.match(/^#person-([a-z_]+)$/) || [])[1];
    if (h && byId[h]) state.selected = h;
    var f = (location.hash.match(/^#tree-([a-z_]+)$/) || [])[1];
    syncFilter(); syncView();
    if (f && byId[f]) setFocus(f); else { render(); renderDetail(); }
    window.addEventListener("resize", function () { if (state.fit) applyZoom(); });

    window.WJTree = { select: selectPerson, focus: setFocus, clearFocus: clearFocus, layout: layout, state: state };
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
