// Route data for "Riptide" (step 73), in World 5.
// It's on section 6, a big overhang. Mostly bare wedges, with a few jugs on volumes to
// rest on.
// (What each part of a hold means is explained in route-5-6.js.)

import { world5Sections } from "./world-5-wall.js";

// World 5's round wall came before its climbs, so this climb doesn't have its own
// wall. It goes on section 6. (Lists count from 0, so section 6 is number 5.)
const section = world5Sections[5];

export const riptide = {
  id: "riptide",
  name: "Riptide",
  grade: "5.11",
  difficulty: 537, // the grading score, from the test climber in js/grader.js (2027-01-01)
  holdColor: "royalblue",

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
    { id: "h1", kind: "start", type: "jug", x: 0.06, y: 0.45 },
    { id: "h2", kind: "start", type: "jug", x: 0.96, y: 0.56 },
    { id: "h3", kind: "normal", type: "volume", shape: "wedge", x: -0.03, y: 1.45, scale: 0.9 },
    { id: "h4", kind: "start", type: "jug", x: -0.03, y: 1.45, onVolume: "h3" },
    { id: "h5", kind: "normal", type: "volume", shape: "wedge", x: 1.07, y: 1.57, scale: 0.9 },
    { id: "h6", kind: "start", type: "jug", x: 1.07, y: 1.57, onVolume: "h5" },
    { id: "h7", kind: "normal", type: "volume", shape: "triangle", x: 0.53, y: 2.31, scale: 1.2 },
    { id: "h8", kind: "normal", type: "jug", x: 0.53, y: 2.31, onVolume: "h7" },
    { id: "h9", kind: "normal", type: "volume", shape: "hexagon", x: -0.86, y: 2.86, scale: 1.2 },
    { id: "h10", kind: "normal", type: "jug", x: -0.86, y: 2.86, scale: 1.5, onVolume: "h9" },
    { id: "h11", kind: "normal", type: "volume", shape: "triangle", x: -1.15, y: 3.94, scale: 1.2 },
    { id: "h12", kind: "normal", type: "jug", x: -1.15, y: 3.94, onVolume: "h11" },
    { id: "h13", kind: "normal", type: "volume", shape: "wedge", x: -0.15, y: 4.39, scale: 1.2 },
    { id: "h14", kind: "normal", type: "volume", shape: "triangle", x: -0.64, y: 5.15, scale: 1.2 },
    { id: "h15", kind: "normal", type: "jug", x: -0.64, y: 5.15, onVolume: "h14" },
    { id: "h16", kind: "normal", type: "volume", shape: "triangle", x: 0.76, y: 5.54 },
    { id: "h17", kind: "normal", type: "volume", shape: "wedge", x: -0.15, y: 6.46, scale: 1.2 },
    { id: "h18", kind: "normal", type: "volume", shape: "hexagon", x: 1.06, y: 7.32, scale: 1.2 },
    { id: "h19", kind: "normal", type: "jug", x: 1.06, y: 7.32, scale: 1.5, onVolume: "h18" },
    { id: "h20", kind: "normal", type: "volume", shape: "wedge", x: 0.48, y: 8.15, scale: 1.2 },
    { id: "h21", kind: "normal", type: "volume", shape: "wedge", x: 0.01, y: 9.77, scale: 1.2 },
    { id: "h22", kind: "normal", type: "volume", shape: "wedge", x: 0.72, y: 9.91 },
    { id: "h23", kind: "normal", type: "volume", shape: "wedge", x: -0.15, y: 10.73, scale: 1.4 },
    { id: "h24", kind: "normal", type: "volume", shape: "wedge", x: 0.73, y: 11.36 },
    { id: "h25", kind: "normal", type: "volume", shape: "wedge", x: 0.52, y: 12.03, scale: 1.4 },
    { id: "h26", kind: "normal", type: "volume", shape: "wedge", x: 1.23, y: 12.84, scale: 1.2 },
    { id: "h27", kind: "normal", type: "volume", shape: "wedge", x: 1.29, y: 13.53 },
    { id: "h28", kind: "normal", type: "volume", shape: "wedge", x: 2.34, y: 14.09, scale: 1.4 },
    { id: "h29", kind: "normal", type: "volume", shape: "triangle", x: 1.32, y: 14.23 },
    { id: "h30", kind: "normal", type: "volume", shape: "wedge", x: 1.85, y: 15.07, scale: 1.2 },
    { id: "h31", kind: "normal", type: "volume", shape: "hexagon", x: 1.02, y: 16.42, scale: 1.2 },
    { id: "h32", kind: "normal", type: "jug", x: 1.02, y: 16.42, scale: 1.5, onVolume: "h31" },
    { id: "h33", kind: "normal", type: "volume", shape: "wedge", x: 1.23, y: 17.34, scale: 1.4 },
    { id: "h34", kind: "normal", type: "volume", shape: "hexagon", x: -0.19, y: 17.53, scale: 1.2 },
    { id: "h35", kind: "normal", type: "jug", x: -0.19, y: 17.53, scale: 1.5, onVolume: "h34" },
    { id: "h36", kind: "finish", type: "jug", x: 0.61, y: 18.6 }
  ]
};
