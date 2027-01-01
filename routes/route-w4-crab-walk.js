// Route data for "Crab Walk" (step 67), in World 4.
// It goes from right to left, like a crab. The side pulls are the hard part, and the jugs
// are for resting. (side = which way the flat side of a side pull faces.)
// (What each part of a hold means is explained in route-5-6.js.)

import { world4Sections } from "./world-4-wall.js";

// World 4's wall came before its climbs, so this climb doesn't have its own
// wall. It goes on section 4. (Lists count from 0, so section 4 is number 3.)
const section = world4Sections[3];

export const crabWalk = {
  id: "crab-walk",
  name: "Crab Walk",
  grade: "5.7",
  difficulty: 360, // the grading score, from the test climber in js/grader.js (2027-01-01)
  holdColor: "hotpink",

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
    { id: "h1", kind: "start", type: "jug", x: 0.92, y: 0.4 },
    { id: "h2", kind: "start", type: "jug", x: 1.5, y: 0.51 },
    { id: "h3", kind: "start", type: "jug", x: 0.73, y: 1.4 },
    { id: "h4", kind: "start", type: "jug", x: 1.31, y: 1.53 },
    { id: "h5", kind: "normal", type: "jug", x: 0.79, y: 2.11 },
    { id: "h6", kind: "normal", type: "sidepull", x: 1.09, y: 2.64, side: "right" },
    { id: "h7", kind: "normal", type: "sidepull", x: 0.06, y: 3.24, side: "left" },
    { id: "h8", kind: "normal", type: "sidepull", x: 0.42, y: 3.89, side: "right" },
    { id: "h9", kind: "normal", type: "jug", x: -0.57, y: 4.36 },
    { id: "h10", kind: "normal", type: "jug", x: -0.2, y: 4.82 },
    { id: "h11", kind: "normal", type: "jug", x: -0.79, y: 5.33 },
    { id: "h12", kind: "normal", type: "jug", x: -1.04, y: 6.09 },
    { id: "h13", kind: "normal", type: "sidepull", x: -1.72, y: 6.57, side: "left" },
    { id: "h14", kind: "normal", type: "sidepull", x: -1.52, y: 7.22, side: "right" },
    { id: "h15", kind: "normal", type: "jug", x: -2.3, y: 7.65 },
    { id: "h16", kind: "normal", type: "jug", x: -2.01, y: 8.33 },
    { id: "h17", kind: "normal", type: "jug", x: -2.97, y: 8.71 },
    { id: "h18", kind: "normal", type: "jug", x: -2.62, y: 9.21 },
    { id: "h19", kind: "normal", type: "jug", x: -3.29, y: 9.64 },
    { id: "h20", kind: "normal", type: "jug", x: -3.51, y: 9.99 },
    { id: "h21", kind: "normal", type: "sidepull", x: -3.19, y: 10.29, side: "right" },
    { id: "h22", kind: "normal", type: "jug", x: -4.09, y: 10.94 },
    { id: "h23", kind: "normal", type: "jug", x: -4.11, y: 11.45 },
    { id: "h24", kind: "normal", type: "jug", x: -4.84, y: 11.63 },
    { id: "h25", kind: "normal", type: "jug", x: -4.77, y: 12.68 },
    { id: "h26", kind: "normal", type: "sidepull", x: -5.6, y: 12.82, side: "left" },
    { id: "h27", kind: "normal", type: "sidepull", x: -5.33, y: 13.43, side: "right" },
    { id: "h28", kind: "normal", type: "sidepull", x: -6.27, y: 13.82, side: "left" },
    { id: "h29", kind: "normal", type: "jug", x: -5.86, y: 14.6 },
    { id: "h30", kind: "finish", type: "jug", x: -6.43, y: 14.9 }
  ]
};
