// Route data for "Beachcomber" (step 73), in World 5.
// An easy climb with lots of different things on it, like what you find on a beach
// (section 12). The holds are on the wall, with small volumes between them that are mostly
// good for feet. It wanders from side to side.
// (What each part of a hold means is explained in route-5-6.js.)

import { world5Sections } from "./world-5-wall.js";

// World 5's round wall came before its climbs, so this climb doesn't have its own
// wall. It goes on section 12. (Lists count from 0, so section 12 is number 11.)
const section = world5Sections[11];

export const beachcomber = {
  id: "beachcomber",
  name: "Beachcomber",
  grade: "5.4",
  difficulty: 227, // the grading score, from the test climber in js/grader.js (2027-01-01)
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
    leftHand: "h3",
    rightHand: "h4"
  },

  // x and y are spots on the wall's flat map (the wall unfolded).
  // onVolume: this hold is on the volume with that id, not on the wall (step 65).
  holds: [
    { id: "h1", kind: "start", type: "jug", x: -0.47, y: 0.45, scale: 1.9 },
    { id: "h2", kind: "start", type: "jug", x: 0.43, y: 0.55, scale: 1.9 },
    { id: "h3", kind: "start", type: "jug", x: -0.57, y: 1.45, scale: 1.9 },
    { id: "h4", kind: "start", type: "jug", x: 0.43, y: 1.55, scale: 1.9 },
    { id: "h5", kind: "normal", type: "volume", shape: "wedge", x: -0.39, y: 2.04, scale: 0.6 },
    { id: "h6", kind: "normal", type: "volume", shape: "wedge", x: 0.59, y: 2.72, scale: 0.8 },
    { id: "h7", kind: "normal", type: "pocket", x: 1.14, y: 2.96, scale: 2.5 },
    { id: "h8", kind: "normal", type: "rail", x: 0.2, y: 3.65, scale: 2.5 },
    { id: "h9", kind: "normal", type: "jug", x: 0.69, y: 4.49, scale: 2.4 },
    { id: "h10", kind: "normal", type: "volume", shape: "ridge", x: 0.14, y: 4.77, scale: 0.6 },
    { id: "h11", kind: "normal", type: "jug", x: -0.16, y: 5.02, scale: 2.9 },
    { id: "h12", kind: "normal", type: "horn", x: 0.5, y: 5.55, scale: 2.5 },
    { id: "h13", kind: "normal", type: "volume", shape: "triangle", x: 0.93, y: 5.8, scale: 0.6 },
    { id: "h14", kind: "normal", type: "jug", x: -0.53, y: 6.28, scale: 1.9 },
    { id: "h15", kind: "normal", type: "volume", shape: "triangle", x: -1.1, y: 7.06, scale: 0.6 },
    { id: "h16", kind: "normal", type: "jug", x: -0.42, y: 6.99, scale: 2.4 },
    { id: "h17", kind: "normal", type: "rail", x: -1, y: 8.79, scale: 2 },
    { id: "h18", kind: "normal", type: "volume", shape: "triangle", x: -1.41, y: 9.06, scale: 0.6 },
    { id: "h19", kind: "normal", type: "volume", shape: "hexagon", x: -0.11, y: 9.99, scale: 0.6 },
    { id: "h20", kind: "normal", type: "jug", x: -0.78, y: 10.03, scale: 2.9 },
    { id: "h21", kind: "normal", type: "jug", x: -1.15, y: 10.76, scale: 2.9 },
    { id: "h22", kind: "normal", type: "volume", shape: "triangle", x: -0.58, y: 11.08, scale: 0.8 },
    { id: "h23", kind: "normal", type: "volume", shape: "triangle", x: 0.49, y: 11.63, scale: 0.7 },
    { id: "h24", kind: "normal", type: "rail", x: -0.1, y: 11.45, scale: 2.5 },
    { id: "h25", kind: "normal", type: "jug", x: 0.45, y: 12.88, scale: 2.4 },
    { id: "h26", kind: "normal", type: "sidepull", x: -0.18, y: 13.58, scale: 2.5, side: "left" },
    { id: "h27", kind: "normal", type: "jug", x: 0.1, y: 14.25, scale: 1.9 },
    { id: "h28", kind: "normal", type: "volume", shape: "wedge", x: -0.42, y: 14.72, scale: 0.8 },
    { id: "h29", kind: "normal", type: "rail", x: -1.08, y: 14.95, scale: 2.5 },
    { id: "h30", kind: "normal", type: "jug", x: -1.72, y: 16.29, scale: 2.4 },
    { id: "h31", kind: "normal", type: "volume", shape: "hexagon", x: -1.23, y: 17.08, scale: 0.6 },
    { id: "h32", kind: "finish", type: "jug", x: -0.8, y: 17.48 }
  ]
};
