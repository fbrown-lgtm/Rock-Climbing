// Route data for "Message in a Bottle" (step 73), in World 5.
// It's on section 10. It goes over five giant volumes, some 3 times normal size, and each
// one has a few smaller holds on it. So you climb across a volume before you leave it.
// (What each part of a hold means is explained in route-5-6.js.)

import { world5Sections } from "./world-5-wall.js";

// World 5's round wall came before its climbs, so this climb doesn't have its own
// wall. It goes on section 10. (Lists count from 0, so section 10 is number 9.)
const section = world5Sections[9];

export const messageInABottle = {
  id: "message-in-a-bottle",
  name: "Message in a Bottle",
  grade: "5.5",
  difficulty: 293, // the grading score, from the test climber in js/grader.js (2027-01-01)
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
    leftHand: "h3",
    rightHand: "h4"
  },

  // x and y are spots on the wall's flat map (the wall unfolded).
  // onVolume: this hold is on the volume with that id, not on the wall (step 65).
  holds: [
    { id: "h1", kind: "start", type: "jug", x: -0.45, y: 0.45, scale: 1.5 },
    { id: "h2", kind: "start", type: "jug", x: 0.45, y: 0.55, scale: 1.5 },
    { id: "h3", kind: "start", type: "jug", x: -0.5, y: 1.46, scale: 1.5 },
    { id: "h4", kind: "start", type: "jug", x: 0.5, y: 1.54, scale: 1.5 },
    { id: "h5", kind: "normal", type: "volume", shape: "hexagon", x: 0.3, y: 3.39, scale: 3 },
    { id: "h6", kind: "normal", type: "jug", x: -0.29, y: 2.41, scale: 1.3, onVolume: "h5" },
    { id: "h7", kind: "normal", type: "jug", x: -0.33, y: 2.98, scale: 1.9, onVolume: "h5" },
    { id: "h8", kind: "normal", type: "jug", x: 0.09, y: 3.77, scale: 1.9, onVolume: "h5" },
    { id: "h9", kind: "normal", type: "jug", x: 0.56, y: 5.13, scale: 2.4 },
    { id: "h10", kind: "normal", type: "jug", x: -0.03, y: 5.75, scale: 2.4 },
    { id: "h11", kind: "normal", type: "volume", shape: "triangle", x: 0.58, y: 6.91, scale: 2.5 },
    { id: "h12", kind: "normal", type: "jug", x: 0.03, y: 6.86, scale: 1.5, onVolume: "h11" },
    { id: "h13", kind: "normal", type: "rail", x: 0.66, y: 7.64, scale: 1.5, onVolume: "h11" },
    { id: "h14", kind: "normal", type: "jug", x: 0.17, y: 8.73, scale: 2.4 },
    { id: "h15", kind: "normal", type: "volume", shape: "hexagon", x: -1.27, y: 10.46, scale: 3 },
    { id: "h16", kind: "normal", type: "horn", x: -1.71, y: 9.59, scale: 1.5, onVolume: "h15" },
    { id: "h17", kind: "normal", type: "rail", x: -0.52, y: 9.88, scale: 1.5, onVolume: "h15" },
    { id: "h18", kind: "normal", type: "jug", x: -1.05, y: 11.15, scale: 1.3, onVolume: "h15" },
    { id: "h19", kind: "normal", type: "jug", x: -1.88, y: 12.1, scale: 2.4 },
    { id: "h20", kind: "normal", type: "volume", shape: "triangle", x: -1.47, y: 13.49, scale: 3 },
    { id: "h21", kind: "normal", type: "jug", x: -0.86, y: 12.86, scale: 1.5, onVolume: "h20" },
    { id: "h22", kind: "normal", type: "jug", x: -1.69, y: 13.53, scale: 1.3, onVolume: "h20" },
    { id: "h23", kind: "normal", type: "jug", x: -0.62, y: 14.12, scale: 2.4 },
    { id: "h24", kind: "normal", type: "volume", shape: "hexagon", x: -0.14, y: 16.28, scale: 3 },
    { id: "h25", kind: "normal", type: "rail", x: -0.55, y: 15.61, scale: 1.5, onVolume: "h24" },
    { id: "h26", kind: "normal", type: "jug", x: -0.85, y: 16.41, scale: 1.5, onVolume: "h24" },
    { id: "h27", kind: "normal", type: "jug", x: 0.22, y: 16.93, scale: 1.5, onVolume: "h24" },
    { id: "h28", kind: "finish", type: "jug", x: -0.38, y: 17.71 }
  ]
};
