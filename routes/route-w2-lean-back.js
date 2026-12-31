// Route data for "Lean Back" (step 58), in World 2.
// Edges and slopers. The wall starts as a slab, then turns to face left.
// (What each part of a hold means is explained in route-5-6.js.)

export const leanBack = {
  id: "lean-back",
  name: "Lean Back",
  grade: "5.6",
  difficulty: 332, // the grading score, from the test climber in js/grader.js (2026-12-31)
  holdColor: "yellow",

  // This wall fills the gap between Slab Dance and Bend in the Wall, so it's made
  // of connected panels (see js/panels.js). The "left" points lie on the edge of
  // Slab Dance, and the "right" points on the edge of Bend in the Wall. The panels
  // are folded and turned to reach from one edge to the other. The numbers were
  // worked out by a script, so don't change them by hand, or gaps will show.
  panelWall: {
    points: {
      left0: { x: -1.2, y: 0 },
      right0: { x: 1.2, y: 0 },
      left1: { x: -1.2, y: 3 },
      right1: { x: 1.658, y: 2.965 },
      left2: { x: -1.163, y: 6 },
      right2: { x: 1.695, y: 5.965 },
      right3: { x: 3.277, y: 9.638 },
      left3: { x: -0.692, y: 14.987 },
      right4: { x: 3.539, y: 14.632 }
    },
    panels: [
      { id: "panel1", points: ["left0", "right0", "left1"], angle: -30 },
      { id: "panel2", points: ["left1", "right0", "right1"], angle: 42.744, attachedTo: "panel1" },
      { id: "panel3", points: ["left1", "right1", "right2", "left2"], angle: -12.678, attachedTo: "panel2" },
      { id: "panel4", points: ["left2", "right2", "right3"], angle: 40.016, attachedTo: "panel3" },
      { id: "panel5", points: ["left2", "right3", "right4", "left3"], angle: -37.955, attachedTo: "panel4" }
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
    { id: "h1", kind: "start", type: "edge", x: -0.3, y: 0.4 },
    { id: "h2", kind: "start", type: "edge", x: 0.3, y: 0.5 },
    { id: "h3", kind: "start", type: "edge", x: -0.2, y: 1.4 },
    { id: "h4", kind: "start", type: "edge", x: 0.4, y: 1.5 },
    { id: "h5", kind: "normal", type: "edge", x: -0.1, y: 2.0 },
    { id: "h6", kind: "normal", type: "sloper", x: 0.5, y: 2.5 },
    { id: "h7", kind: "normal", type: "edge", x: -0.1, y: 3.1 },
    { id: "h8", kind: "normal", type: "edge", x: 0.5, y: 3.6 },
    { id: "h9", kind: "normal", type: "sloper", x: -0.1, y: 4.3 },
    { id: "h10", kind: "normal", type: "edge", x: 0.6, y: 4.7 },
    { id: "h11", kind: "normal", type: "sloper", x: 0.0, y: 5.4 },
    { id: "h12", kind: "normal", type: "edge", x: 0.6, y: 5.8 },
    { id: "h13", kind: "normal", type: "edge", x: 0.1, y: 6.4 },
    { id: "h14", kind: "normal", type: "sloper", x: 0.8, y: 6.8 },
    { id: "h15", kind: "normal", type: "edge", x: 0.3, y: 7.4 },
    { id: "h16", kind: "normal", type: "sloper", x: 1.1, y: 8.0 },
    { id: "h17", kind: "normal", type: "edge", x: 0.5, y: 8.5 },
    { id: "h18", kind: "normal", type: "edge", x: 1.3, y: 8.9 },
    { id: "h19", kind: "normal", type: "sloper", x: 0.8, y: 9.5 },
    { id: "h20", kind: "normal", type: "edge", x: 1.5, y: 10.0 },
    { id: "h21", kind: "normal", type: "sloper", x: 0.9, y: 10.6 },
    { id: "h22", kind: "normal", type: "edge", x: 1.6, y: 11.1 },
    { id: "h23", kind: "normal", type: "edge", x: 1.0, y: 11.7 },
    { id: "h24", kind: "normal", type: "sloper", x: 1.6, y: 12.2 },
    { id: "h25", kind: "normal", type: "edge", x: 1.0, y: 12.8 },
    { id: "h26", kind: "normal", type: "sloper", x: 1.6, y: 13.3 },
    { id: "h27", kind: "finish", type: "jug", x: 1.4, y: 14.1 }
  ]
};
