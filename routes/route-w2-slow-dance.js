// Route data for "Slow Dance", in World 2.
// The easiest climb in World 2, at the left end of the wall, next to Slab Dance.
// It has no volumes. The path swings left, then right, then left again, and most
// holds are jugs, with a few rails and horns, a sloper, a pocket and an edge.
// (What each part of a hold means is explained in route-5-6.js.)

export const slowDance = {
  id: "slow-dance",
  name: "Slow Dance",
  grade: "5.3",
  difficulty: 174, // the grading score, from the test climber in js/grader.js (2026-12-31)
  holdColor: "royalblue",

  // How far the wall goes to the left and right, measured from its middle.
  edges: { left: -1.3, right: 1.3 },

  // The wall's panels, from the bottom up (see js/wall.js).
  // angle 0 = straight, below 0 = slab (leans back), above 0 = overhang.
  // These are the same panels as Slab Dance's, so the two walls touch with no
  // gap. If you change one of them, change the other one too.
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

  // x and y are spots on the wall. scale: 1.5 = a hold one and a half times as big.
  holds: [
    { id: "h1", kind: "start", type: "jug", x: 0.4, y: 0.4 },
    { id: "h2", kind: "start", type: "jug", x: 1, y: 0.5 },
    { id: "h3", kind: "start", type: "jug", x: 0.4, y: 1.4 },
    { id: "h4", kind: "start", type: "jug", x: 1, y: 1.5 },
    { id: "h5", kind: "normal", type: "jug", x: 0.6, y: 2.1 },
    { id: "h6", kind: "normal", type: "jug", x: 0, y: 2.4, scale: 1.5 },
    { id: "h7", kind: "normal", type: "rail", x: -0.4, y: 3.3 },
    { id: "h8", kind: "normal", type: "jug", x: -0.9, y: 3.8 },
    { id: "h9", kind: "normal", type: "horn", x: -0.3, y: 4.3 },
    { id: "h10", kind: "normal", type: "sloper", x: -0.8, y: 4.9 },
    { id: "h11", kind: "normal", type: "jug", x: -0.2, y: 5.4, scale: 1.5 },
    { id: "h12", kind: "normal", type: "rail", x: 0.3, y: 6.3 },
    { id: "h13", kind: "normal", type: "jug", x: 0.9, y: 6.7 },
    { id: "h14", kind: "normal", type: "pocket", x: 0.4, y: 7.3 },
    { id: "h15", kind: "normal", type: "jug", x: 1, y: 7.8 },
    { id: "h16", kind: "normal", type: "jug", x: 0.4, y: 8.4, scale: 1.5 },
    { id: "h17", kind: "normal", type: "horn", x: -0.1, y: 9 },
    { id: "h18", kind: "normal", type: "jug", x: -0.7, y: 9.5 },
    { id: "h19", kind: "normal", type: "rail", x: -0.9, y: 10.3 },
    { id: "h20", kind: "normal", type: "jug", x: -0.3, y: 10.8 },
    { id: "h21", kind: "normal", type: "jug", x: -0.8, y: 11.5, scale: 1.5 },
    { id: "h22", kind: "normal", type: "jug", x: -0.1, y: 12 },
    { id: "h23", kind: "normal", type: "edge", x: 0.4, y: 12.6 },
    { id: "h24", kind: "normal", type: "jug", x: 0.1, y: 13.2 },
    { id: "h25", kind: "normal", type: "jug", x: 0.6, y: 13.7 },
    { id: "h26", kind: "finish", type: "jug", x: 0.1, y: 14.4 }
  ]
};
