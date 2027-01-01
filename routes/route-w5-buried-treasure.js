// Route data for "Buried Treasure" (step 73), in World 5.
// It goes up the big crack in the island (section 11). There are holds on both of the
// crack's walls, so put a foot on each wall to stem.
// The crack gets narrower going up, and at the top it's only half a meter wide.
// (What each part of a hold means is explained in route-5-6.js.)

import { world5Sections } from "./world-5-wall.js";

// World 5's round wall came before its climbs, so this climb doesn't have its own
// wall. It goes on section 11. (Lists count from 0, so section 11 is number 10.)
const section = world5Sections[10];

export const buriedTreasure = {
  id: "buried-treasure",
  name: "Buried Treasure",
  grade: "5.7",
  difficulty: 356, // the grading score, from the test climber in js/grader.js (2027-01-01)
  holdColor: "darkcyan",

  // The camera never turns by itself here (Amy). In the crack you're on two walls all
  // the time, so it would keep turning (see cameraStaysStill in js/main.js).
  cameraStaysStill: true,

  // Which section it stands on (see stripRoutesFor in js/wall.js), and that
  // section's sides and shape.
  sectionId: section.id,
  edges: section.edges,
  panelWall: section.panelWall,

  // Which hold each limb starts on.
  startPositions: {
    leftFoot: "h1",
    rightFoot: "h2",
    leftHand: "h3",
    rightHand: "h4"
  },

  // x and y are spots on the wall's flat map (the wall unfolded).
  holds: [
    { id: "h1", kind: "start", type: "jug", x: -0.13, y: 0.4 },
    { id: "h2", kind: "start", type: "jug", x: 0.87, y: 0.5 },
    { id: "h3", kind: "start", type: "jug", x: -0.12, y: 1.4 },
    { id: "h4", kind: "start", type: "jug", x: 0.88, y: 1.5 },
    { id: "h5", kind: "normal", type: "jug", x: 0.68, y: 2.1 },
    { id: "h6", kind: "normal", type: "pocket", x: -0.12, y: 2.7 },
    { id: "h7", kind: "normal", type: "horn", x: 0.68, y: 3.3 },
    { id: "h8", kind: "normal", type: "rail", x: -0.01, y: 4.6 },
    { id: "h9", kind: "normal", type: "jug", x: 0.79, y: 4.9 },
    { id: "h10", kind: "normal", type: "pinch", x: 0.19, y: 5.3 },
    { id: "h11", kind: "normal", type: "jug", x: -0.21, y: 5.9 },
    { id: "h12", kind: "normal", type: "sidepull", x: -0.01, y: 6.4, side: "right" },
    { id: "h13", kind: "normal", type: "jug", x: 0.7, y: 6.9 },
    { id: "h14", kind: "normal", type: "horn", x: 0.6, y: 7.5 },
    { id: "h15", kind: "normal", type: "pocket", x: 0.9, y: 8.3 },
    { id: "h16", kind: "normal", type: "edge", x: 0.1, y: 8.6 },
    { id: "h17", kind: "normal", type: "jug", x: 0.7, y: 9.3 },
    { id: "h18", kind: "normal", type: "edge", x: 0.81, y: 10.3 },
    { id: "h19", kind: "normal", type: "sidepull", x: 0.81, y: 11, side: "left" },
    { id: "h20", kind: "normal", type: "horn", x: 0.91, y: 11.6 },
    { id: "h21", kind: "normal", type: "edge", x: -0.09, y: 12.2 },
    { id: "h22", kind: "normal", type: "jug", x: 0.82, y: 12.8 },
    { id: "h23", kind: "normal", type: "edge", x: 0.72, y: 13.8 },
    { id: "h24", kind: "normal", type: "pocket", x: 0.72, y: 14.9 },
    { id: "h25", kind: "normal", type: "pinch", x: 0.63, y: 15.3 },
    { id: "h26", kind: "normal", type: "jug", x: -0.47, y: 16.1 },
    { id: "h27", kind: "finish", type: "jug", x: 0.23, y: 17.2 }
  ]
};
