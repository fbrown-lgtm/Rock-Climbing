// Route data for "Cool Down", in World 2.
// The easiest climb in World 2, at the right end of the wall. It's straight at first,
// then it leans back a little. Most holds are jugs, and some of them are extra big
// or on a volume.
// (What each part of a hold means is explained in route-5-6.js.)

export const coolDown = {
  id: "cool-down",
  name: "Cool Down",
  grade: "5.3",
  difficulty: 199, // the grading score, from the test climber in js/grader.js (2027-01-01)
  holdColor: "white",

  // How far the wall goes to the left and right, measured from its middle.
  edges: { left: -1, right: 1.1 },

  // The wall's panels, from the bottom up (see js/wall.js).
  // angle 0 = straight, below 0 = slab (leans back), above 0 = overhang.
  // Pinball's wall reaches over to this one, so if you change these numbers,
  // Pinball's wall needs new numbers too.
  wallPanels: [
    { height: 6, angle: 0 },
    { height: 9, angle: -8 }
  ],

  // Which hold each limb starts on.
  startPositions: {
    leftFoot: "h1",
    rightFoot: "h2",
    leftHand: "h3",
    rightHand: "h4"
  },

  // x and y are spots on the wall.
  // onVolume: this hold is on the volume with that id, not on the wall (step 65).
  holds: [
    { id: "h1", kind: "start", type: "jug", x: -0.2, y: 0.4 },
    { id: "h2", kind: "start", type: "jug", x: 0.4, y: 0.5 },
    { id: "h3", kind: "start", type: "jug", x: -0.2, y: 1.4 },
    { id: "h4", kind: "start", type: "jug", x: 0.4, y: 1.5 },
    { id: "h5", kind: "normal", type: "jug", x: 0, y: 1.9 },
    { id: "h6", kind: "normal", type: "horn", x: 0.6, y: 2.3 },
    { id: "h7", kind: "normal", type: "jug", x: -0.2, y: 2.7, scale: 1.5 },
    { id: "h8", kind: "normal", type: "jug", x: 0.5, y: 3.1 },
    { id: "h9", kind: "normal", type: "volume", x: 0.6, y: 4.2, shape: "hexagon" },
    { id: "h10", kind: "normal", type: "jug", x: 0.6, y: 4.2, onVolume: "h9" },
    { id: "h11", kind: "normal", type: "jug", x: 0.6, y: 4.8 },
    { id: "h12", kind: "normal", type: "jug", x: 0.2, y: 5 },
    { id: "h13", kind: "normal", type: "rail", x: 0.2, y: 5.6 },
    { id: "h14", kind: "normal", type: "jug", x: -0.2, y: 6.4 },
    { id: "h15", kind: "normal", type: "volume", x: 0.3, y: 6.7, shape: "hexagon" },
    { id: "h16", kind: "normal", type: "jug", x: 0.3, y: 6.7, onVolume: "h15" },
    { id: "h17", kind: "normal", type: "edge", x: -0.3, y: 6.8 },
    { id: "h18", kind: "normal", type: "jug", x: -0.1, y: 7.2 },
    { id: "h19", kind: "normal", type: "jug", x: -0.5, y: 7.7 },
    { id: "h20", kind: "normal", type: "rail", x: 0.1, y: 8.2 },
    { id: "h21", kind: "normal", type: "jug", x: -0.5, y: 8.7 },
    { id: "h22", kind: "normal", type: "jug", x: 0.3, y: 9.3 },
    { id: "h23", kind: "normal", type: "jug", x: -0.2, y: 9.8 },
    { id: "h24", kind: "normal", type: "jug", x: 0.4, y: 10.2, scale: 1.5 },
    { id: "h25", kind: "normal", type: "jug", x: -0.3, y: 10.8 },
    { id: "h26", kind: "normal", type: "volume", x: 0.3, y: 11.4, shape: "hexagon" },
    { id: "h27", kind: "normal", type: "jug", x: 0.3, y: 11.4, onVolume: "h26" },
    { id: "h28", kind: "normal", type: "jug", x: 0.6, y: 11.9 },
    { id: "h29", kind: "normal", type: "jug", x: 0.6, y: 12.4, scale: 1.5 },
    { id: "h30", kind: "normal", type: "pocket", x: -0.2, y: 13 },
    { id: "h31", kind: "normal", type: "horn", x: 0.5, y: 13.6 },
    { id: "h32", kind: "finish", type: "jug", x: 0, y: 14.4 }
  ]
};
