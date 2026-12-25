/* ============================================================
   SOMERSET TOWERS — the residences
   ------------------------------------------------------------
   One source for every home type: rooms, doors, windows. From that
   this file works out the walls, lays out furniture, and draws an
   architect-style plan (walls, door swings, glazing, room sizes in
   metres and feet, area schedule, key plan, north point). scene.js
   reads the same walls and furniture to build the 3D view, so the
   drawing and the model always agree.

   Units are feet. y = 0 is the sea side; the balcony runs along it.
   ============================================================ */
(function () {
  "use strict";
  var M = 0.3048, EXT = 0.75, INT = 0.42;
  var INK = "#2a2926", LINE = "#8f8a80", PAPER = "#ffffff";

  function D(a, at, s, e, t, sw, hinge) { return { a: a, at: at, s: s, e: e, t: t, sw: sw || 1, hinge: hinge || "s" }; }
  function W(a, at, s, e) { return { a: a, at: at, s: s, e: e }; }

  var PLANS = [
    { id: "studio", code: "S-A", name: "Studio", long: "Studio residence", beds: 0, baths: 1, levels: "L5–16", zone: "City residences",
      w: 20, h: 27, bal: 5, key: 0,
      text: "One open room for living and sleeping beside full-height sea glass, a fitted kitchenette, a walk-in wardrobe and a full bathroom.",
      best: "First homes, a pied-à-terre in the city, and short-let investors.",
      rooms: [["Balcony", "out", 0, 0, 20, 5], ["Living & sleeping", "live", 0, 5, 20, 14], ["Bathroom", "bath", 0, 19, 7, 8], ["Kitchenette", "kit", 7, 19, 8, 8], ["Wardrobe", "svc", 15, 19, 5, 8]],
      doors: [D("h", 27, 9.5, 12.5, "entry", -1), D("v", 7, 21, 23.4, "door", -1), D("h", 19, 7.6, 14.4, "open"), D("h", 19, 15.6, 19.4, "open"), D("h", 5, 2, 18, "slide")],
      windows: [] },
    { id: "one", code: "1B-A", name: "1 bed", long: "One bedroom residence", beds: 1, baths: 1, levels: "L5–16", zone: "City residences",
      w: 26, h: 32, bal: 6, key: 1,
      text: "Living and dining open to a wide balcony, a bedroom with its own sea view, a walk-in closet and en-suite, and a closed kitchen.",
      best: "Young couples, professionals and investors who want steady rent.",
      rooms: [["Balcony", "out", 0, 0, 26, 6], ["Living & dining", "live", 0, 6, 15, 15], ["Bedroom", "bed", 15, 6, 11, 14], ["Kitchen", "kit", 0, 21, 9, 11], ["Foyer", "svc", 9, 21, 6, 11], ["Walk-in closet", "svc", 15, 20, 5, 7], ["En-suite", "bath", 20, 20, 6, 7], ["Laundry & store", "svc", 15, 27, 11, 5]],
      doors: [D("h", 32, 10.5, 13.5, "entry", -1), D("h", 21, 9.6, 14.4, "open"), D("v", 9, 23, 25.6, "door", -1), D("v", 15, 16.5, 19.1, "door", 1, "e"), D("h", 20, 15.6, 19.4, "open"), D("v", 20, 22, 24.6, "door", 1), D("v", 15, 28, 30.6, "door", 1), D("h", 6, 1.5, 13.5, "slide"), D("h", 6, 16.5, 24.5, "slide")],
      windows: [] },
    { id: "two", code: "2B-A", name: "2 bed", long: "Two bedroom residence", beds: 2, baths: 3, levels: "L19–30", zone: "Panorama residences",
      w: 36, h: 40, bal: 6, key: 0,
      text: "A corner home: living and dining across the sea front, two bedrooms each with a bathroom, a guest powder room, a closed kitchen and a laundry.",
      best: "Small families and buyers who want a guest room or a home office.",
      rooms: [["Balcony", "out", 0, 0, 36, 6], ["Living", "live", 0, 6, 15, 15], ["Dining", "live", 15, 6, 8, 15], ["Bedroom 2", "bed", 23, 6, 13, 15], ["Kitchen", "kit", 0, 21, 10, 12], ["Laundry", "svc", 0, 33, 5, 7], ["Powder room", "bath", 5, 33, 5, 7], ["Foyer", "svc", 10, 21, 6, 19], ["Bath 2", "bath", 16, 21, 7, 8], ["Hall", "svc", 16, 29, 7, 11], ["Main bedroom", "bed", 23, 21, 13, 12], ["En-suite", "bath", 23, 33, 13, 7]],
      doors: [D("h", 40, 11.5, 14.5, "entry", -1), D("h", 21, 10.6, 15.4, "open"), D("v", 15, 6, 21, "open"), D("v", 10, 23, 25.6, "door", -1), D("h", 33, 1, 3.4, "door", 1), D("v", 10, 35, 37.4, "door", -1), D("v", 16, 30, 39, "open"), D("h", 29, 17, 19.4, "door", -1), D("v", 23, 29.8, 32.4, "door", 1), D("h", 33, 25, 27.4, "door", 1), D("v", 23, 17, 19.6, "door", 1, "e"), D("h", 6, 1.5, 13.5, "slide"), D("h", 6, 16, 22, "slide"), D("h", 6, 24.5, 34.5, "slide")],
      windows: [W("v", 36, 23.5, 31), W("v", 36, 35, 38)] },
    { id: "three", code: "3B-A", name: "3 bed", long: "Three bedroom residence", beds: 3, baths: 4, levels: "L32–42", zone: "Signature residences",
      w: 48, h: 50, bal: 7, key: 2,
      text: "A full family home on the upper floors: living, dining and a separate family lounge, three bedrooms with their own bathrooms, a dressing room, a maid's room and a laundry.",
      best: "Families moving up, and overseas buyers who want a Karachi base.",
      rooms: [["Balcony", "out", 0, 0, 48, 7], ["Living", "live", 0, 7, 19, 16], ["Dining", "live", 19, 7, 11, 16], ["Main bedroom", "bed", 30, 7, 18, 16], ["Kitchen", "kit", 0, 23, 12, 12], ["Family lounge", "live", 12, 23, 18, 13], ["Walk-in closet", "svc", 30, 23, 7, 8], ["En-suite", "bath", 37, 23, 11, 8], ["Hall", "svc", 30, 31, 7, 19], ["Bedroom 2", "bed", 37, 31, 11, 13], ["Bath 2", "bath", 37, 44, 11, 6], ["Bedroom 3", "bed", 0, 35, 12, 15], ["Passage", "svc", 12, 36, 6, 7], ["Bath 3", "bath", 12, 43, 6, 7], ["Maid's room", "svc", 18, 36, 6, 8], ["Laundry", "svc", 18, 44, 6, 6], ["Foyer", "svc", 24, 36, 6, 14]],
      doors: [D("h", 50, 25.5, 28.5, "entry", -1), D("h", 36, 24.6, 29.4, "open"), D("v", 30, 44, 46.6, "door", 1), D("v", 24, 38, 40.6, "door", -1), D("h", 44, 19, 21.4, "door", 1), D("h", 36, 12.6, 17.4, "open"), D("v", 12, 38, 40.6, "door", -1), D("v", 12, 45, 47.4, "door", 1), D("v", 12, 26, 28.6, "door", -1), D("v", 19, 7, 23, "open"), D("h", 23, 20, 29.4, "open"), D("h", 31, 31, 36, "open"), D("h", 23, 31.5, 34.1, "door", -1), D("v", 37, 25, 27.4, "door", 1), D("v", 37, 33, 35.6, "door", 1), D("v", 37, 46, 48.4, "door", 1), D("h", 7, 2, 17, "slide"), D("h", 7, 21, 28, "slide"), D("h", 7, 32, 46, "slide")],
      windows: [W("v", 0, 25, 32), W("v", 0, 38, 47), W("v", 48, 10, 20), W("v", 48, 33, 42)] }
  ];
  var KIND = { out: ["#cfe3e6", "Balcony"], live: ["#f4ecdf", "Living"], bed: ["#ece6f2", "Bedroom"], kit: ["#f3e6d6", "Kitchen"], bath: ["#e1ecf1", "Bathroom"], svc: ["#efede8", "Service"] };

  /* ---------------- geometry ---------------- */
  function union(iv) {
    iv = iv.slice().sort(function (a, b) { return a[0] - b[0]; });
    var r = [];
    iv.forEach(function (i) { var l = r[r.length - 1]; if (l && i[0] <= l[1] + 1e-6) l[1] = Math.max(l[1], i[1]); else r.push([i[0], i[1]]); });
    return r;
  }
  function subtract(iv, cuts) {
    cuts.forEach(function (c) {
      var n = [];
      iv.forEach(function (i) {
        if (c[1] <= i[0] || c[0] >= i[1]) n.push(i);
        else { if (c[0] > i[0]) n.push([i[0], c[0]]); if (c[1] < i[1]) n.push([c[1], i[1]]); }
      });
      iv = n;
    });
    return iv;
  }
  var wallCache = {};
  function walls(p) {
    if (wallCache[p.id]) return wallCache[p.id];
    var lines = {};
    function add(a, at, s, e) { var k = a + ":" + at; (lines[k] = lines[k] || []).push([s, e]); }
    p.rooms.forEach(function (r) {
      if (r[1] === "out") return;
      add("h", r[3], r[2], r[2] + r[4]); add("h", r[3] + r[5], r[2], r[2] + r[4]);
      add("v", r[2], r[3], r[3] + r[5]); add("v", r[2] + r[4], r[3], r[3] + r[5]);
    });
    var out = [];
    Object.keys(lines).forEach(function (k) {
      var a = k[0], at = +k.slice(2);
      var ext = (a === "v" && (at === 0 || at === p.w)) || (a === "h" && (at === p.h || at === p.bal));
      var iv = union(lines[k]).map(function (i) { return [i[0] - EXT / 2, i[1] + EXT / 2]; });
      var cuts = [];
      p.doors.forEach(function (d) { if (d.a === a && d.at === at) cuts.push([d.s, d.e]); });
      p.windows.forEach(function (w) { if (w.a === a && w.at === at) cuts.push([w.s, w.e]); });
      if (a === "h" && at === p.bal) cuts.push([-2, p.w + 2]);
      subtract(iv, cuts).forEach(function (i) { if (i[1] - i[0] > 0.05) out.push({ a: a, at: at, s: i[0], e: i[1], t: ext ? EXT : INT, ext: ext }); });
    });
    return (wallCache[p.id] = out);
  }
  function rect(w) { return w.a === "h" ? { x: w.s, y: w.at - w.t / 2, w: w.e - w.s, h: w.t } : { x: w.at - w.t / 2, y: w.s, w: w.t, h: w.e - w.s }; }

  /* ---------------- furniture ---------------- */
  function R(r) { return { name: r[0], kind: r[1], x: r[2], y: r[3], w: r[4], h: r[5] }; }
  function span(r, wall) { return wall === "N" || wall === "S" ? [r.x, r.x + r.w] : [r.y, r.y + r.h]; }
  function lineOf(r, wall) { return wall === "N" ? ["h", r.y] : wall === "S" ? ["h", r.y + r.h] : wall === "W" ? ["v", r.x] : ["v", r.x + r.w]; }
  function blocked(p, r, wall) {
    var l = lineOf(r, wall), sp = span(r, wall), out = [];
    p.doors.forEach(function (d) { if (d.a === l[0] && d.at === l[1] && d.e > sp[0] && d.s < sp[1]) out.push([d.s - 0.3, d.e + (d.t === "door" || d.t === "entry" ? 0.3 : 0.3)]); });
    if (l[0] === "h" && l[1] === p.bal) out.push([sp[0], sp[1]]); // never against the glass
    return out;
  }
  function freeRuns(p, r, wall) {
    var sp = span(r, wall);
    return subtract([[sp[0] + 0.25, sp[1] - 0.25]], blocked(p, r, wall)).filter(function (i) { return i[1] - i[0] > 0.5; });
  }
  function fitOn(p, r, wall, along, prefer) {
    var runs = freeRuns(p, r, wall), sp = span(r, wall), mid = prefer != null ? prefer : (sp[0] + sp[1]) / 2, best = null;
    runs.forEach(function (run) {
      if (run[1] - run[0] < along) return;
      var c = Math.max(run[0] + along / 2, Math.min(run[1] - along / 2, mid));
      if (best === null || Math.abs(c - mid) < Math.abs(best - mid)) best = c;
    });
    return best;
  }
  function onWall(r, wall, along, depth, c, gap) {
    gap = gap || 0.2;
    if (wall === "N") return { x: c - along / 2, y: r.y + gap, w: along, h: depth, face: "S" };
    if (wall === "S") return { x: c - along / 2, y: r.y + r.h - gap - depth, w: along, h: depth, face: "N" };
    if (wall === "W") return { x: r.x + gap, y: c - along / 2, w: depth, h: along, face: "E" };
    return { x: r.x + r.w - gap - depth, y: c - along / 2, w: depth, h: along, face: "W" };
  }
  function perp(r, wall) { return wall === "N" || wall === "S" ? r.h : r.w; }
  function opposite(w) { return { N: "S", S: "N", W: "E", E: "W" }[w]; }
  function item(k, o, extra) { o.k = k; if (extra) for (var e in extra) o[e] = extra[e]; return o; }

  function furnish(p) {
    var list = [], labels = [];
    p.rooms.forEach(function (raw, idx) {
      var r = R(raw), n = r.name, lab = { x: r.x + r.w / 2, y: r.y + r.h / 2 };
      var put = function (o) { o.room = idx; list.push(o); return o; };
      if (r.kind === "bed" || n === "Maid's room" || n === "Living & sleeping") {
        var main = n === "Main bedroom", single = n === "Maid's room";
        var bw = main ? 6.4 : single ? 3.4 : 5.3, bl = single ? 6.6 : 7;
        var order = n === "Living & sleeping" ? ["E", "W"] : r.y === p.bal ? ["S", "E", "W"] : ["S", "W", "E", "N"];
        for (var i = 0; i < order.length; i++) {
          var wl = order[i]; if (perp(r, wl) < bl + 2.5) continue;
          var c = fitOn(p, r, wl, bw + (single ? 0 : 3.4));
          if (c === null) { c = fitOn(p, r, wl, bw); if (c === null) continue; }
          var bed = put(item("bed", onWall(r, wl, bw, bl, c, 0.25), { single: single }));
          if (!single && fitOn(p, r, wl, bw + 3.4, c) !== null) { put(item("side", onWall(r, wl, 1.5, 1.4, c - bw / 2 - 0.95, 0.25))); put(item("side", onWall(r, wl, 1.5, 1.4, c + bw / 2 + 0.95, 0.25))); }
          // keep the label clear of the bed
          var free = perp(r, wl) - bl - 0.3;
          if (free > 2.6) {
            if (wl === "S") lab.y = r.y + free / 2; else if (wl === "N") lab.y = r.y + r.h - free / 2;
            else if (wl === "W") lab.x = r.x + r.w - free / 2; else lab.x = r.x + free / 2;
          }
          // a wardrobe on a free side wall, if the room has no walk-in of its own
          if ((n === "Bedroom 2" || n === "Bedroom 3" || single) && r.w > 8) {
            var sides = wl === "S" || wl === "N" ? ["W", "E"] : ["N", "S"];
            for (var s = 0; s < sides.length; s++) { var wl2 = sides[s]; var len = Math.min(single ? 3.5 : 7, perp(r, opposite(wl2)) - 2); var c2 = fitOn(p, r, wl2, len, wl === "S" ? r.y + r.h - bl - len / 2 - 0.6 : null); if (c2 !== null && len > 3) { put(item("robe", onWall(r, wl2, len, 2, c2, 0.15))); break; } }
          }
          if (n === "Living & sleeping") {
            var sw = opposite(wl), sc = fitOn(p, r, sw, 6.5, r.y + r.h * 0.45);
            if (sc !== null) { var so = put(item("sofa", onWall(r, sw, 6.5, 2.8, sc, 0.25))); put(item("table", onWall(r, sw, 3.6, 1.9, sc, 0.25 + 2.8 + 1.4))); }
            lab.x = r.x + r.w / 2; lab.y = r.y + 2.2;
          }
          break;
        }
        void bed;
      } else if (r.kind === "live") {
        if (n === "Dining") {
          var horiz = r.w >= r.h, tw = horiz ? 6.4 : 3.4, th = horiz ? 3.4 : 6.4;
          var cx = r.x + r.w / 2, cy = r.y + r.h / 2 + (r.y === p.bal ? 0.6 : 0);
          put(item("dining", { x: cx - tw / 2, y: cy - th / 2, w: tw, h: th, seats: 6 }));
          lab.y = cy + th / 2 + 2.6 < r.y + r.h ? cy + th / 2 + 2 : r.y + 2;
        } else {
          var withDining = n === "Living & dining";
          var walls4 = ["W", "E", "S", "N"], placed = false;
          for (var j = 0; j < walls4.length && !placed; j++) {
            var w4 = walls4[j]; if (perp(r, w4) < 9) continue;
            var pref = withDining ? (w4 === "W" || w4 === "E" ? r.y + r.h * 0.36 : null) : null;
            var cc = fitOn(p, r, w4, 7.6, pref);
            if (cc === null) continue;
            put(item("sofa", onWall(r, w4, 7.6, 3, cc, 0.25)));
            put(item("table", onWall(r, w4, 4.2, 2.2, cc, 0.25 + 3 + 1.6)));
            var tvc = fitOn(p, r, opposite(w4), 6, cc);
            if (tvc !== null && !withDining) put(item("tv", onWall(r, opposite(w4), 6, 1.3, tvc, 0.15)));
            if (w4 === "W") lab.x = r.x + 3 + 2.2 + 1.6 + (r.w - 3 - 2.2 - 1.6) / 2 + 0.6;
            placed = true;
          }
          if (withDining) {
            var dx = r.x + r.w * 0.66, dy = r.y + r.h * 0.74;
            put(item("dining", { x: dx - 2.6, y: dy - 1.6, w: 5.2, h: 3.2, seats: 4 }));
            lab.x = r.x + r.w * 0.62; lab.y = r.y + r.h * 0.38;
          } else if (n === "Family lounge") lab.y = r.y + r.h * 0.5;
        }
      } else if (r.kind === "kit") {
        var best = null;
        ["N", "S", "W", "E"].forEach(function (wl) { freeRuns(p, r, wl).forEach(function (run) { if (!best || run[1] - run[0] > best.run[1] - best.run[0]) best = { wall: wl, run: run }; }); });
        if (best) {
          var L = best.run[1] - best.run[0], c0 = (best.run[0] + best.run[1]) / 2, fridge = L > 7.5;
          var cl = fridge ? L - 2.8 : L;
          var cstart = best.run[0];
          var counter = put(item("counter", onWall(r, best.wall, cl, 2, cstart + cl / 2, 0.15)));
          if (fridge) put(item("fridge", onWall(r, best.wall, 2.6, 2.4, best.run[1] - 1.3, 0.1)));
          put(item("hob", onWall(r, best.wall, 2, 1.6, cstart + cl * 0.3, 0.35)));
          put(item("sink", onWall(r, best.wall, 2.2, 1.4, cstart + cl * 0.72, 0.45)));
          // a second run round the corner makes an L
          var corner = best.wall === "N" || best.wall === "S" ? ["W", "E"] : ["N", "S"];
          corner.forEach(function (cw) {
            if (counter.l2) return;
            var runs = freeRuns(p, r, cw), sp = span(r, cw), near = best.wall === "N" || best.wall === "W" ? sp[0] : sp[1];
            runs.forEach(function (run) {
              if (counter.l2) return;
              var atStart = Math.abs(run[0] - near - 0.25) < 0.6, atEnd = Math.abs(run[1] - near + 0.25) < 0.6;
              if ((atStart || atEnd) && run[1] - run[0] > 4.5) {
                var len = Math.min(run[1] - run[0], 7) - 2.1;
                var start = atStart ? near + 2.15 : near - 2.15 - len;
                put(item("counter", onWall(r, cw, len, 2, start + len / 2, 0.15)));
                counter.l2 = true;
              }
            });
          });
          if (best.wall === "N" || best.wall === "S") lab.y = best.wall === "N" ? r.y + 2.2 + (r.h - 2.2) / 2 : r.y + (r.h - 2.2) / 2; else lab.x = best.wall === "W" ? r.x + 2.2 + (r.w - 2.2) / 2 : r.x + (r.w - 2.2) / 2;
        }
        void c0;
      } else if (r.kind === "bath") {
        var powder = n === "Powder room", tub = n === "En-suite" && Math.max(r.w, r.h) >= 10.5;
        var bestB = null;
        ["N", "S", "W", "E"].forEach(function (wl) { freeRuns(p, r, wl).forEach(function (run) { if (!bestB || run[1] - run[0] > bestB.run[1] - bestB.run[0]) bestB = { wall: wl, run: run }; }); });
        if (bestB) {
          var seq = [["vanity", 2.4, 1.7], ["wc", 1.7, 2.3]];
          if (!powder) seq.push(tub ? ["tub", 5.4, 2.6] : ["shower", 3, 3]);
          var need = seq.reduce(function (a, s) { return a + s[1] + 0.3; }, 0), run = bestB.run, pos = run[0] + 0.1;
          var extra = null;
          if (need > run[1] - run[0] && seq.length > 2) { extra = seq.pop(); }
          seq.forEach(function (s) { put(item(s[0], onWall(r, bestB.wall, s[1], s[2], pos + s[1] / 2, 0.1))); pos += s[1] + 0.3; });
          if (extra) {
            var ow = opposite(bestB.wall), oc = fitOn(p, r, ow, extra[1]);
            if (oc !== null) put(item(extra[0], onWall(r, ow, extra[1], extra[2], oc, 0.1)));
          }
          if (bestB.wall === "N") lab.y = r.y + r.h - 1.4; else if (bestB.wall === "S") lab.y = r.y + 1.4; else if (bestB.wall === "W") lab.x = r.x + r.w - 1.6; else lab.x = r.x + 1.6;
        }
      } else if (r.kind === "svc") {
        if (/Laundry/.test(n)) {
          var lc = null, lw = null;
          ["W", "N", "E", "S"].forEach(function (wl) { if (lc === null) { var c = fitOn(p, r, wl, 5); if (c !== null) { lc = c; lw = wl; } } });
          if (lc !== null) { put(item("washer", onWall(r, lw, 2.3, 2.3, lc - 1.25, 0.15))); put(item("washer", onWall(r, lw, 2.3, 2.3, lc + 1.25, 0.15))); }
          if (n === "Laundry & store") { var st = fitOn(p, r, "E", 4); if (st !== null) put(item("robe", onWall(r, "E", 4, 1.8, st, 0.15))); }
        } else if (/Walk-in|Wardrobe/.test(n)) {
          var long = r.h >= r.w ? ["W", "E"] : ["N", "S"];
          long.forEach(function (wl) { freeRuns(p, r, wl).forEach(function (run) { if (run[1] - run[0] > 2.5) put(item("robe", onWall(r, wl, run[1] - run[0] - 0.2, 1.8, (run[0] + run[1]) / 2, 0.12))); }); });
        } else if (n === "Foyer" && r.h > 10) {
          var fc = fitOn(p, r, "W", 4, r.y + r.h * 0.6) ; if (fc !== null) put(item("console", onWall(r, "W", 4, 1.2, fc, 0.15)));
        }
      } else if (r.kind === "out") {
        var groups = r.w > 30 ? [0.2, 0.52, 0.82] : r.w > 22 ? [0.28, 0.75] : [0.5];
        groups.forEach(function (g, gi) {
          var gx = r.x + r.w * g, gy = r.y + r.h / 2;
          if (gi === 1 && groups.length === 3) {
            put(item("dining", { x: gx - 2.2, y: gy - 1.4, w: 4.4, h: 2.8, seats: 4, out: true }));
          } else {
            put(item("lounger", { x: gx - 2.9, y: gy - 1.6, w: 2.2, h: 3.4 }));
            put(item("lounger", { x: gx + 0.7, y: gy - 1.6, w: 2.2, h: 3.4 }));
            put(item("round", { cx: gx, cy: gy - 0.2, r: 0.6 }));
          }
        });
        if (groups.length === 3) lab.x = r.x + r.w * 0.36;
        put(item("plant", { cx: r.x + 1.1, cy: r.y + r.h / 2, r: 0.7 }));
        put(item("plant", { cx: r.x + r.w - 1.1, cy: r.y + r.h / 2, r: 0.7 }));
        lab.y = r.y + r.h - 0.9;
      }
      labels[idx] = lab;
    });
    return { items: list, labels: labels };
  }
  var furnCache = {};
  function furniture(p) { return furnCache[p.id] || (furnCache[p.id] = furnish(p)); }

  /* ---------------- drawing ---------------- */
  function f(n) { return Math.round(n * 100) / 100; }
  function ftIn(v) { var ft = Math.floor(v + 1e-6), inch = Math.round((v - ft) * 12); if (inch === 12) { ft++; inch = 0; } return ft + "′" + inch + "″"; }
  function metres(v) { return (v * M).toFixed(2); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function furnSVG(o) {
    var st = ' fill="#fff" stroke="' + LINE + '" stroke-width="0.09"';
    var s = "";
    if (o.k === "bed") {
      s += '<rect x="' + f(o.x) + '" y="' + f(o.y) + '" width="' + f(o.w) + '" height="' + f(o.h) + '" rx="0.25"' + st + "/>";
      // pillows at the head (the wall side)
      var head = { N: "S", S: "N", W: "E", E: "W" }[o.face];
      var np = o.single ? 1 : 2;
      for (var i = 0; i < np; i++) {
        var pw, ph, px, py;
        if (head === "N" || head === "S") { pw = (o.w - 0.6) / np - 0.2; ph = 1.1; px = o.x + 0.3 + i * (pw + 0.4); py = head === "N" ? o.y + 0.3 : o.y + o.h - 0.3 - ph; }
        else { ph = (o.h - 0.6) / np - 0.2; pw = 1.1; py = o.y + 0.3 + i * (ph + 0.4); px = head === "W" ? o.x + 0.3 : o.x + o.w - 0.3 - pw; }
        s += '<rect x="' + f(px) + '" y="' + f(py) + '" width="' + f(pw) + '" height="' + f(ph) + '" rx="0.3"' + st + "/>";
      }
      // fold of the cover
      if (head === "N") s += '<line x1="' + f(o.x) + '" x2="' + f(o.x + o.w) + '" y1="' + f(o.y + o.h * 0.42) + '" y2="' + f(o.y + o.h * 0.42) + '" stroke="' + LINE + '" stroke-width="0.07"/>';
      if (head === "S") s += '<line x1="' + f(o.x) + '" x2="' + f(o.x + o.w) + '" y1="' + f(o.y + o.h * 0.58) + '" y2="' + f(o.y + o.h * 0.58) + '" stroke="' + LINE + '" stroke-width="0.07"/>';
      if (head === "W") s += '<line y1="' + f(o.y) + '" y2="' + f(o.y + o.h) + '" x1="' + f(o.x + o.w * 0.42) + '" x2="' + f(o.x + o.w * 0.42) + '" stroke="' + LINE + '" stroke-width="0.07"/>';
      if (head === "E") s += '<line y1="' + f(o.y) + '" y2="' + f(o.y + o.h) + '" x1="' + f(o.x + o.w * 0.58) + '" x2="' + f(o.x + o.w * 0.58) + '" stroke="' + LINE + '" stroke-width="0.07"/>';
    } else if (o.k === "sofa") {
      s += '<rect x="' + f(o.x) + '" y="' + f(o.y) + '" width="' + f(o.w) + '" height="' + f(o.h) + '" rx="0.35"' + st + "/>";
      var b = 0.7;
      var inner = o.face === "S" ? [o.x + b, o.y + b, o.w - 2 * b, o.h - b] : o.face === "N" ? [o.x + b, o.y, o.w - 2 * b, o.h - b] : o.face === "E" ? [o.x + b, o.y + b, o.w - b, o.h - 2 * b] : [o.x, o.y + b, o.w - b, o.h - 2 * b];
      s += '<rect x="' + f(inner[0]) + '" y="' + f(inner[1]) + '" width="' + f(inner[2]) + '" height="' + f(inner[3]) + '" rx="0.2"' + st + "/>";
    } else if (o.k === "table" || o.k === "console" || o.k === "tv" || o.k === "side") {
      s += '<rect x="' + f(o.x) + '" y="' + f(o.y) + '" width="' + f(o.w) + '" height="' + f(o.h) + '" rx="' + (o.k === "table" ? 0.3 : 0.08) + '"' + st + "/>";
      if (o.k === "side") s += '<circle cx="' + f(o.x + o.w / 2) + '" cy="' + f(o.y + o.h / 2) + '" r="0.35"' + st + "/>";
    } else if (o.k === "dining") {
      var horiz = o.w >= o.h, n = o.seats || 6, per = Math.max(1, Math.round((n - 2) / 2)), cw = 1.4, cd = 1.2;
      for (var k = 0; k < per; k++) {
        var t = (k + 0.5) / per;
        if (horiz) { var cx = o.x + o.w * t; s += '<rect x="' + f(cx - cw / 2) + '" y="' + f(o.y - cd - 0.15) + '" width="' + cw + '" height="' + cd + '" rx="0.25"' + st + '/><rect x="' + f(cx - cw / 2) + '" y="' + f(o.y + o.h + 0.15) + '" width="' + cw + '" height="' + cd + '" rx="0.25"' + st + "/>"; }
        else { var cy = o.y + o.h * t; s += '<rect y="' + f(cy - cw / 2) + '" x="' + f(o.x - cd - 0.15) + '" height="' + cw + '" width="' + cd + '" rx="0.25"' + st + '/><rect y="' + f(cy - cw / 2) + '" x="' + f(o.x + o.w + 0.15) + '" height="' + cw + '" width="' + cd + '" rx="0.25"' + st + "/>"; }
      }
      if (n >= 6) {
        if (horiz) { s += '<rect x="' + f(o.x - cd - 0.15) + '" y="' + f(o.y + o.h / 2 - cw / 2) + '" width="' + cd + '" height="' + cw + '" rx="0.25"' + st + '/><rect x="' + f(o.x + o.w + 0.15) + '" y="' + f(o.y + o.h / 2 - cw / 2) + '" width="' + cd + '" height="' + cw + '" rx="0.25"' + st + "/>"; }
        else { s += '<rect y="' + f(o.y - cd - 0.15) + '" x="' + f(o.x + o.w / 2 - cw / 2) + '" height="' + cd + '" width="' + cw + '" rx="0.25"' + st + '/><rect y="' + f(o.y + o.h + 0.15) + '" x="' + f(o.x + o.w / 2 - cw / 2) + '" height="' + cd + '" width="' + cw + '" rx="0.25"' + st + "/>"; }
      }
      s += '<rect x="' + f(o.x) + '" y="' + f(o.y) + '" width="' + f(o.w) + '" height="' + f(o.h) + '" rx="0.2"' + st + "/>";
    } else if (o.k === "counter") {
      s += '<rect x="' + f(o.x) + '" y="' + f(o.y) + '" width="' + f(o.w) + '" height="' + f(o.h) + '" fill="#f6f4f0" stroke="' + LINE + '" stroke-width="0.09"/>';
    } else if (o.k === "fridge") {
      s += '<rect x="' + f(o.x) + '" y="' + f(o.y) + '" width="' + f(o.w) + '" height="' + f(o.h) + '"' + st + '/><path d="M' + f(o.x) + " " + f(o.y) + "L" + f(o.x + o.w) + " " + f(o.y + o.h) + '" stroke="' + LINE + '" stroke-width="0.07"/>';
    } else if (o.k === "hob") {
      var hx = o.x + o.w / 2, hy = o.y + o.h / 2;
      [[-0.5, -0.4], [0.5, -0.4], [-0.5, 0.4], [0.5, 0.4]].forEach(function (d) { s += '<circle cx="' + f(hx + d[0]) + '" cy="' + f(hy + d[1]) + '" r="0.28" fill="none" stroke="' + LINE + '" stroke-width="0.08"/>'; });
    } else if (o.k === "sink") {
      s += '<rect x="' + f(o.x) + '" y="' + f(o.y) + '" width="' + f(o.w) + '" height="' + f(o.h) + '" rx="0.3"' + st + "/>";
    } else if (o.k === "vanity") {
      s += '<rect x="' + f(o.x) + '" y="' + f(o.y) + '" width="' + f(o.w) + '" height="' + f(o.h) + '"' + st + '/><ellipse cx="' + f(o.x + o.w / 2) + '" cy="' + f(o.y + o.h / 2) + '" rx="' + f(Math.min(o.w, o.h) * 0.32) + '" ry="' + f(Math.min(o.w, o.h) * 0.26) + '"' + st + "/>";
    } else if (o.k === "wc") {
      var tank = 0.55;
      if (o.face === "S") s += '<rect x="' + f(o.x + 0.1) + '" y="' + f(o.y) + '" width="' + f(o.w - 0.2) + '" height="' + tank + '"' + st + '/><ellipse cx="' + f(o.x + o.w / 2) + '" cy="' + f(o.y + tank + (o.h - tank) / 2) + '" rx="' + f(o.w * 0.38) + '" ry="' + f((o.h - tank) / 2) + '"' + st + "/>";
      else if (o.face === "N") s += '<rect x="' + f(o.x + 0.1) + '" y="' + f(o.y + o.h - tank) + '" width="' + f(o.w - 0.2) + '" height="' + tank + '"' + st + '/><ellipse cx="' + f(o.x + o.w / 2) + '" cy="' + f(o.y + (o.h - tank) / 2) + '" rx="' + f(o.w * 0.38) + '" ry="' + f((o.h - tank) / 2) + '"' + st + "/>";
      else if (o.face === "E") s += '<rect y="' + f(o.y + 0.1) + '" x="' + f(o.x) + '" height="' + f(o.h - 0.2) + '" width="' + tank + '"' + st + '/><ellipse cy="' + f(o.y + o.h / 2) + '" cx="' + f(o.x + tank + (o.w - tank) / 2) + '" ry="' + f(o.h * 0.38) + '" rx="' + f((o.w - tank) / 2) + '"' + st + "/>";
      else s += '<rect y="' + f(o.y + 0.1) + '" x="' + f(o.x + o.w - tank) + '" height="' + f(o.h - 0.2) + '" width="' + tank + '"' + st + '/><ellipse cy="' + f(o.y + o.h / 2) + '" cx="' + f(o.x + (o.w - tank) / 2) + '" ry="' + f(o.h * 0.38) + '" rx="' + f((o.w - tank) / 2) + '"' + st + "/>";
    } else if (o.k === "shower") {
      s += '<rect x="' + f(o.x) + '" y="' + f(o.y) + '" width="' + f(o.w) + '" height="' + f(o.h) + '"' + st + '/><path d="M' + f(o.x) + " " + f(o.y) + "L" + f(o.x + o.w) + " " + f(o.y + o.h) + "M" + f(o.x + o.w) + " " + f(o.y) + "L" + f(o.x) + " " + f(o.y + o.h) + '" stroke="' + LINE + '" stroke-width="0.06"/>';
    } else if (o.k === "tub") {
      s += '<rect x="' + f(o.x) + '" y="' + f(o.y) + '" width="' + f(o.w) + '" height="' + f(o.h) + '" rx="0.4"' + st + '/><rect x="' + f(o.x + 0.35) + '" y="' + f(o.y + 0.35) + '" width="' + f(o.w - 0.7) + '" height="' + f(o.h - 0.7) + '" rx="0.9"' + st + "/>";
    } else if (o.k === "washer") {
      s += '<rect x="' + f(o.x) + '" y="' + f(o.y) + '" width="' + f(o.w) + '" height="' + f(o.h) + '"' + st + '/><circle cx="' + f(o.x + o.w / 2) + '" cy="' + f(o.y + o.h / 2) + '" r="' + f(o.w * 0.32) + '"' + st + "/>";
    } else if (o.k === "robe") {
      s += '<rect x="' + f(o.x) + '" y="' + f(o.y) + '" width="' + f(o.w) + '" height="' + f(o.h) + '"' + st + "/>";
      if (o.w > o.h) s += '<line x1="' + f(o.x + 0.2) + '" x2="' + f(o.x + o.w - 0.2) + '" y1="' + f(o.y + o.h / 2) + '" y2="' + f(o.y + o.h / 2) + '" stroke="' + LINE + '" stroke-width="0.07" stroke-dasharray="0.4 0.25"/>';
      else s += '<line y1="' + f(o.y + 0.2) + '" y2="' + f(o.y + o.h - 0.2) + '" x1="' + f(o.x + o.w / 2) + '" x2="' + f(o.x + o.w / 2) + '" stroke="' + LINE + '" stroke-width="0.07" stroke-dasharray="0.4 0.25"/>';
    } else if (o.k === "lounger") {
      s += '<rect x="' + f(o.x) + '" y="' + f(o.y) + '" width="' + f(o.w) + '" height="' + f(o.h) + '" rx="0.4"' + st + '/><line x1="' + f(o.x) + '" x2="' + f(o.x + o.w) + '" y1="' + f(o.y + 1) + '" y2="' + f(o.y + 1) + '" stroke="' + LINE + '" stroke-width="0.07"/>';
    } else if (o.k === "round") {
      s += '<circle cx="' + f(o.cx) + '" cy="' + f(o.cy) + '" r="' + o.r + '"' + st + "/>";
    } else if (o.k === "plant") {
      s += '<circle cx="' + f(o.cx) + '" cy="' + f(o.cy) + '" r="' + o.r + '" fill="#eef1ea" stroke="#9aa58f" stroke-width="0.08"/><path d="M' + f(o.cx - o.r * 0.6) + " " + f(o.cy) + "Q" + f(o.cx) + " " + f(o.cy - o.r) + " " + f(o.cx + o.r * 0.6) + " " + f(o.cy) + "Q" + f(o.cx) + " " + f(o.cy + o.r) + " " + f(o.cx - o.r * 0.6) + " " + f(o.cy) + '" fill="none" stroke="#9aa58f" stroke-width="0.07"/>';
    }
    return s;
  }

  function doorSVG(d) {
    var L = d.e - d.s, s = "";
    if (d.t === "open") return "";
    if (d.t === "slide") {
      var a = 0.55 * L, o = 0.16;
      if (d.a === "h") s += '<line x1="' + f(d.s) + '" x2="' + f(d.s + a) + '" y1="' + f(d.at - o) + '" y2="' + f(d.at - o) + '"/><line x1="' + f(d.e - a) + '" x2="' + f(d.e) + '" y1="' + f(d.at + o) + '" y2="' + f(d.at + o) + '"/>';
      else s += '<line y1="' + f(d.s) + '" y2="' + f(d.s + a) + '" x1="' + f(d.at - o) + '" x2="' + f(d.at - o) + '"/><line y1="' + f(d.e - a) + '" y2="' + f(d.e) + '" x1="' + f(d.at + o) + '" x2="' + f(d.at + o) + '"/>';
      return '<g stroke="' + INK + '" stroke-width="0.14">' + s + "</g>";
    }
    var hinge = d.hinge === "e" ? d.e : d.s, other = d.hinge === "e" ? d.s : d.e;
    var H, E, O;
    if (d.a === "h") { H = [hinge, d.at]; E = [hinge, d.at + d.sw * L]; O = [other, d.at]; }
    else { H = [d.at, hinge]; E = [d.at + d.sw * L, hinge]; O = [d.at, other]; }
    var a1 = Math.atan2(E[1] - H[1], E[0] - H[0]), a2 = Math.atan2(O[1] - H[1], O[0] - H[0]);
    var dl = a2 - a1; while (dl > Math.PI) dl -= 2 * Math.PI; while (dl < -Math.PI) dl += 2 * Math.PI;
    var sweep = dl > 0 ? 1 : 0;
    var wide = d.t === "entry" ? 0.2 : 0.12;
    s += '<line x1="' + f(H[0]) + '" y1="' + f(H[1]) + '" x2="' + f(E[0]) + '" y2="' + f(E[1]) + '" stroke="' + INK + '" stroke-width="' + wide + '"/>';
    s += '<path d="M' + f(E[0]) + " " + f(E[1]) + " A" + f(L) + " " + f(L) + " 0 0 " + sweep + " " + f(O[0]) + " " + f(O[1]) + '" fill="none" stroke="' + LINE + '" stroke-width="0.07" stroke-dasharray="0.3 0.18"/>';
    return s;
  }
  function glazing(a, at, s, e) {
    var t = EXT, x, y, w, h, l;
    if (a === "h") { x = s; y = at - t / 2; w = e - s; h = t; l = '<line x1="' + f(s) + '" x2="' + f(e) + '" y1="' + f(at) + '" y2="' + f(at) + '"/>'; }
    else { x = at - t / 2; y = s; w = t; h = e - s; l = '<line y1="' + f(s) + '" y2="' + f(e) + '" x1="' + f(at) + '" x2="' + f(at) + '"/>'; }
    return '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" fill="' + PAPER + '" stroke="' + INK + '" stroke-width="0.07"/><g stroke="' + INK + '" stroke-width="0.05">' + l + "</g>";
  }

  /* The plan itself, in feet. opts: { labels: true, dims: true, ids: true } */
  function planSVG(p, opts) {
    opts = opts || {};
    var pad = 4.2, vb = [-pad, -pad - 1.5, p.w + pad * 2, p.h + pad * 2 + 1.5];
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb.join(" ") + '" font-family="Manrope, Helvetica, Arial, sans-serif"' + (opts.attrs || "") + ">";
    s += '<defs><pattern id="hatch-' + p.id + '" width="0.8" height="0.8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="0.8" stroke="#bfd6da" stroke-width="0.12"/></pattern>' +
      '<pattern id="tile-' + p.id + '" width="1.3" height="1.3" patternUnits="userSpaceOnUse"><rect width="1.3" height="1.3" fill="#eef3f5"/><path d="M1.3 0V1.3H0" fill="none" stroke="#d9e3e7" stroke-width="0.05"/></pattern>' +
      '<pattern id="wood-' + p.id + '" width="6" height="0.7" patternUnits="userSpaceOnUse"><rect width="6" height="0.7" fill="#fbf8f3"/><path d="M0 0.7H6M3 0V0.7" stroke="#efe7da" stroke-width="0.05"/></pattern></defs>';
    var fu = furniture(p);
    // floors
    p.rooms.forEach(function (r, i) {
      var fill = r[1] === "out" ? "url(#hatch-" + p.id + ")" : r[1] === "bath" || r[1] === "kit" || /Laundry/.test(r[0]) ? "url(#tile-" + p.id + ")" : r[1] === "svc" && !/Maid/.test(r[0]) ? "#faf9f6" : "url(#wood-" + p.id + ")";
      s += '<rect class="rm" data-i="' + i + '" x="' + r[2] + '" y="' + r[3] + '" width="' + r[4] + '" height="' + r[5] + '" fill="' + fill + '"><title>' + esc(r[0]) + " · " + metres(r[4]) + " × " + metres(r[5]) + " m</title></rect>";
    });
    // balcony railing
    var bal = p.rooms.filter(function (r) { return r[1] === "out"; })[0];
    if (bal) s += '<path d="M0 ' + f(bal[5]) + " V0.15 H" + p.w + " V" + f(bal[5]) + '" fill="none" stroke="' + INK + '" stroke-width="0.12"/><path d="M0.35 ' + f(bal[5]) + " V0.5 H" + f(p.w - 0.35) + " V" + f(bal[5]) + '" fill="none" stroke="' + LINE + '" stroke-width="0.05"/>';
    // furniture
    s += '<g class="fu" pointer-events="none">' + fu.items.map(furnSVG).join("") + "</g>";
    // walls
    s += '<g fill="' + INK + '" pointer-events="none">' + walls(p).map(function (w) { var r = rect(w); return '<rect x="' + f(r.x) + '" y="' + f(r.y) + '" width="' + f(r.w) + '" height="' + f(r.h) + '"/>'; }).join("") + "</g>";
    // glazing: the whole sea front, then side windows
    s += '<g pointer-events="none">' + glazing("h", p.bal, -EXT / 2, p.w + EXT / 2);
    p.windows.forEach(function (w) { s += glazing(w.a, w.at, w.s, w.e); });
    s += p.doors.map(doorSVG).join("") + "</g>";
    // entry marker
    var en = p.doors.filter(function (d) { return d.t === "entry"; })[0];
    if (en) { var ex = (en.s + en.e) / 2; s += '<path d="M' + f(ex - 0.7) + " " + f(p.h + 2.3) + " L" + f(ex) + " " + f(p.h + 1.2) + " L" + f(ex + 0.7) + " " + f(p.h + 2.3) + 'Z" fill="' + INK + '"/><text x="' + f(ex) + '" y="' + f(p.h + 3.4) + '" font-size="0.85" font-weight="700" letter-spacing="0.15" text-anchor="middle" fill="' + INK + '">ENTRY</text>'; }
    // labels
    if (opts.labels !== false) {
      s += '<g pointer-events="none" text-anchor="middle" fill="' + INK + '" paint-order="stroke" stroke="#fff" stroke-width="0.32" stroke-linejoin="round">';
      p.rooms.forEach(function (r, i) {
        var lab = fu.labels[i], small = Math.min(r[4], r[5]) < 6.5, tiny = Math.min(r[4], r[5]) < 5.5;
        var name = r[0].toUpperCase(), fs = tiny ? 0.58 : small ? 0.68 : 0.86;
        // keep every label inside its own room: shrink it if the room is narrow, then nudge it off the walls
        var wide = function (z) { return name.length * (z * 0.7 + 0.08); };
        while (wide(fs) > r[4] - 0.9 && fs > 0.4) fs = Math.round((fs - 0.03) * 100) / 100;
        var dimW = (small ? 0.52 : 0.62) * 0.56 * 17, half = Math.max(wide(fs), tiny ? 0 : Math.min(dimW, r[4] - 0.9)) / 2;
        var lx = Math.max(r[2] + half + 0.4, Math.min(r[2] + r[4] - half - 0.4, lab.x));
        if (r[4] < half * 2 + 0.8) lx = r[2] + r[4] / 2;
        s += '<text x="' + f(lx) + '" y="' + f(lab.y - (tiny ? 0 : 0.35)) + '" font-size="' + fs + '" font-weight="700" letter-spacing="0.08">' + esc(name) + "</text>";
        if (!tiny) {
          s += '<text x="' + f(lx) + '" y="' + f(lab.y + 0.6) + '" font-size="' + (small ? 0.52 : 0.62) + '" fill="#6b675f">' + metres(r[4]) + " × " + metres(r[5]) + " m</text>";
          if (!small) s += '<text x="' + f(lx) + '" y="' + f(lab.y + 1.35) + '" font-size="0.55" fill="#8f8a80">' + ftIn(r[4]) + " × " + ftIn(r[5]) + "</text>";
        }
      });
      s += "</g>";
    }
    // overall dimensions
    if (opts.dims !== false) {
      var dy = -1.9, dx = p.w + 2;
      s += '<g stroke="#8f8a80" stroke-width="0.06" fill="none"><line x1="0" x2="' + p.w + '" y1="' + dy + '" y2="' + dy + '"/><line x1="0" x2="0" y1="' + (dy - 0.5) + '" y2="' + (dy + 0.5) + '"/><line x1="' + p.w + '" x2="' + p.w + '" y1="' + (dy - 0.5) + '" y2="' + (dy + 0.5) + '"/>' +
        '<line x1="' + dx + '" x2="' + dx + '" y1="0" y2="' + p.h + '"/><line x1="' + (dx - 0.5) + '" x2="' + (dx + 0.5) + '" y1="0" y2="0"/><line x1="' + (dx - 0.5) + '" x2="' + (dx + 0.5) + '" y1="' + p.h + '" y2="' + p.h + '"/></g>';
      s += '<text x="' + p.w / 2 + '" y="' + (dy - 0.45) + '" font-size="0.62" text-anchor="middle" fill="#6b675f">' + metres(p.w) + " m · " + ftIn(p.w) + "</text>";
      s += '<text transform="translate(' + (dx + 0.9) + " " + p.h / 2 + ') rotate(90)" font-size="0.62" text-anchor="middle" fill="#6b675f">' + metres(p.h) + " m · " + ftIn(p.h) + "</text>";
      s += '<text x="' + p.w / 2 + '" y="' + (-pad - 0.2) + '" font-size="0.7" font-weight="700" letter-spacing="0.3" text-anchor="middle" fill="#2b6f8f">ARABIAN SEA ▲</text>';
    }
    return s + "</svg>";
  }

  function area(p) {
    var bal = 0, suite = 0;
    p.rooms.forEach(function (r) { if (r[1] === "out") bal += r[4] * r[5]; else suite += r[4] * r[5]; });
    var r5 = function (v) { return Math.round(v / 5) * 5; };
    return { suite: r5(suite), balcony: r5(bal), total: r5(suite + bal), suiteM: Math.round(suite * M * M * 10) / 10, balconyM: Math.round(bal * M * M * 10) / 10, totalM: Math.round((suite + bal) * M * M * 10) / 10 };
  }
  function num(n) { return n.toLocaleString("en-US"); }

  /* Key plan: a typical floor of one tower, six homes round the core. */
  function keyPlan(p, size) {
    size = size || 120;
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-60 -42 120 84" width="' + size + '" height="' + Math.round(size * 0.7) + '" role="img" aria-label="Key plan: where this home sits on the floor">';
    s += '<text x="0" y="-36" font-size="6" text-anchor="middle" fill="#2b6f8f" font-family="Helvetica, Arial, sans-serif" letter-spacing="1">SEA</text>';
    var pts = function (a0, a1, r0, r1) {
      var out = [], i, a;
      for (i = 0; i <= 8; i++) { a = a0 + (a1 - a0) * i / 8; out.push([Math.cos(a) * r1 * 1.55, Math.sin(a) * r1]); }
      for (i = 8; i >= 0; i--) { a = a0 + (a1 - a0) * i / 8; out.push([Math.cos(a) * r0 * 1.55, Math.sin(a) * r0]); }
      return "M" + out.map(function (q) { return q[0].toFixed(1) + " " + q[1].toFixed(1); }).join("L") + "Z";
    };
    // six homes round the core; 0..2 face the sea (top), 3..5 the city
    for (var i = 0; i < 6; i++) {
      var a0 = -Math.PI + i * Math.PI / 3 + 0.03, a1 = a0 + Math.PI / 3 - 0.06, on = i === p.key;
      s += '<path d="' + pts(a0, a1, 12, 28) + '" fill="' + (on ? "#b4976a" : "#f1eee8") + '" stroke="#fff" stroke-width="1.2"/>';
    }
    s += '<ellipse cx="0" cy="0" rx="17" ry="11" fill="#d9d4ca"/><text x="0" y="2" font-size="5" text-anchor="middle" fill="#6b675f" font-family="Helvetica, Arial, sans-serif">CORE</text>';
    return s + "</svg>";
  }
  function north(size) {
    return '<svg viewBox="-12 -14 24 28" width="' + (size || 26) + '" height="' + Math.round((size || 26) * 1.15) + '" aria-hidden="true"><circle r="9" fill="none" stroke="#2a2926" stroke-width="0.8"/><path d="M0 -8 L4 6 L0 3 L-4 6Z" fill="#2a2926"/><text y="-10.5" font-size="5" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" fill="#2a2926">N</text></svg>';
  }

  /* A brochure-style sheet for download: plan, schedule, key plan. */
  function sheetSVG(p) {
    var W = 1600, H = 1100, a = area(p);
    var plan = planSVG(p, { attrs: ' x="40" y="140" width="1020" height="900" preserveAspectRatio="xMidYMid meet"' }).replace(/font-family="[^"]*"/, 'font-family="Helvetica, Arial, sans-serif"');
    var rows = [["Suite area", a.suite, a.suiteM], ["Balcony", a.balcony, a.balconyM], ["Total area", a.total, a.totalM]];
    var s = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + " " + H + '" font-family="Helvetica, Arial, sans-serif">';
    s += '<rect width="' + W + '" height="' + H + '" fill="#fff"/>';
    s += '<text x="60" y="70" font-size="30" letter-spacing="10" fill="#2a2926">SOMERSET TOWERS</text><text x="60" y="104" font-size="15" letter-spacing="4" fill="#b4976a">KARACHI WATERFRONT</text>';
    s += '<line x1="60" x2="1540" y1="124" y2="124" stroke="#e4dfd5" stroke-width="2"/>';
    s += plan;
    var x = 1120;
    s += '<text x="' + x + '" y="190" font-size="15" letter-spacing="4" fill="#b4976a">TYPE ' + p.code + "</text>";
    s += '<text x="' + x + '" y="232" font-size="34" fill="#2a2926">' + esc(p.long) + "</text>";
    s += '<text x="' + x + '" y="266" font-size="17" fill="#6b675f">' + esc(p.zone) + " · Levels " + p.levels.replace("L", "").replace("L", "") + "</text>";
    var y = 320;
    rows.forEach(function (r, i) {
      s += '<line x1="' + x + '" x2="1540" y1="' + (y + i * 54 - 34) + '" y2="' + (y + i * 54 - 34) + '" stroke="#e4dfd5"/>';
      s += '<text x="' + x + '" y="' + (y + i * 54) + '" font-size="18" fill="#2a2926"' + (i === 2 ? ' font-weight="700"' : "") + ">" + r[0] + "</text>";
      s += '<text x="1400" y="' + (y + i * 54) + '" font-size="18" text-anchor="end" fill="#2a2926"' + (i === 2 ? ' font-weight="700"' : "") + ">" + num(r[1]) + " sq ft</text>";
      s += '<text x="1540" y="' + (y + i * 54) + '" font-size="18" text-anchor="end" fill="#6b675f">' + r[2] + " m²</text>";
    });
    s += '<line x1="' + x + '" x2="1540" y1="' + (y + 3 * 54 - 34) + '" y2="' + (y + 3 * 54 - 34) + '" stroke="#e4dfd5"/>';
    s += '<text x="' + x + '" y="560" font-size="15" letter-spacing="4" fill="#b4976a">KEY PLAN</text>';
    s += keyPlan(p, 300).replace("<svg ", '<svg x="' + x + '" y="580" ');
    s += north(40).replace("<svg ", '<svg x="1490" y="560" ');
    s += '<text x="' + x + '" y="1000" font-size="13" fill="#8f8a80">Concept layout. Areas are approximate and include the balcony;</text><text x="' + x + '" y="1020" font-size="13" fill="#8f8a80">furniture is shown for scale. Final plans follow approvals.</text>';
    return s + "</svg>";
  }
  function download(p, done) {
    var svg = sheetSVG(p), img = new Image(), url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    img.onload = function () {
      var c = document.createElement("canvas"); c.width = 3200; c.height = 2200;
      var g = c.getContext("2d"); g.scale(2, 2); g.drawImage(img, 0, 0, 1600, 1100); URL.revokeObjectURL(url);
      c.toBlob(function (b) {
        var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "somerset-towers-" + p.code.toLowerCase() + "-floor-plan.png";
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
        if (done) done(true);
      }, "image/png");
    };
    img.onerror = function () { URL.revokeObjectURL(url); if (done) done(false); };
    img.src = url;
  }

  window.Plans = { list: PLANS, kinds: KIND, walls: walls, rect: rect, furniture: furniture, svg: planSVG, area: area, keyPlan: keyPlan, north: north, sheet: sheetSVG, download: download, M: M, EXT: EXT };
})();
