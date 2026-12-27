// Route data for "Tight Squeeze" (step 58), in World 1.
// Pinches nearly all the way up. The jugs between them are for your feet, and
// they're the good places to rest.
// (What each part of a hold means is explained in route-5-6.js.)

export const tightSqueeze = {
  id: "tight-squeeze",
  name: "Tight Squeeze",
  grade: "5.12",
  difficulty: 562, // the grading score, from the test climber in js/grader.js (2026-12-27)
  holdColor: "turquoise",

  // The wall's panels, from the bottom up (see js/wall.js).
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
    { id: "h1", kind: "start", type: "jug", x: -0.3, y: 0.4 },
    { id: "h2", kind: "start", type: "jug", x: 0.3, y: 0.5 },
    { id: "h3", kind: "start", type: "jug", x: -0.3, y: 1.4 },
    { id: "h4", kind: "start", type: "jug", x: 0.3, y: 1.5 },
    { id: "h5", kind: "normal", type: "pinch", x: -0.2, y: 2.0 },
    { id: "h6", kind: "normal", type: "pinch", x: 0.2, y: 2.4 },
    { id: "h7", kind: "normal", type: "jug", x: -0.1, y: 3.0 },
    { id: "h8", kind: "normal", type: "pinch", x: 0.4, y: 3.5 },
    { id: "h9", kind: "normal", type: "pinch", x: -0.4, y: 4.0 },
    { id: "h10", kind: "normal", type: "jug", x: 0.1, y: 4.7 },
    { id: "h11", kind: "normal", type: "pinch", x: -0.4, y: 5.0 },
    { id: "h12", kind: "normal", type: "pinch", x: 0.2, y: 5.5 },
    { id: "h13", kind: "normal", type: "jug", x: 0.0, y: 6.0 },
    { id: "h14", kind: "normal", type: "pinch", x: 0.4, y: 6.5 },
    { id: "h15", kind: "normal", type: "pinch", x: -0.4, y: 6.9 },
    { id: "h16", kind: "normal", type: "jug", x: 0.0, y: 7.5 },
    { id: "h17", kind: "normal", type: "pinch", x: -0.3, y: 8.0 },
    { id: "h18", kind: "normal", type: "pinch", x: 0.3, y: 8.4 },
    { id: "h19", kind: "normal", type: "jug", x: -0.2, y: 9.1 },
    { id: "h20", kind: "normal", type: "pinch", x: 0.1, y: 9.4 },
    { id: "h21", kind: "normal", type: "pinch", x: -0.4, y: 9.9 },
    { id: "h22", kind: "normal", type: "sloper", x: 0.1, y: 10.3 },
    { id: "h23", kind: "normal", type: "pinch", x: -0.4, y: 10.8 },
    { id: "h24", kind: "normal", type: "pinch", x: 0.0, y: 11.9 },
    { id: "h25", kind: "normal", type: "sloper", x: -0.3, y: 12.9 },
    { id: "h26", kind: "normal", type: "jug", x: 0.2, y: 13.4 },
    { id: "h27", kind: "finish", type: "jug", x: 0.0, y: 14.4 }
  ]
};
