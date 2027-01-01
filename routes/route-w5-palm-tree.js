// Route data for "Palm Tree" (step 73), in World 5.
// It's on the straight wall (section 4). Most jugs are on triangles, like leaves.
// (What each part of a hold means is explained in route-5-6.js.)

import { world5Sections } from "./world-5-wall.js";

// World 5's round wall came before its climbs, so this climb doesn't have its own
// wall. It goes on section 4. (Lists count from 0, so section 4 is number 3.)
const section = world5Sections[3];

export const palmTree = {
  id: "palm-tree",
  name: "Palm Tree",
  grade: "5.5",
  difficulty: 285, // the grading score, from the test climber in js/grader.js (2027-01-01)
  holdColor: "limegreen",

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
    { id: "h3", kind: "normal", type: "volume", shape: "hexagon", x: -0.55, y: 1.45 },
    { id: "h4", kind: "start", type: "jug", x: -0.55, y: 1.45, scale: 1.5, onVolume: "h3" },
    { id: "h5", kind: "normal", type: "volume", shape: "hexagon", x: 0.55, y: 1.55 },
    { id: "h6", kind: "start", type: "jug", x: 0.55, y: 1.55, scale: 1.5, onVolume: "h5" },
    { id: "h7", kind: "normal", type: "volume", shape: "triangle", x: -0.7, y: 2.8, scale: 1.5 },
    { id: "h8", kind: "normal", type: "jug", x: -0.7, y: 2.8, scale: 1.9, onVolume: "h7" },
    { id: "h9", kind: "normal", type: "volume", shape: "wedge", x: 0.6, y: 3.5, scale: 1.5 },
    { id: "h10", kind: "normal", type: "jug", x: 0.6, y: 3.5, scale: 1.9, onVolume: "h9" },
    { id: "h11", kind: "normal", type: "volume", shape: "hexagon", x: 0.8, y: 5.1, scale: 1.4 },
    { id: "h12", kind: "normal", type: "jug", x: 0.8, y: 5.1, scale: 1.9, onVolume: "h11" },
    { id: "h13", kind: "normal", type: "volume", shape: "triangle", x: 0, y: 6.1, scale: 1.4 },
    { id: "h14", kind: "normal", type: "jug", x: 0, y: 6.1, scale: 1.5, onVolume: "h13" },
    { id: "h15", kind: "normal", type: "volume", shape: "wedge", x: 1.3, y: 7, scale: 1.5 },
    { id: "h16", kind: "normal", type: "jug", x: 1.3, y: 7, scale: 1.9, onVolume: "h15" },
    { id: "h17", kind: "normal", type: "volume", shape: "wedge", x: 0, y: 8.1, scale: 1.5 },
    { id: "h18", kind: "normal", type: "volume", shape: "wedge", x: 0.9, y: 9.2, scale: 1.5 },
    { id: "h19", kind: "normal", type: "jug", x: 0.9, y: 9.2, scale: 1.9, onVolume: "h18" },
    { id: "h20", kind: "normal", type: "volume", shape: "triangle", x: 0.9, y: 10.1, scale: 1.5 },
    { id: "h21", kind: "normal", type: "jug", x: 0.9, y: 10.1, scale: 1.9, onVolume: "h20" },
    { id: "h22", kind: "normal", type: "volume", shape: "triangle", x: 0.4, y: 11.9, scale: 1.4 },
    { id: "h23", kind: "normal", type: "jug", x: 0.4, y: 11.9, scale: 1.5, onVolume: "h22" },
    { id: "h24", kind: "normal", type: "volume", shape: "triangle", x: 0.6, y: 13.1, scale: 1.5 },
    { id: "h25", kind: "normal", type: "jug", x: 0.6, y: 13.1, scale: 1.9, onVolume: "h24" },
    { id: "h26", kind: "normal", type: "volume", shape: "wedge", x: -0.9, y: 13.8, scale: 1.5 },
    { id: "h27", kind: "normal", type: "volume", shape: "wedge", x: 0.1, y: 14.8, scale: 1.5 },
    { id: "h28", kind: "normal", type: "jug", x: 0.1, y: 14.8, scale: 1.9, onVolume: "h27" },
    { id: "h29", kind: "normal", type: "volume", shape: "triangle", x: -0.2, y: 15.8, scale: 1.4 },
    { id: "h30", kind: "normal", type: "jug", x: -0.2, y: 15.8, scale: 1.5, onVolume: "h29" },
    { id: "h31", kind: "finish", type: "jug", x: 0, y: 17.4 }
  ]
};
