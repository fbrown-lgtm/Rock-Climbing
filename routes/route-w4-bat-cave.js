// Route data for "Bat Cave" (step 68), in World 4.
// The hardest climb in World 4. It swings left and right across the 45 degree overhang,
// with pinches on triangle volumes and jugs on ridges. The straight part above it has
// bad holds, when you are already tired.
// (What each part of a hold means is explained in route-5-6.js.)

import { world4Sections } from "./world-4-wall.js";

// World 4's wall came before its climbs, so this climb doesn't have its own
// wall. It goes on section 5. (Lists count from 0, so section 5 is number 4.)
const section = world4Sections[4];

export const batCave = {
  id: "bat-cave",
  name: "Bat Cave",
  grade: "5.13",
  difficulty: 664, // the grading score, from the test climber in js/grader.js (2026-12-31)
  holdColor: "yellow",

  // Which section it stands on (see stripRoutesFor in js/wall.js), and that
  // section's sides and shape.
  sectionId: section.id,
  edges: section.edges,
  wallPanels: section.wallPanels,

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
    { id: "h1", kind: "start", type: "jug", x: 0.2, y: 0.4 },
    { id: "h2", kind: "start", type: "jug", x: 0.8, y: 0.5 },
    { id: "h3", kind: "start", type: "jug", x: 0.2, y: 1.4 },
    { id: "h4", kind: "start", type: "jug", x: 0.8, y: 1.5 },
    { id: "h5", kind: "normal", type: "volume", x: 0.4, y: 2.3, shape: "triangle" },
    { id: "h6", kind: "normal", type: "pinch", x: 0.4, y: 2.3, onVolume: "h5" },
    { id: "h7", kind: "normal", type: "pocket", x: 0.8, y: 3.1 },
    { id: "h8", kind: "normal", type: "crimp", x: 1, y: 3.8 },
    { id: "h9", kind: "normal", type: "jug", x: 0.7, y: 4.4 },
    { id: "h10", kind: "normal", type: "sidepull", x: 0, y: 4.7, side: "left" },
    { id: "h11", kind: "normal", type: "volume", x: 0, y: 5.6, shape: "triangle" },
    { id: "h12", kind: "normal", type: "pinch", x: 0, y: 5.6, onVolume: "h11" },
    { id: "h13", kind: "normal", type: "jug", x: 0.7, y: 5.4 },
    { id: "h14", kind: "normal", type: "horn", x: 0, y: 6.6 },
    { id: "h15", kind: "normal", type: "pinch", x: 0, y: 7.2 },
    { id: "h16", kind: "normal", type: "jug", x: -0.8, y: 7.8 },
    { id: "h17", kind: "normal", type: "jug", x: -1, y: 8.1 },
    { id: "h18", kind: "normal", type: "volume", x: -0.2, y: 8.6, shape: "triangle" },
    { id: "h19", kind: "normal", type: "pinch", x: -0.2, y: 8.6, onVolume: "h18" },
    { id: "h20", kind: "normal", type: "horn", x: 0.2, y: 9.2 },
    { id: "h21", kind: "normal", type: "volume", x: 0.1, y: 9.9, shape: "ridge" },
    { id: "h22", kind: "normal", type: "jug", x: 0.1, y: 9.9, onVolume: "h21" },
    { id: "h23", kind: "normal", type: "horn", x: -0.5, y: 10.1 },
    { id: "h24", kind: "normal", type: "jug", x: -0.1, y: 11.2 },
    { id: "h25", kind: "normal", type: "edge", x: 0.5, y: 11 },
    { id: "h26", kind: "normal", type: "jug", x: 0.8, y: 11.7 },
    { id: "h27", kind: "normal", type: "volume", x: 0, y: 12.4, shape: "ridge" },
    { id: "h28", kind: "normal", type: "jug", x: 0, y: 12.4, onVolume: "h27" },
    { id: "h29", kind: "normal", type: "volume", x: 0.8, y: 12.9, shape: "triangle" },
    { id: "h30", kind: "normal", type: "pinch", x: 0.8, y: 12.9, onVolume: "h29" },
    { id: "h31", kind: "normal", type: "sloper", x: 0, y: 13.4 },
    { id: "h32", kind: "normal", type: "crimp", x: 0.2, y: 13.7 },
    { id: "h33", kind: "normal", type: "pinch", x: -0.6, y: 14.3 },
    { id: "h34", kind: "normal", type: "sloper", x: -0.2, y: 15 },
    { id: "h35", kind: "normal", type: "edge", x: -0.8, y: 15.3 },
    { id: "h36", kind: "normal", type: "gaston", x: 0.1, y: 15.8, side: "left" },
    { id: "h37", kind: "normal", type: "pocket", x: -0.4, y: 16.1 },
    { id: "h38", kind: "normal", type: "volume", x: 0.5, y: 16.7, shape: "ridge" },
    { id: "h39", kind: "normal", type: "crimp", x: 0.5, y: 16.7, onVolume: "h38" },
    { id: "h40", kind: "finish", type: "jug", x: 0.2, y: 17.4 }
  ]
};
