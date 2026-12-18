/* The Werremeyer Journey — interactive map, timeline and details. */
(function () {
  "use strict";
  var D = window.WJ;
  var STOPS = D.STOPS, PLACES = D.PLACES;

  var state = { view: "atlantic", selected: "westerkappeln" };
  var markers = {};      // pin id -> L.Marker
  var lotteMarker = null;
  var tileLayer = null;
  var routeLayers = [];

  function $(sel, root) { return (root || document).querySelector(sel); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function findStop(id) {
    for (var i = 0; i < STOPS.length; i++) if (STOPS[i].id === id) return STOPS[i];
    return STOPS[0];
  }
  function statusLabel(s) {
    if (s.group === "surname") return "Surname history only, no proven family link";
    if (s.group === "westen") return "Likely: published biography, 1895";
    return D.KIND_LABEL[s.kind];
  }
  function statusClass(s) {
    if (s.group === "surname") return "badge badge-surname";
    if (s.group === "westen") return "badge badge-westen";
    return "badge badge-" + s.kind;
  }
  function darkMode() {
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  /* ---------- Map ---------- */
  var map = L.map("leaflet-map", { scrollWheelZoom: false, worldCopyJump: false, zoomSnap: 0.25 });

  function setTiles() {
    if (tileLayer) map.removeLayer(tileLayer);
    // OpenStreetMap tiles (no API key needed). Dark mode is handled with a CSS filter on the tile pane.
    tileLayer = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
  }

  function quad(a, b, bend, steps) {
    var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    var dx = b[0] - a[0], dy = b[1] - a[1];
    var cx = mx - dy * bend, cy = my + dx * bend;
    var out = [];
    for (var i = 0; i <= (steps || 48); i++) {
      var t = i / (steps || 48), u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * cx + t * t * b[0], u * u * a[1] + 2 * u * t * cy + t * t * b[1]]);
    }
    return out;
  }
  function mid(a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }

  function addRoute(latlngs, kind) {
    var opts = { interactive: false, lineCap: "round", lineJoin: "round" };
    if (kind === "story") { opts.color = cssVar("--story"); opts.weight = 3; opts.dashArray = "9 7"; }
    if (kind === "later") { opts.color = cssVar("--blue"); opts.weight = 3; opts.opacity = 0.9; }
    if (kind === "westen") { opts.color = cssVar("--westen"); opts.weight = 3.5; opts.dashArray = "1 8"; }
    var line = L.polyline(latlngs, opts).addTo(map);
    routeLayers.push(line);
  }

  function drawRoutes() {
    routeLayers.forEach(function (l) { map.removeLayer(l); });
    routeLayers = [];
    var v = state.view, P = PLACES;
    var coast = mid(P.bremen, P.bremerhaven);
    // Family story, unconfirmed: typical route via Bremen/Bremerhaven, New Orleans and the Mississippi.
    if (v === "atlantic" || v === "germany") {
      addRoute([P.westerkappeln, P.bremen], "story");
      addRoute([P.westerkappeln, P.bremerhaven], "story");
    }
    if (v === "atlantic") addRoute(quad(coast, P.neworleans, 0.18), "story");
    if (v === "atlantic" || v === "america") {
      addRoute(D.MISSISSIPPI, "story");
      addRoute([P.stlouis, P.stcharles], "story");
    }
    // Westenkuehler route, 1834 (published biography, 1895).
    if (v === "atlantic") addRoute(quad(coast, P.baltimore, -0.12), "westen");
    if (v === "atlantic" || v === "america") {
      addRoute([P.baltimore, P.newyork], "westen");
      addRoute(quad(P.newyork, P.stlouis, 0.18), "westen");
      addRoute([P.stlouis, P.stcharles], "westen");
    }
    // Later moves between recorded family places (not literal roads).
    if (v === "atlantic" || v === "america") {
      addRoute(quad(P.stcharles, P.burnham, -0.15), "later");
      addRoute([P.burnham, P.bourbonnais], "later");
      addRoute(quad(P.burnham, P.brandon, 0.12), "later");
    }
  }

  /* Werre river area: faint dashed oval around Herford, Bad Salzuflen, Löhne, Bad Oeynhausen. */
  var werreLayer = null, werreDots = [];
  function drawWerre() {
    if (werreLayer) { map.removeLayer(werreLayer); werreLayer = null; }
    werreDots.forEach(function (m) { map.removeLayer(m); });
    werreDots = [];
    var v = state.view;
    if (v === "america") return;
    var pts = D.WERRE.map(function (w) { return PLACES[w.id]; });
    var clat = pts.reduce(function (s, p) { return s + p[0]; }, 0) / pts.length;
    var clon = pts.reduce(function (s, p) { return s + p[1]; }, 0) / pts.length;
    var cosl = Math.cos(clat * Math.PI / 180);
    var r = 0;
    pts.forEach(function (p) { r = Math.max(r, Math.hypot(p[0] - clat, (p[1] - clon) * cosl)); });
    r += v === "germany" ? 0.09 : 0.9;
    var ring = [];
    for (var i = 0; i <= 72; i++) {
      var a = i / 72 * 2 * Math.PI;
      ring.push([clat + r * Math.sin(a), clon + (r * 1.25) * Math.cos(a) / cosl]);
    }
    werreLayer = L.polygon(ring, {
      interactive: false, color: cssVar("--story"), weight: 1.2, opacity: 0.6, dashArray: "4 4",
      fillColor: cssVar("--story"), fillOpacity: 0.14
    }).addTo(map);
    var labelAt = [clat - r - (v === "germany" ? 0.07 : 0.6), clon];
    werreDots.push(L.marker(labelAt, {
      interactive: false, keyboard: false,
      icon: L.divIcon({ className: "area-label", html: '<span>Werre river area (family story)</span>', iconSize: [0, 0] })
    }).addTo(map));
    if (v === "germany") {
      D.WERRE.forEach(function (w) {
        werreDots.push(L.marker(PLACES[w.id], {
          interactive: false, keyboard: false,
          icon: L.divIcon({
            className: "town-dot",
            html: '<span class="dot"></span><span class="town-name dir-' + w.dir + '">' + esc(w.label) + "</span>",
            iconSize: [8, 8], iconAnchor: [4, 4]
          })
        }).addTo(map));
      });
    }
  }

  function pinHtml(p, on) {
    var cls = "pin " + (p.route === "westen" ? "pin-westen" : p.kind === "story" ? "pin-story" : "pin-family") + (on ? " is-on" : "");
    var shared = p.id === "stlouis" ? "W3" : p.id === "stcharles" ? "W4" : "";
    var dir = p.dir[state.view] || p.dir.america || p.dir.germany || "right";
    return '<span class="' + cls + '"><span class="pin-n">' + esc(p.n) + "</span>" +
      (shared ? '<span class="pin-badge">' + shared + "</span>" : "") + "</span>" +
      (dir === "off" ? "" : '<span class="pin-label dir-' + dir + '">' + esc(p.label) + "</span>");
  }

  function popupHtml(stopId, pinLabel) {
    var s = findStop(stopId);
    var html = '<div class="pop"><div class="pop-when">' + esc(s.when) + "</div>" +
      '<div class="pop-place">' + esc(pinLabel || s.place) + "</div>" +
      '<div class="pop-title">' + esc(s.title) + "</div>" +
      '<span class="' + statusClass(s) + '">' + esc(statusLabel(s)) + "</span>";
    if (stopId === "stlouis" || stopId === "stcharles") {
      var w = findStop(stopId === "stlouis" ? "w_stlouis" : "w_farm");
      html += '<div class="pop-alt"><button type="button" class="linklike" data-stop="' + w.id + '">' + esc(w.n + ": " + w.title) + " (Westenkuehler route, 1834)</button></div>";
    }
    html += "</div>";
    return html;
  }

  // Places that share a pin with a Westenkuehler stop (St. Louis = 4/W3, St. Charles = 5/W4).
  var SHARED = { stlouis: "w_stlouis", stcharles: "w_farm" };
  function clickTarget(p) {
    if (SHARED[p.id] && findStop(state.selected).group === "westen") return SHARED[p.id];
    return p.stop;
  }

  var LOTTE_OFFSET = [-16, 22];

  function buildMarkers() {
    Object.keys(markers).forEach(function (k) { map.removeLayer(markers[k]); });
    markers = {};
    if (lotteMarker) { map.removeLayer(lotteMarker); lotteMarker = null; }
    var v = state.view;
    var sel = findStop(state.selected);
    D.PINS.forEach(function (p) {
      if (p.views.indexOf(v) < 0) return;
      var on = sel.pins.indexOf(p.id) >= 0;
      var m = L.marker(PLACES[p.id], {
        title: p.label,
        alt: p.label,
        zIndexOffset: on ? 1000 : (p.route === "westen" ? 100 : 200),
        icon: L.divIcon({ className: "pin-wrap", html: pinHtml(p, on), iconSize: [30, 30], iconAnchor: [15, 15] })
      }).addTo(map);
      m.on("click", function () {
        var t = clickTarget(p);
        m.setPopupContent(popupHtml(t, t === p.stop ? p.label : findStop(t).place));
        select(t, { fromMap: true });
      });
      m.bindPopup(popupHtml(clickTarget(p), p.label), { closeButton: true, offset: [0, -10], maxWidth: 280 });
      markers[p.id] = m;
    });
    if (v === "germany") {
      var onL = state.selected === "lotte";
      // Lotte lies right next to Westerkappeln; nudge its marker down-left in pixels so both stay visible and clickable.
      var lp = map.latLngToLayerPoint(PLACES.lotte);
      var lotteAt = map.layerPointToLatLng(lp.add([LOTTE_OFFSET[0], LOTTE_OFFSET[1]]));
      L.polyline([PLACES.lotte, lotteAt], { interactive: false, color: cssVar("--text-2"), weight: 1, opacity: 0.7 }).addTo(map);
      werreDots.push(L.circleMarker(PLACES.lotte, { interactive: false, radius: 2, color: cssVar("--text-2"), fillOpacity: 1 }).addTo(map));
      lotteMarker = L.marker(lotteAt, {
        title: "Lotte (1580, surname only)",
        icon: L.divIcon({
          className: "pin-wrap",
          html: '<span class="pin pin-lotte' + (onL ? " is-on" : "") + '"></span><span class="pin-label dir-bottom lotte-label">Lotte (1580, surname only)</span>',
          iconSize: [30, 30], iconAnchor: [15, 15]
        })
      }).addTo(map);
      lotteMarker.bindPopup(popupHtml("lotte"), { offset: [0, -10], maxWidth: 280 });
      lotteMarker.on("click", function () { select("lotte", { fromMap: true }); });
    }
  }

  var VIEW_POINTS = {
    atlantic: ["westerkappeln", "bremerhaven", "neworleans", "stlouis", "brandon", "newyork", "baltimore", "herford"],
    germany: ["bremerhaven", "bremen", "westerkappeln", "lotte", "herford", "badsalzuflen", "lohne", "badoeynhausen"],
    america: ["neworleans", "stlouis", "stcharles", "burnham", "hammond", "bourbonnais", "brandon", "baltimore", "newyork"]
  };
  function fitView(animate) {
    var pts = VIEW_POINTS[state.view].map(function (k) { return PLACES[k]; });
    if (state.view === "germany") pts = pts.concat([[51.95, 7.3], [52.35, 9.05]]);
    map.fitBounds(L.latLngBounds(pts), { padding: [44, 44], animate: !!animate, maxZoom: 11 });
  }

  function setView(v, animate) {
    state.view = v;
    document.querySelectorAll(".view-btn").forEach(function (b) {
      if (!b.hasAttribute("data-view")) return;
      var on = b.getAttribute("data-view") === v;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    fitView(animate);
    drawRoutes();
    drawWerre();
    buildMarkers();
  }

  /* ---------- Timeline ---------- */
  function renderTimeline(container, group) {
    var list = STOPS.filter(function (s) { return group ? s.group === group : !s.group; });
    list.forEach(function (s, i) {
      var li = el("li", "tl-item");
      var b = el("button", "tl-btn");
      b.type = "button";
      b.setAttribute("data-stop", s.id);
      b.setAttribute("aria-pressed", "false");
      var rail = el("span", "tl-rail");
      var dot = el("span", "tl-dot " + (s.group === "westen" ? "tl-westen" : s.kind === "story" ? "tl-story" : "tl-family"));
      dot.appendChild(el("span", "tl-n", s.n));
      rail.appendChild(dot);
      if (i < list.length - 1) rail.appendChild(el("span", "tl-line"));
      var txt = el("span", "tl-text");
      txt.appendChild(el("span", "tl-when", s.when));
      txt.appendChild(el("span", "tl-place", s.place));
      txt.appendChild(el("span", "tl-title", s.title));
      if (!s.pins.length) txt.appendChild(el("span", "tl-nopin", "No pin on the map"));
      b.appendChild(rail);
      b.appendChild(txt);
      b.addEventListener("click", function () { select(s.id, { fromTimeline: true }); });
      li.appendChild(b);
      container.appendChild(li);
    });
  }

  /* ---------- Detail card ---------- */
  function renderDetail() {
    var s = findStop(state.selected);
    var box = $("#detail");
    box.innerHTML = "";
    var head = el("div", "detail-head");
    head.appendChild(el("span", "detail-n " + (s.group === "westen" ? "tl-westen" : s.kind === "story" ? "tl-story" : "tl-family"), s.n));
    var ht = el("div", "detail-heading");
    ht.appendChild(el("div", "detail-when", s.when));
    ht.appendChild(el("h3", "detail-place", s.place));
    head.appendChild(ht);
    var badge = el("span", statusClass(s), statusLabel(s));
    head.appendChild(badge);
    box.appendChild(head);
    box.appendChild(el("div", "detail-title", s.title));
    box.appendChild(el("p", "detail-text", s.detail));
    var src = el("p", "detail-sources");
    if (s.sources.length) {
      src.appendChild(document.createTextNode("Source: "));
      s.sources.forEach(function (x, i) {
        if (i > 0) src.appendChild(document.createTextNode(" · "));
        var a = el("a", null, x.label);
        a.href = x.href; a.target = "_blank"; a.rel = "noopener noreferrer";
        src.appendChild(a);
      });
    } else {
      src.textContent = "Source: family story passed down to Mark; no record found yet.";
    }
    box.appendChild(src);
  }

  function updateTimelineHighlight() {
    document.querySelectorAll(".tl-btn").forEach(function (b) {
      var on = b.getAttribute("data-stop") === state.selected;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  function select(id, opts) {
    opts = opts || {};
    var s = findStop(id);
    state.selected = s.id;
    // Switch view when the stop is only shown in one view (e.g. Lotte on the Germany view).
    var viewChanged = false;
    if (s.views.length === 1 && s.views[0] !== state.view) { state.view = s.views[0]; viewChanged = true; }
    if (s.views.length > 1 && s.views.indexOf(state.view) < 0) { state.view = s.views.indexOf("atlantic") >= 0 ? "atlantic" : s.views[0]; viewChanged = true; }
    if (viewChanged) setView(state.view, true);
    else buildMarkers();
    renderDetail();
    updateTimelineHighlight();

    if (!opts.fromMap) {
      var target = null;
      for (var i = 0; i < s.pins.length; i++) {
        if (markers[s.pins[i]]) { target = markers[s.pins[i]]; break; }
        if (s.pins[i] === "lotte" && lotteMarker) { target = lotteMarker; break; }
      }
      if (target) {
        if (opts.fromTimeline || viewChanged) map.panTo(target.getLatLng(), { animate: true });
        target.openPopup();
      } else {
        map.closePopup();
      }
      if (opts.fromTimeline && window.innerWidth < 900) {
        var m = $("#leaflet-map");
        if (m.scrollIntoView) m.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  }

  /* ---------- Static sections ---------- */
  function renderRows(container, rows) {
    rows.forEach(function (r) {
      var row = el("div", "row");
      row.appendChild(el("div", "row-lead", r.lead));
      var body = el("div", "row-body");
      var t = el("div", "row-title");
      if (r.href) {
        var a = el("a", null, r.title);
        a.href = r.href; a.target = "_blank"; a.rel = "noopener noreferrer";
        t.appendChild(a);
      } else t.textContent = r.title;
      if (r.status) t.appendChild(el("span", "badge badge-likely", r.status));
      body.appendChild(t);
      body.appendChild(el("p", "row-detail", r.detail));
      if (r.meta) body.appendChild(el("div", "row-meta", r.meta));
      row.appendChild(body);
      container.appendChild(row);
    });
  }

  window.WJMap = { showStop: function (id) { select(id, {}); } };

  function init() {
    setTiles();
    renderTimeline($("#timeline"), null);
    renderTimeline($("#timeline-westen"), "westen");
    renderRows($("#line-rows"), D.LINE);
    renderRows($("#mena-rows"), [D.MENA_PARENTS]);
    var srcList = $("#sources-list");
    D.SOURCES.forEach(function (s) {
      var li = el("li", "source");
      var a = el("a", "source-title", s.title);
      a.href = s.href; a.target = "_blank"; a.rel = "noopener noreferrer";
      li.appendChild(a);
      li.appendChild(el("span", "source-site", s.site));
      srcList.appendChild(li);
    });

    document.querySelectorAll(".view-btn[data-view]").forEach(function (b) {
      b.addEventListener("click", function () { setView(b.getAttribute("data-view"), true); });
    });
    map.on("popupopen", function (e) {
      var node = e.popup.getElement();
      if (!node) return;
      node.querySelectorAll("[data-stop]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          select(btn.getAttribute("data-stop"), {});
        });
      });
    });
    if (window.matchMedia) {
      var mq = window.matchMedia("(prefers-color-scheme: dark)");
      var onChange = function () { setTiles(); drawRoutes(); drawWerre(); buildMarkers(); };
      if (mq.addEventListener) mq.addEventListener("change", onChange); else if (mq.addListener) mq.addListener(onChange);
    }

    var q = (location.search.match(/[?&]view=(atlantic|germany|america)/) || [])[1];
    setView(q || "atlantic", false);
    renderDetail();
    updateTimelineHighlight();
    setTimeout(function () { map.invalidateSize(); fitView(false); }, 150);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
