// Route data for "Hermit Crab", in World 4.
// It has the same first 18 holds as Crab Walk, up to about 9 m. Then the path splits:
// Crab Walk goes on to the left, and this one goes across to the right and up to its
// own finish. The harder holds come after the split.
// (side = which way the flat side of a side pull or gaston faces.)
// (What each part of a hold means is explained in route-5-6.js.)

import { world4Sections } from "./world-4-wall.js";

// It stands on section 4, just like Crab Walk. (Lists count from 0, so section 4 is
// number 3.) See climbsOnSameWall in js/wall.js for how two climbs share a section.
const section = world4Sections[3];

export const hermitCrab = {
  id: "hermit-crab",
  name: "Hermit Crab",
  grade: "5.10",
  difficulty: 452, // the grading score, from the test climber in js/grader.js (2026-12-31)
  holdColor: "orchid",

  // Which section it stands on (see climbsOnSections in js/wall.js), and that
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
  // h1 to h18 are the same as Crab Walk's. If you move one, move it there too.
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
    { id: "h19", kind: "normal", type: "edge", x: -2.24, y: 9.5 },
    { id: "h20", kind: "normal", type: "jug", x: -0.69, y: 10.1 },
    { id: "h21", kind: "normal", type: "edge", x: -0.8, y: 10.6 },
    { id: "h22", kind: "normal", type: "gaston", x: -0.8, y: 11.1, side: "right" },
    { id: "h23", kind: "normal", type: "undercling", x: -0.7, y: 11.5 },
    { id: "h24", kind: "normal", type: "crimp", x: -0.55, y: 12.2 },
    { id: "h25", kind: "normal", type: "edge", x: -0.56, y: 12.6 },
    { id: "h26", kind: "normal", type: "sloper", x: -1.12, y: 13.3 },
    { id: "h27", kind: "normal", type: "rail", x: -1.75, y: 13.8 },
    { id: "h28", kind: "normal", type: "undercling", x: -0.99, y: 14.3 },
    { id: "h29", kind: "normal", type: "edge", x: -1.3, y: 15 },
    { id: "h30", kind: "normal", type: "gaston", x: -2.1, y: 15.4, side: "right" },
    { id: "h31", kind: "finish", type: "jug", x: -2.1, y: 15.9 }
  ]
};
