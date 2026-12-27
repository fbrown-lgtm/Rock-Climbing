// Route data for "Edge Walk" (step 58), in World 1.
// Almost all edges, zigzagging up the wall. A few thin crimps and two jugs
// are mixed in.
// (What each part of a hold means is explained in route-5-6.js.)

export const edgeWalk = {
  id: "edge-walk",
  name: "Edge Walk",
  grade: "5.8",
  difficulty: 386, // the grading score, from the test climber in js/grader.js (2026-12-27)
  holdColor: "yellow",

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
    { id: "h1", kind: "start", type: "edge", x: -0.3, y: 0.4 },
    { id: "h2", kind: "start", type: "edge", x: 0.3, y: 0.5 },
    { id: "h3", kind: "start", type: "edge", x: -0.3, y: 1.4 },
    { id: "h4", kind: "start", type: "edge", x: 0.3, y: 1.5 },
    { id: "h5", kind: "normal", type: "edge", x: -0.5, y: 1.9 },
    { id: "h6", kind: "normal", type: "crimp", x: -0.3, y: 2.2 },
    { id: "h7", kind: "normal", type: "edge", x: 0.3, y: 2.5 },
    { id: "h8", kind: "normal", type: "edge", x: -0.2, y: 3.2 },
    { id: "h9", kind: "normal", type: "edge", x: 0.3, y: 3.4 },
    { id: "h10", kind: "normal", type: "edge", x: -0.4, y: 4.2 },
    { id: "h11", kind: "normal", type: "jug", x: 0.4, y: 4.7 },
    { id: "h12", kind: "normal", type: "edge", x: -0.3, y: 5.4 },
    { id: "h13", kind: "normal", type: "edge", x: 0.5, y: 5.5 },
    { id: "h14", kind: "normal", type: "jug", x: 0.1, y: 6.2 },
    { id: "h15", kind: "normal", type: "edge", x: -0.2, y: 6.5 },
    { id: "h16", kind: "normal", type: "crimp", x: 0.5, y: 6.9 },
    { id: "h17", kind: "normal", type: "edge", x: -0.3, y: 7.3 },
    { id: "h18", kind: "normal", type: "edge", x: 0.2, y: 8.2 },
    { id: "h19", kind: "normal", type: "crimp", x: -0.4, y: 8.6 },
    { id: "h20", kind: "normal", type: "edge", x: 0.4, y: 9.2 },
    { id: "h21", kind: "normal", type: "edge", x: -0.1, y: 9.7 },
    { id: "h22", kind: "normal", type: "edge", x: 0.4, y: 9.9 },
    { id: "h23", kind: "normal", type: "edge", x: -0.1, y: 10.8 },
    { id: "h24", kind: "normal", type: "crimp", x: 0.3, y: 11.2 },
    { id: "h25", kind: "normal", type: "edge", x: -0.5, y: 11.8 },
    { id: "h26", kind: "normal", type: "crimp", x: 0.4, y: 12.7 },
    { id: "h27", kind: "normal", type: "edge", x: -0.1, y: 13.1 },
    { id: "h28", kind: "normal", type: "crimp", x: 0.5, y: 13.5 },
    { id: "h29", kind: "finish", type: "jug", x: 0.0, y: 14.4 }
  ]
};
