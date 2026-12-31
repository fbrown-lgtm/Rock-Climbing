// Route data for "Undertow" (step 68), in World 4.
// Very overhanging: the wall goes from 45 over to 60 degrees. It winds from side to side,
// and almost every hold is a different type. Underclings are best when your hand is low.
// (side = which way the flat side of a side pull or gaston faces.)
// (What each part of a hold means is explained in route-5-6.js.)

import { world4Sections } from "./world-4-wall.js";

// World 4's wall came before its climbs, so this climb doesn't have its own
// wall. It goes on section 6. (Lists count from 0, so section 6 is number 5.)
const section = world4Sections[5];

export const undertow = {
  id: "undertow",
  name: "Undertow",
  grade: "5.13",
  difficulty: 660, // the grading score, from the test climber in js/grader.js (2026-12-31)
  holdColor: "mediumpurple",

  // Which section it stands on (see stripRoutesFor in js/wall.js), and that
  // section's sides and shape.
  sectionId: section.id,
  edges: section.edges,
  panelWall: section.panelWall,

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
    { id: "h1", kind: "start", type: "jug", x: -0.5, y: 0.4 },
    { id: "h2", kind: "start", type: "jug", x: 0.1, y: 0.5 },
    { id: "h3", kind: "start", type: "jug", x: -0.5, y: 1.39 },
    { id: "h4", kind: "start", type: "jug", x: 0.1, y: 1.5 },
    { id: "h5", kind: "normal", type: "pocket", x: -0.7, y: 1.97 },
    { id: "h6", kind: "normal", type: "edge", x: -0.7, y: 2.56 },
    { id: "h7", kind: "normal", type: "undercling", x: -0.7, y: 3.35 },
    { id: "h8", kind: "normal", type: "jug", x: -0.41, y: 4.26, scale: 1.5 },
    { id: "h9", kind: "normal", type: "rail", x: -0.33, y: 4.87 },
    { id: "h10", kind: "normal", type: "jug", x: 0.55, y: 5.56 },
    { id: "h11", kind: "normal", type: "volume", x: 0.03, y: 6.11, shape: "ridge" },
    { id: "h12", kind: "normal", type: "jug", x: 0.03, y: 6.11, onVolume: "h11" },
    { id: "h13", kind: "normal", type: "volume", x: 0.79, y: 7.02, shape: "ridge" },
    { id: "h14", kind: "normal", type: "jug", x: 0.79, y: 7.02, onVolume: "h13" },
    { id: "h15", kind: "normal", type: "jug", x: -0.23, y: 7.68 },
    { id: "h16", kind: "normal", type: "jug", x: 0.25, y: 8.16, scale: 1.5 },
    { id: "h17", kind: "normal", type: "undercling", x: -0.06, y: 8.71 },
    { id: "h18", kind: "normal", type: "sidepull", x: -0.27, y: 9.08, side: "right" },
    { id: "h19", kind: "normal", type: "jug", x: -1.08, y: 9.43 },
    { id: "h20", kind: "normal", type: "horn", x: -0.09, y: 10.32 },
    { id: "h21", kind: "normal", type: "jug", x: -1.05, y: 10.64, scale: 1.5 },
    { id: "h22", kind: "normal", type: "edge", x: -0.16, y: 11.43 },
    { id: "h23", kind: "normal", type: "gaston", x: -0.95, y: 11.97, side: "right" },
    { id: "h24", kind: "normal", type: "volume", x: -0.15, y: 12.99, shape: "triangle" },
    { id: "h25", kind: "normal", type: "pinch", x: -0.15, y: 12.99, onVolume: "h24" },
    { id: "h26", kind: "normal", type: "crimp", x: -0.28, y: 13.58 },
    { id: "h27", kind: "normal", type: "volume", x: -1, y: 14.42, shape: "ridge" },
    { id: "h28", kind: "normal", type: "sloper", x: -1, y: 14.42, onVolume: "h27" },
    { id: "h29", kind: "normal", type: "sidepull", x: -0.56, y: 15.18, side: "right" },
    { id: "h30", kind: "normal", type: "rail", x: -0.58, y: 15.7 },
    { id: "h31", kind: "normal", type: "sidepull", x: -0.89, y: 16.14, side: "right" },
    { id: "h32", kind: "normal", type: "gaston", x: -1.93, y: 16.63, side: "right" },
    { id: "h33", kind: "finish", type: "jug", x: -2.06, y: 17.64 }
  ]
};
