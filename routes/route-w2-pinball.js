// Route data for "Pinball", in World 2.
// The hardest climb in World 2. It swings left and right like a ball in a pinball machine,
// under the two roofs that come over from Cave Roof, and almost every hold is a
// different type. Underclings are best when your hand is low.
// (side = which way the flat side of a side pull or gaston faces.)
// (What each part of a hold means is explained in route-5-6.js.)

export const pinball = {
  id: "pinball",
  name: "Pinball",
  grade: "5.12",
  difficulty: 550, // the grading score, from the test climber in js/grader.js (2026-12-31)
  holdColor: "hotpink",

  // This wall fills the gap between Cave Roof and Cool Down, so it's made
  // of connected panels (see js/panels.js). The "left" points lie on the edge of
  // Cave Roof, and the "right" points on the edge of Cool Down. The panels
  // are folded and turned to reach from one edge to the other. The numbers were
  // worked out by a script, so don't change them by hand, or gaps will show.
  panelWall: {
    points: {
      left0: { x: -2, y: 0 },
      right0: { x: 2, y: 0 },
      left1: { x: -2, y: 3 },
      right1: { x: 2, y: 6 },
      left2: { x: -2.408, y: 4.958 },
      left3: { x: -2.577, y: 6.951 },
      left4: { x: -2.059, y: 9.906 },
      left5: { x: -2.087, y: 11.906 },
      right2: { x: 5.127, y: 14.439 },
      left6: { x: -1.347, y: 14.813 }
    },
    panels: [
      { id: "panel1", points: ["left0", "right0", "right1", "left1"], angle: 0 },
      { id: "panel2", points: ["left1", "right1", "left2"], angle: 51.34, attachedTo: "panel1" },
      { id: "panel3", points: ["left2", "right1", "left3"], angle: -13.366, attachedTo: "panel2" },
      { id: "panel4", points: ["left3", "right1", "left4"], angle: -26.528, attachedTo: "panel3" },
      { id: "panel5", points: ["left4", "right1", "left5"], angle: 50.735, attachedTo: "panel4" },
      { id: "panel6", points: ["left5", "right1", "right2"], angle: -64.989, attachedTo: "panel5" },
      { id: "panel7", points: ["left5", "right2", "left6"], angle: 6.525, attachedTo: "panel6" }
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
  // onVolume: this hold is on the volume with that id, not on the wall (step 65).
  holds: [
    { id: "h1", kind: "start", type: "jug", x: 0, y: 0.4 },
    { id: "h2", kind: "start", type: "jug", x: 0.6, y: 0.5 },
    { id: "h3", kind: "start", type: "jug", x: 0, y: 1.4 },
    { id: "h4", kind: "start", type: "jug", x: 0.6, y: 1.5 },
    { id: "h5", kind: "normal", type: "sloper", x: 0.2, y: 2.4 },
    { id: "h6", kind: "normal", type: "volume", x: 1.5, y: 2.6, shape: "triangle" },
    { id: "h7", kind: "normal", type: "pinch", x: 1.5, y: 2.6, onVolume: "h6" },
    { id: "h8", kind: "normal", type: "undercling", x: 0.24, y: 3.59 },
    { id: "h9", kind: "normal", type: "volume", x: 0.87, y: 4.29, shape: "ridge" },
    { id: "h10", kind: "normal", type: "jug", x: 0.87, y: 4.29, onVolume: "h9" },
    { id: "h11", kind: "normal", type: "horn", x: -0.54, y: 4.38 },
    { id: "h12", kind: "normal", type: "pinch", x: -0.78, y: 4.78 },
    { id: "h13", kind: "normal", type: "jug", x: -1.33, y: 5.67 },
    { id: "h14", kind: "normal", type: "sidepull", x: -0.92, y: 6.17, side: "right" },
    { id: "h15", kind: "normal", type: "pinch", x: -1.33, y: 6.85 },
    { id: "h16", kind: "normal", type: "undercling", x: -0.34, y: 7.23 },
    { id: "h17", kind: "normal", type: "horn", x: -0.21, y: 7.72 },
    { id: "h18", kind: "normal", type: "volume", x: 0.7, y: 8.48, shape: "ridge" },
    { id: "h19", kind: "normal", type: "jug", x: 0.7, y: 8.48, onVolume: "h18" },
    { id: "h20", kind: "normal", type: "rail", x: 1.18, y: 9.14 },
    { id: "h21", kind: "normal", type: "pinch", x: 1.59, y: 9.51 },
    { id: "h22", kind: "normal", type: "edge", x: 0.88, y: 9.92 },
    { id: "h23", kind: "normal", type: "sloper", x: 1.27, y: 10.98 },
    { id: "h24", kind: "normal", type: "rail", x: 0.33, y: 11.89 },
    { id: "h25", kind: "normal", type: "gaston", x: 1.14, y: 12.53, side: "left" },
    { id: "h26", kind: "normal", type: "crimp", x: 0.75, y: 13.23 },
    { id: "h27", kind: "finish", type: "jug", x: 1.41, y: 14.07 }
  ]
};
