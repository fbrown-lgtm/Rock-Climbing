// Route data for "Side Street" (step 58), in World 1.
// Most holds pull sideways: side pulls and gastons, with edges in between.
// side = which way the flat side of a side pull or gaston faces. Keep your body
// on the other side of a side pull's flat side, but on a gaston's flat side.
// (What each part of a hold means is explained in route-5-6.js.)

export const sideStreet = {
  id: "side-street",
  name: "Side Street",
  grade: "5.10",
  difficulty: 462, // the grading score, from the test climber in js/grader.js (2027-01-01)
  holdColor: "white",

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
    { id: "h1", kind: "start", type: "edge", x: -0.3, y: 0.4 },
    { id: "h2", kind: "start", type: "edge", x: 0.3, y: 0.5 },
    { id: "h3", kind: "start", type: "sidepull", x: -0.3, y: 1.4, side: "left" },
    { id: "h4", kind: "start", type: "sidepull", x: 0.3, y: 1.5, side: "right" },
    { id: "h5", kind: "normal", type: "sidepull", x: -0.5, y: 2.0, side: "left" },
    { id: "h6", kind: "normal", type: "sidepull", x: 0.3, y: 2.3, side: "right" },
    { id: "h7", kind: "normal", type: "edge", x: -0.2, y: 3.1 },
    { id: "h8", kind: "normal", type: "gaston", x: 0.4, y: 3.7, side: "left" },
    { id: "h9", kind: "normal", type: "sidepull", x: -0.4, y: 4.2, side: "left" },
    { id: "h10", kind: "normal", type: "edge", x: 0.2, y: 4.7 },
    { id: "h11", kind: "normal", type: "sidepull", x: -0.4, y: 5.3, side: "left" },
    { id: "h12", kind: "normal", type: "sidepull", x: 0.4, y: 5.8, side: "right" },
    { id: "h13", kind: "normal", type: "gaston", x: -0.2, y: 6.3, side: "right" },
    { id: "h14", kind: "normal", type: "gaston", x: 0.3, y: 6.9, side: "left" },
    { id: "h15", kind: "normal", type: "sidepull", x: -0.4, y: 7.5, side: "left" },
    { id: "h16", kind: "normal", type: "sidepull", x: 0.3, y: 8.2, side: "right" },
    { id: "h17", kind: "normal", type: "sidepull", x: -0.4, y: 8.7, side: "left" },
    { id: "h18", kind: "normal", type: "sidepull", x: 0.4, y: 9.1, side: "right" },
    { id: "h19", kind: "normal", type: "edge", x: -0.2, y: 9.5 },
    { id: "h20", kind: "normal", type: "gaston", x: 0.5, y: 10.2, side: "left" },
    { id: "h21", kind: "normal", type: "sidepull", x: -0.4, y: 10.8, side: "left" },
    { id: "h22", kind: "normal", type: "edge", x: 0.2, y: 11.4 },
    { id: "h23", kind: "normal", type: "gaston", x: -0.3, y: 11.9, side: "right" },
    { id: "h24", kind: "normal", type: "sidepull", x: 0.2, y: 12.2, side: "right" },
    { id: "h25", kind: "normal", type: "gaston", x: 0.4, y: 13.6, side: "left" },
    { id: "h26", kind: "finish", type: "jug", x: 0.0, y: 14.4 }
  ]
};
