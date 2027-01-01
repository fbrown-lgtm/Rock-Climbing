// Route data for "Driftwood" (step 73), in World 5.
// It's on section 3, where the wall is folded. Long ridges lie on it like logs, and
// the climb starts right of the fold and then goes over to the left.
// (What each part of a hold means is explained in route-5-6.js.)

import { world5Sections } from "./world-5-wall.js";

// World 5's round wall came before its climbs, so this climb doesn't have its own
// wall. It goes on section 3. (Lists count from 0, so section 3 is number 2.)
const section = world5Sections[2];

export const driftwood = {
  id: "driftwood",
  name: "Driftwood",
  grade: "5.5",
  difficulty: 265, // the grading score, from the test climber in js/grader.js (2027-01-01)
  holdColor: "peru",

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
    leftHand: "h4",
    rightHand: "h6"
  },

  // x and y are spots on the wall's flat map (the wall unfolded).
  // onVolume: this hold is on the volume with that id, not on the wall (step 65).
  holds: [
    { id: "h1", kind: "start", type: "jug", x: -0.45, y: 0.45, scale: 1.5 },
    { id: "h2", kind: "start", type: "jug", x: 0.45, y: 0.55, scale: 1.5 },
    { id: "h3", kind: "normal", type: "volume", shape: "ridge", x: -0.55, y: 1.45, scale: 0.9 },
    { id: "h4", kind: "start", type: "jug", x: -0.55, y: 1.39, scale: 1.5, onVolume: "h3" },
    { id: "h5", kind: "normal", type: "volume", shape: "ridge", x: 0.55, y: 1.55, scale: 0.9 },
    { id: "h6", kind: "start", type: "jug", x: 0.55, y: 1.49, scale: 1.5, onVolume: "h5" },
    { id: "h7", kind: "normal", type: "volume", shape: "ridge", x: -0.1, y: 2.4, scale: 1.3 },
    { id: "h8", kind: "normal", type: "jug", x: -0.1, y: 2.34, scale: 1.9, onVolume: "h7" },
    { id: "h9", kind: "normal", type: "volume", shape: "wedge", x: 0.69, y: 3.39, scale: 1.5 },
    { id: "h10", kind: "normal", type: "jug", x: 0.69, y: 3.39, scale: 1.9, onVolume: "h9" },
    { id: "h11", kind: "normal", type: "volume", shape: "ridge", x: 0.39, y: 4.3, scale: 1.3 },
    { id: "h12", kind: "normal", type: "jug", x: 0.39, y: 4.24, scale: 1.9, onVolume: "h11" },
    { id: "h13", kind: "normal", type: "volume", shape: "wedge", x: 0.89, y: 5.29, scale: 1.5 },
    { id: "h14", kind: "normal", type: "jug", x: 0.89, y: 5.29, scale: 1.9, onVolume: "h13" },
    { id: "h15", kind: "normal", type: "volume", shape: "wedge", x: 0.79, y: 6.19, scale: 1.5 },
    { id: "h16", kind: "normal", type: "volume", shape: "ridge", x: -0.41, y: 7.31, scale: 1.3 },
    { id: "h17", kind: "normal", type: "jug", x: -0.41, y: 7.25, scale: 1.9, onVolume: "h16" },
    { id: "h18", kind: "normal", type: "volume", shape: "ridge", x: -0.82, y: 8.12, scale: 1.3 },
    { id: "h19", kind: "normal", type: "jug", x: -0.82, y: 8.06, scale: 1.9, onVolume: "h18" },
    { id: "h20", kind: "normal", type: "volume", shape: "ridge", x: -0.22, y: 9, scale: 1.2 },
    { id: "h21", kind: "normal", type: "jug", x: -0.22, y: 8.94, scale: 1.9, onVolume: "h20" },
    { id: "h22", kind: "normal", type: "volume", shape: "ridge", x: -0.72, y: 10.02, scale: 1.3 },
    { id: "h23", kind: "normal", type: "jug", x: -0.72, y: 9.96, scale: 1.9, onVolume: "h22" },
    { id: "h24", kind: "normal", type: "volume", shape: "wedge", x: 0.28, y: 10.89, scale: 1.5 },
    { id: "h25", kind: "normal", type: "jug", x: 0.28, y: 10.89, scale: 1.9, onVolume: "h24" },
    { id: "h26", kind: "normal", type: "volume", shape: "wedge", x: 0.7, y: 12.58, scale: 1.5 },
    { id: "h27", kind: "normal", type: "volume", shape: "ridge", x: 0.14, y: 13.4, scale: 1.2 },
    { id: "h28", kind: "normal", type: "jug", x: 0.14, y: 13.34, scale: 1.9, onVolume: "h27" },
    { id: "h29", kind: "normal", type: "volume", shape: "wedge", x: 0.59, y: 14.48, scale: 1.5 },
    { id: "h30", kind: "normal", type: "volume", shape: "wedge", x: 0.23, y: 15.49, scale: 1.5 },
    { id: "h31", kind: "normal", type: "jug", x: 0.23, y: 15.49, scale: 1.9, onVolume: "h30" },
    { id: "h32", kind: "normal", type: "volume", shape: "ridge", x: 0.98, y: 16.36, scale: 1.2 },
    { id: "h33", kind: "normal", type: "jug", x: 0.98, y: 16.3, scale: 1.9, onVolume: "h32" },
    { id: "h34", kind: "finish", type: "jug", x: 0.23, y: 17.49 }
  ]
};
