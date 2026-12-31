// Route data for "Drifter" (step 67), in World 4.
// It drifts from left to right. It starts on a slab, with slopers and rails. Halfway up,
// the wall turns, and the climb goes on around the corner.
// (What each part of a hold means is explained in route-5-6.js.)

import { world4Sections } from "./world-4-wall.js";

// World 4's wall came before its climbs, so this climb doesn't have its own
// wall. It goes on section 2. (Lists count from 0, so section 2 is number 1.)
const section = world4Sections[1];

export const drifter = {
  id: "drifter",
  name: "Drifter",
  grade: "5.7",
  difficulty: 353, // the grading score, from the test climber in js/grader.js (2026-12-31)
  holdColor: "turquoise",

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
    { id: "h1", kind: "start", type: "jug", x: -1.57, y: 0.42 },
    { id: "h2", kind: "start", type: "jug", x: -0.96, y: 0.52 },
    { id: "h3", kind: "start", type: "jug", x: -1.5, y: 1.48 },
    { id: "h4", kind: "start", type: "jug", x: -0.89, y: 1.55 },
    { id: "h5", kind: "normal", type: "sloper", x: -1.43, y: 2.32 },
    { id: "h6", kind: "normal", type: "rail", x: -0.58, y: 2.97 },
    { id: "h7", kind: "normal", type: "sloper", x: -1.04, y: 3.64 },
    { id: "h8", kind: "normal", type: "rail", x: -0.29, y: 4.26 },
    { id: "h9", kind: "normal", type: "sloper", x: -0.73, y: 5.06 },
    { id: "h10", kind: "normal", type: "rail", x: 0.1, y: 5.52 },
    { id: "h11", kind: "normal", type: "sloper", x: -0.33, y: 6.43 },
    { id: "h12", kind: "normal", type: "rail", x: 0.49, y: 6.76 },
    { id: "h13", kind: "normal", type: "sloper", x: 0.24, y: 7.33 },
    { id: "h14", kind: "normal", type: "rail", x: 0.8, y: 8.2 },
    { id: "h15", kind: "normal", type: "sloper", x: 0.36, y: 9.03 },
    { id: "h16", kind: "normal", type: "rail", x: 1.1, y: 9.73 },
    { id: "h17", kind: "normal", type: "sloper", x: 0.65, y: 10.27 },
    { id: "h18", kind: "normal", type: "rail", x: 1.27, y: 10.68 },
    { id: "h19", kind: "normal", type: "rail", x: 1.04, y: 11.57 },
    { id: "h20", kind: "normal", type: "rail", x: 1.75, y: 12.02 },
    { id: "h21", kind: "normal", type: "sloper", x: 1.42, y: 12.85 },
    { id: "h22", kind: "normal", type: "rail", x: 2.11, y: 13.19 },
    { id: "h23", kind: "normal", type: "sloper", x: 1.7, y: 14.06 },
    { id: "h24", kind: "normal", type: "rail", x: 2.41, y: 14.48 },
    { id: "h25", kind: "normal", type: "sloper", x: 2.09, y: 15.31 },
    { id: "h26", kind: "finish", type: "jug", x: 2.46, y: 16.27 }
  ]
};
