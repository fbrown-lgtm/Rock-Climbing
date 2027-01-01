// Route data for "The Long Haul" (step 56), in World 3. The tallest wall in the
// game: 36 meters. It has 4 hard parts: pinches, then underclings on an overhang,
// then slopers on a steep slab, then crimps on a gentle slab. The big jugs
// (scale 2 = twice as big) before and after them are the good places to rest.
// (What each part of a hold means is explained in route-5-6.js.)

export const longHaul = {
  id: "long-haul",
  name: "The Long Haul",
  grade: "5.13",
  difficulty: 640, // the grading score, from the test climber in js/grader.js (2027-01-01)
  holdColor: "royalblue",

  // The wall's panels, from the bottom up (see js/wall.js).
  // angle 0 = straight, below 0 = slab (leans back), above 0 = overhang.
  wallPanels: [
    { height: 9, angle: 0 },
    { height: 3, angle: 20 },
    { height: 3, angle: 0 },
    { height: 6, angle: -30 },
    { height: 15, angle: -12 }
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
    { id: "h3", kind: "start", type: "jug", x: -0.3, y: 1.4 },
    { id: "h4", kind: "start", type: "jug", x: 0.5, y: 1.6 },
    { id: "h5", kind: "normal", type: "jug", x: -0.6, y: 2.2 },
    { id: "h6", kind: "normal", type: "jug", x: 0.5, y: 2.9 },
    { id: "h7", kind: "normal", type: "jug", x: -0.3, y: 3.4 },
    { id: "h8", kind: "normal", type: "jug", x: 0.5, y: 4.2 },
    { id: "h9", kind: "normal", type: "pinch", x: -0.3, y: 4.8 },
    { id: "h10", kind: "normal", type: "pinch", x: 0.2, y: 5.6 },
    { id: "h11", kind: "normal", type: "edge", x: -0.3, y: 6.2 },
    { id: "h12", kind: "normal", type: "pinch", x: 0.3, y: 6.7 },
    { id: "h13", kind: "normal", type: "pinch", x: -0.5, y: 7.4 },
    { id: "h14", kind: "normal", type: "jug", x: 0.6, y: 8.2, scale: 2 },
    { id: "h15", kind: "normal", type: "jug", x: -0.2, y: 8.6, scale: 2 },
    { id: "h16", kind: "normal", type: "undercling", x: 0.3, y: 9.4 },
    { id: "h17", kind: "normal", type: "jug", x: -0.3, y: 9.9 },
    { id: "h18", kind: "normal", type: "undercling", x: 0.3, y: 10.7 },
    { id: "h19", kind: "normal", type: "jug", x: -0.2, y: 11.1 },
    { id: "h20", kind: "normal", type: "undercling", x: 0.1, y: 11.8 },
    { id: "h21", kind: "normal", type: "jug", x: -0.3, y: 12.6, scale: 2 },
    { id: "h22", kind: "normal", type: "jug", x: 0.2, y: 13.3, scale: 2 },
    { id: "h23", kind: "normal", type: "jug", x: -0.2, y: 13.9 },
    { id: "h24", kind: "normal", type: "jug", x: 0.3, y: 14.5 },
    { id: "h25", kind: "normal", type: "jug", x: -0.4, y: 15.3 },
    { id: "h26", kind: "normal", type: "sloper", x: 0.4, y: 15.8 },
    { id: "h27", kind: "normal", type: "sloper", x: -0.3, y: 16.5 },
    { id: "h28", kind: "normal", type: "rail", x: 0.2, y: 17.2 },
    { id: "h29", kind: "normal", type: "sloper", x: -0.5, y: 17.9 },
    { id: "h30", kind: "normal", type: "sloper", x: 0.3, y: 18.6 },
    { id: "h31", kind: "normal", type: "rail", x: -0.4, y: 19.1 },
    { id: "h32", kind: "normal", type: "sloper", x: 0.4, y: 19.8 },
    { id: "h33", kind: "normal", type: "jug", x: -0.1, y: 20.4, scale: 2 },
    { id: "h34", kind: "normal", type: "jug", x: 0.5, y: 21.1, scale: 2 },
    { id: "h35", kind: "normal", type: "jug", x: -0.3, y: 21.8 },
    { id: "h36", kind: "normal", type: "jug", x: 0.4, y: 22.7 },
    { id: "h37", kind: "normal", type: "jug", x: -0.5, y: 23.2 },
    { id: "h38", kind: "normal", type: "jug", x: 0.1, y: 24.2 },
    { id: "h39", kind: "normal", type: "jug", x: -0.3, y: 24.6, scale: 2 },
    { id: "h40", kind: "normal", type: "jug", x: 0.3, y: 25.4, scale: 2 },
    { id: "h41", kind: "normal", type: "crimp", x: -0.3, y: 26.0 },
    { id: "h42", kind: "normal", type: "crimp", x: 0.1, y: 26.7 },
    { id: "h43", kind: "normal", type: "rail", x: -0.1, y: 27.2 },
    { id: "h44", kind: "normal", type: "crimp", x: 0.3, y: 27.9 },
    { id: "h45", kind: "normal", type: "crimp", x: -0.1, y: 28.3 },
    { id: "h46", kind: "normal", type: "jug", x: 0.4, y: 29.3, scale: 2 },
    { id: "h47", kind: "normal", type: "jug", x: -0.1, y: 29.9, scale: 2 },
    { id: "h48", kind: "normal", type: "jug", x: 0.4, y: 30.4 },
    { id: "h49", kind: "normal", type: "jug", x: -0.3, y: 31.0 },
    { id: "h50", kind: "normal", type: "jug", x: 0.3, y: 32.0 },
    { id: "h51", kind: "normal", type: "jug", x: -0.2, y: 32.5 },
    { id: "h52", kind: "normal", type: "jug", x: 0.3, y: 33.1 },
    { id: "h53", kind: "normal", type: "jug", x: -0.4, y: 34.0 },
    { id: "h54", kind: "normal", type: "jug", x: 0.1, y: 34.7 },
    { id: "h55", kind: "finish", type: "jug", x: -0.1, y: 35.5 }
  ]
};
