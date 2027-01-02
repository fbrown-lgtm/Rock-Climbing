// Route data for "Kraken" (step 73), in World 5.
// The hardest climb on the island, up one of the two steepest sides (section 7). One giant
// pyramid sits in the middle of the steep part, with small holds all over it, like the
// Kraken's head. Blocks (wedges) go up to it and away from it like arms. Hands can hold the
// wedges, and the other volumes are for feet or have a hold on them.
// (What each part of a hold means is explained in route-5-6.js.)

import { world5Sections } from "./world-5-wall.js";

// World 5's round wall came before its climbs, so this climb doesn't have its own
// wall. It goes on section 7. (Lists count from 0, so section 7 is number 6.)
const section = world5Sections[6];

export const kraken = {
  id: "kraken",
  name: "Kraken",
  grade: "5.14",
  difficulty: 716, // the grading score, from the test climber in js/grader.js (2027-01-02)
  holdColor: "purple",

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
    { id: "h1", kind: "start", type: "edge", x: -0.45, y: 0.4, scale: 1.2 },
    { id: "h2", kind: "start", type: "sloper", x: 0.45, y: 0.5, scale: 1.5 },
    { id: "h3", kind: "start", type: "sidepull", x: -0.5, y: 1.4, scale: 1.5, side: "left" },
    { id: "h4", kind: "start", type: "pinch", x: 0.5, y: 1.5, scale: 1.5 },
    { id: "h5", kind: "normal", type: "volume", shape: "wedge", x: 0.55, y: 2.6 },
    { id: "h6", kind: "normal", type: "volume", shape: "hexagon", x: -0.5, y: 3.9, scale: 1.3 },
    { id: "h7", kind: "normal", type: "rail", x: -0.4, y: 3.49, onVolume: "h6" },
    { id: "h8", kind: "normal", type: "pinch", x: 0.44, y: 3.96, scale: 1.5 },
    { id: "h9", kind: "normal", type: "volume", shape: "ridge", x: 0.35, y: 5.2, scale: 1.2 },
    { id: "h10", kind: "normal", type: "pocket", x: 0.15, y: 5.02, scale: 1.5, onVolume: "h9" },
    { id: "h11", kind: "normal", type: "edge", x: -0.62, y: 5.53, scale: 1.3 },
    { id: "h12", kind: "normal", type: "volume", shape: "wedge", x: -0.7, y: 6.74, scale: 1.3 },
    { id: "h13", kind: "normal", type: "volume", shape: "wedge", x: 0.1, y: 7.08, scale: 1.1 },
    { id: "h14", kind: "normal", type: "volume", shape: "wedge", x: 0.85, y: 7.57, scale: 1.3 },
    { id: "h15", kind: "normal", type: "rail", x: -0.16, y: 8.01, scale: 1.2 },
    { id: "h16", kind: "normal", type: "volume", shape: "triangle", x: 0.1, y: 9.84, scale: 3.5, rotation: -22 },
    { id: "h17", kind: "normal", type: "pocket", x: 0.49, y: 9.22, scale: 1.2, onVolume: "h16" },
    { id: "h18", kind: "normal", type: "pinch", x: -0.07, y: 9.48, scale: 1.3, onVolume: "h16" },
    { id: "h19", kind: "normal", type: "rail", x: 0.51, y: 9.77, onVolume: "h16" },
    { id: "h20", kind: "normal", type: "pocket", x: -0.3, y: 9.87, scale: 1.5, onVolume: "h16" },
    { id: "h21", kind: "normal", type: "sloper", x: -0.1, y: 10.33, scale: 1.5, onVolume: "h16" },
    { id: "h22", kind: "normal", type: "edge", x: 0.37, y: 10.41, scale: 1.2, onVolume: "h16" },
    { id: "h23", kind: "normal", type: "horn", x: 0.62, y: 10.85, scale: 1.2, onVolume: "h16" },
    { id: "h24", kind: "normal", type: "undercling", x: 0.08, y: 11.57, scale: 1.5 },
    { id: "h25", kind: "normal", type: "volume", shape: "wedge", x: 0.85, y: 11.96, scale: 1.3 },
    { id: "h26", kind: "normal", type: "volume", shape: "wedge", x: 0.05, y: 12.31, scale: 1.1 },
    { id: "h27", kind: "normal", type: "volume", shape: "wedge", x: -0.8, y: 12.65, scale: 1.3 },
    { id: "h28", kind: "normal", type: "volume", shape: "wedge", x: 0.05, y: 13.19, scale: 1.1 },
    { id: "h29", kind: "normal", type: "undercling", x: -0.5, y: 13.54, scale: 1.5 },
    { id: "h30", kind: "normal", type: "sidepull", x: -0.49, y: 14.7, scale: 1.5, side: "left" },
    { id: "h31", kind: "normal", type: "pinch", x: 0.18, y: 15.28, scale: 1.5 },
    { id: "h32", kind: "normal", type: "volume", shape: "hexagon", x: -0.6, y: 15.69, scale: 1.3 },
    { id: "h33", kind: "normal", type: "sloper", x: -0.81, y: 16.04, scale: 1.5, onVolume: "h32" },
    { id: "h34", kind: "normal", type: "volume", shape: "wedge", x: 0.5, y: 16.79, scale: 1.1 },
    { id: "h35", kind: "normal", type: "edge", x: -0.23, y: 17.07, scale: 1.3 },
    { id: "h36", kind: "normal", type: "sidepull", x: -0.22, y: 18.04, scale: 1.5, side: "left" },
    { id: "h37", kind: "finish", type: "sloper", x: 0, y: 19.19 }
  ]
};
