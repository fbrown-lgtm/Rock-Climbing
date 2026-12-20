// Route data for "Cave Roof", graded 5.11 (step 39), in World 2.
// A straight start, a 45 degree steep overhang (+3 drain, -4 position),
// a 30 degree overhang, then straight to the top. Big jugs and pockets on the
// steep part. Without a rest it's just out of reach (about 250 stamina).

export const caveRoof = {
  id: "cave-roof",
  name: "Cave Roof",
  grade: "5.11",
  holdColor: "gold",

  // The wall's panels, from the bottom up (see js/wall.js).
  // angle 0 = straight, below 0 = slab (leans back), above 0 = overhang.
  wallPanels: [
    { height: 3, angle: 0 },
    { height: 2, angle: 45 },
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
    { id: "h1", kind: "start", type: "jug", x: -0.5, y: 0.4 },
    { id: "h2", kind: "start", type: "pocket", x: 0.4, y: 0.5 },
    { id: "h3", kind: "start", type: "jug", x: -0.3, y: 1.4 },
    { id: "h4", kind: "start", type: "pocket", x: 0.5, y: 1.5 },
    { id: "h5", kind: "normal", type: "jug", x: 0.0, y: 2.3 },
    { id: "h6", kind: "normal", type: "jug", x: -0.5, y: 2.9 },
    { id: "h7", kind: "normal", type: "jug", x: 0.4, y: 3.5 },
    { id: "h8", kind: "normal", type: "jug", x: -0.3, y: 4.2 },
    { id: "h9", kind: "normal", type: "pocket", x: 0.5, y: 4.9 },
    { id: "h10", kind: "normal", type: "jug", x: -0.4, y: 5.5 },
    { id: "h11", kind: "normal", type: "jug", x: 0.2, y: 6.2 },
    { id: "h12", kind: "normal", type: "jug", x: 0.6, y: 6.8 },
    { id: "h13", kind: "normal", type: "jug", x: -0.3, y: 7.6 },
    { id: "h14", kind: "normal", type: "pocket", x: 0.4, y: 8.4 },
    { id: "h15", kind: "finish", type: "jug", x: 0.0, y: 9.4 }
  ]
};
