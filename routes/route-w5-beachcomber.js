// Route data for "Beachcomber" (step 73), in World 5.
// An easy climb with a mix of every kind of volume, like things you find on a beach
// (section 12). It starts right of the fold and then goes over to the left.
// (What each part of a hold means is explained in route-5-6.js.)

import { world5Sections } from "./world-5-wall.js";

// World 5's round wall came before its climbs, so this climb doesn't have its own
// wall. It goes on section 12. (Lists count from 0, so section 12 is number 11.)
const section = world5Sections[11];

export const beachcomber = {
  id: "beachcomber",
  name: "Beachcomber",
  grade: "5.4",
  difficulty: 226, // the grading score, from the test climber in js/grader.js (2027-01-01)
  holdColor: "coral",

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
    { id: "h1", kind: "start", type: "jug", x: -0.47, y: 0.45, scale: 1.9 },
    { id: "h2", kind: "start", type: "jug", x: 0.43, y: 0.55, scale: 1.9 },
    { id: "h3", kind: "normal", type: "volume", shape: "hexagon", x: -0.62, y: 1.45, scale: 1.1 },
    { id: "h4", kind: "start", type: "jug", x: -0.62, y: 1.45, scale: 1.9, onVolume: "h3" },
    { id: "h5", kind: "normal", type: "volume", shape: "hexagon", x: 0.48, y: 1.55, scale: 1.1 },
    { id: "h6", kind: "start", type: "jug", x: 0.48, y: 1.55, scale: 1.9, onVolume: "h5" },
    { id: "h7", kind: "normal", type: "volume", shape: "ridge", x: -0.21, y: 2.4, scale: 1.1 },
    { id: "h8", kind: "normal", type: "jug", x: -0.21, y: 2.34, scale: 2.3, onVolume: "h7" },
    { id: "h9", kind: "normal", type: "volume", shape: "wedge", x: 0.95, y: 3.41, scale: 1.5 },
    { id: "h10", kind: "normal", type: "jug", x: 0.95, y: 3.41, scale: 2.3, onVolume: "h9" },
    { id: "h11", kind: "normal", type: "volume", shape: "hexagon", x: 0.7, y: 4.41, scale: 1.2 },
    { id: "h12", kind: "normal", type: "jug", x: 0.7, y: 4.41, scale: 1.9, onVolume: "h11" },
    { id: "h13", kind: "normal", type: "volume", shape: "hexagon", x: 0.55, y: 5.61, scale: 1.3 },
    { id: "h14", kind: "normal", type: "jug", x: 0.55, y: 5.61, scale: 2.3, onVolume: "h13" },
    { id: "h15", kind: "normal", type: "volume", shape: "wedge", x: 0.5, y: 6.61, scale: 1.5 },
    { id: "h16", kind: "normal", type: "jug", x: 0.5, y: 6.61, scale: 2.3, onVolume: "h15" },
    { id: "h17", kind: "normal", type: "volume", shape: "triangle", x: -0.62, y: 7.09, scale: 1.3 },
    { id: "h18", kind: "normal", type: "jug", x: -0.62, y: 7.09, scale: 1.9, onVolume: "h17" },
    { id: "h19", kind: "normal", type: "volume", shape: "ridge", x: -1.46, y: 8.07, scale: 1.1 },
    { id: "h20", kind: "normal", type: "jug", x: -1.46, y: 8.01, scale: 2.3, onVolume: "h19" },
    { id: "h21", kind: "normal", type: "volume", shape: "hexagon", x: -0.7, y: 8.88, scale: 1.2 },
    { id: "h22", kind: "normal", type: "jug", x: -0.7, y: 8.88, scale: 1.9, onVolume: "h21" },
    { id: "h23", kind: "normal", type: "volume", shape: "ridge", x: -0.94, y: 9.78, scale: 1.1 },
    { id: "h24", kind: "normal", type: "jug", x: -0.94, y: 9.72, scale: 2.3, onVolume: "h23" },
    { id: "h25", kind: "normal", type: "volume", shape: "hexagon", x: -1.22, y: 11.57, scale: 1.2 },
    { id: "h26", kind: "normal", type: "jug", x: -1.22, y: 11.57, scale: 1.9, onVolume: "h25" },
    { id: "h27", kind: "normal", type: "volume", shape: "ridge", x: -0.56, y: 12.39, scale: 1.1 },
    { id: "h28", kind: "normal", type: "jug", x: -0.56, y: 12.33, scale: 2.3, onVolume: "h27" },
    { id: "h29", kind: "normal", type: "volume", shape: "hexagon", x: -1.1, y: 13.27, scale: 1.2 },
    { id: "h30", kind: "normal", type: "jug", x: -1.1, y: 13.27, scale: 1.9, onVolume: "h29" },
    { id: "h31", kind: "normal", type: "volume", shape: "triangle", x: 0.19, y: 13.41, scale: 1.3 },
    { id: "h32", kind: "normal", type: "jug", x: 0.19, y: 13.41, scale: 1.9, onVolume: "h31" },
    { id: "h33", kind: "normal", type: "volume", shape: "ridge", x: -0.18, y: 15, scale: 1.1 },
    { id: "h34", kind: "normal", type: "jug", x: -0.18, y: 14.94, scale: 2.3, onVolume: "h33" },
    { id: "h35", kind: "normal", type: "volume", shape: "wedge", x: -0.32, y: 15.8, scale: 1.5 },
    { id: "h36", kind: "normal", type: "jug", x: -0.32, y: 15.8, scale: 2.3, onVolume: "h35" },
    { id: "h37", kind: "normal", type: "volume", shape: "ridge", x: -1.16, y: 16.76, scale: 1.1 },
    { id: "h38", kind: "normal", type: "jug", x: -1.16, y: 16.7, scale: 2.3, onVolume: "h37" },
    { id: "h39", kind: "finish", type: "jug", x: -0.8, y: 17.48 }
  ]
};
