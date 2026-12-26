// Graded 5.13 on 2026-12-26 by the test climber (js/grader.js), so all climbs are graded the same way.
// Regraded to 5.13 on 2026-12-22 (Amy): difficulty = stamina + 20 x (10 - average position score) + 3 x average wall angle.
// Route data for the third route: "Crimp Tower", graded 5.12.
// Same layout as route-5-6.js (see the notes at the top of that file).
// The hardest route:
//   - mostly crimps (+3 stamina) and slopers (+2); the only jugs are the start footholds and the finish
//   - few holds, spaced close to the reach limit, so most moves are long moves
//   - the cheapest climb costs more than 200 stamina, so you MUST rest on the way,
//     and almost every position here is a bad rest spot (crimps score badly)

export const crimpTower = {
  id: "crimp-tower",
  name: "Crimp Tower",
  grade: "5.13",
  difficulty: 677, // the grading score, from the test climber in js/grader.js (2026-12-26)
  holdColor: "black",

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
    { id: "h1", kind: "start", type: "jug", x: -0.6, y: 0.4 },
    { id: "h2", kind: "start", type: "jug", x: 0.6, y: 0.5 },
    { id: "h3", kind: "start", type: "crimp", x: -0.5, y: 1.5 },
    { id: "h4", kind: "start", type: "crimp", x: 0.6, y: 1.6 },
    { id: "h5", kind: "normal", type: "crimp", x: 0.0, y: 2.6 },
    { id: "h6", kind: "normal", type: "sloper", x: -0.8, y: 3.1 },
    { id: "h7", kind: "normal", type: "crimp", x: 0.6, y: 3.5 },
    { id: "h8", kind: "normal", type: "pocket", x: -0.3, y: 4.3 },
    { id: "h9", kind: "normal", type: "pocket", x: 1.1, y: 4.6 },
    { id: "h10", kind: "normal", type: "crimp", x: 0.3, y: 5.3 },
    { id: "h11", kind: "normal", type: "crimp", x: -0.7, y: 5.9 },
    { id: "h12", kind: "normal", type: "crimp", x: 0.5, y: 6.6 },
    { id: "h13", kind: "normal", type: "sloper", x: -0.5, y: 7.4 },
    { id: "h14", kind: "normal", type: "crimp", x: 0.5, y: 8.0 },
    { id: "h15", kind: "normal", type: "crimp", x: -0.5, y: 8.7 },
    { id: "h16", kind: "normal", type: "pocket", x: 0.2, y: 9.4 },
    { id: "h17", kind: "normal", type: "pocket", x: 1.1, y: 9.6 },
    { id: "h18", kind: "normal", type: "crimp", x: 0.3, y: 10.3 },
    { id: "h19", kind: "normal", type: "crimp", x: -0.7, y: 10.9 },
    { id: "h20", kind: "normal", type: "crimp", x: 0.5, y: 11.6 },
    { id: "h21", kind: "normal", type: "sloper", x: -0.5, y: 12.4 },
    { id: "h22", kind: "normal", type: "crimp", x: 0.5, y: 13.0 },
    { id: "h23", kind: "normal", type: "crimp", x: -0.5, y: 13.7 },
    { id: "h24", kind: "finish", type: "jug", x: 0.2, y: 14.4 }
  ]
};
