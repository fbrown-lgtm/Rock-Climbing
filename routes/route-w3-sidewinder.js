// Route data for "Sidewinder" (step 56), in World 3. A wall 22 meters tall.
// It starts on a slab, goes straight up, has a gentle overhang, and ends straight.
// Most holds pull or push sideways: side pulls, gastons, edges and rails.
// side = which way the flat side of a side pull or gaston faces. Keep your body
// on the other side of a side pull's flat side, but on a gaston's flat side.
// (What each part of a hold means is explained in route-5-6.js.)

export const sidewinder = {
  id: "sidewinder",
  name: "Sidewinder",
  grade: "5.10",
  difficulty: 474, // the grading score, from the test climber in js/grader.js (2026-12-31)
  holdColor: "orange",

  // The wall's panels, from the bottom up (see js/wall.js).
  // angle 0 = straight, below 0 = slab (leans back), above 0 = overhang.
  wallPanels: [
    { height: 8, angle: -15 },
    { height: 6.5, angle: 0 },
    { height: 2.5, angle: 15 },
    { height: 5, angle: 0 }
  ],

  // Which hold each limb starts on.
  startPositions: {
    leftFoot: "h1",
    rightFoot: "h2",
    leftHand: "h3",
    rightHand: "h4"
  },

  holds: [
    { id: "h1", kind: "start", type: "edge", x: -0.5, y: 0.4 },
    { id: "h2", kind: "start", type: "edge", x: 0.4, y: 0.5 },
    { id: "h3", kind: "start", type: "edge", x: -0.3, y: 1.4 },
    { id: "h4", kind: "start", type: "rail", x: 0.4, y: 1.5 },
    { id: "h5", kind: "normal", type: "edge", x: -0.6, y: 2.0 },
    { id: "h6", kind: "normal", type: "sidepull", x: 0.5, y: 2.9, side: "right" },
    { id: "h7", kind: "normal", type: "rail", x: -0.4, y: 3.7 },
    { id: "h8", kind: "normal", type: "sidepull", x: 0.6, y: 4.3, side: "right" },
    { id: "h9", kind: "normal", type: "rail", x: -0.4, y: 4.8 },
    { id: "h10", kind: "normal", type: "rail", x: 0.4, y: 5.9 },
    { id: "h11", kind: "normal", type: "sidepull", x: -0.3, y: 6.4, side: "left" },
    { id: "h12", kind: "normal", type: "rail", x: 0.2, y: 7.1 },
    { id: "h13", kind: "normal", type: "gaston", x: -0.3, y: 7.6, side: "right" },
    { id: "h14", kind: "normal", type: "rail", x: 0.5, y: 8.9 },
    { id: "h15", kind: "normal", type: "sidepull", x: -0.6, y: 9.3, side: "left" },
    { id: "h16", kind: "normal", type: "edge", x: 0.3, y: 9.9 },
    { id: "h17", kind: "normal", type: "edge", x: -0.2, y: 10.6 },
    { id: "h18", kind: "normal", type: "sidepull", x: 0.5, y: 11.3, side: "right" },
    { id: "h19", kind: "normal", type: "rail", x: -0.2, y: 12.0 },
    { id: "h20", kind: "normal", type: "rail", x: 0.1, y: 12.4 },
    { id: "h21", kind: "normal", type: "sidepull", x: -0.2, y: 13.5, side: "left" },
    { id: "h22", kind: "normal", type: "rail", x: 0.3, y: 13.9 },
    { id: "h23", kind: "normal", type: "edge", x: -0.4, y: 14.8 },
    { id: "h24", kind: "normal", type: "sidepull", x: 0.6, y: 15.5, side: "right" },
    { id: "h25", kind: "normal", type: "rail", x: -0.1, y: 16.2 },
    { id: "h26", kind: "normal", type: "edge", x: 0.5, y: 17.0 },
    { id: "h27", kind: "normal", type: "rail", x: -0.3, y: 17.5 },
    { id: "h28", kind: "normal", type: "sidepull", x: 0.6, y: 18.5, side: "right" },
    { id: "h29", kind: "normal", type: "rail", x: -0.3, y: 19.0 },
    { id: "h30", kind: "normal", type: "gaston", x: 0.1, y: 19.6, side: "left" },
    { id: "h31", kind: "normal", type: "edge", x: -0.4, y: 20.6 },
    { id: "h32", kind: "finish", type: "jug", x: 0.1, y: 21.3 }
  ]
};
