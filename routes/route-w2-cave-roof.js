// Graded 5.12 on 2026-12-26 by the test climber (js/grader.js), so all climbs are graded the same way.
// Regraded to 5.11 on 2026-12-22 (Amy): difficulty = stamina + 20 x (10 - average position score) + 3 x average wall angle.
// Route data for "Cave Roof", graded 5.10 (was 5.11; Amy regraded after the climbs got longer) (step 39), in World 2.
// A straight start, a 45 degree steep overhang (+3 drain, -4 position),
// a 30 degree overhang, then straight, then (Amy: 5 longer) a second roof at
// 40 degrees and straight to the top. Big jugs and pockets on the steep parts.

export const caveRoof = {
  id: "cave-roof",
  name: "Cave Roof",
  grade: "5.12",
  difficulty: 573, // the grading score, from the test climber in js/grader.js (2026-12-26)
  holdColor: "gold",

  // The wall's panels, from the bottom up (see js/wall.js).
  // angle 0 = straight, below 0 = slab (leans back), above 0 = overhang.
  wallPanels: [
    { height: 3, angle: 0 },
    { height: 2, angle: 45 },
    { height: 2, angle: 30 },
    { height: 3, angle: 0 },
    { height: 2, angle: 40 },
    { height: 3, angle: 0 }
  ],

  // Which hold each limb starts on.
  startPositions: {
    leftFoot: "h1",
    rightFoot: "h2",
    leftHand: "h3",
    rightHand: "h4"
  },

  holds: [
    { id: "h1", kind: "start", type: "jug", x: -0.5, y: 0.4 },
    { id: "h2", kind: "start", type: "pocket", x: 0.4, y: 0.5 },
    { id: "h3", kind: "start", type: "jug", x: -0.3, y: 1.4 },
    { id: "h4", kind: "start", type: "pocket", x: 0.5, y: 1.5 },
    { id: "h5", kind: "normal", type: "jug", x: 0.0, y: 2.3 },
    { id: "h6", kind: "normal", type: "jug", x: -0.5, y: 2.9 },
    { id: "h7", kind: "normal", type: "jug", x: 0.4, y: 3.5 },
    { id: "h8", kind: "normal", type: "jug", x: -0.3, y: 4.2 },
    { id: "h9", kind: "normal", type: "pocket", x: 0.5, y: 4.9 },
    { id: "h10", kind: "normal", type: "jug", x: -0.4, y: 5.5 },
    { id: "h11", kind: "normal", type: "jug", x: 0.2, y: 6.2 },
    { id: "h12", kind: "normal", type: "jug", x: 0.6, y: 6.8 },
    { id: "h13", kind: "normal", type: "jug", x: -0.3, y: 7.6 },
    { id: "h14", kind: "normal", type: "pocket", x: 0.4, y: 8.4 },
    { id: "h15", kind: "normal", type: "jug", x: 0.0, y: 9.4 },
    { id: "h16", kind: "normal", type: "pocket", x: 0.5, y: 9.9 },
    { id: "h17", kind: "normal", type: "jug", x: -0.4, y: 10.5 },
    { id: "h18", kind: "normal", type: "jug", x: 0.2, y: 11.2 },
    { id: "h19", kind: "normal", type: "jug", x: 0.6, y: 11.8 },
    { id: "h20", kind: "normal", type: "jug", x: -0.3, y: 12.6 },
    { id: "h21", kind: "normal", type: "pocket", x: 0.4, y: 13.4 },
    { id: "h22", kind: "finish", type: "jug", x: 0.0, y: 14.4 }
  ]
};
