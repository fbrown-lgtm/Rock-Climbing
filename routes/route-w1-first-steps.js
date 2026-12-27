// Route data for "First Steps" (step 58), in World 1.
// The next climb after Warm-Up Wall. Most holds are jugs, but some of the
// foot spots are foot chips: tiny holds that only your feet can use.
// (What each part of a hold means is explained in route-5-6.js.)

export const firstSteps = {
  id: "first-steps",
  name: "First Steps",
  grade: "5.7",
  difficulty: 349, // the grading score, from the test climber in js/grader.js (2026-12-27)
  holdColor: "deepskyblue",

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
    { id: "h1", kind: "start", type: "footchip", x: -0.3, y: 0.4 },
    { id: "h2", kind: "start", type: "footchip", x: 0.3, y: 0.5 },
    { id: "h3", kind: "start", type: "jug", x: -0.3, y: 1.4 },
    { id: "h4", kind: "start", type: "jug", x: 0.3, y: 1.5 },
    { id: "h5", kind: "normal", type: "jug", x: -0.2, y: 1.9 },
    { id: "h6", kind: "normal", type: "jug", x: 0.3, y: 2.6 },
    { id: "h7", kind: "normal", type: "footchip", x: -0.2, y: 3.2 },
    { id: "h8", kind: "normal", type: "jug", x: 0.3, y: 3.5 },
    { id: "h9", kind: "normal", type: "jug", x: -0.3, y: 4.1 },
    { id: "h10", kind: "normal", type: "footchip", x: 0.2, y: 4.7 },
    { id: "h11", kind: "normal", type: "jug", x: -0.4, y: 5.0 },
    { id: "h12", kind: "normal", type: "jug", x: 0.3, y: 5.6 },
    { id: "h13", kind: "normal", type: "footchip", x: -0.2, y: 6.2 },
    { id: "h14", kind: "normal", type: "jug", x: 0.3, y: 6.5 },
    { id: "h15", kind: "normal", type: "jug", x: -0.3, y: 7.1 },
    { id: "h16", kind: "normal", type: "footchip", x: 0.2, y: 7.7 },
    { id: "h17", kind: "normal", type: "jug", x: -0.2, y: 7.8 },
    { id: "h18", kind: "normal", type: "jug", x: 0.3, y: 8.6 },
    { id: "h19", kind: "normal", type: "edge", x: 0.3, y: 9.5 },
    { id: "h20", kind: "normal", type: "jug", x: -0.3, y: 10.1 },
    { id: "h21", kind: "normal", type: "jug", x: -0.3, y: 11.0 },
    { id: "h22", kind: "normal", type: "footchip", x: 0.4, y: 11.6 },
    { id: "h23", kind: "normal", type: "footchip", x: -0.2, y: 12.2 },
    { id: "h24", kind: "normal", type: "jug", x: 0.3, y: 12.5 },
    { id: "h25", kind: "normal", type: "edge", x: -0.3, y: 13.2 },
    { id: "h26", kind: "finish", type: "jug", x: 0.0, y: 14.4 }
  ]
};
