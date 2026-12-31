// Route data for "Switchback" (step 58), in World 3.
// Side pulls and gastons are the hard parts, so you keep switching sides. The
// jugs are for resting. It's about 27.5 m tall.
// (What each part of a hold means is explained in route-5-6.js.)

export const switchback = {
  id: "switchback",
  name: "Switchback",
  grade: "5.13",
  difficulty: 607, // the grading score, from the test climber in js/grader.js (2026-12-31)
  holdColor: "teal",

  // This wall fills the gap between Tall Wall 30 and Tall Wall 25, so it's made
  // of connected panels (see js/panels.js). The "left" points lie on the edge of
  // Tall Wall 30, and the "right" points on the edge of Tall Wall 25. The panels
  // are folded and turned to reach from one edge to the other. The numbers were
  // worked out by a script, so don't change them by hand, or gaps will show.
  panelWall: {
    points: {
      left0: { x: -1.2, y: 0 },
      right0: { x: 1.2, y: 0 },
      right1: { x: 1.2, y: 6 },
      left1: { x: -2.1705, y: 12.4623 },
      right2: { x: 1.9914, y: 7.8368 },
      right3: { x: 1.3322, y: 16.8126 },
      left2: { x: -1.8993, y: 15.9517 },
      left3: { x: -1.0482, y: 18.8285 },
      right4: { x: 1.8996, y: 18.7304 },
      right5: { x: 2.4422, y: 24.7058 },
      left4: { x: -0.0534, y: 29.7834 }
    },
    panels: [
      { id: "panel1", points: ["left0", "right0", "right1"], angle: 0 },
      { id: "panel2", points: ["left0", "right1", "left1"], angle: -35.8095, attachedTo: "panel1" },
      { id: "panel3", points: ["left1", "right1", "right2"], angle: 38.3849, attachedTo: "panel2" },
      { id: "panel4", points: ["left1", "right2", "right3"], angle: -21.5477, attachedTo: "panel3" },
      { id: "panel5", points: ["left1", "right3", "left2"], angle: 13.3987, attachedTo: "panel4" },
      { id: "panel6", points: ["left2", "right3", "right4", "left3"], angle: 17.746, attachedTo: "panel5" },
      { id: "panel7", points: ["left3", "right4", "right5", "left4"], angle: -16.7404, attachedTo: "panel6" }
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
    { id: "h3", kind: "start", type: "jug", x: -0.4, y: 1.4 },
    { id: "h4", kind: "start", type: "jug", x: 0.2, y: 1.5 },
    { id: "h5", kind: "normal", type: "edge", x: -0.6, y: 2.1 },
    { id: "h6", kind: "normal", type: "sidepull", x: 0.2, y: 2.6, side: "right" },
    { id: "h7", kind: "normal", type: "gaston", x: -0.2, y: 3.2, side: "right" },
    { id: "h8", kind: "normal", type: "jug", x: 0.0, y: 3.9 },
    { id: "h9", kind: "normal", type: "jug", x: -0.4, y: 4.7 },
    { id: "h10", kind: "normal", type: "sidepull", x: 0.1, y: 5.3, side: "right" },
    { id: "h11", kind: "normal", type: "sidepull", x: -0.5, y: 6.2, side: "left" },
    { id: "h12", kind: "normal", type: "jug", x: -0.2, y: 6.6 },
    { id: "h13", kind: "normal", type: "sidepull", x: -0.5, y: 7.4, side: "left" },
    { id: "h14", kind: "normal", type: "sidepull", x: 0.2, y: 7.7, side: "right" },
    { id: "h15", kind: "normal", type: "gaston", x: -0.3, y: 8.4, side: "right" },
    { id: "h16", kind: "normal", type: "jug", x: 0.2, y: 9.0 },
    { id: "h17", kind: "normal", type: "sidepull", x: 0.2, y: 10.3, side: "right" },
    { id: "h18", kind: "normal", type: "sidepull", x: -0.3, y: 11.2, side: "left" },
    { id: "h19", kind: "normal", type: "jug", x: 0.1, y: 11.5 },
    { id: "h20", kind: "normal", type: "sidepull", x: -0.4, y: 12.6, side: "left" },
    { id: "h21", kind: "normal", type: "sidepull", x: 0.1, y: 13.0, side: "right" },
    { id: "h22", kind: "normal", type: "gaston", x: -0.4, y: 13.9, side: "right" },
    { id: "h23", kind: "normal", type: "jug", x: 0.2, y: 14.0 },
    { id: "h24", kind: "normal", type: "jug", x: -0.3, y: 15.2 },
    { id: "h25", kind: "normal", type: "sidepull", x: 0.1, y: 14.9, side: "right" },
    { id: "h26", kind: "normal", type: "sidepull", x: -0.2, y: 16.3, side: "left" },
    { id: "h27", kind: "normal", type: "edge", x: 0.4, y: 16.4 },
    { id: "h28", kind: "normal", type: "jug", x: 0.0, y: 17.8 },
    { id: "h29", kind: "normal", type: "sidepull", x: 0.4, y: 17.9, side: "right" },
    { id: "h30", kind: "normal", type: "gaston", x: 0.0, y: 19.1, side: "right" },
    { id: "h31", kind: "normal", type: "jug", x: 0.5, y: 19.1 },
    { id: "h32", kind: "normal", type: "jug", x: 0.3, y: 20.4 },
    { id: "h33", kind: "normal", type: "edge", x: 0.8, y: 20.4 },
    { id: "h34", kind: "normal", type: "jug", x: 0.5, y: 21.6 },
    { id: "h35", kind: "normal", type: "jug", x: 0.9, y: 21.7 },
    { id: "h36", kind: "normal", type: "jug", x: 0.6, y: 22.8 },
    { id: "h37", kind: "normal", type: "sidepull", x: 1.0, y: 23.0, side: "right" },
    { id: "h38", kind: "normal", type: "gaston", x: 0.7, y: 24.3, side: "right" },
    { id: "h39", kind: "normal", type: "jug", x: 1.1, y: 24.3 },
    { id: "h40", kind: "normal", type: "jug", x: 0.8, y: 25.7 },
    { id: "h41", kind: "normal", type: "sidepull", x: 1.3, y: 25.4, side: "right" },
    { id: "h42", kind: "finish", type: "jug", x: 1.1, y: 26.6 }
  ]
};
