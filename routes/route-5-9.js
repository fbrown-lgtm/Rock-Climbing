// Graded 5.10 on 2026-12-26 by the test climber (js/grader.js), so all climbs are graded the same way.
// Regraded to 5.9 on 2026-12-22 (Amy): difficulty = stamina + 20 x (10 - average position score) + 3 x average wall angle.
// Route data for the second route: "Pocket Line", graded 5.9.
// Same layout as route-5-6.js (see the notes at the top of that file).
// Harder than Warm-Up Wall because:
//   - the holds are farther apart, so more moves are long moves (8 stamina)
//   - there are fewer holds, so fewer choices
//   - many holds are pockets (+1 stamina), crimps (+3) or a sloper (+2)
//   - the good rest spots are the jugs (h6, h10, h14); pockets give smaller rests

export const pocketLine = {
  id: "pocket-line",
  name: "Pocket Line",
  grade: "5.10",
  difficulty: 467, // the grading score, from the test climber in js/grader.js (2026-12-26)
  holdColor: "blue",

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
    { id: "h1", kind: "start", type: "pocket", x: -0.4, y: 0.6 },
    { id: "h2", kind: "start", type: "jug", x: 0.3, y: 0.3 },
    { id: "h3", kind: "start", type: "pocket", x: -0.6, y: 1.3 },
    { id: "h4", kind: "start", type: "pocket", x: 0.4, y: 1.6 },
    { id: "h5", kind: "normal", type: "pocket", x: -0.1, y: 2.3 },
    { id: "h6", kind: "normal", type: "jug", x: 0.7, y: 2.8 },
    { id: "h7", kind: "normal", type: "crimp", x: -0.6, y: 3.1 },
    { id: "h8", kind: "normal", type: "pocket", x: 0.2, y: 3.7 },
    { id: "h9", kind: "normal", type: "pocket", x: -0.5, y: 4.4 },
    { id: "h10", kind: "normal", type: "jug", x: 0.7, y: 4.9 },
    { id: "h11", kind: "normal", type: "sloper", x: -0.1, y: 5.5 },
    { id: "h12", kind: "normal", type: "pocket", x: 0.6, y: 6.2 },
    { id: "h13", kind: "normal", type: "crimp", x: -0.6, y: 6.6 },
    { id: "h14", kind: "normal", type: "jug", x: 0.1, y: 7.3 },
    { id: "h15", kind: "normal", type: "pocket", x: -0.5, y: 8.0 },
    { id: "h16", kind: "normal", type: "crimp", x: 0.5, y: 8.4 },
    { id: "h17", kind: "normal", type: "pocket", x: 0.0, y: 9.4 },
    { id: "h18", kind: "normal", type: "jug", x: 0.7, y: 9.9 },
    { id: "h19", kind: "normal", type: "sloper", x: -0.1, y: 10.5 },
    { id: "h20", kind: "normal", type: "pocket", x: 0.6, y: 11.2 },
    { id: "h21", kind: "normal", type: "crimp", x: -0.6, y: 11.6 },
    { id: "h22", kind: "normal", type: "jug", x: 0.1, y: 12.3 },
    { id: "h23", kind: "normal", type: "pocket", x: -0.5, y: 13.0 },
    { id: "h24", kind: "normal", type: "crimp", x: 0.5, y: 13.4 },
    { id: "h25", kind: "finish", type: "jug", x: 0.0, y: 14.4 }
  ]
};
