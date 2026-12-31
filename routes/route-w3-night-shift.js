// Route data for "Night Shift", in World 3.
// It winds left and right up the last wall of World 3, over two short overhangs.
// It uses 9 types of holds, with jugs in between for resting. The finish is
// about 23 m up, so the wall goes on above it.
// (side = which way the flat side of a side pull faces.)
// (What each part of a hold means is explained in route-5-6.js.)

export const nightShift = {
  id: "night-shift",
  name: "Night Shift",
  grade: "5.11",
  difficulty: 509, // the grading score, from the test climber in js/grader.js (2026-12-31)
  holdColor: "black",

  // This wall stands at the right end of World 3, next to The Long Haul. It's made
  // of connected panels (see js/panels.js). The "left" points lie on the edge of
  // The Long Haul. The "right" points are the end of the wall. The panels are folded
  // and turned to reach from one edge to the other. The numbers were worked out by
  // a script, so don't change them by hand, or gaps will show.
  panelWall: {
    points: {
      left0: { x: -2, y: 0 },
      right0: { x: 2, y: 0 },
      right1: { x: 2, y: 8 },
      left1: { x: -2, y: 9 },
      right2: { x: 2.0451, y: 10.9997 },
      left2: { x: -1.9549, y: 11.9997 },
      left3: { x: -1.9549, y: 14.9997 },
      right3: { x: 2.0451, y: 16.9997 },
      left4: { x: -2.3503, y: 20.9866 },
      right4: { x: 3.2051, y: 19.7663 },
      right5: { x: 4.6983, y: 29.6542 },
      left5: { x: -2.5316, y: 34.9854 }
    },
    panels: [
      { id: "panel1", points: ["left0", "right0", "right1", "left1"], angle: 0 },
      { id: "panel2", points: ["left1", "right1", "right2", "left2"], angle: 20.5647, attachedTo: "panel1" },
      { id: "panel3", points: ["left2", "right2", "right3", "left3"], angle: -20.5647, attachedTo: "panel2" },
      { id: "panel4", points: ["left3", "right3", "left4"], angle: -32.8421, attachedTo: "panel3" },
      { id: "panel5", points: ["left4", "right3", "right4"], angle: 52.0191, attachedTo: "panel4" },
      { id: "panel6", points: ["left4", "right4", "right5"], angle: -14.1849, attachedTo: "panel5" },
      { id: "panel7", points: ["left4", "right5", "left5"], angle: -13.2168, attachedTo: "panel6" }
    ]
  },

  // Which hold each limb starts on.
  startPositions: {
    leftFoot: "h1",
    rightFoot: "h2",
    leftHand: "h3",
    rightHand: "h4"
  },

  // x and y are spots on the wall's flat map (the wall unfolded).
  holds: [
    { id: "h1", kind: "start", type: "jug", x: -0.1, y: 0.4 },
    { id: "h2", kind: "start", type: "jug", x: 0.5, y: 0.49 },
    { id: "h3", kind: "start", type: "jug", x: -0.1, y: 1.41 },
    { id: "h4", kind: "start", type: "jug", x: 0.5, y: 1.47 },
    { id: "h5", kind: "normal", type: "rail", x: 0.1, y: 1.99 },
    { id: "h6", kind: "normal", type: "jug", x: 0.5, y: 2.65 },
    { id: "h7", kind: "normal", type: "sloper", x: 1.09, y: 3.55 },
    { id: "h8", kind: "normal", type: "jug", x: 0.2, y: 4.17 },
    { id: "h9", kind: "normal", type: "jug", x: 0.98, y: 4.71 },
    { id: "h10", kind: "normal", type: "jug", x: 0.29, y: 5.34 },
    { id: "h11", kind: "normal", type: "edge", x: -0.58, y: 6.65 },
    { id: "h12", kind: "normal", type: "pinch", x: 0.1, y: 6.97 },
    { id: "h13", kind: "normal", type: "jug", x: -0.29, y: 7.79, scale: 1.5 },
    { id: "h14", kind: "normal", type: "undercling", x: -0.48, y: 8.35 },
    { id: "h15", kind: "normal", type: "edge", x: 0.2, y: 8.93 },
    { id: "h16", kind: "normal", type: "rail", x: 0.48, y: 9.33 },
    { id: "h17", kind: "normal", type: "jug", x: 0.02, y: 10, scale: 1.5 },
    { id: "h18", kind: "normal", type: "jug", x: 0.68, y: 10.24 },
    { id: "h19", kind: "normal", type: "jug", x: 0.04, y: 10.9 },
    { id: "h20", kind: "normal", type: "horn", x: 0.59, y: 11.06 },
    { id: "h21", kind: "normal", type: "pocket", x: 0.5, y: 11.79 },
    { id: "h22", kind: "normal", type: "sidepull", x: 0.86, y: 12.11, side: "right" },
    { id: "h23", kind: "normal", type: "jug", x: 0.84, y: 13.18 },
    { id: "h24", kind: "normal", type: "sloper", x: 0.3, y: 14.06 },
    { id: "h25", kind: "normal", type: "jug", x: 0.36, y: 14.6 },
    { id: "h26", kind: "normal", type: "edge", x: -0.35, y: 15.5 },
    { id: "h27", kind: "normal", type: "horn", x: 0.32, y: 15.59 },
    { id: "h28", kind: "normal", type: "sidepull", x: -0.13, y: 16.55, side: "left" },
    { id: "h29", kind: "normal", type: "jug", x: -0.16, y: 17.25, scale: 1.5 },
    { id: "h30", kind: "normal", type: "jug", x: 0.51, y: 17.22, scale: 1.5 },
    { id: "h31", kind: "normal", type: "jug", x: 0.41, y: 17.67 },
    { id: "h32", kind: "normal", type: "rail", x: 0.07, y: 18.38 },
    { id: "h33", kind: "normal", type: "edge", x: 0.56, y: 18.59 },
    { id: "h34", kind: "normal", type: "rail", x: 1.02, y: 18.61 },
    { id: "h35", kind: "normal", type: "jug", x: 1.15, y: 19.39 },
    { id: "h36", kind: "normal", type: "jug", x: 0.14, y: 20.03 },
    { id: "h37", kind: "normal", type: "jug", x: 0.42, y: 21.04, scale: 1.5 },
    { id: "h38", kind: "normal", type: "undercling", x: 0.6, y: 21.67 },
    { id: "h39", kind: "finish", type: "jug", x: 0.66, y: 22.76 }
  ]
};
