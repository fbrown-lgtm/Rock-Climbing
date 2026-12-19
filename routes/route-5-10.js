// Route data for "Undercling Roof", graded 5.10 (step 38), in World 1.
// Underclings (pull UP on them while they're low), crimps, and one pocket,
// with long reaches between them. It sits between Pocket Line (5.9) and
// Crimp Tower (5.12). Resting helps a lot.

export const underclingRoof = {
  id: "undercling-roof",
  name: "Undercling Roof",
  grade: "5.10",
  holdColor: "red",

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
    { id: "h16", kind: "finish", type: "jug", x: 0.1, y: 9.4 }
  ]
};
