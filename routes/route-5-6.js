// Graded 5.5 on 2026-12-31 by the test climber (js/grader.js), so all climbs are graded the same way.
// Regraded to 5.6 on 2026-12-22 (Amy): difficulty = stamina + 20 x (10 - average position score) + 3 x average wall angle.
// Route data for the first route: "Warm-Up Wall", graded 5.6.
// Each hold has:
//   id   - a short name, so the game can remember which hold a limb is on
//   kind - "start", "finish", or "normal"
//          (you can rest anywhere; how well depends on your position)
//   type - the hold's shape: "jug", "pocket", "sloper", or "crimp".
//          Harder shapes cost more stamina. This easy route is all jugs.
//   x    - left/right position (0 is the middle of the wall)
//   y    - height above the floor
// The wall is 6 wide (x from -3 to 3) and 15 tall (y from 0 to 15).
// Holds are listed from bottom to top, and each one is within 1 unit of the next.

export const warmUpWall = {
  id: "warm-up-wall",
  name: "Warm-Up Wall",
  grade: "5.5",
  difficulty: 266, // the grading score, from the test climber in js/grader.js (2026-12-31)
  holdColor: "orange",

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
