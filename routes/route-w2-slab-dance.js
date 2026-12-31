// Graded 5.10 on 2026-12-31 by the test climber (js/grader.js), so all climbs are graded the same way.
// Regraded to 5.9 on 2026-12-22 (Amy): difficulty = stamina + 20 x (10 - average position score) + 3 x average wall angle.
// Route data for "Slab Dance", graded 5.8 (step 39), in World 2.
// The wall leans back: a steep slab at the bottom, a gentler slab, then
// straight (5 longer, Amy). Slopers, volumes and pinches are hard to hang on, but on a slab
// your feet carry you (the slab gives + position and - drain, see main.js).

export const slabDance = {
  id: "slab-dance",
  name: "Slab Dance",
  grade: "5.10",
  difficulty: 453, // the grading score, from the test climber in js/grader.js (2026-12-31)
  holdColor: "orchid",

  // The wall's panels, from the bottom up (see js/wall.js).
  // angle 0 = straight, below 0 = slab (leans back), above 0 = overhang.
  wallPanels: [
    { height: 3, angle: -30 },
    { height: 3, angle: -15 },
    { height: 4, angle: 0 },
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
    { id: "h1", kind: "start", type: "volume", x: -0.4, y: 0.4 },
    { id: "h2", kind: "start", type: "sloper", x: 0.4, y: 0.5 },
    { id: "h3", kind: "start", type: "sloper", x: -0.3, y: 1.4 },
    { id: "h4", kind: "start", type: "pinch", x: 0.4, y: 1.5 },
    { id: "h5", kind: "normal", type: "sloper", x: -0.1, y: 2.2 },
    { id: "h6", kind: "normal", type: "volume", x: 0.5, y: 2.7 },
    { id: "h7", kind: "normal", type: "pinch", x: -0.5, y: 3.1 },
    { id: "h8", kind: "normal", type: "sloper", x: 0.2, y: 3.7 },
    { id: "h9", kind: "normal", type: "volume", x: -0.3, y: 4.2 },
    { id: "h10", kind: "normal", type: "sloper", x: 0.5, y: 4.8 },
    { id: "h11", kind: "normal", type: "pinch", x: -0.2, y: 5.4 },
    { id: "h12", kind: "normal", type: "sloper", x: 0.4, y: 6.0 },
    { id: "h13", kind: "normal", type: "jug", x: -0.3, y: 6.6 },
    { id: "h14", kind: "normal", type: "pinch", x: 0.3, y: 7.2 },
    { id: "h15", kind: "normal", type: "sloper", x: -0.4, y: 7.8 },
    { id: "h16", kind: "normal", type: "pinch", x: 0.2, y: 8.5 },
    { id: "h17", kind: "normal", type: "volume", x: -0.1, y: 9.4 },
    { id: "h18", kind: "normal", type: "sloper", x: 0.5, y: 9.8 },
    { id: "h19", kind: "normal", type: "pinch", x: -0.2, y: 10.4 },
    { id: "h20", kind: "normal", type: "sloper", x: 0.4, y: 11.0 },
    { id: "h21", kind: "normal", type: "jug", x: -0.3, y: 11.6 },
    { id: "h22", kind: "normal", type: "pinch", x: 0.3, y: 12.2 },
    { id: "h23", kind: "normal", type: "sloper", x: -0.4, y: 12.8 },
    { id: "h24", kind: "normal", type: "pinch", x: 0.2, y: 13.5 },
    { id: "h25", kind: "finish", type: "jug", x: -0.1, y: 14.4 }
  ]
};
