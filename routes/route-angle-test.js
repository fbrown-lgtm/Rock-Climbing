// Graded 5.5 on 2026-12-31 by the test climber (js/grader.js), so all climbs are graded the same way.
// Regraded to 5.7 on 2026-12-22 (Amy): difficulty = stamina + 20 x (10 - average position score) + 3 x average wall angle.
// Route data for "Bend in the Wall", graded 5.8 (first called "Angle Test",
// step 33): the first route on the angled wall. Bottom to top: a straight panel, a slab, an overhang,
// then (Amy: 5 longer) straight to the top.
// The holds are the Warm-Up Wall's jugs. Their y is how far up the wall's
// SURFACE they are, so they sit on whichever panel that is (step 34).

export const angleTest = {
  id: "angle-test",
  name: "Bend in the Wall",
  grade: "5.5",
  difficulty: 280, // the grading score, from the test climber in js/grader.js (2026-12-31)
  holdColor: "teal",

  // The wall's panels, from the bottom up (see js/wall.js).
  // angle 0 = straight, below 0 = slab (leans back), above 0 = overhang.
  wallPanels: [
    { height: 3, angle: 0 },   // straight
    { height: 3, angle: -15 }, // slab
    { height: 4, angle: 30 },  // overhang
    { height: 5, angle: 0 }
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
    { id: "h2", kind: "start", type: "jug", x: 0.4, y: 0.6 },
    { id: "h3", kind: "start", type: "jug", x: -0.3, y: 1.3 },
    { id: "h4", kind: "start", type: "jug", x: 0.5, y: 1.6 },
    { id: "h5", kind: "normal", type: "jug", x: -0.3, y: 2.2 },
    { id: "h6", kind: "normal", type: "jug", x: 0.3, y: 2.7 },
    { id: "h7", kind: "normal", type: "jug", x: -0.4, y: 3.4 },
    { id: "h8", kind: "normal", type: "jug", x: 0.5, y: 3.8 },
    { id: "h9", kind: "normal", type: "jug", x: -0.2, y: 4.5 },
    { id: "h10", kind: "normal", type: "jug", x: 0.6, y: 5.0 },
    { id: "h11", kind: "normal", type: "jug", x: -0.2, y: 5.6 },
    { id: "h12", kind: "normal", type: "jug", x: 0.4, y: 6.2 },
    { id: "h13", kind: "normal", type: "jug", x: -0.4, y: 6.8 },
    { id: "h14", kind: "normal", type: "jug", x: 0.3, y: 7.3 },
    { id: "h15", kind: "normal", type: "jug", x: -0.3, y: 8.0 },
    { id: "h16", kind: "normal", type: "jug", x: 0.5, y: 8.5 },
    { id: "h17", kind: "normal", type: "jug", x: -0.2, y: 9.0 },
    { id: "h18", kind: "normal", type: "jug", x: 0.2, y: 9.5 },
    { id: "h19", kind: "normal", type: "jug", x: 0.6, y: 10.0 },
    { id: "h20", kind: "normal", type: "jug", x: -0.2, y: 10.6 },
    { id: "h21", kind: "normal", type: "jug", x: 0.4, y: 11.2 },
    { id: "h22", kind: "normal", type: "jug", x: -0.4, y: 11.8 },
    { id: "h23", kind: "normal", type: "jug", x: 0.3, y: 12.3 },
    { id: "h24", kind: "normal", type: "jug", x: -0.3, y: 13.0 },
    { id: "h25", kind: "normal", type: "jug", x: 0.5, y: 13.5 },
    { id: "h26", kind: "normal", type: "jug", x: -0.2, y: 14.0 },
    { id: "h27", kind: "finish", type: "jug", x: 0.2, y: 14.5 }
  ]
};
