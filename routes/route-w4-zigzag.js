// Route data for "Zigzag" (step 67), in World 4.
// It goes right, then left, then right again, on edges and horns. The three jugs on
// hexagon volumes are good places to rest.
// (What each part of a hold means is explained in route-5-6.js.)

import { world4Sections } from "./world-4-wall.js";

// World 4's wall came before its climbs, so this climb doesn't have its own
// wall. It goes on section 10. (Lists count from 0, so section 10 is number 9.)
const section = world4Sections[9];

export const zigzag = {
  id: "zigzag",
  name: "Zigzag",
  grade: "5.6",
  difficulty: 330, // the grading score, from the test climber in js/grader.js (2027-01-01)
  holdColor: "orchid",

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
  // onVolume: this hold is on the volume with that id, not on the wall (step 65).
  holds: [
    { id: "h1", kind: "start", type: "jug", x: -1.5, y: 0.39 },
    { id: "h2", kind: "start", type: "jug", x: -0.9, y: 0.49 },
    { id: "h3", kind: "start", type: "jug", x: -1.51, y: 1.37 },
    { id: "h4", kind: "start", type: "jug", x: -0.91, y: 1.48 },
    { id: "h5", kind: "normal", type: "volume", x: -1.61, y: 1.96, shape: "hexagon" },
    { id: "h6", kind: "normal", type: "jug", x: -1.61, y: 1.96, onVolume: "h5" },
    { id: "h7", kind: "normal", type: "jug", x: -0.72, y: 2.48 },
    { id: "h8", kind: "normal", type: "edge", x: -1.02, y: 3.16 },
    { id: "h9", kind: "normal", type: "edge", x: -0.22, y: 3.49 },
    { id: "h10", kind: "normal", type: "horn", x: -0.52, y: 3.98 },
    { id: "h11", kind: "normal", type: "edge", x: 0.31, y: 4.71 },
    { id: "h12", kind: "normal", type: "edge", x: -0.08, y: 4.99 },
    { id: "h13", kind: "normal", type: "jug", x: 0.84, y: 5.55 },
    { id: "h14", kind: "normal", type: "horn", x: 0.46, y: 6.02 },
    { id: "h15", kind: "normal", type: "edge", x: 1.37, y: 6.59 },
    { id: "h16", kind: "normal", type: "horn", x: 0.99, y: 6.96 },
    { id: "h17", kind: "normal", type: "edge", x: 1.41, y: 7.6 },
    { id: "h18", kind: "normal", type: "edge", x: 0.53, y: 8.02 },
    { id: "h19", kind: "normal", type: "jug", x: 1.14, y: 8.38 },
    { id: "h20", kind: "normal", type: "edge", x: 0.76, y: 8.74 },
    { id: "h21", kind: "normal", type: "volume", x: 0.17, y: 8.99, shape: "hexagon" },
    { id: "h22", kind: "normal", type: "jug", x: 0.17, y: 8.99, onVolume: "h21" },
    { id: "h23", kind: "normal", type: "edge", x: 0.49, y: 9.52 },
    { id: "h24", kind: "normal", type: "horn", x: -0.28, y: 9.94 },
    { id: "h25", kind: "normal", type: "edge", x: -0.05, y: 10.65 },
    { id: "h26", kind: "normal", type: "edge", x: -0.44, y: 10.81 },
    { id: "h27", kind: "normal", type: "edge", x: -0.22, y: 11.43 },
    { id: "h28", kind: "normal", type: "edge", x: -0.38, y: 12.4 },
    { id: "h29", kind: "normal", type: "horn", x: -0.75, y: 12.85 },
    { id: "h30", kind: "normal", type: "edge", x: 0.06, y: 13.44 },
    { id: "h31", kind: "normal", type: "edge", x: -0.31, y: 13.89 },
    { id: "h32", kind: "normal", type: "jug", x: 0.49, y: 14.19 },
    { id: "h33", kind: "normal", type: "volume", x: 0.13, y: 15.04, shape: "hexagon" },
    { id: "h34", kind: "normal", type: "jug", x: 0.13, y: 15.04, onVolume: "h33" },
    { id: "h35", kind: "normal", type: "edge", x: 0.93, y: 15.34 },
    { id: "h36", kind: "normal", type: "horn", x: 0.66, y: 16 },
    { id: "h37", kind: "normal", type: "edge", x: 1.37, y: 16.6 },
    { id: "h38", kind: "normal", type: "horn", x: 1, y: 17.05 },
    { id: "h39", kind: "finish", type: "jug", x: 1.73, y: 18.05 }
  ]
};
