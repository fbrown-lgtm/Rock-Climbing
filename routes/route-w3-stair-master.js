// Route data for "Stair Master" (step 58), in World 3.
// 9 types of holds, with edges and horns the most. About 26 m.
// (side = which way the flat side of a gaston faces.)
// (What each part of a hold means is explained in route-5-6.js.)

export const stairMaster = {
  id: "stair-master",
  name: "Stair Master",
  grade: "5.10",
  difficulty: 492, // the grading score, from the test climber in js/grader.js (2027-01-01)
  holdColor: "purple",

  // This wall fills the gap between Sidewinder and Tall Wall 30, so it's made
  // of connected panels (see js/panels.js). The "left" points lie on the edge of
  // Sidewinder, and the "right" points on the edge of Tall Wall 30. The panels
  // are folded and turned to reach from one edge to the other. The numbers were
  // worked out by a script, so don't change them by hand, or gaps will show.
  panelWall: {
    points: {
      left0: { x: -0.75, y: 0 },
      right0: { x: 0.75, y: 0 },
      left1: { x: -0.75, y: 8 },
      right1: { x: 0.75, y: 12.5 },
      left2: { x: -1.3352, y: 14.4736 },
      right2: { x: 0.4349, y: 15.9858 },
      left3: { x: -1.9859, y: 16.8874 },
      right3: { x: -0.5173, y: 18.8307 },
      left4: { x: -2.5919, y: 21.8506 },
      right4: { x: -1.8504, y: 29.7496 }
    },
    panels: [
      { id: "panel1", points: ["left0", "right0", "right1", "left1"], angle: -15 },
      { id: "panel2", points: ["left1", "right1", "right2", "left2"], angle: 40.2756, attachedTo: "panel1" },
      { id: "panel3", points: ["left2", "right2", "left3"], angle: 13.0819, attachedTo: "panel2" },
      { id: "panel4", points: ["left3", "right2", "right3"], angle: 4.5844, attachedTo: "panel3" },
      { id: "panel5", points: ["left3", "right3", "right4", "left4"], angle: -21.5463, attachedTo: "panel4" }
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
    { id: "h3", kind: "start", type: "horn", x: -0.3, y: 1.3 },
    { id: "h4", kind: "start", type: "horn", x: 0.3, y: 1.6 },
    { id: "h5", kind: "normal", type: "edge", x: -0.3, y: 2.0 },
    { id: "h6", kind: "normal", type: "jug", x: 0.3, y: 2.8 },
    { id: "h7", kind: "normal", type: "pinch", x: -0.2, y: 3.2 },
    { id: "h8", kind: "normal", type: "undercling", x: 0.2, y: 4.2 },
    { id: "h9", kind: "normal", type: "edge", x: -0.2, y: 4.5 },
    { id: "h10", kind: "normal", type: "jug", x: 0.2, y: 5.5 },
    { id: "h11", kind: "normal", type: "gaston", x: -0.2, y: 5.8, side: "right" },
    { id: "h12", kind: "normal", type: "edge", x: 0.2, y: 6.8 },
    { id: "h13", kind: "normal", type: "jug", x: -0.2, y: 7.1 },
    { id: "h14", kind: "normal", type: "horn", x: 0.2, y: 8.2 },
    { id: "h15", kind: "normal", type: "gaston", x: -0.2, y: 8.1, side: "right" },
    { id: "h16", kind: "normal", type: "rail", x: 0.1, y: 9.5 },
    { id: "h17", kind: "normal", type: "edge", x: -0.2, y: 10.0 },
    { id: "h18", kind: "normal", type: "jug", x: 0.0, y: 10.8 },
    { id: "h19", kind: "normal", type: "edge", x: -0.3, y: 11.0 },
    { id: "h20", kind: "normal", type: "sloper", x: 0.0, y: 12.1 },
    { id: "h21", kind: "normal", type: "horn", x: -0.3, y: 12.4 },
    { id: "h22", kind: "normal", type: "pinch", x: -0.1, y: 13.4 },
    { id: "h23", kind: "normal", type: "horn", x: -0.5, y: 13.5 },
    { id: "h24", kind: "normal", type: "pocket", x: -0.4, y: 14.7 },
    { id: "h25", kind: "normal", type: "gaston", x: -0.8, y: 15.1, side: "right" },
    { id: "h26", kind: "normal", type: "horn", x: -0.7, y: 15.9 },
    { id: "h27", kind: "normal", type: "undercling", x: -0.9, y: 15.6 },
    { id: "h28", kind: "normal", type: "horn", x: -0.9, y: 17.2 },
    { id: "h29", kind: "normal", type: "sloper", x: -1.1, y: 16.9 },
    { id: "h30", kind: "normal", type: "jug", x: -1.1, y: 18.5 },
    { id: "h31", kind: "normal", type: "horn", x: -1.4, y: 18.8 },
    { id: "h32", kind: "normal", type: "edge", x: -1.4, y: 19.7 },
    { id: "h33", kind: "normal", type: "pinch", x: -1.6, y: 19.4 },
    { id: "h34", kind: "normal", type: "jug", x: -1.6, y: 21.0 },
    { id: "h35", kind: "normal", type: "edge", x: -1.6, y: 21.5 },
    { id: "h36", kind: "normal", type: "horn", x: -1.7, y: 22.3 },
    { id: "h37", kind: "normal", type: "edge", x: -1.9, y: 22.6 },
    { id: "h38", kind: "normal", type: "pocket", x: -1.9, y: 23.6 },
    { id: "h39", kind: "normal", type: "horn", x: -2.1, y: 23.9 },
    { id: "h40", kind: "normal", type: "pocket", x: -2.0, y: 24.9 },
    { id: "h41", kind: "finish", type: "jug", x: -2.2, y: 24.6 }
  ]
};
