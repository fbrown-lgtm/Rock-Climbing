// Route data for "Tall Wall 20", in World 3. A wall 20 meters tall.
// It starts on a gentle slab, then goes straight up. Jugs mixed with edges,
// pockets and horns.
// (What each part of a hold means is explained in route-5-6.js.)

export const tallWall20 = {
  id: "tall-wall-20",
  name: "Tall Wall 20",
  grade: "5.8",
  difficulty: 389, // the grading score, from the test climber in js/grader.js (2026-12-27)
  holdColor: "deepskyblue",

  // The wall's panels, from the bottom up (see js/wall.js).
  // angle 0 = straight, below 0 = slab (leans back), above 0 = overhang.
  wallPanels: [
    { height: 6, angle: -15 },
    { height: 14, angle: 0 }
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
    { id: "h2", kind: "start", type: "edge", x: 0.4, y: 0.6 },
    { id: "h3", kind: "start", type: "jug", x: -0.3, y: 1.3 },
    { id: "h4", kind: "start", type: "horn", x: 0.5, y: 1.6 },
    { id: "h5", kind: "normal", type: "edge", x: -0.2, y: 2.2 },
    { id: "h6", kind: "normal", type: "pocket", x: 0.4, y: 2.8 },
    { id: "h7", kind: "normal", type: "horn", x: -0.5, y: 3.4 },
    { id: "h8", kind: "normal", type: "edge", x: 0.4, y: 4.3 },
    { id: "h9", kind: "normal", type: "pocket", x: -0.3, y: 4.7 },
    { id: "h10", kind: "normal", type: "jug", x: 0.4, y: 5.3 },
    { id: "h11", kind: "normal", type: "horn", x: -0.5, y: 6.0 },
    { id: "h12", kind: "normal", type: "edge", x: 0.4, y: 6.8 },
    { id: "h13", kind: "normal", type: "pocket", x: -0.4, y: 7.4 },
    { id: "h14", kind: "normal", type: "jug", x: 0.3, y: 8.0 },
    { id: "h15", kind: "normal", type: "edge", x: -0.5, y: 8.5 },
    { id: "h16", kind: "normal", type: "horn", x: 0.3, y: 9.2 },
    { id: "h17", kind: "normal", type: "jug", x: -0.5, y: 9.8 },
    { id: "h18", kind: "normal", type: "pocket", x: 0.4, y: 10.4 },
    { id: "h19", kind: "normal", type: "edge", x: -0.3, y: 11.0 },
    { id: "h20", kind: "normal", type: "jug", x: 0.6, y: 11.7 },
    { id: "h21", kind: "normal", type: "horn", x: -0.5, y: 12.2 },
    { id: "h22", kind: "normal", type: "pocket", x: 0.3, y: 12.9 },
    { id: "h23", kind: "normal", type: "jug", x: -0.4, y: 13.6 },
    { id: "h24", kind: "normal", type: "edge", x: 0.5, y: 14.1 },
    { id: "h25", kind: "normal", type: "horn", x: -0.4, y: 14.8 },
    { id: "h26", kind: "normal", type: "jug", x: 0.3, y: 15.7 },
    { id: "h27", kind: "normal", type: "pocket", x: -0.3, y: 16.1 },
    { id: "h28", kind: "normal", type: "edge", x: 0.5, y: 16.7 },
    { id: "h29", kind: "normal", type: "jug", x: -0.4, y: 17.4 },
    { id: "h30", kind: "normal", type: "horn", x: 0.4, y: 18.0 },
    { id: "h31", kind: "normal", type: "jug", x: -0.4, y: 18.7 },
    { id: "h32", kind: "finish", type: "jug", x: 0.1, y: 19.5 }
  ]
};
