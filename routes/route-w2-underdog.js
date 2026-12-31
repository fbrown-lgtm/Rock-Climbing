// Route data for "Underdog" (step 58), in World 2.
// Pinches and underclings are the hard parts. The jugs and edges are for your
// feet and for resting.
// (What each part of a hold means is explained in route-5-6.js.)

export const underdog = {
  id: "underdog",
  name: "Underdog",
  grade: "5.10",
  difficulty: 497, // the grading score, from the test climber in js/grader.js (2026-12-30)
  holdColor: "deepskyblue",

  // This wall fills the gap between The Prow and Cave Roof, so it's made
  // of connected panels (see js/panels.js). The "left" points lie on the edge of
  // The Prow, and the "right" points on the edge of Cave Roof. The panels
  // are folded and turned to reach from one edge to the other. The numbers were
  // worked out by a script, so don't change them by hand, or gaps will show.
  panelWall: {
    points: {
      left0: { x: -0.75, y: 0 },
      right0: { x: 0.75, y: 0 },
      right1: { x: 0.75, y: 3 },
      left1: { x: -0.75, y: 3.5 },
      right2: { x: 0.942, y: 4.991 },
      left2: { x: -0.863, y: 6.498 },
      right3: { x: 0.961, y: 6.991 },
      right4: { x: 0.068, y: 9.855 },
      left3: { x: -1.905, y: 9.839 },
      left4: { x: -1.842, y: 11.838 },
      right5: { x: 0.371, y: 11.832 },
      right6: { x: -0.668, y: 14.646 },
      left5: { x: -2.881, y: 14.653 }
    },
    panels: [
      { id: "panel1", points: ["left0", "right0", "right1", "left1"], angle: 0 },
      { id: "panel2", points: ["left1", "right1", "right2"], angle: 46.508, attachedTo: "panel1" },
      { id: "panel3", points: ["left1", "right2", "left2"], angle: -25.452, attachedTo: "panel2" },
      { id: "panel4", points: ["left2", "right2", "right3"], angle: 5.551, attachedTo: "panel3" },
      { id: "panel5", points: ["left2", "right3", "right4", "left3"], angle: -24.368, attachedTo: "panel4" },
      { id: "panel6", points: ["left3", "right4", "left4"], angle: 23.427, attachedTo: "panel5" },
      { id: "panel7", points: ["left4", "right4", "right5"], angle: 9.57, attachedTo: "panel6" },
      { id: "panel8", points: ["left4", "right5", "right6", "left5"], angle: -28.044, attachedTo: "panel7" }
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
    { id: "h1", kind: "start", type: "jug", x: -0.3, y: 0.4 },
    { id: "h2", kind: "start", type: "jug", x: 0.3, y: 0.5 },
    { id: "h3", kind: "start", type: "jug", x: -0.3, y: 1.4 },
    { id: "h4", kind: "start", type: "jug", x: 0.3, y: 1.5 },
    { id: "h5", kind: "normal", type: "edge", x: -0.2, y: 2.8 },
    { id: "h6", kind: "normal", type: "pinch", x: 0.4, y: 3.5 },
    { id: "h7", kind: "normal", type: "pinch", x: -0.5, y: 4.2 },
    { id: "h8", kind: "normal", type: "edge", x: 0.2, y: 4.2 },
    { id: "h9", kind: "normal", type: "jug", x: -0.2, y: 5.0 },
    { id: "h10", kind: "normal", type: "undercling", x: 0.5, y: 5.6 },
    { id: "h11", kind: "normal", type: "edge", x: -0.3, y: 5.8 },
    { id: "h12", kind: "normal", type: "jug", x: 0.3, y: 6.5 },
    { id: "h13", kind: "normal", type: "pinch", x: -0.4, y: 7.1 },
    { id: "h14", kind: "normal", type: "undercling", x: -0.1, y: 8.3 },
    { id: "h15", kind: "normal", type: "edge", x: -0.9, y: 8.7 },
    { id: "h16", kind: "normal", type: "jug", x: -0.1, y: 8.8 },
    { id: "h17", kind: "normal", type: "pinch", x: -1.1, y: 9.7 },
    { id: "h18", kind: "normal", type: "edge", x: -0.6, y: 10.0 },
    { id: "h19", kind: "normal", type: "pinch", x: -1.2, y: 10.7 },
    { id: "h20", kind: "normal", type: "undercling", x: -0.5, y: 10.9 },
    { id: "h21", kind: "normal", type: "edge", x: -1.2, y: 11.7 },
    { id: "h22", kind: "normal", type: "pinch", x: -1.3, y: 12.7 },
    { id: "h23", kind: "finish", type: "jug", x: -1.5, y: 14.0 }
  ]
};
