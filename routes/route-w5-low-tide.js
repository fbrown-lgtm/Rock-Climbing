// Route data for "Low Tide" (step 73), in World 5.
// An easy climb on a gentle slab (section 2). Like the tide, the volumes come and go:
// bare wall, then three low ridges, bare wall again, three more ridges, and bare wall.
// (What each part of a hold means is explained in route-5-6.js.)

import { world5Sections } from "./world-5-wall.js";

// World 5's round wall came before its climbs, so this climb doesn't have its own
// wall. It goes on section 2. (Lists count from 0, so section 2 is number 1.)
const section = world5Sections[1];

export const lowTide = {
  id: "low-tide",
  name: "Low Tide",
  grade: "5.4",
  difficulty: 243, // the grading score, from the test climber in js/grader.js (2027-01-01)
  holdColor: "deepskyblue",

  // Which section it stands on (see stripRoutesFor in js/wall.js), and that
  // section's sides and shape.
  sectionId: section.id,
  edges: section.edges,
  panelWall: section.panelWall,

  // Lead clips can go right beside the volumes (see js/clips.js).
  clipsBesideVolumes: true,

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
    { id: "h1", kind: "start", type: "jug", x: -0.45, y: 0.45, scale: 1.9 },
    { id: "h2", kind: "start", type: "jug", x: 0.45, y: 0.55, scale: 1.9 },
    { id: "h3", kind: "start", type: "jug", x: -0.5, y: 1.45, scale: 1.9 },
    { id: "h4", kind: "start", type: "jug", x: 0.5, y: 1.55, scale: 1.9 },
    { id: "h5", kind: "normal", type: "rail", x: -0.13, y: 2.27, scale: 2 },
    { id: "h6", kind: "normal", type: "edge", x: 0.64, y: 3.05, scale: 2.5 },
    { id: "h7", kind: "normal", type: "volume", shape: "ridge", x: 0.35, y: 4.6, scale: 1.8 },
    { id: "h8", kind: "normal", type: "jug", x: 0.53, y: 4.54, scale: 2.4, onVolume: "h7" },
    { id: "h9", kind: "normal", type: "volume", shape: "ridge", x: -0.38, y: 5.78, scale: 1.8 },
    { id: "h10", kind: "normal", type: "jug", x: -0.07, y: 5.61, scale: 2.4, onVolume: "h9" },
    { id: "h11", kind: "normal", type: "volume", shape: "ridge", x: 0.35, y: 6.79, scale: 1.8 },
    { id: "h12", kind: "normal", type: "jug", x: -0.29, y: 6.73, scale: 2.4, onVolume: "h11" },
    { id: "h13", kind: "normal", type: "jug", x: 0.1, y: 7.9, scale: 2.4 },
    { id: "h14", kind: "normal", type: "horn", x: -0.62, y: 8.91, scale: 2.5 },
    { id: "h15", kind: "normal", type: "jug", x: 0, y: 9.68, scale: 1.9 },
    { id: "h16", kind: "normal", type: "jug", x: -0.76, y: 10.5, scale: 1.9 },
    { id: "h17", kind: "normal", type: "jug", x: 0.11, y: 11.38, scale: 2.9 },
    { id: "h18", kind: "normal", type: "volume", shape: "ridge", x: -0.28, y: 12.99, scale: 1.6 },
    { id: "h19", kind: "normal", type: "jug", x: 0.1, y: 12.76, scale: 2.4, onVolume: "h18" },
    { id: "h20", kind: "normal", type: "volume", shape: "ridge", x: 0.28, y: 14.09, scale: 1.6 },
    { id: "h21", kind: "normal", type: "jug", x: -0.49, y: 13.8, scale: 2.4, onVolume: "h20" },
    { id: "h22", kind: "normal", type: "volume", shape: "ridge", x: -0.28, y: 15.19, scale: 1.6 },
    { id: "h23", kind: "normal", type: "jug", x: -0.22, y: 15.13, scale: 2.4, onVolume: "h22" },
    { id: "h24", kind: "normal", type: "jug", x: 0.55, y: 16.13, scale: 1.9 },
    { id: "h25", kind: "finish", type: "jug", x: 0, y: 17.59 }
  ]
};
