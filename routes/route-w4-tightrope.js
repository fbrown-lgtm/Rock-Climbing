// Route data for "Tightrope" (step 68), in World 4.
// A hard slab, on gastons, pinches and crimps. (side = which way the flat side of a gaston
// faces. Keep your body on that side.)
// (What each part of a hold means is explained in route-5-6.js.)

import { world4Sections } from "./world-4-wall.js";

// World 4's wall came before its climbs, so this climb doesn't have its own
// wall. It goes on section 11. (Lists count from 0, so section 11 is number 10.)
const section = world4Sections[10];

export const tightrope = {
  id: "tightrope",
  name: "Tightrope",
  grade: "5.12",
  difficulty: 574, // the grading score, from the test climber in js/grader.js (2027-01-01)
  holdColor: "black",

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
    { id: "h5", kind: "normal", type: "gaston", x: -0.3, y: 2.1, side: "right" },
    { id: "h6", kind: "normal", type: "gaston", x: 0.4, y: 2.8, side: "left" },
    { id: "h7", kind: "normal", type: "crimp", x: -0.4, y: 3.2 },
    { id: "h8", kind: "normal", type: "pinch", x: 0.1, y: 3.8 },
    { id: "h9", kind: "normal", type: "crimp", x: -0.3, y: 4.5 },
    { id: "h10", kind: "normal", type: "crimp", x: 0.3, y: 5 },
    { id: "h11", kind: "normal", type: "gaston", x: 0.3, y: 6.4, side: "left" },
    { id: "h12", kind: "normal", type: "crimp", x: -0.3, y: 7.1 },
    { id: "h13", kind: "normal", type: "pinch", x: 0.3, y: 7.4 },
    { id: "h14", kind: "normal", type: "gaston", x: -0.4, y: 8.1, side: "right" },
    { id: "h15", kind: "normal", type: "crimp", x: 0.5, y: 8.6 },
    { id: "h16", kind: "normal", type: "pinch", x: -0.4, y: 9.3 },
    { id: "h17", kind: "normal", type: "gaston", x: 0.3, y: 9.9, side: "left" },
    { id: "h18", kind: "normal", type: "crimp", x: -0.3, y: 10.6 },
    { id: "h19", kind: "normal", type: "crimp", x: -0.5, y: 11.7 },
    { id: "h20", kind: "normal", type: "pinch", x: 0.2, y: 12.3 },
    { id: "h21", kind: "normal", type: "crimp", x: -0.3, y: 12.9 },
    { id: "h22", kind: "normal", type: "gaston", x: 0.3, y: 13.5, side: "left" },
    { id: "h23", kind: "normal", type: "crimp", x: -0.2, y: 14.1 },
    { id: "h24", kind: "normal", type: "pinch", x: 0.2, y: 14.7 },
    { id: "h25", kind: "normal", type: "gaston", x: -0.3, y: 15.3, side: "right" },
    { id: "h26", kind: "normal", type: "crimp", x: 0.4, y: 16.1 },
    { id: "h27", kind: "normal", type: "pinch", x: -0.4, y: 16.5 },
    { id: "h28", kind: "normal", type: "gaston", x: 0.3, y: 17.1, side: "left" },
    { id: "h29", kind: "normal", type: "crimp", x: -0.4, y: 17.7 },
    { id: "h30", kind: "finish", type: "jug", x: 0, y: 18.4 }
  ]
};
