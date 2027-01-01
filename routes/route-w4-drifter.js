// Route data for "Drifter" (step 67), in World 4.
// It drifts from side to side. It starts on a slab. Then the wall turns, and the climb goes on
// around the corner. The volumes and most of the holds are bigger than normal (Amy).
// (What each part of a hold means is explained in route-5-6.js.)

import { world4Sections } from "./world-4-wall.js";

// World 4's wall came before its climbs, so this climb doesn't have its own
// wall. It goes on section 2. (Lists count from 0, so section 2 is number 1.)
const section = world4Sections[1];

export const drifter = {
  id: "drifter",
  name: "Drifter",
  grade: "5.6",
  difficulty: 315, // the grading score, from the test climber in js/grader.js (2027-01-01)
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
  // scale: how many times bigger than normal a hold or a volume is.
  // onVolume: this hold is on the volume with that id, not on the wall (step 65).
  holds: [
    { id: "h1", kind: "start", type: "jug", x: -1.5, y: 0.4 },
    { id: "h2", kind: "start", type: "jug", x: -0.9, y: 0.5 },
    { id: "h3", kind: "start", type: "jug", x: -1.5, y: 1.4 },
    { id: "h4", kind: "start", type: "jug", x: -0.9, y: 1.5 },
    { id: "h5", kind: "normal", type: "volume", x: -0.7, y: 2.5, shape: "hexagon", scale: 1.3 },
    { id: "h6", kind: "normal", type: "sloper", x: -1.8, y: 2.1, scale: 2.5 },
    { id: "h7", kind: "normal", type: "rail", x: -1.6, y: 3.6, scale: 1.5 },
    { id: "h8", kind: "normal", type: "volume", x: 0.2, y: 4.3, shape: "ridge", scale: 1.6 },
    { id: "h9", kind: "normal", type: "edge", x: 0.2, y: 4.3, scale: 1.5, onVolume: "h8" },
    { id: "h10", kind: "normal", type: "rail", x: -0.7, y: 5.1 },
    { id: "h11", kind: "normal", type: "horn", x: 1.3, y: 6.4, scale: 1.5 },
    { id: "h12", kind: "normal", type: "jug", x: 1.4, y: 7 },
    { id: "h13", kind: "normal", type: "edge", x: 0.8, y: 6.8, scale: 2 },
    { id: "h14", kind: "normal", type: "volume", x: 0.8, y: 7.8, shape: "hexagon", scale: 1.5 },
    { id: "h15", kind: "normal", type: "jug", x: 0.8, y: 7.8, onVolume: "h14" },
    { id: "h16", kind: "normal", type: "sloper", x: -1, y: 8.7, scale: 2 },
    { id: "h17", kind: "normal", type: "rail", x: 0.1, y: 9 },
    { id: "h18", kind: "normal", type: "jug", x: -0.4, y: 9.9, scale: 1.5 },
    { id: "h19", kind: "normal", type: "edge", x: 0.8, y: 10.6, scale: 2 },
    { id: "h20", kind: "normal", type: "pinch", x: 1.5, y: 10.5, scale: 2 },
    { id: "h21", kind: "normal", type: "jug", x: 2, y: 11.5, scale: 1.5 },
    { id: "h22", kind: "normal", type: "rail", x: 1.2, y: 11.9, scale: 1.5 },
    { id: "h23", kind: "normal", type: "sloper", x: 2.8, y: 12.7, scale: 2.5 },
    { id: "h24", kind: "normal", type: "volume", x: 1.7, y: 13.2, shape: "hexagon", scale: 1.3 },
    { id: "h25", kind: "normal", type: "horn", x: 3.3, y: 13.8, scale: 1.5 },
    { id: "h26", kind: "normal", type: "volume", x: 2.5, y: 14.2, shape: "triangle", scale: 1.5 },
    { id: "h27", kind: "normal", type: "pinch", x: 2.5, y: 14.2, onVolume: "h26" },
    { id: "h28", kind: "normal", type: "jug", x: 1.7, y: 14.7, scale: 1.5 },
    { id: "h29", kind: "normal", type: "horn", x: 2.6, y: 15.2, scale: 1.5 },
    { id: "h30", kind: "finish", type: "jug", x: 1.8, y: 16.3 }
  ]
};
