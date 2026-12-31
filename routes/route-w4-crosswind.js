// Route data for "Crosswind" (step 67), in World 4.
// It goes from left to right, next to the big overhang. The pinches are on triangle volumes,
// and you can stand on the triangles too.
// (What each part of a hold means is explained in route-5-6.js.)

import { world4Sections } from "./world-4-wall.js";

// World 4's wall came before its climbs, so this climb doesn't have its own
// wall. It goes on section 8. (Lists count from 0, so section 8 is number 7.)
const section = world4Sections[7];

export const crosswind = {
  id: "crosswind",
  name: "Crosswind",
  grade: "5.10",
  difficulty: 468, // the grading score, from the test climber in js/grader.js (2026-12-31)
  holdColor: "royalblue",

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
    { id: "h1", kind: "start", type: "jug", x: -1.6, y: 0.41 },
    { id: "h2", kind: "start", type: "jug", x: -1, y: 0.51 },
    { id: "h3", kind: "start", type: "jug", x: -1.6, y: 1.43 },
    { id: "h4", kind: "start", type: "jug", x: -1, y: 1.52 },
    { id: "h5", kind: "normal", type: "jug", x: -1.5, y: 2.14 },
    { id: "h6", kind: "normal", type: "jug", x: -0.9, y: 2.73 },
    { id: "h7", kind: "normal", type: "volume", x: -1.3, y: 3.15, shape: "triangle" },
    { id: "h8", kind: "normal", type: "pinch", x: -1.3, y: 3.15, onVolume: "h7" },
    { id: "h9", kind: "normal", type: "jug", x: -0.6, y: 3.93 },
    { id: "h10", kind: "normal", type: "jug", x: -1.12, y: 4.52 },
    { id: "h11", kind: "normal", type: "jug", x: -0.65, y: 5.16 },
    { id: "h12", kind: "normal", type: "volume", x: -1.35, y: 5.66, shape: "triangle" },
    { id: "h13", kind: "normal", type: "pinch", x: -1.35, y: 5.66, onVolume: "h12" },
    { id: "h14", kind: "normal", type: "jug", x: -0.67, y: 6.21 },
    { id: "h15", kind: "normal", type: "jug", x: -1.4, y: 6.9 },
    { id: "h16", kind: "normal", type: "jug", x: -0.5, y: 7.36 },
    { id: "h17", kind: "normal", type: "jug", x: -0.62, y: 8.39 },
    { id: "h18", kind: "normal", type: "jug", x: -0.99, y: 9.03 },
    { id: "h19", kind: "normal", type: "jug", x: -0.11, y: 9.55 },
    { id: "h20", kind: "normal", type: "volume", x: -0.25, y: 10.1, shape: "triangle" },
    { id: "h21", kind: "normal", type: "pinch", x: -0.25, y: 10.1, onVolume: "h20" },
    { id: "h22", kind: "normal", type: "jug", x: 0.44, y: 10.71 },
    { id: "h23", kind: "normal", type: "jug", x: 0.25, y: 11.18 },
    { id: "h24", kind: "normal", type: "jug", x: 1.2, y: 11.67 },
    { id: "h25", kind: "normal", type: "volume", x: 0.51, y: 11.72, shape: "triangle" },
    { id: "h26", kind: "normal", type: "pinch", x: 0.51, y: 11.72, onVolume: "h25" },
    { id: "h27", kind: "normal", type: "jug", x: 1.91, y: 12.73 },
    { id: "h28", kind: "normal", type: "jug", x: 1.48, y: 13.14 },
    { id: "h29", kind: "normal", type: "jug", x: 2.81, y: 13.76 },
    { id: "h30", kind: "normal", type: "volume", x: 2.37, y: 14.36, shape: "triangle" },
    { id: "h31", kind: "normal", type: "pinch", x: 2.37, y: 14.36, onVolume: "h30" },
    { id: "h32", kind: "normal", type: "jug", x: 3.52, y: 14.8 },
    { id: "h33", kind: "normal", type: "jug", x: 3.07, y: 15.41 },
    { id: "h34", kind: "finish", type: "jug", x: 3.96, y: 16.62 }
  ]
};
