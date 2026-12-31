// Graded 5.10 on 2026-12-31 by the test climber (js/grader.js), so all climbs are graded the same way.
// Regraded to 5.11 on 2026-12-22 (Amy): difficulty = stamina + 20 x (10 - average position score) + 3 x average wall angle.
// Route data for "Undercling Roof", graded 5.10 (step 38), in World 1.
// Underclings (pull UP on them while they're low), crimps, and one pocket,
// with long reaches between them. It sits between Pocket Line (5.9) and
// Crimp Tower (5.12). Resting helps a lot.

export const underclingRoof = {
  id: "undercling-roof",
  name: "Undercling Roof",
  grade: "5.10",
  difficulty: 464, // the grading score, from the test climber in js/grader.js (2026-12-31)
  holdColor: "red",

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
    { id: "h1", kind: "start", type: "crimp", x: -0.6, y: 0.5 },
    { id: "h2", kind: "start", type: "crimp", x: 0.3, y: 0.4 },
    { id: "h3", kind: "start", type: "crimp", x: -0.4, y: 1.4 },
    { id: "h4", kind: "start", type: "crimp", x: 0.4, y: 1.6 },
    { id: "h5", kind: "normal", type: "crimp", x: -0.2, y: 2.4 },
    { id: "h6", kind: "normal", type: "undercling", x: 0.6, y: 2.7 },
    { id: "h7", kind: "normal", type: "crimp", x: -0.6, y: 3.5 },
    { id: "h8", kind: "normal", type: "crimp", x: 0.3, y: 4.1 },
    { id: "h9", kind: "normal", type: "undercling", x: -0.4, y: 4.6 },
    { id: "h10", kind: "normal", type: "crimp", x: 0.7, y: 5.3 },
    { id: "h11", kind: "normal", type: "pocket", x: -0.3, y: 6.0 },
    { id: "h12", kind: "normal", type: "crimp", x: 0.5, y: 6.5 },
    { id: "h13", kind: "normal", type: "undercling", x: -0.5, y: 7.0 },
    { id: "h14", kind: "normal", type: "crimp", x: 0.3, y: 7.7 },
    { id: "h15", kind: "normal", type: "sloper", x: -0.3, y: 8.4 },
    { id: "h16", kind: "normal", type: "crimp", x: 0.1, y: 9.4 },
    { id: "h17", kind: "normal", type: "undercling", x: -0.4, y: 9.6 },
    { id: "h18", kind: "normal", type: "crimp", x: 0.7, y: 10.3 },
    { id: "h19", kind: "normal", type: "pocket", x: -0.3, y: 11.0 },
    { id: "h20", kind: "normal", type: "crimp", x: 0.5, y: 11.5 },
    { id: "h21", kind: "normal", type: "undercling", x: -0.5, y: 12.0 },
    { id: "h22", kind: "normal", type: "crimp", x: 0.3, y: 12.7 },
    { id: "h23", kind: "normal", type: "sloper", x: -0.3, y: 13.4 },
    { id: "h24", kind: "finish", type: "jug", x: 0.1, y: 14.4 }
  ]
};
