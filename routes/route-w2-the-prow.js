// Graded 5.11 on 2027-01-01 by the test climber (js/grader.js), so all climbs are graded the same way.
// Regraded to 5.10 on 2026-12-22 (Amy): difficulty = stamina + 20 x (10 - average position score) + 3 x average wall angle.
// Route data for "The Prow", graded 5.11 (was 5.10; Amy regraded after the climbs got longer) (step 39), in World 2.
// Straight, then a 25 degree overhang, then straight again, then (Amy: 5
// longer) a second prow at 30 degrees and straight to the top.
// Underclings and pinches on the overhang, with jugs before and after it.

export const theProw = {
  id: "the-prow",
  name: "The Prow",
  grade: "5.11",
  difficulty: 529, // the grading score, from the test climber in js/grader.js (2027-01-01)
  holdColor: "darkorange",

  // The wall's panels, from the bottom up (see js/wall.js).
  // angle 0 = straight, below 0 = slab (leans back), above 0 = overhang.
  wallPanels: [
    { height: 3.5, angle: 0 },
    { height: 3, angle: 25 },
    { height: 3.5, angle: 0 },
    { height: 2, angle: 30 },
    { height: 3, angle: 0 }
  ],

  // Which hold each limb starts on.
  startPositions: {
    leftFoot: "h1",
    rightFoot: "h2",
    leftHand: "h3",
    rightHand: "h4"
  },

  holds: [
    { id: "h1", kind: "start", type: "pinch", x: -0.5, y: 0.4 },
    { id: "h2", kind: "start", type: "jug", x: 0.4, y: 0.5 },
    { id: "h3", kind: "start", type: "jug", x: -0.3, y: 1.4 },
    { id: "h4", kind: "start", type: "pinch", x: 0.5, y: 1.6 },
    { id: "h5", kind: "normal", type: "jug", x: 0.0, y: 2.3 },
    { id: "h6", kind: "normal", type: "pinch", x: -0.5, y: 2.8 },
    { id: "h7", kind: "normal", type: "undercling", x: 0.4, y: 3.2 },
    { id: "h8", kind: "normal", type: "pinch", x: -0.3, y: 3.9 },
    { id: "h9", kind: "normal", type: "undercling", x: 0.5, y: 4.4 },
    { id: "h10", kind: "normal", type: "jug", x: -0.2, y: 5.0 },
    { id: "h11", kind: "normal", type: "pinch", x: 0.4, y: 5.6 },
    { id: "h12", kind: "normal", type: "undercling", x: -0.4, y: 6.1 },
    { id: "h13", kind: "normal", type: "pinch", x: 0.3, y: 6.7 },
    { id: "h14", kind: "normal", type: "jug", x: -0.2, y: 7.4 },
    { id: "h15", kind: "normal", type: "crimp", x: 0.4, y: 8.0 },
    { id: "h16", kind: "normal", type: "pinch", x: -0.3, y: 8.6 },
    { id: "h17", kind: "normal", type: "undercling", x: 0.1, y: 9.4 },
    { id: "h18", kind: "normal", type: "jug", x: -0.2, y: 10.0 },
    { id: "h19", kind: "normal", type: "pinch", x: 0.4, y: 10.6 },
    { id: "h20", kind: "normal", type: "undercling", x: -0.4, y: 11.1 },
    { id: "h21", kind: "normal", type: "pinch", x: 0.3, y: 11.7 },
    { id: "h22", kind: "normal", type: "jug", x: -0.2, y: 12.4 },
    { id: "h23", kind: "normal", type: "crimp", x: 0.4, y: 13.0 },
    { id: "h24", kind: "normal", type: "pinch", x: -0.3, y: 13.6 },
    { id: "h25", kind: "finish", type: "jug", x: 0.1, y: 14.4 }
  ]
};
