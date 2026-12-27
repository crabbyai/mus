/* ============================================================
   TRAINING — the figure that demonstrates every exercise.
   A small forward/inverse kinematics rig in plain JS, shared by
   the 3D scenes (gym3d.js) and the 2D fallback (training.js).

   The figure faces +X, stands on y = 0, left side on +Z.
   Angles are degrees. Flexion is positive for every joint:
   hips and shoulders forward, knees back, elbows forward.
   ============================================================ */
(function () {
  "use strict";
  var D = Math.PI / 180;
  var DIM = {
    hipW: 0.095, pelvisUp: 0.1, abd: 0.22, chest: 0.27, neck: 0.085, headR: 0.112,
    shY: 0.235, shZ: 0.185, uarm: 0.29, farm: 0.26, hand: 0.085,
    thigh: 0.44, shin: 0.43, ankleH: 0.075, toe: 0.18, heel: 0.055
  };
  // contact radius of each point the floor can touch
  var RAD = { ankleL: 0.045, ankleR: 0.045, heelL: 0, heelR: 0, toeL: 0, toeR: 0, handL: 0.03, handR: 0.03, kneeL: 0.06, kneeR: 0.06, elbowL: 0.05, elbowR: 0.05, backTop: 0, sacrum: 0, head: 0.11, shoulderL: 0.05, shoulderR: 0.05 };

  function rx(a) { var c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function ry(a) { var c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rz(a) { var c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    var C = new Array(9);
    for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) C[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j];
    return C;
  }
  function ap(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function scl(a, s) { return [a[0] * s, a[1] * s, a[2] * s]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function len(a) { return Math.sqrt(dot(a, a)); }
  function norm(a) { var l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  // a frame whose local -Y runs along dir (a bone hanging from its joint), local X towards the hint
  function frameAlong(dir, hint) {
    var y = norm(scl(dir, -1)), x = sub(hint, scl(y, dot(hint, y)));
    if (len(x) < 1e-4) x = Math.abs(y[0]) < 0.9 ? [1, 0, 0] : [0, 0, 1];
    x = norm(sub(x, scl(y, dot(x, y))));
    var z = cross(x, y);
    return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
  }
  // a value for one side: "hL" wins over "h"
  function side(p, base, S) { return p[base + S] != null ? p[base + S] : p[base]; }

  /* ---------- forward kinematics ---------- */
  function fk(p) {
    var r = p.root || {};
    var R0 = mul(ry((r.yaw || 0) * D), mul(rz((r.pitch || 0) * D), mul(rx((r.roll || 0) * D), ry((r.pre || 0) * D))));
    var P0 = [0, 0, 0];
    var F = {}, P = {};
    F.pelvis = { R: R0, o: P0 }; P.pelvis = P0;
    var sp = p.spine || [0, 0, 0];
    var half = mul(rz(-(sp[0] || 0) / 2 * D), mul(rx((sp[1] || 0) / 2 * D), ry((sp[2] || 0) / 2 * D)));
    var Ra = mul(R0, half), oa = add(P0, ap(R0, [0, DIM.pelvisUp, 0]));
    F.abd = { R: Ra, o: oa };
    var Rc = mul(Ra, half), oc = add(oa, ap(Ra, [0, DIM.abd, 0]));
    F.chest = { R: Rc, o: oc };
    var nk = p.neck || [0, 0, 0];
    var Rn = mul(Rc, mul(rz(-(nk[0] || 0) * D), mul(rx((nk[1] || 0) * D), ry((nk[2] || 0) * D))));
    var on = add(oc, ap(Rc, [0, DIM.chest, 0]));
    F.neck = { R: Rn, o: on };
    P.head = add(on, ap(Rn, [0.012, DIM.neck + DIM.headR, 0]));
    P.backTop = add(oc, ap(Rc, [-0.115, 0.17, 0]));
    P.sacrum = add(P0, ap(R0, [-0.1, 0.03, 0]));
    [["L", 1], ["R", -1]].forEach(function (q) {
      var S = q[0], sg = q[1];
      // arm
      var s = side(p, "s", S) || [0, 0, 0];
      var Rs = mul(Rc, mul(rz((s[0] || 0) * D), mul(rx(-sg * (s[1] || 0) * D), ry(-sg * (s[2] || 0) * D))));
      var os = add(oc, ap(Rc, [0, DIM.shY, sg * DIM.shZ]));
      var Re = mul(Rs, rz((side(p, "e", S) || 0) * D)), oe = add(os, ap(Rs, [0, -DIM.uarm, 0]));
      var ow = add(oe, ap(Re, [0, -DIM.farm, 0]));
      F["uarm" + S] = { R: Rs, o: os }; F["farm" + S] = { R: Re, o: oe }; F["hand" + S] = { R: Re, o: ow };
      P["shoulder" + S] = os; P["elbow" + S] = oe; P["wrist" + S] = ow; P["hand" + S] = add(ow, ap(Re, [0, -0.045, 0]));
      // leg
      var h = side(p, "h", S) || [0, 0, 0];
      if (typeof h === "number") h = [h, 0, 0];
      var kneeOverride = null;
      if (p.legsWorld) {
        // thigh and shin held at fixed angles to the floor (kneeling, all fours)
        var pitchNow = (r.pitch || 0);
        h = [p.legsWorld[0] - pitchNow, h[1] || 0, h[2] || 0];
        kneeOverride = p.legsWorld[0] - p.legsWorld[1];
      }
      var Rh = mul(R0, mul(rz((h[0] || 0) * D), mul(rx(-sg * (h[1] || 0) * D), ry(-sg * (h[2] || 0) * D))));
      var oh = add(P0, ap(R0, [0, 0, sg * DIM.hipW]));
      var Rk = mul(Rh, rz(-(kneeOverride != null ? kneeOverride : (side(p, "k", S) || 0)) * D)), ok = add(oh, ap(Rh, [0, -DIM.thigh, 0]));
      var a = side(p, "a", S), oa2 = add(ok, ap(Rk, [0, -DIM.shin, 0]));
      if (a == null || a === "flat") {
        // keep the foot flat: undo the shin's lean
        var d = ap(Rk, [1, 0, 0]);
        a = -Math.atan2(d[1], d[0]) / D;
      }
      var Ra2 = mul(Rk, rz(a * D));
      F["thigh" + S] = { R: Rh, o: oh }; F["shin" + S] = { R: Rk, o: ok }; F["foot" + S] = { R: Ra2, o: oa2 };
      P["hip" + S] = oh; P["knee" + S] = ok; P["ankle" + S] = oa2;
      P["heel" + S] = add(oa2, ap(Ra2, [-DIM.heel, -DIM.ankleH, 0]));
      P["toe" + S] = add(oa2, ap(Ra2, [DIM.toe, -DIM.ankleH, 0]));
    });
    return { F: F, P: P, R0: R0 };
  }

  /* ---------- two-bone IK for an arm reaching a grip ---------- */
  function armIK(res, S, target, pole) {
    var os = res.P["shoulder" + S], a = DIM.uarm, b = DIM.farm + 0.045;
    var d = sub(target, os), L = Math.min(len(d), a + b - 1e-4), dn = norm(d);
    var cosA = (a * a + L * L - b * b) / (2 * a * L), A = Math.acos(Math.max(-1, Math.min(1, cosA)));
    var pl = sub(pole, scl(dn, dot(pole, dn))); if (len(pl) < 1e-4) pl = [0, -1, 0]; pl = norm(pl);
    var elbow = add(os, add(scl(dn, a * Math.cos(A)), scl(pl, a * Math.sin(A))));
    var hand = add(os, scl(dn, L));
    var inner = scl(pl, -1), Ru = frameAlong(sub(elbow, os), inner), Rf = frameAlong(sub(hand, elbow), inner);
    res.F["uarm" + S] = { R: Ru, o: os }; res.F["farm" + S] = { R: Rf, o: elbow };
    var wrist = add(elbow, scl(norm(sub(hand, elbow)), DIM.farm));
    res.F["hand" + S] = { R: Rf, o: wrist };
    res.P["elbow" + S] = elbow; res.P["wrist" + S] = wrist; res.P["hand" + S] = hand;
  }

  function moveAll(res, dv) {
    var k;
    for (k in res.F) res.F[k].o = add(res.F[k].o, dv);
    for (k in res.P) res.P[k] = add(res.P[k], dv);
  }

  /* ---------- solve a pose: floor contacts, a fixed anchor, a level body ---------- */
  function contactsOf(ex, p) { return p.on || ex.on || ["heelL", "toeL", "heelR", "toeR"]; }
  function lowest(res, list) {
    var m = Infinity;
    list.forEach(function (n) { var y = res.P[n][1] - (RAD[n] || 0); if (y < m) m = y; });
    return m;
  }
  function solve(ex, p, anchor) {
    var lv = p.level || ex.level, res;
    if (lv) {
      // tilt the whole body until both contacts touch the floor together
      var lo = lv.lo, hi = lv.hi, base = p.root || {};
      var gap = function (pitch) {
        var q = Object.assign({}, p, { root: Object.assign({}, base, { pitch: pitch }) });
        var r = fk(q), A = r.P[lv.a][1] - (RAD[lv.a] || 0);
        var bs = [].concat(lv.b), B = null, best = -1;
        bs.forEach(function (n) { var dd = Math.abs(r.P[n][0] - r.P[lv.a][0]); if (dd > best) { best = dd; B = n; } });
        return { r: r, g: A - (r.P[B][1] - (RAD[B] || 0)) };
      };
      var gl = gap(lo).g, out = null;
      for (var i = 0; i < 26; i++) {
        var mid = (lo + hi) / 2, gm = gap(mid);
        out = gm.r;
        if ((gm.g > 0) === (gl > 0)) { lo = mid; gl = gm.g; } else hi = mid;
      }
      res = out;
    } else res = fk(p);
    // hanging from a bar: the body is placed by hand
    if (p.pos) { moveAll(res, p.pos); return res; }
    // onto the floor (or a bench or a step)
    moveAll(res, [0, (p.floor != null ? p.floor : ex.floor || 0) - lowest(res, contactsOf(ex, p)), 0]);
    // keep the anchor where the first frame put it
    var an = ex.fix || "ankleL";
    if (anchor) {
      var cur = res.P[an];
      moveAll(res, [anchor[0] - cur[0], 0, anchor[2] - cur[2]]);
    }
    if (p.lift) moveAll(res, [0, p.lift, 0]);
    return res;
  }

  /* ---------- props: where the bar, dumbbells or kettlebell sit ---------- */
  function placeProps(ex, p, res) {
    var kind = ex.prop, out = { kind: kind };
    if (!kind) return out;
    var up = ap(res.R0, [0, 1, 0]), zAxis = ap(res.R0, [0, 0, 1]);
    var pole = p.pole || ex.pole || [-0.4, -1, 0.5];
    function poleFor(S) { var sg = S === "L" ? 1 : -1; return [pole[0], pole[1], pole[2] * sg]; }
    if (kind === "barbell") {
      var c;
      if (p.bar) c = [p.bar[0], p.bar[1], 0];
      else if (ex.barOn === "back") c = add(res.F.chest.o, ap(res.F.chest.R, [-0.075, DIM.chest - 0.005, 0]));
      else c = scl(add(res.P.handL, res.P.handR), 0.5);
      var half = ex.grip || 0.24;
      if (p.bar || ex.barOn) {
        armIK(res, "L", add(c, scl(zAxis, half)), poleFor("L"));
        armIK(res, "R", add(c, scl(zAxis, -half)), poleFor("R"));
      }
      out.c = c; out.axis = zAxis;
    } else if (kind === "pullbar" || kind === "lowbar") {
      var b = ex._bar, g2 = ex.grip || 0.3;
      armIK(res, "L", [b[0], b[1], g2], poleFor("L"));
      armIK(res, "R", [b[0], b[1], -g2], poleFor("R"));
      out.c = [b[0], b[1], 0]; out.axis = [0, 0, 1];
    } else if (kind === "box") {
      out.c = ex._box;
    } else if (kind === "dumbbells") {
      if (p.db) {
        var zg = p.db[2] != null ? p.db[2] : 0.2;
        armIK(res, "L", [p.db[0], p.db[1], zg], poleFor("L"));
        armIK(res, "R", [p.db[0], p.db[1], -zg], poleFor("R"));
      }
      var ax = p.dbAxis || ex.dbAxis || "x";
      var axisOf = function (S) {
        if (ax === "z") return zAxis;
        if (ax === "arm") return norm(sub(res.P["hand" + S], res.P["elbow" + S]));
        return norm(ap(res.R0, [1, 0, 0]));
      };
      out.L = res.P.handL; out.R = res.P.handR; out.axisL = axisOf("L"); out.axisR = axisOf("R");
    } else if (kind === "kettlebell") {
      var hc;
      if (p.kb) {
        hc = [p.kb[0], p.kb[1], 0];
        armIK(res, "L", add(hc, scl(zAxis, 0.055)), poleFor("L"));
        armIK(res, "R", add(hc, scl(zAxis, -0.055)), poleFor("R"));
      } else hc = scl(add(res.P.handL, res.P.handR), 0.5);
      var dir = (p.kbDir || ex.kbDir) === "arm" ? norm(sub(hc, scl(add(res.P.shoulderL, res.P.shoulderR), 0.5))) : [0, -1, 0];
      out.c = hc; out.dir = dir; out.axis = zAxis;
    }
    return out;
  }

  /* ---------- timeline: keyframes, holds and easing ---------- */
  function ease(t) { return 0.5 - Math.cos(Math.PI * t) / 2; }
  function lerpVal(a, b, t) {
    if (a == null && b == null) return undefined;
    if (a === "flat" || b === "flat") return t < 0.5 ? a : b;
    if (typeof a === "number" || typeof b === "number") return (a || 0) + ((b || 0) - (a || 0)) * t;
    if (Array.isArray(a) || Array.isArray(b)) {
      var A = a || [], B = b || [], n = Math.max(A.length, B.length), o = [];
      for (var i = 0; i < n; i++) o.push((A[i] || 0) + ((B[i] || 0) - (A[i] || 0)) * t);
      return o;
    }
    if (typeof a === "object" || typeof b === "object") {
      var r = {}, k, A2 = a || {}, B2 = b || {};
      for (k in A2) r[k] = lerpVal(A2[k], B2[k], t);
      for (k in B2) if (!(k in r)) r[k] = lerpVal(A2[k], B2[k], t);
      return r;
    }
    return t < 0.5 ? a : b;
  }
  function lerpPose(a, b, t) {
    var o = {}, k;
    for (k in a) o[k] = lerpVal(a[k], b[k], t);
    for (k in b) if (!(k in o)) o[k] = lerpVal(a[k], b[k], t);
    // contact lists, levels and floors switch halfway
    ["on", "level", "floor"].forEach(function (key) { if (a[key] || b[key]) o[key] = t < 0.5 ? a[key] : b[key]; });
    return o;
  }
  // each key: { p: pose, d: seconds to the next key, hold: seconds to stay, effort: 0..1 }
  function timeline(ex) {
    var keys = ex.keys, total = 0;
    keys.forEach(function (k) { total += (k.hold || 0) + (k.d == null ? 1 : k.d); });
    return {
      total: total,
      at: function (time) {
        var t = ((time % total) + total) % total;
        for (var i = 0; i < keys.length; i++) {
          var k = keys[i], h = k.hold || 0, d = k.d == null ? 1 : k.d, nx = keys[(i + 1) % keys.length];
          if (t < h) return { p: k.p, effort: k.effort || 0, moving: 0 };
          t -= h;
          if (t < d) {
            var u = t / d, e = k.lin ? u : ease(u);
            return { p: lerpPose(k.p, nx.p, e), effort: (k.effort || 0) + ((nx.effort || 0) - (k.effort || 0)) * e, moving: Math.sin(Math.PI * u) };
          }
          t -= d;
        }
        return { p: keys[0].p, effort: 0, moving: 0 };
      }
    };
  }

  /* ---------- the public player: pose at a time, with props ---------- */
  var cache = {};
  function player(ex) {
    if (cache[ex.id]) return cache[ex.id];
    var tl = timeline(ex);
    var first = solve(ex, ex.keys[0].p, null), an = ex.fix || "ankleL";
    var anchor = [ex.ax || 0, 0, first.P[an][2]];
    // fixed equipment is placed once, from a reference frame
    var ref = solve(ex, ex.keys[ex.barKey || 0].p, anchor);
    var shMid = scl(add(ref.P.shoulderL, ref.P.shoulderR), 0.5);
    if (ex.prop === "pullbar") ex._bar = [shMid[0] + 0.02, ex.barY || 2.3];
    if (ex.prop === "lowbar") ex._bar = [shMid[0], shMid[1] + 0.6];
    if (ex.prop === "box") ex._box = [(ref.P.heelL[0] + ref.P.toeL[0]) / 2 + 0.02, ex.floor || 0.34, 0];
    if (ex.bench) ex._bench = [(ref.P.head[0] + ref.P.sacrum[0]) / 2 + 0.14, ex.floor || 0.45];
    var pl = {
      ex: ex, total: tl.total,
      at: function (time) {
        var s = tl.at(time), res = solve(ex, s.p, anchor);
        res.props = placeProps(ex, s.p, res);
        res.effort = s.effort; res.moving = s.moving;
        return res;
      }
    };
    cache[ex.id] = pl;
    return pl;
  }

  /* ---------- 2D drawing: the side view, for devices without 3D ---------- */
  function draw2D(g, res, o) {
    var W = o.w, H = o.h, s = o.scale, cx = o.cx, fy = o.fy;
    var X = function (p) { return cx + (p[0] + p[2] * 0.18) * s; }, Y = function (p) { return fy - p[1] * s; };
    var P = res.P, hot = o.hot || {}, accent = o.accent || "#f0b54e";
    // a woman in a sports hijab: emerald top, charcoal joggers, cream hijab
    var TOP = "#16755d", TOPF = "#0d4639", LEG = "#4a4c58", LEGF = "#2a2b33", SCARF = "#e3d5bd", SKIN = "#b07650";
    g.lineCap = "round"; g.lineJoin = "round";
    function bone(a, b, w, col) { g.strokeStyle = col; g.lineWidth = w * s; g.beginPath(); g.moveTo(X(a), Y(a)); g.lineTo(X(b), Y(b)); g.stroke(); }
    function limb(S, far) {
      var c = far ? LEGF : LEG;
      bone(P["hip" + S], P["knee" + S], 0.11, hot.quads && !far ? mix(c, accent, hot.quads) : c);
      bone(P["knee" + S], P["ankle" + S], 0.09, hot.calves && !far ? mix(c, accent, hot.calves) : c);
      bone(P["heel" + S], P["toe" + S], 0.05, far ? "#9c978f" : "#efe9df");
      bone(P["ankle" + S], P["heel" + S], 0.05, far ? "#9c978f" : "#efe9df");
    }
    function arm(S, far) {
      var c = far ? TOPF : TOP;
      bone(P["shoulder" + S], P["elbow" + S], 0.075, hot.delts && !far ? mix(c, accent, hot.delts) : c);
      bone(P["elbow" + S], P["hand" + S], 0.06, c);
      var h = P["hand" + S]; g.fillStyle = far ? "#7a5238" : SKIN; g.beginPath(); g.arc(X(h), Y(h), 0.03 * s, 0, Math.PI * 2); g.fill();
    }
    function mix(a, b, t) {
      var pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
      var r = (pa >> 16) + (((pb >> 16) - (pa >> 16)) * t), gg = ((pa >> 8) & 255) + ((((pb >> 8) & 255) - ((pa >> 8) & 255)) * t), bb = (pa & 255) + (((pb & 255) - (pa & 255)) * t);
      return "rgb(" + (r | 0) + "," + (gg | 0) + "," + (bb | 0) + ")";
    }
    g.clearRect(0, 0, W, H);
    // floor
    g.strokeStyle = "rgba(240,200,120,.18)"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, fy); g.lineTo(W, fy); g.stroke();
    limb("R", true); arm("R", true);
    var torsoC = hot.abs ? mix(TOP, accent, hot.abs) : TOP;
    bone(res.F.pelvis.o, res.F.chest.o, 0.2, torsoC);
    bone(res.F.pelvis.o, res.F.abd.o, 0.22, hot.glutes ? mix(LEG, accent, hot.glutes) : LEG);
    var top = [res.F.neck.o[0], res.F.neck.o[1], res.F.neck.o[2]];
    bone(res.F.chest.o, top, 0.24, hot.chest ? mix(TOP, accent, hot.chest) : TOP);
    // the hijab: over the neck and shoulders, round over the head, the face showing on the side she faces
    bone(top, P.head, 0.12, SCARF);
    var hr = DIM.headR * s;
    g.fillStyle = SCARF; g.beginPath(); g.arc(X(P.head), Y(P.head), hr * 1.08, 0, Math.PI * 2); g.fill();
    var R = res.F.neck.R, fx = R[0], fyv = R[3], fz = R[6];
    var dx = (fx + fz * 0.18), dy = -fyv, dl = Math.sqrt(dx * dx + dy * dy) || 1;
    if (dl > 0.35) {
      dx /= dl; dy /= dl;
      g.fillStyle = SKIN; g.beginPath(); g.ellipse(X(P.head) + dx * hr * 0.42, Y(P.head) + dy * hr * 0.42, hr * 0.52, hr * 0.72, Math.atan2(dy, dx), 0, Math.PI * 2); g.fill();
    }
    limb("L", false); arm("L", false);
    var pr = res.props;
    g.fillStyle = "#1c1a20"; g.strokeStyle = "#e2b65a"; g.lineWidth = 2;
    if (pr && pr.kind === "barbell") { g.beginPath(); g.arc(X(pr.c), Y(pr.c), 0.225 * s, 0, Math.PI * 2); g.fill(); g.stroke(); }
    if (pr && pr.kind === "dumbbells") ["L", "R"].forEach(function (S) { var p = pr[S]; g.beginPath(); g.arc(X(p), Y(p), 0.07 * s, 0, Math.PI * 2); g.fill(); g.stroke(); });
    if (pr && pr.kind === "kettlebell") { var kc = add(pr.c, scl(pr.dir, 0.13)); g.beginPath(); g.arc(X(kc), Y(kc), 0.1 * s, 0, Math.PI * 2); g.fill(); g.stroke(); }
  }

  window.PTRig = { DIM: DIM, fk: fk, solve: solve, player: player, draw2D: draw2D, v: { add: add, sub: sub, scl: scl, norm: norm, cross: cross, dot: dot, len: len } };
})();
