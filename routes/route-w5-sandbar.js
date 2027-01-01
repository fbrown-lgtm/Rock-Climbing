// Route data for "Sandbar" (step 73), in World 5.
// The easiest climb on the island, on a gentle slab (section 1). Every volume has a
// giant jug on it, so the hands are easy, and the volumes are good to stand on.
// (What each part of a hold means is explained in route-5-6.js.)

import { world5Sections } from "./world-5-wall.js";

// World 5's round wall came before its climbs, so this climb doesn't have its own
// wall. It goes on section 1. (Lists count from 0, so section 1 is number 0.)
const section = world5Sections[0];

export const sandbar = {
  id: "sandbar",
  name: "Sandbar",
  grade: "5.2",
  difficulty: 139, // the grading score, from the test climber in js/grader.js (2027-01-01)
  holdColor: "gold",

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
    { id: "h1", kind: "start", type: "jug", x: -0.45, y: 0.45, scale: 1.9 },
    { id: "h2", kind: "start", type: "jug", x: 0.45, y: 0.55, scale: 1.9 },
    { id: "h3", kind: "normal", type: "volume", shape: "hexagon", x: -0.55, y: 1.45, scale: 1.1 },
    { id: "h4", kind: "start", type: "jug", x: -0.55, y: 1.45, scale: 1.9, onVolume: "h3" },
    { id: "h5", kind: "normal", type: "volume", shape: "hexagon", x: 0.55, y: 1.55, scale: 1.1 },
    { id: "h6", kind: "start", type: "jug", x: 0.55, y: 1.55, scale: 1.9, onVolume: "h5" },
    { id: "h7", kind: "normal", type: "volume", shape: "hexagon", x: -0.4, y: 2.7, scale: 1.4 },
    { id: "h8", kind: "normal", type: "jug", x: -0.4, y: 2.7, scale: 2.9, onVolume: "h7" },
    { id: "h9", kind: "normal", type: "volume", shape: "wedge", x: 0.8, y: 3.4, scale: 1.6 },
    { id: "h10", kind: "normal", type: "jug", x: 0.8, y: 3.4, scale: 2.9, onVolume: "h9" },
    { id: "h11", kind: "normal", type: "volume", shape: "ridge", x: -0.2, y: 4.4, scale: 1.3 },
    { id: "h12", kind: "normal", type: "jug", x: -0.2, y: 4.34, scale: 2.9, onVolume: "h11" },
    { id: "h13", kind: "normal", type: "volume", shape: "hexagon", x: 0.7, y: 5.4, scale: 1.4 },
    { id: "h14", kind: "normal", type: "jug", x: 0.7, y: 5.4, scale: 2.9, onVolume: "h13" },
    { id: "h15", kind: "normal", type: "volume", shape: "ridge", x: -0.2, y: 6.39, scale: 1.3 },
    { id: "h16", kind: "normal", type: "jug", x: -0.2, y: 6.33, scale: 2.9, onVolume: "h15" },
    { id: "h17", kind: "normal", type: "volume", shape: "hexagon", x: 0.5, y: 7.29, scale: 1.4 },
    { id: "h18", kind: "normal", type: "jug", x: 0.5, y: 7.29, scale: 2.9, onVolume: "h17" },
    { id: "h19", kind: "normal", type: "volume", shape: "ridge", x: -0.1, y: 8.19, scale: 1.3 },
    { id: "h20", kind: "normal", type: "jug", x: -0.1, y: 8.13, scale: 2.9, onVolume: "h19" },
    { id: "h21", kind: "normal", type: "volume", shape: "hexagon", x: 0.5, y: 9.09, scale: 1.4 },
    { id: "h22", kind: "normal", type: "jug", x: 0.5, y: 9.09, scale: 2.9, onVolume: "h21" },
    { id: "h23", kind: "normal", type: "volume", shape: "ridge", x: -0.1, y: 10.19, scale: 1.3 },
    { id: "h24", kind: "normal", type: "jug", x: -0.1, y: 10.13, scale: 2.9, onVolume: "h23" },
    { id: "h25", kind: "normal", type: "volume", shape: "wedge", x: 0.4, y: 10.99, scale: 1.6 },
    { id: "h26", kind: "normal", type: "jug", x: 0.4, y: 10.99, scale: 2.9, onVolume: "h25" },
    { id: "h27", kind: "normal", type: "volume", shape: "ridge", x: -0.4, y: 11.79, scale: 1.3 },
    { id: "h28", kind: "normal", type: "jug", x: -0.4, y: 11.73, scale: 2.9, onVolume: "h27" },
    { id: "h29", kind: "normal", type: "volume", shape: "wedge", x: 0, y: 13.09, scale: 1.6 },
    { id: "h30", kind: "normal", type: "jug", x: 0, y: 13.09, scale: 2.9, onVolume: "h29" },
    { id: "h31", kind: "normal", type: "volume", shape: "ridge", x: -0.2, y: 14.09, scale: 1.3 },
    { id: "h32", kind: "normal", type: "jug", x: -0.2, y: 14.03, scale: 2.9, onVolume: "h31" },
    { id: "h33", kind: "normal", type: "volume", shape: "hexagon", x: -0.3, y: 15.09, scale: 1.3 },
    { id: "h34", kind: "normal", type: "jug", x: -0.3, y: 15.09, scale: 2.9, onVolume: "h33" },
    { id: "h35", kind: "normal", type: "volume", shape: "wedge", x: -0.5, y: 16.09, scale: 1.6 },
    { id: "h36", kind: "normal", type: "jug", x: -0.5, y: 16.09, scale: 2.9, onVolume: "h35" },
    { id: "h37", kind: "finish", type: "jug", x: 0, y: 17.59 }
  ]
};
