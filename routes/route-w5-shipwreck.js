// Route data for "Shipwreck" (step 73), in World 5.
// It's on one of the two steepest sides of the island: 39 degrees in the middle part.
// It winds left and right, mostly on big holds, so the hard part is not getting tired.
// (What each part of a hold means is explained in route-5-6.js.)

import { world5Sections } from "./world-5-wall.js";

// World 5's round wall came before its climbs, so this climb doesn't have its own
// wall. It goes on section 8. (Lists count from 0, so section 8 is number 7.)
const section = world5Sections[7];

export const shipwreck = {
  id: "shipwreck",
  name: "Shipwreck",
  grade: "5.12",
  difficulty: 571, // the grading score, from the test climber in js/grader.js (2026-12-31)
  holdColor: "saddlebrown",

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
    { id: "h1", kind: "start", type: "jug", x: 0.2, y: 0.4 },
    { id: "h2", kind: "start", type: "jug", x: 0.8, y: 0.5 },
    { id: "h3", kind: "start", type: "jug", x: 0.2, y: 1.4 },
    { id: "h4", kind: "start", type: "jug", x: 0.8, y: 1.5 },
    { id: "h5", kind: "normal", type: "jug", x: 0.1, y: 2, scale: 1.5 },
    { id: "h6", kind: "normal", type: "edge", x: 0.2, y: 2.6, scale: 1.5 },
    { id: "h7", kind: "normal", type: "rail", x: 0, y: 3.3, scale: 1.5 },
    { id: "h8", kind: "normal", type: "jug", x: -0.3, y: 4, scale: 1.5 },
    { id: "h9", kind: "normal", type: "undercling", x: -0.1, y: 4.8 },
    { id: "h10", kind: "normal", type: "edge", x: -0.1, y: 5.5, scale: 1.5 },
    { id: "h11", kind: "normal", type: "jug", x: -0.3, y: 6.29 },
    { id: "h12", kind: "normal", type: "jug", x: -0.4, y: 6.88, scale: 2 },
    { id: "h13", kind: "normal", type: "sidepull", x: -0.7, y: 7.67, scale: 1.5, side: "left" },
    { id: "h14", kind: "normal", type: "jug", x: 0.3, y: 8.36 },
    { id: "h15", kind: "normal", type: "horn", x: -0.1, y: 8.86, scale: 1.5 },
    { id: "h16", kind: "normal", type: "volume", x: 0.6, y: 9.64, shape: "ridge" },
    { id: "h17", kind: "normal", type: "jug", x: 0.6, y: 9.64, onVolume: "h16" },
    { id: "h18", kind: "normal", type: "rail", x: -0.1, y: 10.04, scale: 1.5 },
    { id: "h19", kind: "normal", type: "jug", x: 0.9, y: 10.63, scale: 2 },
    { id: "h20", kind: "normal", type: "rail", x: 0.9, y: 11.42, scale: 1.5 },
    { id: "h21", kind: "normal", type: "jug", x: 0.2, y: 12.11, scale: 2 },
    { id: "h22", kind: "normal", type: "sidepull", x: -0.1, y: 12.7, scale: 1.5, side: "left" },
    { id: "h23", kind: "normal", type: "rail", x: 0.2, y: 13.39, scale: 1.5 },
    { id: "h24", kind: "normal", type: "jug", x: -0.4, y: 14.19, scale: 1.5 },
    { id: "h25", kind: "normal", type: "volume", x: -0.1, y: 14.89, shape: "hexagon" },
    { id: "h26", kind: "normal", type: "jug", x: -0.1, y: 14.89, onVolume: "h25" },
    { id: "h27", kind: "normal", type: "edge", x: -0.7, y: 15.29, scale: 1.5 },
    { id: "h28", kind: "normal", type: "undercling", x: 0.1, y: 15.89 },
    { id: "h29", kind: "normal", type: "edge", x: -0.5, y: 16.49, scale: 1.5 },
    { id: "h30", kind: "normal", type: "volume", x: 0.5, y: 16.89, shape: "hexagon" },
    { id: "h31", kind: "normal", type: "jug", x: 0.5, y: 16.89, onVolume: "h30" },
    { id: "h32", kind: "normal", type: "rail", x: 0.1, y: 17.79, scale: 1.5 },
    { id: "h33", kind: "normal", type: "jug", x: -0.2, y: 18.29 },
    { id: "h34", kind: "finish", type: "jug", x: 0, y: 19.19 }
  ]
};
