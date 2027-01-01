// Route data for "Coconut" (step 73), in World 5.
// It's on section 5. The volumes are mostly hexagons (the coconuts). In the middle the
// wall leans over, so save a little stamina for it.
// (What each part of a hold means is explained in route-5-6.js.)

import { world5Sections } from "./world-5-wall.js";

// World 5's round wall came before its climbs, so this climb doesn't have its own
// wall. It goes on section 5. (Lists count from 0, so section 5 is number 4.)
const section = world5Sections[4];

export const coconut = {
  id: "coconut",
  name: "Coconut",
  grade: "5.5",
  difficulty: 295, // the grading score, from the test climber in js/grader.js (2027-01-01)
  holdColor: "sienna",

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
    { id: "h3", kind: "normal", type: "volume", shape: "hexagon", x: -0.55, y: 1.44 },
    { id: "h4", kind: "start", type: "jug", x: -0.55, y: 1.44, scale: 1.5, onVolume: "h3" },
    { id: "h5", kind: "normal", type: "volume", shape: "hexagon", x: 0.55, y: 1.56 },
    { id: "h6", kind: "start", type: "jug", x: 0.55, y: 1.56, scale: 1.5, onVolume: "h5" },
    { id: "h7", kind: "normal", type: "volume", shape: "hexagon", x: -0.7, y: 2.47, scale: 1.4 },
    { id: "h8", kind: "normal", type: "jug", x: -0.7, y: 2.47, scale: 2.5, onVolume: "h7" },
    { id: "h9", kind: "normal", type: "volume", shape: "wedge", x: 0.7, y: 3.54, scale: 1.5 },
    { id: "h10", kind: "normal", type: "volume", shape: "hexagon", x: -0.5, y: 3.97, scale: 1.4 },
    { id: "h11", kind: "normal", type: "jug", x: -0.5, y: 3.97, scale: 2.5, onVolume: "h10" },
    { id: "h12", kind: "normal", type: "volume", shape: "hexagon", x: 0.9, y: 4.86, scale: 1.4 },
    { id: "h13", kind: "normal", type: "jug", x: 0.9, y: 4.86, scale: 2.5, onVolume: "h12" },
    { id: "h14", kind: "normal", type: "volume", shape: "hexagon", x: -0.5, y: 5.46, scale: 1.3 },
    { id: "h15", kind: "normal", type: "jug", x: -0.5, y: 5.46, scale: 1.5, onVolume: "h14" },
    { id: "h16", kind: "normal", type: "volume", shape: "wedge", x: 0.51, y: 6.74, scale: 1.5 },
    { id: "h17", kind: "normal", type: "jug", x: 0.51, y: 6.74, scale: 2.9, onVolume: "h16" },
    { id: "h18", kind: "normal", type: "volume", shape: "hexagon", x: 0.39, y: 7.82, scale: 1.4 },
    { id: "h19", kind: "normal", type: "jug", x: 0.39, y: 7.82, scale: 2.5, onVolume: "h18" },
    { id: "h20", kind: "normal", type: "volume", shape: "hexagon", x: 1.16, y: 9.09, scale: 1.4 },
    { id: "h21", kind: "normal", type: "jug", x: 1.16, y: 9.09, scale: 2.5, onVolume: "h20" },
    { id: "h22", kind: "normal", type: "volume", shape: "wedge", x: -0.24, y: 9.44, scale: 1.5 },
    { id: "h23", kind: "normal", type: "volume", shape: "hexagon", x: -0.46, y: 10.5, scale: 1.4 },
    { id: "h24", kind: "normal", type: "jug", x: -0.46, y: 10.5, scale: 2.5, onVolume: "h23" },
    { id: "h25", kind: "normal", type: "volume", shape: "wedge", x: -1.08, y: 11.61, scale: 1.5 },
    { id: "h26", kind: "normal", type: "volume", shape: "hexagon", x: 0.11, y: 11.66, scale: 1.4 },
    { id: "h27", kind: "normal", type: "jug", x: 0.11, y: 11.66, scale: 2.5, onVolume: "h26" },
    { id: "h28", kind: "normal", type: "volume", shape: "wedge", x: -1.16, y: 12.79, scale: 1.5 },
    { id: "h29", kind: "normal", type: "jug", x: -1.16, y: 12.79, scale: 2.9, onVolume: "h28" },
    { id: "h30", kind: "normal", type: "volume", shape: "wedge", x: -1.14, y: 13.79, scale: 1.5 },
    { id: "h31", kind: "normal", type: "volume", shape: "hexagon", x: -1.55, y: 14.93, scale: 1.4 },
    { id: "h32", kind: "normal", type: "jug", x: -1.55, y: 14.93, scale: 2.5, onVolume: "h31" },
    { id: "h33", kind: "normal", type: "volume", shape: "wedge", x: -0.33, y: 15.52, scale: 1.5 },
    { id: "h34", kind: "normal", type: "volume", shape: "hexagon", x: -1.53, y: 16.54, scale: 1.4 },
    { id: "h35", kind: "normal", type: "jug", x: -1.53, y: 16.54, scale: 2.5, onVolume: "h34" },
    { id: "h36", kind: "finish", type: "jug", x: -1.04, y: 17.74 }
  ]
};
