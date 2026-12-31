// Route data for "Cold Feet" (step 68), in World 4.
// A hard slab, on crimps. The tiny foot chips are only for your feet. The wall leans back,
// so your feet help a lot, but holding on to crimps is hard.
// (What each part of a hold means is explained in route-5-6.js.)

import { world4Sections } from "./world-4-wall.js";

// World 4's wall came before its climbs, so this climb doesn't have its own
// wall. It goes on section 1. (Lists count from 0, so section 1 is number 0.)
const section = world4Sections[0];

export const coldFeet = {
  id: "cold-feet",
  name: "Cold Feet",
  grade: "5.12",
  difficulty: 599, // the grading score, from the test climber in js/grader.js (2026-12-31)
  holdColor: "white",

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
    { id: "h1", kind: "start", type: "jug", x: -0.3, y: 0.4 },
    { id: "h2", kind: "start", type: "jug", x: 0.3, y: 0.5 },
    { id: "h3", kind: "start", type: "jug", x: -0.3, y: 1.4 },
    { id: "h4", kind: "start", type: "jug", x: 0.3, y: 1.5 },
    { id: "h5", kind: "normal", type: "footchip", x: 0.4, y: 2.7 },
    { id: "h6", kind: "normal", type: "crimp", x: 0.2, y: 3.9 },
    { id: "h7", kind: "normal", type: "crimp", x: -0.4, y: 4.5 },
    { id: "h8", kind: "normal", type: "crimp", x: 0.3, y: 5 },
    { id: "h9", kind: "normal", type: "crimp", x: -0.1, y: 5.7 },
    { id: "h10", kind: "normal", type: "footchip", x: 0.2, y: 6.1 },
    { id: "h11", kind: "normal", type: "crimp", x: -0.3, y: 6.9 },
    { id: "h12", kind: "normal", type: "crimp", x: 0.2, y: 7.5 },
    { id: "h13", kind: "normal", type: "footchip", x: -0.3, y: 8.1 },
    { id: "h14", kind: "normal", type: "crimp", x: 0.3, y: 8.7 },
    { id: "h15", kind: "normal", type: "crimp", x: -0.2, y: 9.3 },
    { id: "h16", kind: "normal", type: "footchip", x: 0.3, y: 9.7 },
    { id: "h17", kind: "normal", type: "crimp", x: -0.3, y: 10.5 },
    { id: "h18", kind: "normal", type: "crimp", x: 0.3, y: 11.2 },
    { id: "h19", kind: "normal", type: "crimp", x: 0.4, y: 12.3 },
    { id: "h20", kind: "normal", type: "crimp", x: -0.3, y: 12.9 },
    { id: "h21", kind: "normal", type: "crimp", x: -0.3, y: 13.3 },
    { id: "h22", kind: "normal", type: "footchip", x: 0.3, y: 13.6 },
    { id: "h23", kind: "normal", type: "crimp", x: -0.4, y: 14.1 },
    { id: "h24", kind: "normal", type: "crimp", x: 0.4, y: 14.7 },
    { id: "h25", kind: "normal", type: "crimp", x: 0.3, y: 15.6 },
    { id: "h26", kind: "normal", type: "crimp", x: -0.3, y: 16.5 },
    { id: "h27", kind: "normal", type: "crimp", x: 0.3, y: 17.3 },
    { id: "h28", kind: "normal", type: "crimp", x: -0.1, y: 17.9 },
    { id: "h29", kind: "finish", type: "jug", x: 0, y: 18.4 }
  ]
};
