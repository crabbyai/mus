/* ============================================================
   TRAINING — the exercise library.
   Each exercise: what it is, the muscles it works, coaching cues,
   easier/harder versions, and the keyframes the figure performs
   (see rig.js for how the angles are read).
   ============================================================ */
(function () {
  "use strict";
  var ARMS = { s: [6, 9, 0], e: 8 };
  function P(o) { var p = {}, k; for (k in ARMS) p[k] = ARMS[k]; for (k in o) p[k] = o[k]; return p; }
  var STAND = P({});
  
  var EX = [
    /* ---------------- squat ---------------- */
    { id: "squat", name: "Bodyweight squat", pattern: "squat", slot: ["squat"], equip: ["none"], lvl: 1, view: "3q",
      m: { p: ["quads", "glutes"], s: ["hams", "abs", "calves"] },
      cues: ["Feet shoulder-width, toes turned out a little", "Sit between your heels, knees track over your toes", "Chest proud, stand up by pushing the floor away"],
      avoid: ["Heels lifting off the floor", "Knees caving inwards"],
      easier: "Squat to a chair", harder: "Goblet squat",
      keys: [
        { p: P({ s: [88, 9, 0], e: 4 }), d: 1.15, hold: 0.35 },
        { p: { root: { pitch: -36 }, h: [126, 8, 6], k: 120, s: [124, 9, 0], e: 4, neck: [-22] }, d: 0.95, hold: 0.18, effort: 1 }
      ] },
    { id: "goblet", name: "Goblet squat", pattern: "squat", slot: ["squat"], equip: ["kettlebell", "dumbbell"], lvl: 1, view: "3q", prop: "kettlebell", pole: [0.1, -1, 0.35],
      m: { p: ["quads", "glutes"], s: ["abs", "upperback", "hams"] },
      cues: ["Hold the bell by its horns, tight to your chest", "Elbows go inside your knees at the bottom", "Drive up through the whole foot"],
      avoid: ["Letting the weight pull you forward", "Bouncing out of the bottom"],
      easier: "Bodyweight squat", harder: "Barbell back squat",
      keys: [
        { p: P({ kb: [0.2, 1.24] }), d: 1.2, hold: 0.35 },
        { p: { root: { pitch: -24 }, h: [116, 12, 8], k: 118, kb: [0.19, 0.84], neck: [-12] }, d: 1.0, hold: 0.15, effort: 1 }
      ] },
    { id: "backsquat", name: "Barbell back squat", pattern: "squat", slot: ["squat"], equip: ["barbell"], lvl: 2, view: "3q", prop: "barbell", barOn: "back", grip: 0.42, pole: [-0.55, -1, 0.15],
      m: { p: ["quads", "glutes"], s: ["hams", "lowback", "abs", "upperback"] },
      cues: ["Bar on your upper back, not your neck", "Brace your stomach before each rep", "Hips and chest rise together"],
      avoid: ["Rounding your lower back at the bottom", "Letting the knees collapse in"],
      easier: "Goblet squat", harder: "Pause squat (2 seconds at the bottom)",
      keys: [
        { p: { s: [0, 0, 0] }, d: 1.25, hold: 0.4 },
        { p: { root: { pitch: -40 }, h: [124, 10, 8], k: 116, neck: [-24] }, d: 1.05, hold: 0.12, effort: 1 }
      ] },
    { id: "calf", name: "Standing calf raise", pattern: "lower", slot: ["calves"], equip: ["none", "dumbbell"], lvl: 1, view: "side", on: ["toeL", "toeR"],
      m: { p: ["calves"], s: [] },
      cues: ["Rise as high as you can onto the balls of your feet", "Pause at the top for a second", "Lower slowly, all the way down"],
      avoid: ["Bouncing", "Rolling onto the outside of the foot"],
      easier: "Hold a wall for balance", harder: "Single-leg calf raise",
      keys: [
        { p: P({ a: 0 }), d: 0.8, hold: 0.2 },
        { p: P({ a: -38 }), d: 1.1, hold: 0.6, effort: 1 }
      ] },

    /* ---------------- hinge ---------------- */
    { id: "rdl", name: "Romanian deadlift", pattern: "hinge", slot: ["hinge"], equip: ["dumbbell", "barbell", "kettlebell"], lvl: 1, view: "side", prop: "dumbbells", pole: [-1, 0, 0.3],
      m: { p: ["hams", "glutes"], s: ["lowback", "upperback", "forearms"] },
      cues: ["Soft knees, push your hips back like closing a car door", "Weights slide down your thighs", "Stop when you feel the hamstrings stretch, then squeeze up"],
      avoid: ["Rounding your back to reach lower", "Turning it into a squat"],
      easier: "Hip hinge with a broomstick on your back", harder: "Single-leg Romanian deadlift",
      keys: [
        { p: { db: [0.07, 0.86, 0.16], neck: [0] }, d: 1.3, hold: 0.3 },
        { p: { root: { pitch: -60 }, h: [88, 0, 0], k: 26, db: [0.16, 0.52, 0.15], neck: [-28] }, d: 1.0, hold: 0.15, effort: 1 }
      ] },
    { id: "deadlift", name: "Deadlift", pattern: "hinge", slot: ["hinge"], equip: ["barbell"], lvl: 2, view: "side", prop: "barbell", grip: 0.25, pole: [-1, 0, 0.2],
      m: { p: ["glutes", "hams", "lowback"], s: ["quads", "upperback", "lats", "forearms"] },
      cues: ["Bar over the middle of your foot, shins touch it", "Pull the slack out of the bar, then push the floor away", "Stand tall, then lower with control"],
      avoid: ["Jerking the bar off the floor", "Leaning back at the top"],
      easier: "Romanian deadlift", harder: "Deficit or pause deadlift",
      keys: [
        { p: { root: { pitch: -60 }, h: [132, 10, 6], k: 86, bar: [0.07, 0.235], neck: [-32] }, d: 0.7, hold: 0.45, effort: 1 },
        { p: { root: { pitch: -40 }, h: [80, 8, 4], k: 40, bar: [0.07, 0.52], neck: [-22] }, d: 0.55, effort: 1 },
        { p: { bar: [0.07, 0.84] }, d: 0.7, hold: 0.45 },
        { p: { root: { pitch: -42 }, h: [84, 8, 4], k: 42, bar: [0.07, 0.52], neck: [-22] }, d: 0.6 }
      ] },
    { id: "swing", name: "Kettlebell swing", pattern: "hinge", slot: ["hinge", "power"], equip: ["kettlebell"], lvl: 2, view: "side", prop: "kettlebell", kbDir: "arm", pole: [0, -1, 0.2],
      m: { p: ["glutes", "hams"], s: ["lowback", "abs", "delts", "forearms"] },
      cues: ["Hike the bell back high between your thighs", "Snap your hips forward, the arms just guide it", "Stand tall and squeeze your glutes at the top"],
      avoid: ["Lifting the bell with your arms", "Squatting instead of hinging"],
      easier: "Kettlebell deadlift", harder: "Single-arm swing",
      keys: [
        { p: { root: { pitch: -58 }, h: [86, 10, 0], k: 26, kb: [-0.03, 0.6], neck: [-28] }, d: 0.32, effort: 1 },
        { p: { root: { pitch: -6 }, h: [8, 6, 0], k: 4, kb: [0.42, 0.82] }, d: 0.3, effort: 0.6 },
        { p: { root: { pitch: 2 }, kb: [0.6, 1.34] }, d: 0.32, hold: 0.06 },
        { p: { root: { pitch: -6 }, h: [8, 6, 0], k: 4, kb: [0.42, 0.82] }, d: 0.3 }
      ] },
    { id: "bridge", name: "Glute bridge", pattern: "hinge", slot: ["hinge", "core"], equip: ["none"], lvl: 1, view: "side", on: ["backTop", "sacrum", "heelL", "toeL", "heelR", "toeR"],
      m: { p: ["glutes"], s: ["hams", "abs"] },
      cues: ["Feet flat, heels a hand's length from your hips", "Press through your heels and lift until knees, hips and shoulders line up", "Squeeze at the top for a second"],
      avoid: ["Arching your lower back to get higher", "Pushing through your toes"],
      easier: "Smaller range of motion", harder: "Single-leg bridge or hip thrust",
      keys: [
        { p: { root: { pitch: 90 }, h: [46, 8, 0], k: 104, s: [2, 10, 0], e: 0, on: ["backTop", "sacrum", "heelL", "toeL"] }, d: 0.9, hold: 0.3 },
        { p: { root: { pitch: 112 }, h: [0, 8, 0], k: 98, s: [-22, 10, 0], e: 0, on: ["backTop", "heelL", "toeL"], level: { a: "backTop", b: ["heelL"], lo: 95, hi: 140 } }, d: 1.0, hold: 0.7, effort: 1 }
      ] },

    /* ---------------- lunge ---------------- */
    { id: "lunge", name: "Reverse lunge", pattern: "lunge", slot: ["lunge"], equip: ["none", "dumbbell"], lvl: 1, view: "side", on: ["heelL", "toeL", "toeR"],
      m: { p: ["quads", "glutes"], s: ["hams", "calves", "abs"] },
      cues: ["Step back long, lower the back knee towards the floor", "Front shin stays close to vertical", "Push through the front heel to come back up"],
      avoid: ["Front knee shooting past the toes with the heel lifting", "Short, choppy steps"],
      easier: "Split squat holding a wall", harder: "Walking lunges with dumbbells",
      keys: [
        { p: P({}), d: 1.0, hold: 0.3 },
        { p: { root: { pitch: -8 }, hL: [96, 6, 0], kL: 92, hR: [-14, 6, 0], kR: 96, aR: 30, s: [14, 9, 0], e: 10 }, d: 0.9, hold: 0.2, effort: 1 }
      ] },
    { id: "splitsquat", name: "Split squat", pattern: "lunge", slot: ["lunge"], equip: ["none", "dumbbell"], lvl: 1, view: "side", on: ["heelL", "toeL", "toeR"], prop: "dumbbells", dbAxis: "x",
      m: { p: ["quads", "glutes"], s: ["hams", "calves", "forearms"] },
      cues: ["Long stance, back heel up", "Drop straight down like an elevator", "Keep your weight on the front foot"],
      avoid: ["Leaning far forward", "Back knee slamming the floor"],
      easier: "Shorter range, hands on a wall", harder: "Rear-foot elevated split squat",
      keys: [
        { p: { hL: [26, 6, 0], kL: 4, hR: [-26, 6, 0], kR: 6, aR: 46, s: [2, 10, 0], e: 6 }, d: 1.1, hold: 0.25 },
        { p: { root: { pitch: -6 }, hL: [94, 6, 0], kL: 92, hR: [-12, 6, 0], kR: 98, aR: 32, s: [8, 10, 0], e: 6 }, d: 0.95, hold: 0.15, effort: 1 }
      ] },
    { id: "stepup", name: "Step-up", pattern: "lunge", slot: ["lunge"], equip: ["box"], lvl: 1, view: "side", prop: "box", floor: 0.34, on: ["heelL", "toeL"],
      m: { p: ["quads", "glutes"], s: ["calves", "hams"] },
      cues: ["Whole foot on the step", "Drive through the top leg, not a push from the bottom foot", "Lower slowly"],
      avoid: ["Pushing off the back toes", "A step so high your hips tuck under"],
      easier: "A lower step", harder: "Hold dumbbells, or a higher step",
      keys: [
        { p: { root: { pitch: -16 }, hL: [90, 6, 0], kL: 86, hR: [4, 6, 0], kR: 24, aR: -34, s: [20, 9, 0], e: 14 }, d: 1.0, hold: 0.2 },
        { p: { root: { pitch: -4 }, hL: [4, 6, 0], kL: 0, hR: [96, 6, 0], kR: 98, aR: 0, s: [-6, 9, 0], e: 20 }, d: 1.0, hold: 0.35, effort: 1 }
      ] },

    /* ---------------- push ---------------- */
    { id: "pushup", name: "Push-up", pattern: "push", slot: ["hpush"], equip: ["none"], lvl: 1, view: "3q", fix: "toeL", ax: -0.62,
      on: ["handL", "handR", "toeL", "toeR"], level: { a: "handL", b: ["toeL"], lo: -118, hi: -48 },
      m: { p: ["chest", "triceps"], s: ["delts", "abs"] },
      cues: ["Hands just wider than your shoulders", "Body in one straight line, squeeze glutes and stomach", "Lower your chest to a fist's height from the floor"],
      avoid: ["Hips sagging", "Elbows flared straight out to the sides"],
      easier: "Hands on a bench or wall", harder: "Feet elevated or a slow 3-second lower",
      keys: [
        { p: { s: [76, 22, 0], e: 0, a: 0, neck: [6] }, d: 1.0, hold: 0.2 },
        { p: { s: [4, 42, 0], e: 92, a: 0, neck: [6] }, d: 0.8, hold: 0.1, effort: 1 }
      ] },
    { id: "bench", name: "Dumbbell bench press", pattern: "push", slot: ["hpush"], equip: ["dumbbell", "bench"], lvl: 1, view: "3q", prop: "dumbbells", dbAxis: "z", bench: true,
      floor: 0.45, on: ["backTop", "sacrum"],
      m: { p: ["chest", "triceps"], s: ["delts"] },
      cues: ["Feet planted, shoulder blades pinched together", "Lower until the dumbbells are level with your chest", "Press up and slightly in"],
      avoid: ["Bouncing the weights", "Elbows at 90° to your body"],
      easier: "Push-up", harder: "Barbell bench press",
      keys: [
        { p: { root: { pitch: 90 }, h: [-8, 10, 0], k: 86, s: [88, 8, 0], e: 0 }, d: 1.2, hold: 0.25 },
        { p: { root: { pitch: 90 }, h: [-8, 10, 0], k: 86, s: [-18, 70, 0], e: 98 }, d: 0.9, hold: 0.1, effort: 1 }
      ] },
    { id: "ohp", name: "Dumbbell shoulder press", pattern: "push", slot: ["vpush"], equip: ["dumbbell"], lvl: 1, view: "front", prop: "dumbbells", dbAxis: "z",
      m: { p: ["delts", "triceps"], s: ["upperback", "abs"] },
      cues: ["Start with the weights at shoulder height, palms forward", "Brace and press straight up", "Finish with your biceps by your ears"],
      avoid: ["Leaning back to push the weight up", "Shrugging your shoulders"],
      easier: "Seated, or one arm at a time", harder: "Barbell overhead press",
      keys: [
        { p: { s: [14, 78, 90], e: 104 }, d: 0.9, hold: 0.2 },
        { p: { s: [8, 168, 90], e: 6 }, d: 1.1, hold: 0.2, effort: 1 }
      ] },
    { id: "lateral", name: "Lateral raise", pattern: "push", slot: ["arms", "vpush"], equip: ["dumbbell"], lvl: 1, view: "front", prop: "dumbbells", dbAxis: "x",
      m: { p: ["delts"], s: ["upperback"] },
      cues: ["Slight bend in the elbows", "Lift out to the sides to shoulder height", "Lower slowly, don't drop"],
      avoid: ["Swinging the body", "Lifting above shoulder height with heavy weights"],
      easier: "Lighter weights, one arm", harder: "Slow 3-second lowering",
      keys: [
        { p: { s: [10, 12, 0], e: 14 }, d: 0.9, hold: 0.15 },
        { p: { s: [16, 86, 0], e: 14 }, d: 1.2, hold: 0.25, effort: 1 }
      ] },

    /* ---------------- pull ---------------- */
    { id: "row", name: "Dumbbell bent-over row", pattern: "pull", slot: ["hpull"], equip: ["dumbbell"], lvl: 1, view: "side", prop: "dumbbells", dbAxis: "x",
      m: { p: ["upperback", "lats"], s: ["biceps", "reardelts", "lowback", "forearms"] },
      cues: ["Hinge forward with a flat back", "Pull your elbows back towards your hips", "Squeeze your shoulder blades, then lower slowly"],
      avoid: ["Jerking with your back", "Shrugging up to your ears"],
      easier: "Chest-supported row on a bench", harder: "Pause one second at the top",
      keys: [
        { p: { root: { pitch: -50 }, h: [70, 8, 0], k: 22, s: [48, 10, 0], e: 4, neck: [-24] }, d: 0.8, hold: 0.25 },
        { p: { root: { pitch: -50 }, h: [70, 8, 0], k: 22, s: [-34, 18, 0], e: 82, neck: [-24] }, d: 1.0, hold: 0.25, effort: 1 }
      ] },
    { id: "pullup", name: "Pull-up", pattern: "pull", slot: ["vpull"], equip: ["bar"], lvl: 3, view: "3q", prop: "pullbar", barY: 2.3, grip: 0.36, pole: [0, -1, 1], on: [],
      m: { p: ["lats", "upperback"], s: ["biceps", "forearms", "abs"] },
      cues: ["Grip just wider than your shoulders", "Start each rep from a dead hang, shoulders pulled down", "Pull your chest towards the bar"],
      avoid: ["Kicking or swinging", "Half reps that never reach straight arms"],
      easier: "Band-assisted pull-up or slow negatives", harder: "Weighted pull-up",
      keys: [
        { p: { pos: [0, 1.17, 0], root: { pitch: 4 }, h: [10, 4, 0], k: 34 }, d: 1.1, hold: 0.25 },
        { p: { pos: [0.04, 1.62, 0], root: { pitch: 10 }, h: [20, 4, 0], k: 38, neck: [-12] }, d: 1.1, hold: 0.25, effort: 1 }
      ] },
    { id: "invrow", name: "Inverted row", pattern: "pull", slot: ["hpull", "vpull"], equip: ["none", "bar"], lvl: 1, view: "3q", prop: "lowbar", grip: 0.3, pole: [0, -0.2, 1], fix: "heelL", ax: 0.55,
      on: ["heelL", "heelR"], barKey: 0,
      m: { p: ["upperback", "lats"], s: ["biceps", "abs", "reardelts"] },
      cues: ["A sturdy table edge or low bar, body straight like a plank", "Pull your chest to the bar", "Lower until your arms are straight"],
      avoid: ["Hips dropping", "Chin poking forward"],
      easier: "Bend your knees, feet closer", harder: "Feet raised on a chair",
      keys: [
        { p: { root: { pitch: 78 }, a: 18, neck: [8] }, d: 1.0, hold: 0.2 },
        { p: { root: { pitch: 62 }, a: 18, neck: [8] }, d: 1.0, hold: 0.3, effort: 1 }
      ] },
    { id: "curl", name: "Dumbbell curl", pattern: "pull", slot: ["arms"], equip: ["dumbbell"], lvl: 1, view: "3q", prop: "dumbbells", dbAxis: "z",
      m: { p: ["biceps"], s: ["forearms"] },
      cues: ["Elbows pinned by your sides", "Curl up, palms facing you at the top", "Lower all the way, slowly"],
      avoid: ["Swinging the body", "Elbows drifting forward"],
      easier: "One arm at a time", harder: "Slow 3-second lowering",
      keys: [
        { p: { s: [4, 8, 0], e: 6 }, d: 0.9, hold: 0.15 },
        { p: { s: [10, 8, 0], e: 138 }, d: 1.1, hold: 0.2, effort: 1 }
      ] },

    /* ---------------- core ---------------- */
    { id: "plank", name: "Forearm plank", pattern: "core", slot: ["core"], equip: ["none"], lvl: 1, view: "3q", fix: "toeL", ax: -0.62,
      on: ["elbowL", "elbowR", "toeL", "toeR"], level: { a: "elbowL", b: ["toeL"], lo: -118, hi: -60 },
      m: { p: ["abs"], s: ["obliques", "delts", "glutes", "quads"] },
      cues: ["Elbows under your shoulders", "Squeeze glutes, pull ribs down", "Breathe slowly, don't hold your breath"],
      avoid: ["Hips sagging or piking up", "Looking up and straining the neck"],
      easier: "Knees down", harder: "Lift one foot or reach one arm forward",
      keys: [
        { p: { s: [86, 14, 0], e: 92, a: 0, spine: [0] }, d: 1.6, effort: 0.7 },
        { p: { s: [86, 14, 0], e: 92, a: 0, spine: [3] }, d: 1.6, effort: 0.7 }
      ] },
    { id: "sideplank", name: "Side plank", pattern: "core", slot: ["core"], equip: ["none"], lvl: 2, view: "front", fix: "ankleR", ax: -0.6,
      on: ["elbowR", "ankleR"], level: { a: "elbowR", b: ["ankleR"], lo: -118, hi: -58 },
      m: { p: ["obliques"], s: ["abs", "glutes", "delts"] },
      cues: ["Elbow under your shoulder, feet stacked", "Lift your hips into a straight line", "Reach the top arm to the ceiling"],
      avoid: ["Hips sinking back", "Rolling forwards"],
      easier: "Bottom knee down", harder: "Lift the top leg",
      keys: [
        { p: { root: { pre: -90 }, sR: [0, 90, 0], eR: 90, sL: [0, 168, 0], eL: 0, a: 0, hL: [0, 2, 0], hR: [0, 2, 0] }, d: 1.6, effort: 0.7 },
        { p: { root: { pre: -90 }, sR: [0, 90, 0], eR: 90, sL: [0, 172, 0], eL: 0, a: 0, hL: [0, 2, 0], hR: [0, 2, 0], spine: [0, 3, 0] }, d: 1.6, effort: 0.7 }
      ] },
    { id: "deadbug", name: "Dead bug", pattern: "core", slot: ["core"], equip: ["none"], lvl: 1, view: "3q", fix: "sacrum", ax: 0,
      on: ["backTop", "sacrum"],
      m: { p: ["abs"], s: ["obliques", "hipflex"] },
      cues: ["Lower back pressed gently into the floor", "Reach one arm back and the opposite leg out", "Move slowly and breathe out as you reach"],
      avoid: ["Back arching off the floor", "Rushing"],
      easier: "Move only the legs", harder: "Hold a light weight in your hands",
      keys: [
        { p: { root: { pitch: 90 }, s: [90, 6, 0], e: 0, h: [90, 6, 0], k: 90, a: 0 }, d: 0.9, hold: 0.15 },
        { p: { root: { pitch: 90 }, sL: [170, 6, 0], sR: [90, 6, 0], e: 0, hL: [90, 6, 0], kL: 90, hR: [16, 6, 0], kR: 4, a: 0 }, d: 0.9, hold: 0.3, effort: 1 },
        { p: { root: { pitch: 90 }, s: [90, 6, 0], e: 0, h: [90, 6, 0], k: 90, a: 0 }, d: 0.9, hold: 0.15 },
        { p: { root: { pitch: 90 }, sR: [170, 6, 0], sL: [90, 6, 0], e: 0, hR: [90, 6, 0], kR: 90, hL: [16, 6, 0], kL: 4, a: 0 }, d: 0.9, hold: 0.3, effort: 1 }
      ] },
    { id: "birddog", name: "Bird dog", pattern: "core", slot: ["core", "mobility"], equip: ["none"], lvl: 1, view: "3q", fix: "kneeL", ax: -0.3,
      on: ["handL", "handR", "kneeL", "kneeR"], level: { a: "handL", b: ["kneeL"], lo: -120, hi: -60 },
      m: { p: ["lowback", "glutes"], s: ["abs", "delts"] },
      cues: ["Hands under shoulders, knees under hips", "Reach one arm forward and the opposite leg back", "Keep your hips level, like balancing a cup on your back"],
      avoid: ["Arching the back as the leg lifts", "Twisting the hips open"],
      easier: "Move just a leg, or just an arm", harder: "Touch elbow to knee between reps",
      keys: [
        { p: { s: [88, 4, 0], e: 0, h: [90, 4, 0], k: 90, a: -92 }, d: 0.9, hold: 0.15 },
        { p: { sR: [176, 4, 0], sL: [88, 4, 0], e: 0, hL: [4, 4, 0], kL: 4, hR: [90, 4, 0], kR: 90, a: -92, on: ["handL", "kneeR"], level: { a: "handL", b: ["kneeR"], lo: -120, hi: -60 } }, d: 0.9, hold: 0.45, effort: 1 },
        { p: { s: [88, 4, 0], e: 0, h: [90, 4, 0], k: 90, a: -92 }, d: 0.9, hold: 0.15 },
        { p: { sL: [176, 4, 0], sR: [88, 4, 0], e: 0, hR: [4, 4, 0], kR: 4, hL: [90, 4, 0], kL: 90, a: -92, on: ["handR", "kneeL"], level: { a: "handR", b: ["kneeL"], lo: -120, hi: -60 } }, d: 0.9, hold: 0.45, effort: 1 }
      ] },

    /* ---------------- conditioning & carries ---------------- */
    { id: "climber", name: "Mountain climber", pattern: "conditioning", slot: ["conditioning", "core"], equip: ["none"], lvl: 2, view: "3q", fix: "handL", ax: 0.35,
      on: ["handL", "handR", "toeL", "toeR"], level: { a: "handL", b: ["toeL", "toeR"], lo: -118, hi: -48 },
      m: { p: ["abs", "hipflex"], s: ["delts", "quads", "chest"] },
      cues: ["Start in a strong push-up position", "Drive one knee towards your chest, then switch", "Keep your hips low and shoulders over your hands"],
      avoid: ["Bouncing the hips up high", "Hands creeping forward"],
      easier: "Slow, stepping the feet in", harder: "Faster, for time",
      keys: [
        { p: { s: [78, 16, 0], e: 0, hL: [86, 4, 0], kL: 104, hR: [0, 4, 0], kR: 0, a: 0 }, d: 0.32, effort: 1 },
        { p: { s: [78, 16, 0], e: 0, hR: [86, 4, 0], kR: 104, hL: [0, 4, 0], kL: 0, a: 0 }, d: 0.32, effort: 1 }
      ] },
    { id: "jacks", name: "Jumping jacks", pattern: "conditioning", slot: ["conditioning", "warmup"], equip: ["none"], lvl: 1, view: "front", fix: "pelvis",
      m: { p: ["calves", "delts"], s: ["quads", "glutes"] },
      cues: ["Land softly on the balls of your feet", "Arms and legs move together", "Keep a steady rhythm and breathe"],
      avoid: ["Landing flat-footed and stiff-legged"],
      easier: "Step-jacks, one foot at a time", harder: "Seal jacks or star jumps",
      keys: [
        { p: { s: [4, 12, 0], e: 8, h: [0, 2, 0], k: 6, lift: 0 }, d: 0.24, lin: true },
        { p: { s: [4, 90, 0], e: 8, h: [0, 10, 0], k: 2, lift: 0.08 }, d: 0.24, lin: true },
        { p: { s: [4, 170, 0], e: 4, h: [0, 15, 0], k: 6, lift: 0 }, d: 0.24, lin: true },
        { p: { s: [4, 90, 0], e: 8, h: [0, 10, 0], k: 2, lift: 0.08 }, d: 0.24, lin: true }
      ] },
    { id: "carry", name: "Farmer's carry", pattern: "carry", slot: ["carry", "conditioning"], equip: ["dumbbell", "kettlebell"], lvl: 1, view: "3q", prop: "dumbbells", dbAxis: "x", walk: true, fix: "pelvis",
      m: { p: ["forearms", "upperback"], s: ["abs", "obliques", "glutes", "calves"] },
      cues: ["Heavy weights at your sides, stand tall", "Shoulders down and back", "Short, quick steps"],
      avoid: ["Leaning to one side", "Letting the shoulders round forward"],
      easier: "Lighter weights, shorter walks", harder: "Heavier, or one side only (suitcase carry)",
      keys: [
        { p: { hL: [22, 3, 0], kL: 8, hR: [-14, 3, 0], kR: 14, s: [0, 12, 0], e: 4 }, d: 0.36, lin: true },
        { p: { hL: [2, 3, 0], kL: 4, hR: [8, 3, 0], kR: 40, s: [0, 12, 0], e: 4, lift: 0.02 }, d: 0.36, lin: true },
        { p: { hR: [22, 3, 0], kR: 8, hL: [-14, 3, 0], kL: 14, s: [0, 12, 0], e: 4 }, d: 0.36, lin: true },
        { p: { hR: [2, 3, 0], kR: 4, hL: [8, 3, 0], kL: 40, s: [0, 12, 0], e: 4, lift: 0.02 }, d: 0.36, lin: true }
      ] },
    { id: "walk", name: "Brisk walking", pattern: "conditioning", slot: ["walk", "conditioning", "warmup"], equip: ["none"], lvl: 1, view: "3q", walk: true, fix: "pelvis",
      m: { p: ["calves", "glutes"], s: ["quads", "hams", "abs"] },
      cues: ["Walk tall, eyes ahead", "Swing your arms naturally", "Pace where you can talk, but not sing"],
      avoid: ["Overstriding and slapping the heels down"],
      easier: "Shorter walks, more often", harder: "Hills, stairs or a weighted backpack",
      keys: [
        { p: { hL: [24, 3, 0], kL: 6, hR: [-16, 3, 0], kR: 16, sL: [-24, 8, 0], sR: [30, 8, 0], e: 24 }, d: 0.3, lin: true },
        { p: { hL: [2, 3, 0], kL: 4, hR: [8, 3, 0], kR: 46, sL: [2, 8, 0], sR: [2, 8, 0], e: 18, lift: 0.02 }, d: 0.3, lin: true },
        { p: { hR: [24, 3, 0], kR: 6, hL: [-16, 3, 0], kL: 16, sR: [-24, 8, 0], sL: [30, 8, 0], e: 24 }, d: 0.3, lin: true },
        { p: { hR: [2, 3, 0], kR: 4, hL: [8, 3, 0], kL: 46, sL: [2, 8, 0], sR: [2, 8, 0], e: 18, lift: 0.02 }, d: 0.3, lin: true }
      ] },

    /* ---------------- mobility ---------------- */
    { id: "catcow", name: "Cat-cow", pattern: "mobility", slot: ["mobility", "warmup"], equip: ["none"], lvl: 1, view: "side", fix: "kneeL", ax: -0.3,
      on: ["handL", "handR", "kneeL", "kneeR"], level: { a: "handL", b: ["kneeL"], lo: -120, hi: -60 },
      m: { p: ["lowback", "abs"], s: [] },
      cues: ["On hands and knees", "Round your back up as you breathe out", "Let your belly drop and look forward as you breathe in"],
      avoid: ["Forcing the range", "Moving only the neck"],
      easier: "Smaller movement", harder: "Pause at each end",
      keys: [
        { p: { s: [92, 4, 0], e: 0, h: [0, 4, 0], legsWorld: [0, -90], a: -92, spine: [26], neck: [24] }, d: 1.5, hold: 0.3 },
        { p: { s: [86, 4, 0], e: 0, h: [0, 4, 0], legsWorld: [0, -90], a: -92, spine: [-22], neck: [-24] }, d: 1.5, hold: 0.3 }
      ] },
    { id: "hipflexor", name: "Half-kneeling hip flexor stretch", pattern: "mobility", slot: ["mobility"], equip: ["none"], lvl: 1, view: "side", on: ["heelL", "toeL", "kneeR"],
      m: { p: ["hipflex"], s: ["quads"] },
      cues: ["One knee down, front foot flat", "Tuck your tailbone under and squeeze the back glute", "Shift forward gently until you feel the front of the hip stretch"],
      avoid: ["Arching the lower back", "Bouncing"],
      easier: "Cushion under the knee", harder: "Reach the same-side arm overhead",
      keys: [
        { p: { hL: [92, 6, 0], kL: 90, hR: [-4, 6, 0], kR: 92, aR: -70, s: [10, 9, 0], e: 20 }, d: 2.0, hold: 0.6 },
        { p: { hL: [96, 6, 0], kL: 124, hR: [-24, 6, 0], kR: 92, aR: -70, sR: [176, 12, 0], sL: [10, 9, 0], e: 4, spine: [-6] }, d: 2.0, hold: 1.4, effort: 0.6 }
      ] }
  ];

  var MUSCLES = {
    quads: "Quads", glutes: "Glutes", hams: "Hamstrings", calves: "Calves", abs: "Abs", obliques: "Obliques",
    lowback: "Lower back", chest: "Chest", lats: "Lats", upperback: "Upper back", delts: "Shoulders",
    reardelts: "Rear shoulders", triceps: "Triceps", biceps: "Biceps", forearms: "Grip & forearms", hipflex: "Hip flexors"
  };
  var EQUIP = { none: "No equipment", dumbbell: "Dumbbells", kettlebell: "Kettlebell", barbell: "Barbell", bench: "Bench", bar: "Pull-up bar", box: "Step or box" };
  var PATTERNS = { squat: "Squat", hinge: "Hinge", lunge: "Lunge", push: "Push", pull: "Pull", core: "Core", conditioning: "Cardio", carry: "Carry", lower: "Lower body", mobility: "Mobility" };
  window.PT_EX = EX; window.PT_MUSCLES = MUSCLES; window.PT_EQUIP = EQUIP; window.PT_PATTERNS = PATTERNS;
  window.PT_EXBY = {}; EX.forEach(function (e) { window.PT_EXBY[e.id] = e; });
})();
