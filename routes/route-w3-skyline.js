// Route data for "Skyline" (step 58), in World 3.
// Pinches and crimps are the hard parts, with jugs in between for resting. It's
// about 30 m tall.
// (What each part of a hold means is explained in route-5-6.js.)

export const skyline = {
  id: "skyline",
  name: "Skyline",
  grade: "5.13",
  difficulty: 602, // the grading score, from the test climber in js/grader.js (2026-12-31)
  holdColor: "white",

  // This wall fills the gap between Tall Wall 25 and The Long Haul, so it's made
  // of connected panels (see js/panels.js). The "left" points lie on the edge of
  // Tall Wall 25, and the "right" points on the edge of The Long Haul. The panels
  // are folded and turned to reach from one edge to the other. The numbers were
  // worked out by a script, so don't change them by hand, or gaps will show.
  panelWall: {
    points: {
      left0: { x: -1.55, y: 0 },
      right0: { x: 1.55, y: 0 },
      left1: { x: -1.55, y: 6 },
      right1: { x: 1.55, y: 9 },
      left2: { x: -1.6636, y: 7.9968 },
      right2: { x: 1.3796, y: 11.9952 },
      left3: { x: -2.2748, y: 16.976 },
      right3: { x: 1.4738, y: 14.9937 },
      right4: { x: 0.2224, y: 20.8617 },
      left4: { x: -2.9252, y: 18.8673 },
      left5: { x: -3.9059, y: 24.7866 },
      right5: { x: -0.5323, y: 34.8414 }
    },
    panels: [
      { id: "panel1", points: ["left0", "right0", "right1", "left1"], angle: 0 },
      { id: "panel2", points: ["left1", "right1", "right2", "left2"], angle: 26.8621, attachedTo: "panel1" },
      { id: "panel3", points: ["left2", "right2", "left3"], angle: -49.8385, attachedTo: "panel2" },
      { id: "panel4", points: ["left3", "right2", "right3"], angle: 18.423, attachedTo: "panel3" },
      { id: "panel5", points: ["left3", "right3", "right4"], angle: -32.0398, attachedTo: "panel4" },
      { id: "panel6", points: ["left3", "right4", "left4"], angle: 68.474, attachedTo: "panel5" },
      { id: "panel7", points: ["left4", "right4", "left5"], angle: -18.5196, attachedTo: "panel6" },
      { id: "panel8", points: ["left5", "right4", "right5"], angle: -15.879, attachedTo: "panel7" }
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
    { id: "h5", kind: "normal", type: "jug", x: -0.4, y: 2.0 },
    { id: "h6", kind: "normal", type: "jug", x: 0.3, y: 2.9 },
    { id: "h7", kind: "normal", type: "pinch", x: -0.2, y: 3.4 },
    { id: "h8", kind: "normal", type: "pinch", x: 0.2, y: 4.1 },
    { id: "h9", kind: "normal", type: "jug", x: -0.3, y: 4.7 },
    { id: "h10", kind: "normal", type: "jug", x: 0.3, y: 5.6 },
    { id: "h11", kind: "normal", type: "crimp", x: -0.2, y: 6.0 },
    { id: "h12", kind: "normal", type: "crimp", x: -0.2, y: 6.4 },
    { id: "h13", kind: "normal", type: "crimp", x: 0.1, y: 7.0 },
    { id: "h14", kind: "normal", type: "jug", x: -0.2, y: 7.5 },
    { id: "h15", kind: "normal", type: "jug", x: 0.2, y: 8.3 },
    { id: "h16", kind: "normal", type: "pinch", x: -0.3, y: 8.7 },
    { id: "h17", kind: "normal", type: "pinch", x: 0.2, y: 9.7 },
    { id: "h18", kind: "normal", type: "jug", x: -0.4, y: 10.1 },
    { id: "h19", kind: "normal", type: "crimp", x: -0.4, y: 10.5 },
    { id: "h20", kind: "normal", type: "jug", x: 0.0, y: 11.2 },
    { id: "h21", kind: "normal", type: "crimp", x: -0.3, y: 11.4 },
    { id: "h22", kind: "normal", type: "crimp", x: 0.1, y: 12.6 },
    { id: "h23", kind: "normal", type: "jug", x: -0.4, y: 12.8 },
    { id: "h24", kind: "normal", type: "jug", x: -0.1, y: 13.8 },
    { id: "h25", kind: "normal", type: "pinch", x: -0.6, y: 14.1 },
    { id: "h26", kind: "normal", type: "jug", x: -0.3, y: 15.2 },
    { id: "h27", kind: "normal", type: "jug", x: -0.8, y: 15.4 },
    { id: "h28", kind: "normal", type: "jug", x: -0.6, y: 16.6 },
    { id: "h29", kind: "normal", type: "crimp", x: -0.9, y: 16.9 },
    { id: "h30", kind: "normal", type: "crimp", x: -0.8, y: 18.1 },
    { id: "h31", kind: "normal", type: "jug", x: -1.1, y: 17.8 },
    { id: "h32", kind: "normal", type: "jug", x: -0.9, y: 18.8 },
    { id: "h33", kind: "normal", type: "jug", x: -1.2, y: 19.3 },
    { id: "h34", kind: "normal", type: "pinch", x: -1.0, y: 20.7 },
    { id: "h35", kind: "normal", type: "jug", x: -1.3, y: 20.5 },
    { id: "h36", kind: "normal", type: "jug", x: -1.2, y: 22.0 },
    { id: "h37", kind: "normal", type: "crimp", x: -1.5, y: 22.2 },
    { id: "h38", kind: "normal", type: "jug", x: -1.4, y: 23.3 },
    { id: "h39", kind: "normal", type: "jug", x: -1.7, y: 23.5 },
    { id: "h40", kind: "normal", type: "jug", x: -1.6, y: 24.7 },
    { id: "h41", kind: "normal", type: "jug", x: -1.8, y: 25.0 },
    { id: "h42", kind: "normal", type: "pinch", x: -1.7, y: 25.9 },
    { id: "h43", kind: "normal", type: "jug", x: -2.0, y: 26.2 },
    { id: "h44", kind: "normal", type: "jug", x: -1.9, y: 27.4 },
    { id: "h45", kind: "normal", type: "crimp", x: -2.2, y: 27.6 },
    { id: "h46", kind: "normal", type: "crimp", x: -2.0, y: 28.7 },
    { id: "h47", kind: "finish", type: "jug", x: -2.2, y: 29.2 }
  ]
};
