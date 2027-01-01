// Route data for "Message in a Bottle" (step 73), in World 5.
// It's on section 10. Every shape of volume is on it, and the wall leans over in the middle.
// (What each part of a hold means is explained in route-5-6.js.)

import { world5Sections } from "./world-5-wall.js";

// World 5's round wall came before its climbs, so this climb doesn't have its own
// wall. It goes on section 10. (Lists count from 0, so section 10 is number 9.)
const section = world5Sections[9];

export const messageInABottle = {
  id: "message-in-a-bottle",
  name: "Message in a Bottle",
  grade: "5.5",
  difficulty: 297, // the grading score, from the test climber in js/grader.js (2027-01-01)
  holdColor: "mediumseagreen",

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
    { id: "h3", kind: "normal", type: "volume", shape: "wedge", x: -0.55, y: 1.46 },
    { id: "h4", kind: "start", type: "jug", x: -0.55, y: 1.46, scale: 1.5, onVolume: "h3" },
    { id: "h5", kind: "normal", type: "volume", shape: "wedge", x: 0.55, y: 1.54 },
    { id: "h6", kind: "start", type: "jug", x: 0.55, y: 1.54, scale: 1.5, onVolume: "h5" },
    { id: "h7", kind: "normal", type: "volume", shape: "ridge", x: -0.3, y: 2.31, scale: 1.3 },
    { id: "h8", kind: "normal", type: "jug", x: -0.3, y: 2.25, scale: 2.9, onVolume: "h7" },
    { id: "h9", kind: "normal", type: "volume", shape: "wedge", x: 0.3, y: 3.19, scale: 1.4 },
    { id: "h10", kind: "normal", type: "volume", shape: "hexagon", x: -0.9, y: 3.44, scale: 1.4 },
    { id: "h11", kind: "normal", type: "jug", x: -0.9, y: 3.44, scale: 2.9, onVolume: "h10" },
    { id: "h12", kind: "normal", type: "volume", shape: "triangle", x: -0.2, y: 4.41, scale: 1.5 },
    { id: "h13", kind: "normal", type: "jug", x: -0.2, y: 4.41, scale: 2.9, onVolume: "h12" },
    { id: "h14", kind: "normal", type: "volume", shape: "ridge", x: -0.6, y: 5.55, scale: 1.3 },
    { id: "h15", kind: "normal", type: "jug", x: -0.6, y: 5.49, scale: 2.9, onVolume: "h14" },
    { id: "h16", kind: "normal", type: "volume", shape: "wedge", x: 0.27, y: 6.65, scale: 1.5 },
    { id: "h17", kind: "normal", type: "jug", x: 0.27, y: 6.65, scale: 2.9, onVolume: "h16" },
    { id: "h18", kind: "normal", type: "volume", shape: "ridge", x: -0.05, y: 7.45, scale: 1.3 },
    { id: "h19", kind: "normal", type: "jug", x: -0.05, y: 7.39, scale: 2.9, onVolume: "h18" },
    { id: "h20", kind: "normal", type: "volume", shape: "wedge", x: 0.67, y: 8.56, scale: 1.5 },
    { id: "h21", kind: "normal", type: "jug", x: 0.67, y: 8.56, scale: 2.9, onVolume: "h20" },
    { id: "h22", kind: "normal", type: "volume", shape: "wedge", x: -0.64, y: 9.43, scale: 1.4 },
    { id: "h23", kind: "normal", type: "volume", shape: "triangle", x: -1.77, y: 10.37, scale: 1.5 },
    { id: "h24", kind: "normal", type: "jug", x: -1.77, y: 10.37, scale: 2.9, onVolume: "h23" },
    { id: "h25", kind: "normal", type: "volume", shape: "hexagon", x: -0.18, y: 10.94, scale: 1.4 },
    { id: "h26", kind: "normal", type: "jug", x: -0.18, y: 10.94, scale: 2.9, onVolume: "h25" },
    { id: "h27", kind: "normal", type: "volume", shape: "triangle", x: -1.65, y: 11.53, scale: 1.5 },
    { id: "h28", kind: "normal", type: "jug", x: -1.65, y: 11.53, scale: 2.9, onVolume: "h27" },
    { id: "h29", kind: "normal", type: "volume", shape: "wedge", x: -1.16, y: 12.76, scale: 1.4 },
    { id: "h30", kind: "normal", type: "volume", shape: "ridge", x: -0.13, y: 13.79, scale: 1.3 },
    { id: "h31", kind: "normal", type: "jug", x: -0.13, y: 13.73, scale: 2.9, onVolume: "h30" },
    { id: "h32", kind: "normal", type: "volume", shape: "wedge", x: -1.21, y: 14.88, scale: 1.5 },
    { id: "h33", kind: "normal", type: "jug", x: -1.21, y: 14.88, scale: 2.9, onVolume: "h32" },
    { id: "h34", kind: "normal", type: "volume", shape: "wedge", x: -0.71, y: 15.74, scale: 1.5 },
    { id: "h35", kind: "normal", type: "jug", x: -0.71, y: 15.74, scale: 2.9, onVolume: "h34" },
    { id: "h36", kind: "normal", type: "volume", shape: "hexagon", x: -1.29, y: 16.8, scale: 1.4 },
    { id: "h37", kind: "normal", type: "jug", x: -1.29, y: 16.8, scale: 2.9, onVolume: "h36" },
    { id: "h38", kind: "finish", type: "jug", x: -0.38, y: 17.71 }
  ]
};
