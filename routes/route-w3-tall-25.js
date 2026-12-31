// Route data for "Tall Wall 25", in World 3. A wall 25 meters tall.
// Straight, then two short overhangs with a gentle slab between them. Pinches and slopers, with jugs
// before and after each overhang.
// (What each part of a hold means is explained in route-5-6.js.)

export const tallWall25 = {
  id: "tall-wall-25",
  name: "Tall Wall 25",
  grade: "5.11",
  difficulty: 504, // the grading score, from the test climber in js/grader.js (2026-12-31)
  holdColor: "hotpink",

  // The wall's panels, from the bottom up (see js/wall.js).
  // angle 0 = straight, below 0 = slab (leans back), above 0 = overhang.
  wallPanels: [
    { height: 6, angle: 0 },
    { height: 2, angle: 20 },
    { height: 9, angle: -12 },
    { height: 2, angle: 20 },
    { height: 6, angle: 0 }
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
    { id: "h4", kind: "start", type: "pinch", x: 0.5, y: 1.6 },
    { id: "h5", kind: "normal", type: "jug", x: -0.3, y: 2.3 },
    { id: "h6", kind: "normal", type: "sloper", x: 0.4, y: 2.9 },
    { id: "h7", kind: "normal", type: "pinch", x: -0.4, y: 3.8 },
    { id: "h8", kind: "normal", type: "jug", x: 0.3, y: 4.2 },
    { id: "h9", kind: "normal", type: "jug", x: -0.3, y: 4.9 },
    { id: "h10", kind: "normal", type: "jug", x: 0.4, y: 5.6 },
    { id: "h11", kind: "normal", type: "pinch", x: -0.1, y: 6.5 },
    { id: "h12", kind: "normal", type: "jug", x: 0.3, y: 7.0 },
    { id: "h13", kind: "normal", type: "jug", x: -0.4, y: 7.6 },
    { id: "h14", kind: "normal", type: "jug", x: 0.4, y: 8.3 },
    { id: "h15", kind: "normal", type: "jug", x: -0.3, y: 9.0 },
    { id: "h16", kind: "normal", type: "sloper", x: 0.4, y: 9.7 },
    { id: "h17", kind: "normal", type: "pinch", x: -0.3, y: 10.3 },
    { id: "h18", kind: "normal", type: "sloper", x: 0.3, y: 11.0 },
    { id: "h19", kind: "normal", type: "jug", x: -0.4, y: 11.7 },
    { id: "h20", kind: "normal", type: "sloper", x: 0.4, y: 12.3 },
    { id: "h21", kind: "normal", type: "jug", x: -0.3, y: 13.0 },
    { id: "h22", kind: "normal", type: "jug", x: 0.5, y: 13.7 },
    { id: "h23", kind: "normal", type: "jug", x: -0.3, y: 14.4 },
    { id: "h24", kind: "normal", type: "pinch", x: 0.3, y: 15.2 },
    { id: "h25", kind: "normal", type: "jug", x: -0.3, y: 15.7 },
    { id: "h26", kind: "normal", type: "jug", x: 0.4, y: 16.4 },
    { id: "h27", kind: "normal", type: "jug", x: -0.3, y: 17.1 },
    { id: "h28", kind: "normal", type: "jug", x: 0.4, y: 17.8 },
    { id: "h29", kind: "normal", type: "pinch", x: -0.3, y: 18.5 },
    { id: "h30", kind: "normal", type: "sloper", x: 0.3, y: 19.1 },
    { id: "h31", kind: "normal", type: "jug", x: -0.2, y: 19.8 },
    { id: "h32", kind: "normal", type: "jug", x: 0.5, y: 20.5 },
    { id: "h33", kind: "normal", type: "pinch", x: -0.3, y: 21.1 },
    { id: "h34", kind: "normal", type: "sloper", x: 0.3, y: 21.8 },
    { id: "h35", kind: "normal", type: "jug", x: -0.2, y: 22.5 },
    { id: "h36", kind: "normal", type: "jug", x: 0.5, y: 23.1 },
    { id: "h37", kind: "normal", type: "jug", x: -0.3, y: 23.6 },
    { id: "h38", kind: "finish", type: "jug", x: 0.1, y: 24.5 }
  ]
};
