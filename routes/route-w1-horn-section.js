// Route data for "Horn Section" (step 58), in World 1.
// Only horns and rails (and a jug to finish). Two feet can share a rail, so
// the rails are good places to rest.
// (What each part of a hold means is explained in route-5-6.js.)

export const hornSection = {
  id: "horn-section",
  name: "Horn Section",
  grade: "5.7",
  difficulty: 341, // the grading score, from the test climber in js/grader.js (2027-01-01)
  holdColor: "hotpink",

  // The wall's panels, from the bottom up (see js/wall.js).
  wallPanels: [
    { height: 15, angle: 0 }
  ],

  // Which hold each limb starts on.
  startPositions: {
    leftFoot: "h1",
    rightFoot: "h2",
    leftHand: "h3",
    rightHand: "h4"
  },

  holds: [
    { id: "h1", kind: "start", type: "rail", x: -0.3, y: 0.4 },
    { id: "h2", kind: "start", type: "rail", x: 0.3, y: 0.5 },
    { id: "h3", kind: "start", type: "horn", x: -0.3, y: 1.4 },
    { id: "h4", kind: "start", type: "horn", x: 0.3, y: 1.5 },
    { id: "h5", kind: "normal", type: "horn", x: -0.4, y: 1.8 },
    { id: "h6", kind: "normal", type: "rail", x: 0.5, y: 2.3 },
    { id: "h7", kind: "normal", type: "rail", x: -0.2, y: 3.4 },
    { id: "h8", kind: "normal", type: "horn", x: 0.0, y: 4.0 },
    { id: "h9", kind: "normal", type: "horn", x: 0.2, y: 5.0 },
    { id: "h10", kind: "normal", type: "horn", x: 0.4, y: 6.1 },
    { id: "h11", kind: "normal", type: "horn", x: -0.5, y: 6.6 },
    { id: "h12", kind: "normal", type: "horn", x: 0.3, y: 7.6 },
    { id: "h13", kind: "normal", type: "rail", x: -0.2, y: 8.0 },
    { id: "h14", kind: "normal", type: "horn", x: 0.2, y: 8.6 },
    { id: "h15", kind: "normal", type: "horn", x: -0.2, y: 9.4 },
    { id: "h16", kind: "normal", type: "rail", x: 0.2, y: 9.9 },
    { id: "h17", kind: "normal", type: "rail", x: -0.2, y: 10.7 },
    { id: "h18", kind: "normal", type: "horn", x: 0.2, y: 11.0 },
    { id: "h19", kind: "normal", type: "rail", x: -0.2, y: 11.7 },
    { id: "h20", kind: "normal", type: "rail", x: 0.4, y: 12.4 },
    { id: "h21", kind: "normal", type: "rail", x: -0.3, y: 12.7 },
    { id: "h22", kind: "normal", type: "rail", x: 0.1, y: 13.1 },
    { id: "h23", kind: "normal", type: "horn", x: -0.3, y: 13.3 },
    { id: "h24", kind: "normal", type: "rail", x: 0.5, y: 13.7 },
    { id: "h25", kind: "finish", type: "jug", x: 0.0, y: 14.4 }
  ]
};
