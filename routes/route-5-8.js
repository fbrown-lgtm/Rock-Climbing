// Graded 5.10 on 2026-12-26 by the test climber (js/grader.js), so all climbs are graded the same way.
// Regraded to 5.8 on 2026-12-22 (Amy): difficulty = stamina + 20 x (10 - average position score) + 3 x average wall angle.
// Route data for "Sloper Slab", graded 5.8 (step 38), in World 1.
// Mostly slopers (round and slippery) and pinches (squeeze from the sides),
// with a few jugs to rest on. A step up from Mixed Bag (5.7).

export const sloperSlab = {
  id: "sloper-slab",
  name: "Sloper Slab",
  grade: "5.10",
  difficulty: 469, // the grading score, from the test climber in js/grader.js (2026-12-26)
  holdColor: "green",

  // The wall: one straight panel, 15 tall (Amy made every climb 5 longer).
  wallPanels: [
    { height: 15, angle: 0 }
  ],

  // Which hold each limb starts on.
  startPositions: {
    leftFoot: "h1",
    rightFoot: "h2",
    leftHand: "h3",
    rightHand: "h4"
  },

  holds: [
    { id: "h1", kind: "start", type: "sloper", x: -0.3, y: 0.3 },
    { id: "h2", kind: "start", type: "sloper", x: 0.6, y: 0.5 },
    { id: "h3", kind: "start", type: "pinch", x: -0.6, y: 1.6 },
    { id: "h4", kind: "start", type: "sloper", x: 0.2, y: 1.5 },
    { id: "h5", kind: "normal", type: "sloper", x: -0.2, y: 2.2 },
    { id: "h6", kind: "normal", type: "pinch", x: 0.4, y: 2.6 },
    { id: "h7", kind: "normal", type: "sloper", x: -0.5, y: 3.1 },
    { id: "h8", kind: "normal", type: "jug", x: 0.3, y: 3.6 },
    { id: "h9", kind: "normal", type: "sloper", x: -0.3, y: 4.2 },
    { id: "h10", kind: "normal", type: "pinch", x: 0.5, y: 4.7 },
    { id: "h11", kind: "normal", type: "jug", x: -0.4, y: 5.3 },
    { id: "h12", kind: "normal", type: "jug", x: 0.2, y: 5.8 },
    { id: "h13", kind: "normal", type: "jug", x: -0.3, y: 6.5 },
    { id: "h14", kind: "normal", type: "pinch", x: 0.4, y: 7.0 },
    { id: "h15", kind: "normal", type: "sloper", x: -0.2, y: 7.6 },
    { id: "h16", kind: "normal", type: "jug", x: 0.3, y: 8.3 },
    { id: "h17", kind: "normal", type: "sloper", x: -0.2, y: 8.8 },
    { id: "h18", kind: "normal", type: "pinch", x: 0.2, y: 9.4 },
    { id: "h19", kind: "normal", type: "pinch", x: 0.5, y: 9.7 },
    { id: "h20", kind: "normal", type: "jug", x: -0.4, y: 10.3 },
    { id: "h21", kind: "normal", type: "jug", x: 0.2, y: 10.8 },
    { id: "h22", kind: "normal", type: "jug", x: -0.3, y: 11.5 },
    { id: "h23", kind: "normal", type: "pinch", x: 0.4, y: 12.0 },
    { id: "h24", kind: "normal", type: "sloper", x: -0.2, y: 12.6 },
    { id: "h25", kind: "normal", type: "jug", x: 0.3, y: 13.3 },
    { id: "h26", kind: "normal", type: "sloper", x: -0.2, y: 13.8 },
    { id: "h27", kind: "finish", type: "jug", x: 0.2, y: 14.4 }
  ]
};
