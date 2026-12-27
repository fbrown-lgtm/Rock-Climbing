// Route data for "Halfway Roof" (step 58), in World 2.
// Only horns and rails (and a jug to finish). The wall folds in and out on the
// way up. Two feet can share a rail, so the rails are good places to rest.
// (What each part of a hold means is explained in route-5-6.js.)

export const halfwayRoof = {
  id: "halfway-roof",
  name: "Halfway Roof",
  grade: "5.10",
  difficulty: 474, // the grading score, from the test climber in js/grader.js (2026-12-27)
  holdColor: "purple",

  // This wall fills the gap between Bend in the Wall and The Prow, so it's made
  // of connected panels (see js/panels.js). The "left" points lie on the edge of
  // Bend in the Wall, and the "right" points on the edge of The Prow. The panels
  // are folded and turned to reach from one edge to the other. The numbers were
  // worked out by a script, so don't change them by hand, or gaps will show.
  panelWall: {
    points: {
      left0: { x: -0.75, y: 0 },
      right0: { x: 0.75, y: 0 },
      left1: { x: -0.75, y: 3 },
      right1: { x: 0.75, y: 3.5 },
      left2: { x: -0.784, y: 6 },
      right2: { x: 1.751, y: 6.328 },
      left3: { x: 0.792, y: 9.676 },
      right3: { x: 2.331, y: 9.78 },
      right4: { x: 2.628, y: 11.758 },
      left4: { x: 0.813, y: 14.676 },
      right5: { x: 2.642, y: 14.757 }
    },
    panels: [
      { id: "panel1", points: ["left0", "right0", "right1", "left1"], angle: 0 },
      { id: "panel2", points: ["left1", "right1", "left2"], angle: -15.772, attachedTo: "panel1" },
      { id: "panel3", points: ["left2", "right1", "right2"], angle: 55.469, attachedTo: "panel2" },
      { id: "panel4", points: ["left2", "right2", "left3"], angle: 3.819, attachedTo: "panel3" },
      { id: "panel5", points: ["left3", "right2", "right3"], angle: -52.286, attachedTo: "panel4" },
      { id: "panel6", points: ["left3", "right3", "right4"], angle: 30.779, attachedTo: "panel5" },
      { id: "panel7", points: ["left3", "right4", "right5", "left4"], angle: -49.118, attachedTo: "panel6" }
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
    { id: "h1", kind: "start", type: "rail", x: -0.3, y: 0.4 },
    { id: "h2", kind: "start", type: "rail", x: 0.3, y: 0.5 },
    { id: "h3", kind: "start", type: "rail", x: -0.3, y: 1.4 },
    { id: "h4", kind: "start", type: "rail", x: 0.3, y: 1.5 },
    { id: "h5", kind: "normal", type: "horn", x: -0.4, y: 2.2 },
    { id: "h6", kind: "normal", type: "rail", x: 0.1, y: 2.5 },
    { id: "h7", kind: "normal", type: "horn", x: 0.2, y: 3.5 },
    { id: "h8", kind: "normal", type: "horn", x: -0.1, y: 4.3 },
    { id: "h9", kind: "normal", type: "rail", x: 0.2, y: 5.3 },
    { id: "h10", kind: "normal", type: "horn", x: 0.3, y: 6.8 },
    { id: "h11", kind: "normal", type: "rail", x: 1.1, y: 6.9 },
    { id: "h12", kind: "normal", type: "horn", x: 0.6, y: 7.2 },
    { id: "h13", kind: "normal", type: "horn", x: 1.4, y: 8.0 },
    { id: "h14", kind: "normal", type: "rail", x: 0.7, y: 8.1 },
    { id: "h15", kind: "normal", type: "rail", x: 1.6, y: 8.9 },
    { id: "h16", kind: "normal", type: "rail", x: 1.1, y: 9.5 },
    { id: "h17", kind: "normal", type: "horn", x: 1.1, y: 10.5 },
    { id: "h18", kind: "normal", type: "rail", x: 2.1, y: 11.0 },
    { id: "h19", kind: "normal", type: "rail", x: 1.2, y: 11.8 },
    { id: "h20", kind: "normal", type: "horn", x: 1.4, y: 12.7 },
    { id: "h21", kind: "normal", type: "rail", x: 2.1, y: 13.5 },
    { id: "h22", kind: "finish", type: "jug", x: 1.7, y: 14.0 }
  ]
};
