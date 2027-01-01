// Route data for "Kraken" (step 73), in World 5.
// The hardest climb on the island, up one of the two steepest sides (section 7). The start
// and the finish use many kinds of small holds, and the middle is all volumes, far apart from
// side to side. Hands can only hold the wedges there, and the other shapes are just for feet.
// There are hardly any rests, so you have to move fast.
// (What each part of a hold means is explained in route-5-6.js.)

import { world5Sections } from "./world-5-wall.js";

// World 5's round wall came before its climbs, so this climb doesn't have its own
// wall. It goes on section 7. (Lists count from 0, so section 7 is number 6.)
const section = world5Sections[6];

export const kraken = {
  id: "kraken",
  name: "Kraken",
  grade: "5.14",
  difficulty: 715, // the grading score, from the test climber in js/grader.js (2027-01-01)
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
    { id: "h2", kind: "start", type: "volume", shape: "ridge", x: 0.45, y: 0.5, scale: 0.9 },
    { id: "h3", kind: "start", type: "sidepull", x: -0.5, y: 1.4, scale: 1.5, side: "left" },
    { id: "h4", kind: "start", type: "pinch", x: 0.5, y: 1.5, scale: 1.5 },
    { id: "h5", kind: "normal", type: "volume", shape: "wedge", x: -0.4, y: 2.2 },
    { id: "h6", kind: "normal", type: "crimp", x: 0.4, y: 2.8, scale: 1.2 },
    { id: "h7", kind: "normal", type: "horn", x: 0.5, y: 4, scale: 1.3 },
    { id: "h8", kind: "normal", type: "undercling", x: -0.3, y: 4.6, scale: 1.5 },
    { id: "h9", kind: "normal", type: "volume", shape: "hexagon", x: 0.5, y: 4.8 },
    { id: "h10", kind: "normal", type: "crimp", x: 0.5, y: 4.8, scale: 1.3, onVolume: "h9" },
    { id: "h11", kind: "normal", type: "volume", shape: "ridge", x: -0.2, y: 5.69 },
    { id: "h12", kind: "normal", type: "volume", shape: "triangle", x: 0.7, y: 6.39, scale: 1.1 },
    { id: "h13", kind: "normal", type: "volume", shape: "wedge", x: -0.7, y: 6.88, scale: 1.2 },
    { id: "h14", kind: "normal", type: "volume", shape: "wedge", x: 0.8, y: 7.57, scale: 1.3 },
    { id: "h15", kind: "normal", type: "volume", shape: "wedge", x: -0.8, y: 8.17, scale: 1.5 },
    { id: "h16", kind: "normal", type: "volume", shape: "wedge", x: 0.4, y: 8.66, scale: 1.3 },
    { id: "h17", kind: "normal", type: "volume", shape: "triangle", x: -0.8, y: 9.35, scale: 1.1 },
    { id: "h18", kind: "normal", type: "volume", shape: "wedge", x: 0.3, y: 10.04, scale: 1.4 },
    { id: "h19", kind: "normal", type: "volume", shape: "wedge", x: -1.2, y: 10.53, scale: 1.3 },
    { id: "h20", kind: "normal", type: "volume", shape: "wedge", x: 0.3, y: 11.03, scale: 1.3 },
    { id: "h21", kind: "normal", type: "volume", shape: "ridge", x: -0.9, y: 11.62 },
    { id: "h22", kind: "normal", type: "volume", shape: "wedge", x: 0.4, y: 12.11 },
    { id: "h23", kind: "normal", type: "volume", shape: "wedge", x: -0.9, y: 12.5, scale: 1.3 },
    { id: "h24", kind: "normal", type: "volume", shape: "wedge", x: 0.4, y: 13.19, scale: 1.5 },
    { id: "h25", kind: "normal", type: "volume", shape: "wedge", x: -0.8, y: 13.39, scale: 1.4 },
    { id: "h26", kind: "normal", type: "pocket", x: 0.5, y: 14.39, scale: 1.5 },
    { id: "h27", kind: "normal", type: "rail", x: -0.1, y: 15.09, scale: 1.2 },
    { id: "h28", kind: "normal", type: "volume", shape: "hexagon", x: 0.7, y: 15.79, scale: 1.1 },
    { id: "h29", kind: "normal", type: "sloper", x: 0.7, y: 15.79, scale: 1.3, onVolume: "h28" },
    { id: "h30", kind: "normal", type: "horn", x: 0.2, y: 16.59, scale: 1.3 },
    { id: "h31", kind: "normal", type: "gaston", x: 0.8, y: 16.89, scale: 1.5, side: "left" },
    { id: "h32", kind: "normal", type: "sidepull", x: 0.8, y: 17.89, scale: 1.5, side: "right" },
    { id: "h33", kind: "finish", type: "sloper", x: 0, y: 19.19 }
  ]
};
