// Route data for "Front Porch" (step 67), in World 4.
// The easiest climb in the game so far. Big jugs (scale 1.5 = one and a half times as big)
// are good for resting, and you can stand on the wedges or hold on to them.
// (What each part of a hold means is explained in route-5-6.js.)

import { world4Sections } from "./world-4-wall.js";

// World 4's wall came before its climbs, so this climb doesn't have its own
// wall. It goes on section 3. (Lists count from 0, so section 3 is number 2.)
const section = world4Sections[2];

export const frontPorch = {
  id: "front-porch",
  name: "Front Porch",
  grade: "5.4",
  difficulty: 202, // the grading score, from the test climber in js/grader.js (2026-12-31)
  holdColor: "gold",

  // Which section it stands on (see stripRoutesFor in js/wall.js), and that
  // section's sides and shape.
  sectionId: section.id,
  edges: section.edges,
  wallPanels: section.wallPanels,

  // Which hold each limb starts on.
  startPositions: {
    leftFoot: "h1",
    rightFoot: "h2",
    leftHand: "h3",
    rightHand: "h4"
  },

  // x and y are spots on the wall's flat map (the wall unfolded).
  holds: [
    { id: "h1", kind: "start", type: "jug", x: -0.3, y: 0.4, scale: 1.5 },
    { id: "h2", kind: "start", type: "jug", x: 0.3, y: 0.5, scale: 1.5 },
    { id: "h3", kind: "start", type: "jug", x: -0.3, y: 1.4, scale: 1.5 },
    { id: "h4", kind: "start", type: "jug", x: 0.3, y: 1.5, scale: 1.5 },
    { id: "h5", kind: "normal", type: "jug", x: -0.4, y: 2.4, scale: 1.5 },
    { id: "h6", kind: "normal", type: "jug", x: 0.3, y: 2.9, scale: 1.5 },
    { id: "h7", kind: "normal", type: "volume", x: -0.4, y: 3.6, shape: "wedge" },
    { id: "h8", kind: "normal", type: "jug", x: 0.2, y: 4.3, scale: 1.5 },
    { id: "h9", kind: "normal", type: "jug", x: 0.3, y: 5.7, scale: 1.5 },
    { id: "h10", kind: "normal", type: "jug", x: -0.3, y: 6.4, scale: 1.5 },
    { id: "h11", kind: "normal", type: "volume", x: 0.3, y: 7, shape: "wedge" },
    { id: "h12", kind: "normal", type: "jug", x: -0.3, y: 7.8, scale: 1.5 },
    { id: "h13", kind: "normal", type: "jug", x: 0.4, y: 8.7, scale: 1.5 },
    { id: "h14", kind: "normal", type: "jug", x: -0.2, y: 9.2, scale: 1.5 },
    { id: "h15", kind: "normal", type: "jug", x: 0.4, y: 9.7, scale: 1.5 },
    { id: "h16", kind: "normal", type: "volume", x: -0.2, y: 10.7, shape: "wedge" },
    { id: "h17", kind: "normal", type: "jug", x: 0.4, y: 11.5, scale: 1.5 },
    { id: "h18", kind: "normal", type: "jug", x: -0.6, y: 12.3, scale: 1.5 },
    { id: "h19", kind: "normal", type: "jug", x: 0.4, y: 12.9, scale: 1.5 },
    { id: "h20", kind: "normal", type: "jug", x: -0.1, y: 13.4, scale: 1.5 },
    { id: "h21", kind: "finish", type: "jug", x: 0, y: 15.4 }
  ]
};
