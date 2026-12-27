// Route data for "Long Stroll" (step 58), in World 3.
// Jugs and rails all the way up, about 21 m. Two feet can share a rail, so the
// rails are good places to rest.
// (What each part of a hold means is explained in route-5-6.js.)

export const longStroll = {
  id: "long-stroll",
  name: "Long Stroll",
  grade: "5.8",
  difficulty: 379, // the grading score, from the test climber in js/grader.js (2026-12-27)
  holdColor: "hotpink",

  // This wall fills the gap between Tall Wall 20 and Sidewinder, so it's made
  // of connected panels (see js/panels.js). The "left" points lie on the edge of
  // Tall Wall 20, and the "right" points on the edge of Sidewinder. The panels
  // are folded and turned to reach from one edge to the other. The numbers were
  // worked out by a script, so don't change them by hand, or gaps will show.
  panelWall: {
    points: {
      left0: { x: -0.75, y: 0 },
      right0: { x: 0.75, y: 0 },
      left1: { x: -0.75, y: 6 },
      right1: { x: 0.75, y: 8 },
      right2: { x: 0.4631, y: 14.4937 },
      left2: { x: -1.3679, y: 19.9864 },
      right3: { x: 0.4358, y: 16.9935 },
      right4: { x: -0.0481, y: 21.9701 }
    },
    panels: [
      { id: "panel1", points: ["left0", "right0", "right1", "left1"], angle: -15 },
      { id: "panel2", points: ["left1", "right1", "right2", "left2"], angle: 24.0647, attachedTo: "panel1" },
      { id: "panel3", points: ["left2", "right2", "right3"], angle: 53.1248, attachedTo: "panel2" },
      { id: "panel4", points: ["left2", "right3", "right4"], angle: -30.5863, attachedTo: "panel3" }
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
    { id: "h5", kind: "normal", type: "jug", x: -0.3, y: 2.3 },
    { id: "h6", kind: "normal", type: "rail", x: 0.3, y: 2.8 },
    { id: "h7", kind: "normal", type: "rail", x: -0.3, y: 3.3 },
    { id: "h8", kind: "normal", type: "jug", x: 0.3, y: 4.1 },
    { id: "h9", kind: "normal", type: "rail", x: -0.3, y: 4.6 },
    { id: "h10", kind: "normal", type: "jug", x: -0.3, y: 5.9 },
    { id: "h11", kind: "normal", type: "rail", x: 0.3, y: 6.5 },
    { id: "h12", kind: "normal", type: "rail", x: -0.3, y: 7.2 },
    { id: "h13", kind: "normal", type: "rail", x: 0.2, y: 8.0 },
    { id: "h14", kind: "normal", type: "rail", x: -0.3, y: 8.5 },
    { id: "h15", kind: "normal", type: "rail", x: 0.3, y: 9.4 },
    { id: "h16", kind: "normal", type: "rail", x: -0.4, y: 11.0 },
    { id: "h17", kind: "normal", type: "jug", x: 0.0, y: 12.0 },
    { id: "h18", kind: "normal", type: "rail", x: -0.5, y: 12.3 },
    { id: "h19", kind: "normal", type: "rail", x: 0.0, y: 13.3 },
    { id: "h20", kind: "normal", type: "jug", x: -0.5, y: 13.6 },
    { id: "h21", kind: "normal", type: "rail", x: -0.1, y: 14.6 },
    { id: "h22", kind: "normal", type: "rail", x: -0.5, y: 15.0 },
    { id: "h23", kind: "normal", type: "jug", x: -0.2, y: 15.9 },
    { id: "h24", kind: "normal", type: "rail", x: -0.6, y: 16.2 },
    { id: "h25", kind: "normal", type: "jug", x: -0.2, y: 17.2 },
    { id: "h26", kind: "normal", type: "jug", x: -0.7, y: 17.5 },
    { id: "h27", kind: "normal", type: "rail", x: -0.3, y: 18.6 },
    { id: "h28", kind: "normal", type: "rail", x: -0.8, y: 18.8 },
    { id: "h29", kind: "normal", type: "jug", x: -0.4, y: 19.8 },
    { id: "h30", kind: "finish", type: "jug", x: -0.7, y: 20.4 }
  ]
};
