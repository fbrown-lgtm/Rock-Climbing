// Route data for "The Prow", graded 5.10 (step 39), in World 2.
// Straight, then a 25 degree overhang in the middle, then straight again.
// Underclings and pinches on the overhang, with jugs before and after it.

export const theProw = {
  id: "the-prow",
  name: "The Prow",
  grade: "5.10",
  holdColor: "darkorange",

  // The wall's panels, from the bottom up (see js/wall.js).
  // angle 0 = straight, below 0 = slab (leans back), above 0 = overhang.
  wallPanels: [
    { height: 3.5, angle: 0 },
    { height: 3, angle: 25 },
    { height: 3.5, angle: 0 }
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
    { id: "h17", kind: "finish", type: "jug", x: 0.1, y: 9.4 }
  ]
};
