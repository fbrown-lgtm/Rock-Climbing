// Route data for "Tall Wall 30", in World 3. A wall 30 meters tall.
// A slab, then straight, one longer overhang, then straight to the top. Crimps
// and underclings, volumes for your feet, and a few big jugs to rest on.
// (What each part of a hold means is explained in route-5-6.js.)

export const tallWall30 = {
  id: "tall-wall-30",
  name: "Tall Wall 30",
  grade: "5.13",
  difficulty: 630, // the grading score, from the test climber in js/grader.js (2026-12-31)
  holdColor: "yellow",

  // The wall's panels, from the bottom up (see js/wall.js).
  // angle 0 = straight, below 0 = slab (leans back), above 0 = overhang.
  wallPanels: [
    { height: 12.5, angle: -15 },
    { height: 3.5, angle: 0 },
    { height: 3, angle: 20 },
    { height: 11, angle: 0 }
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
    { id: "h5", kind: "normal", type: "jug", x: -0.2, y: 2.3 },
    { id: "h6", kind: "normal", type: "crimp", x: 0.2, y: 2.9 },
    { id: "h7", kind: "normal", type: "jug", x: -0.6, y: 3.5 },
    { id: "h8", kind: "normal", type: "volume", x: 0.9, y: 3.7 },
    { id: "h9", kind: "normal", type: "crimp", x: 0.4, y: 4.2 },
    { id: "h10", kind: "normal", type: "jug", x: -0.4, y: 5.0 },
    { id: "h11", kind: "normal", type: "jug", x: 0.4, y: 5.6 },
    { id: "h12", kind: "normal", type: "crimp", x: -0.2, y: 6.1 },
    { id: "h13", kind: "normal", type: "volume", x: -0.8, y: 7.0 },
    { id: "h14", kind: "normal", type: "jug", x: 0.5, y: 7.2 },
    { id: "h15", kind: "normal", type: "jug", x: -0.2, y: 7.9 },
    { id: "h16", kind: "normal", type: "jug", x: 0.4, y: 8.3 },
    { id: "h17", kind: "normal", type: "crimp", x: -0.4, y: 9.7 },
    { id: "h18", kind: "normal", type: "volume", x: -0.9, y: 9.8 },
    { id: "h19", kind: "normal", type: "jug", x: 0.2, y: 10.2 },
    { id: "h20", kind: "normal", type: "crimp", x: -0.3, y: 10.4 },
    { id: "h21", kind: "normal", type: "undercling", x: 0.4, y: 11.4 },
    { id: "h22", kind: "normal", type: "jug", x: -0.5, y: 11.6 },
    { id: "h23", kind: "normal", type: "volume", x: 1.0, y: 12.0 },
    { id: "h24", kind: "normal", type: "crimp", x: 0.5, y: 12.7 },
    { id: "h25", kind: "normal", type: "jug", x: -0.3, y: 13.5 },
    { id: "h26", kind: "normal", type: "jug", x: 0.4, y: 14.2, scale: 2 },
    { id: "h27", kind: "normal", type: "jug", x: -0.3, y: 14.6, scale: 2 },
    { id: "h28", kind: "normal", type: "jug", x: 0.3, y: 15.4 },
    { id: "h29", kind: "normal", type: "undercling", x: -0.3, y: 16.1 },
    { id: "h30", kind: "normal", type: "jug", x: 0.4, y: 16.7 },
    { id: "h31", kind: "normal", type: "undercling", x: -0.3, y: 17.4 },
    { id: "h32", kind: "normal", type: "jug", x: 0.3, y: 18.2 },
    { id: "h33", kind: "normal", type: "undercling", x: -0.2, y: 18.6 },
    { id: "h34", kind: "normal", type: "jug", x: 0.2, y: 19.0 },
    { id: "h35", kind: "normal", type: "jug", x: -0.2, y: 19.9, scale: 2 },
    { id: "h36", kind: "normal", type: "jug", x: 0.3, y: 20.6, scale: 2 },
    { id: "h37", kind: "normal", type: "crimp", x: -0.1, y: 21.6 },
    { id: "h38", kind: "normal", type: "volume", x: -0.7, y: 22.0 },
    { id: "h39", kind: "normal", type: "jug", x: 0.3, y: 22.3 },
    { id: "h40", kind: "normal", type: "crimp", x: -0.6, y: 23.2 },
    { id: "h41", kind: "normal", type: "jug", x: 0.1, y: 23.5 },
    { id: "h42", kind: "normal", type: "jug", x: -0.5, y: 24.1 },
    { id: "h43", kind: "normal", type: "undercling", x: 0.3, y: 24.8 },
    { id: "h44", kind: "normal", type: "volume", x: 0.6, y: 25.5 },
    { id: "h45", kind: "normal", type: "jug", x: -0.3, y: 25.8 },
    { id: "h46", kind: "normal", type: "crimp", x: 0.3, y: 25.9 },
    { id: "h47", kind: "normal", type: "jug", x: -0.2, y: 27.0, scale: 2 },
    { id: "h48", kind: "normal", type: "jug", x: 0.3, y: 27.6, scale: 2 },
    { id: "h49", kind: "normal", type: "jug", x: -0.2, y: 28.2 },
    { id: "h50", kind: "normal", type: "jug", x: 0.1, y: 28.9 },
    { id: "h51", kind: "finish", type: "jug", x: -0.1, y: 29.5 }
  ]
};
